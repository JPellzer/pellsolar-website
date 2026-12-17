import { z } from "zod";
import { quoteConsent, repairConsent, postSmsUpdatesConsent } from "./contactConsent";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import {
  createLead,
  setLeadCrmInfo,
  getLeads,
  getLeadById,
  updateLeadStatus,
  updateLeadNotes,
  getLeadStats,
  getAllLeadsForExport,
  recordFollowup,
  getProjectPhotos,
  createProjectPhoto,
  deleteProjectPhoto,
  updateProjectPhoto,
  createUnsubscribe,
  getUnsubscribeByToken,
  getUnsubscribeByEmail,
  getAllUnsubscribes,
} from "./db";
import { storageGetSignedUrl, storagePut } from "./storage";
import { notifyOwner, sendDiagnosisEmail } from "./_core/notification";
import { sendSms } from "./_core/sms";
import { ENV } from "./_core/env";
import { getLiveGoogleReviewSummary } from "./googleReviews";
import type { Lead } from "../drizzle/schema";
import { postToCrm, type CrmBillFile } from "./crmWebhook";
import { fillCityStateFromZip, lookupZip } from "./zipCityState";
import { getCrmAuthHeaders } from "./crmAuth";
import { chatRouter } from "./routers/chat";
import { serviceGuidance } from "./solarAssistantKnowledge";
import { runSpamChecks } from "./spamProtection";
import { getClientIp } from "./spamProtection";
import { deriveLeadSource } from "@shared/attribution";
import crypto from "crypto";
import { verifyTurnstile } from "./turnstile";
import type { TrpcContext } from "./_core/context";
import { isUsPhone, PHONE_REQUIRED_MESSAGE } from "@shared/contactValidation";
import { checkCustomerInCrm } from "./crmCustomerCheck";

// ─── In-memory rate limit map for unsubscribe endpoint ──────────────────────
const unsubRateLimit = new Map<string, number[]>();

// ─── In-memory rate limit map for diagnose endpoint (5/hour per IP) ─────────
const diagnoseRateLimit = new Map<string, number[]>();
const DIAGNOSE_RATE_WINDOW_MS = 60 * 60 * 1000; // 1 hour
const DIAGNOSE_RATE_MAX = 5;

// ─── In-memory rate limit map for followup endpoint (10/hour per IP) ────────
const followupRateLimit = new Map<string, number[]>();
const FOLLOWUP_RATE_WINDOW_MS = 60 * 60 * 1000; // 1 hour
const FOLLOWUP_RATE_MAX = 10;

// ─── Admin guard ─────────────────────────────────────────────────────────────
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
  }
  return next({ ctx });
});

// ─── UTM data schema (shared) ────────────────────────────────────────────────
const UtmDataSchema = z.object({
  utm_source: z.string().optional(),
  utm_medium: z.string().optional(),
  utm_campaign: z.string().optional(),
  utm_content: z.string().optional(),
  utm_term: z.string().optional(),
  oppref: z.string().max(512).optional(),
  gclid: z.string().max(512).optional(),
  fbclid: z.string().max(512).optional(), fbc: z.string().max(512).optional(),
  fbp: z.string().max(512).optional(), gbraid: z.string().max(512).optional(),
  wbraid: z.string().max(512).optional(), click_id: z.string().max(512).optional(),
}).optional();

// ─── Zod schemas ─────────────────────────────────────────────────────────────
const LeadStatusSchema = z.enum(["New", "Contacted", "Quoted", "Closed", "Lost"]);
const LeadSourceSchema = z.string().trim().min(1).max(64);
const CRM_BILL_LINK_EXPIRY_SECONDS = 7 * 24 * 60 * 60;

function getRequestHeader(req: import("express").Request, name: string): string | undefined {
  const value = req.headers[name.toLowerCase()];
  if (!value) return undefined;
  return Array.isArray(value) ? value[0] : value;
}

function isExternalBillUrl(url?: string): url is string {
  return Boolean(url?.startsWith("https://") && !url.includes("/manus-storage/"));
}

async function getCrmBillFileUrl(
  billFileKey?: string,
  billFileUrl?: string,
): Promise<string | undefined> {
  if (billFileKey) {
    try {
      return await storageGetSignedUrl(billFileKey, CRM_BILL_LINK_EXPIRY_SECONDS);
    } catch (error) {
      console.warn("[CRM] Could not create seven-day signed bill URL:", error);
    }
  }

  // Preserve a signed URL returned by a successful upload, but never forward a
  // browser-session-bound /manus-storage path to an external CRM server.
  return isExternalBillUrl(billFileUrl) ? billFileUrl : undefined;
}

const BillFileSchema = z.object({
  key: z.string().min(1).max(512),
  url: z.string().max(4_096).optional(),
  name: z.string().min(1).max(256),
  type: z.enum(["bill", "green_button"]),
});

// Up to 10 utility bills + 1 Green Button CSV
const MAX_BILL_FILES = 11;

async function getCrmBillFiles(
  files?: z.infer<typeof BillFileSchema>[],
): Promise<CrmBillFile[] | undefined> {
  if (!files || files.length === 0) return undefined;
  const resolved = await Promise.all(
    files.map(async (file) => {
      const url = await getCrmBillFileUrl(file.key, file.url);
      return url ? { url, key: file.key, name: file.name, type: file.type } : null;
    }),
  );
  const usable = resolved.filter((f): f is CrmBillFile => f !== null);
  return usable.length > 0 ? usable : undefined;
}

const CreateLeadSchema = z.object({
  smsConsent: z.boolean().optional(),
  // Separate, optional marketing-texts checkbox (never required, never pre-ticked)
  marketingSmsConsent: z.boolean().optional(),
  automatedCallConsent: z.boolean().optional(),
  projectGoal: z.string().max(200).optional(),
  projectTimeframe: z.string().max(100).optional(),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email(),
  phone: z.string().min(7),
  address: z.string().optional(),
  ownershipType: z.enum(["homeowner", "renter"]),
  propertyType: z.enum(["family_home", "apartment", "commercial"]).optional(),
  zipCode: z.string().optional(),
  existingSolar: z.boolean().optional().transform(v => v === undefined ? undefined : (v ? 1 : 0)),
  solarMotivation: z.enum(["price_stability", "reduce_bills", "all_electric", "other"]).optional(),
  paymentPreference: z.enum(["leasing", "financing", "cash"]).optional(),
  monthlyBillRange: z.string().optional().transform(v => {
    if (!v || v === '' || v === 'unknown') return v;
    const num = parseInt(v.replace(/\D/g, ''), 10);
    if (isNaN(num) || num < 0 || num > 9999) return 'unknown';
    return String(num);
  }),
  interestType: z.enum(["solar", "battery", "solar_battery", "ev_charger", "other"]).default("solar"),
  interestOtherText: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  zip: z.string().optional(),
  billFileKey: z.string().optional(),
  billFileUrl: z.string().optional(),
  billFileName: z.string().optional(),
  // Every uploaded file (bills + Green Button CSV); billFileKey/Url/Name = first bill only
  billFiles: z.array(BillFileSchema).max(MAX_BILL_FILES).optional(),
  source: LeadSourceSchema.default("homepage"),
  utmData: UtmDataSchema,
  // Honeypot field — hidden from humans, bots may fill it
  honeypot: z.string().max(200).default(""),
  // Form timing — epoch ms when form was loaded
  form_loaded_at: z.number().int().min(0).optional(),
  // Rendered as an off-screen field; a value indicates automation.
  companyWebsite: z.string().max(200).default(""),
  formSeconds: z.number().int().min(0).max(86_400).default(0),
  pageUrl: z.string().url().max(2_048).optional(),
  turnstileToken: z.string().max(2_048).optional(),
});

// The short project form requires a usable property address as well as contact details.
// Keep the older bill-upload contract compatible; both use the same saved-lead delivery path.
const ProjectLeadSchema = CreateLeadSchema.extend({
  interestType: z.enum(["solar", "battery", "solar_battery"]),
  firstName: z.string().trim().min(1, "First name is required"),
  lastName: z.string().trim().min(1, "Last name is required"),
  email: z.string().trim().email(),
  phone: z.string().trim().refine(isUsPhone, PHONE_REQUIRED_MESSAGE),
  address: z.string().trim().min(5, "Property street address is required"),
  city: z.string().trim().min(2, "City is required"),
  state: z.string().trim().toUpperCase().regex(/^[A-Z]{2}$/, "Use the two-letter state code"),
  zip: z.string().trim().regex(/^\d{5}$/, "Use a five-digit ZIP code"),
  existingSolar: z.boolean().transform(value => value ? 1 : 0),
}).refine(input => !input.zipCode || input.zipCode === input.zip, {
  message: "Confirm the property ZIP code", path: ["zipCode"],
});

async function saveQuoteLead({ input, ctx }: { input: z.output<typeof CreateLeadSchema>; ctx: TrpcContext }) {
  // ── Bot / spam protection ──────────────────────────────────────────
  runSpamChecks(ctx.req, {
    honeypot: input.honeypot || input.companyWebsite,
    address: input.address,
    phone: input.phone,
  });
  const visitorIp = getClientIp(ctx.req);
  const turnstileOk = await verifyTurnstile(input.turnstileToken, visitorIp);
  if (turnstileOk === false) {
    throw new TRPCError({ code: "BAD_REQUEST", message: "Something went wrong, please try again." });
  }
  const source = deriveLeadSource(input.source, input.utmData);
  // ─────────────────────────────────────────────────────────────────
  // A fixed program label reaches the existing staff email without a second alert.
  const solarZero = input.projectGoal === "Solar Zero consultation";
  const leadNote = solarZero ? "Solar Zero consultation requested" :
    (input.interestType === "other" && input.interestOtherText ? input.interestOtherText : undefined);
  const { id, isDuplicate } = await createLead({
    firstName: input.firstName,
    lastName: input.lastName,
    email: input.email,
    phone: input.phone,
    address: input.address,
    ownershipType: input.ownershipType,
    propertyType: input.propertyType,
    zipCode: input.zipCode || input.zip,
    existingSolar: input.existingSolar,
    solarMotivation: input.solarMotivation,
    paymentPreference: input.paymentPreference,
    monthlyBillRange: input.monthlyBillRange,
    interestType: input.interestType,
    interestOtherText: input.interestOtherText,
    billFileKey: input.billFileKey,
    billFileUrl: input.billFileUrl,
    billFileName: input.billFileName,
    billFiles: input.billFiles && input.billFiles.length > 0 ? input.billFiles : undefined,
    source,
    notes: leadNote,
  });
  const crmBillFileUrl = await getCrmBillFileUrl(input.billFileKey, input.billFileUrl);
  const crmBillFiles = await getCrmBillFiles(input.billFiles);
  // Forward to Solar Pro CRM and capture deal_id
  let crmDealId: number | undefined;
  let crmSuspect = false;
  let crmOk = false;
  let crmFailReason = "no response";
  try {
    // Parse monthly_bill as a number (strip non-digits, take first number found)
    const monthlyBillNum = input.monthlyBillRange
      ? parseInt(input.monthlyBillRange.replace(/[^0-9]/g, ""), 10) || undefined
      : undefined;

    // City / state only arrive when the visitor picked an address suggestion. When one is
    // missing and there is a ZIP, fill it from the ZIP lookup (short timeout; on any
    // failure the lead goes out with what we have).
    const crmZip = input.zipCode || input.zip || undefined;
    const crmPlace = await fillCityStateFromZip(
      { city: input.city || undefined, state: input.state || undefined },
      crmZip,
    );

    const crmRes = await postToCrm({
      first_name: input.firstName,
      last_name: input.lastName,
      email: input.email || undefined,
      phone: input.phone || undefined,
      address: input.address || undefined,
      city: crmPlace.city,
      state: crmPlace.state,
      zip: crmZip,
      // Third-party CRM servers require a directly downloadable signed S3 URL.
      // Never send a browser-session-bound /manus-storage path.
      bill_file_url: crmBillFileUrl,
      bill_file_key: input.billFileKey,
      bill_file_name: input.billFileName || undefined,
      bill_files: crmBillFiles,
      type: "new_lead",
      source,
      // Individual qualification fields
      property_type: (input.propertyType as "family_home" | "apartment" | "commercial" | undefined) || undefined,
      existing_solar: input.existingSolar !== undefined ? input.existingSolar === 1 : undefined,
      solar_motivation: input.solarMotivation || undefined,
      payment_preference: input.paymentPreference || undefined,
      monthly_bill: monthlyBillNum,
      interest: input.interestType || undefined,
      utm_data: { ...input.utmData, event_id: 'website-lead-' + id },
      lead_details: { goal: input.projectGoal, timeframe: input.projectTimeframe, contact_consent: quoteConsent(solarZero ? { smsConsent: input.smsConsent, automatedCallConsent: false } : input) },
      visitor_ip: visitorIp,
      user_agent: getRequestHeader(ctx.req, "user-agent"),
      referrer: getRequestHeader(ctx.req, "referer"),
      page_url: input.pageUrl,
      form_seconds: input.formSeconds,
      honeypot: input.companyWebsite,
      turnstile_ok: turnstileOk,
      notes: leadNote,
    }, id);
    if (crmRes.deal_id) crmDealId = crmRes.deal_id;
    crmSuspect = crmRes.suspect === true;
    crmOk = crmRes.success !== false && !!crmRes.deal_id;
    if (!crmOk) crmFailReason = String((crmRes as { error?: string }).error || "no deal id returned");
    if (crmRes.deal_id || crmRes.customer_id) {
      await setLeadCrmInfo(id, {
        crmDealId: crmRes.deal_id,
        crmCustomerId: crmRes.customer_id,
        crmStatus: crmRes.success ? "accepted" : undefined,
      });
    } else if (crmRes.success === false) {
      await setLeadCrmInfo(id, { crmStatus: "failed" });
    }
  } catch (e) {
    console.warn("[CRM] postToCrm failed in leads.create:", e);
    throw new TRPCError({code:"INTERNAL_SERVER_ERROR",message:"Unable to queue your request. Please try again."});
  }
  // The CRM sends the staff email + text for every lead it accepts. This site's own alert is
  // the FALLBACK: it fires only when the CRM did not confirm the lead (error, timeout, no
  // deal id), so a lead is never silent and never alerted twice.
  if (!crmOk) {

  // Notify owner (in-app)
  try {
    await notifyOwner({
      title: solarZero ? "Solar Zero consultation — CRM did not confirm it" : "🚨 New Solar Lead — CRM did not confirm it",
      content: `The CRM did not confirm this lead (${crmFailReason}) — it may NOT be in the CRM. New lead from ${input.firstName} ${input.lastName} (${input.email}) via ${source}. Monthly bill: ${input.monthlyBillRange ?? "not specified"}. Interest: ${input.interestType}.`,
    });
  } catch (e) {
    console.warn("[Notification] Failed to notify owner:", e);
  }

  // SMS notification to Josh
  if (ENV.twilioNotifyNumber) {
    const interestLabel: Record<string, string> = {
      solar: "Solar Only",
      battery: "Battery Only",
      solar_battery: "Solar + Battery",
      ev_charger: "EV Charger",
      other: "Other / Not Sure",
    };
    const interestDisplay = (solarZero ? "Solar Zero consultation — " : "") + (interestLabel[input.interestType] ?? input.interestType);

    const cleanPhone = input.phone.replace(/\D/g, "");
    const formattedPhone = cleanPhone.length === 10
      ? `(${cleanPhone.slice(0,3)}) ${cleanPhone.slice(3,6)}-${cleanPhone.slice(6)}`
      : input.phone;
    const billLink = crmBillFileUrl || null;

    const smsBody = [
      `🚨 NEW PELL SOLAR LEAD — CRM did not confirm (${crmFailReason}), check the CRM`,
      `Name: ${input.firstName} ${input.lastName}`,
      `Phone: ${formattedPhone}`,
      `Call: +1${cleanPhone}`,
      `Email: ${input.email}`,
      input.address ? `Address: ${input.address}` : "",
      `Interest: ${interestDisplay}`,
      input.ownershipType ? `Ownership: ${input.ownershipType}` : "",
      input.monthlyBillRange ? `Monthly Bill: $${input.monthlyBillRange}` : "",
      input.interestOtherText ? `Notes: ${input.interestOtherText}` : "",
      input.ownershipType === "renter" ? `⚠️ Renter (not homeowner)` : "",
      billLink ? `Bill file: ${billLink}` : "",
      crmBillFiles && crmBillFiles.length > 1 ? `Files uploaded: ${crmBillFiles.length}` : "",
      `CRM: https://pellsolar.com/admin/leads/${id}`,
      `Source: ${source}`,
    ].filter(Boolean).join("\n");

    sendSms(ENV.twilioNotifyNumber, smsBody).catch((e) =>
      console.warn("[SMS] Lead notification failed:", e)
    );
  }
  }
  return { success: true, id, isDuplicate, dealId: crmDealId, suspect: crmSuspect || undefined };
}

// ─── Routers ─────────────────────────────────────────────────────────────────
export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  reviewSummary: router({
    google: publicProcedure.query(() => getLiveGoogleReviewSummary()),
  }),

  security: router({
    // The site key is intentionally public; do not expose the Turnstile secret.
    turnstileConfig: publicProcedure.query(() => ({
      siteKey: ENV.turnstileSiteKey && ENV.turnstileSecretKey ? ENV.turnstileSiteKey : undefined,
    })),
  }),

  // ─── Lead procedures ───────────────────────────────────────────────────────
  // ─── /sms-updates: the consent tick goes to the CRM (consent only - no lead, no alert) ───
  smsUpdates: router({
    optIn: publicProcedure
      .input(z.object({
        firstName: z.string().min(1).max(80),
        lastName: z.string().min(1).max(80),
        phone: z.string().min(7).max(30),
        email: z.string().email().max(200),
        consent: z.literal(true),
        honeypot: z.string().max(200).default(""),
      }))
      .mutation(async ({ input, ctx }) => {
        runSpamChecks(ctx.req, { honeypot: input.honeypot, phone: input.phone });
        const digits = input.phone.replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
        if (digits.length !== 10) throw new TRPCError({ code: "BAD_REQUEST", message: "Please enter a valid 10-digit mobile number." });
        const result = await postSmsUpdatesConsent({ firstName: input.firstName.trim(), lastName: input.lastName.trim(), phone: digits, email: input.email.trim() });
        if (!result.success) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "We could not save your sign-up. Please try again, or call (866) 646-8499." });
        return { success: true };
      }),
  }),

  leads: router({
    // Public: submit a new lead
    create: publicProcedure.input(CreateLeadSchema).mutation(saveQuoteLead),
    createProject: publicProcedure.input(ProjectLeadSchema).mutation(saveQuoteLead),

    // Public: get a signed upload URL for bill files
    getBillUploadUrl: publicProcedure
      .input(z.object({ fileName: z.string(), contentType: z.string() }))
      .mutation(async ({ input }) => {
        const key = `bills/${Date.now()}-${input.fileName.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
        // Return the key so the client can upload via the /api/upload-bill endpoint
        return { key, uploadPath: `/api/upload-bill` };
      }),

    // Admin: list all leads with optional filters
    list: adminProcedure
      .input(z.object({
        status: LeadStatusSchema.optional(),
        source: LeadSourceSchema.optional(),
      }).optional())
      .query(async ({ input }) => {
        return getLeads(input);
      }),

    // Admin: get a single lead
    getById: adminProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const lead = await getLeadById(input.id);
        if (!lead) throw new TRPCError({ code: "NOT_FOUND", message: "Lead not found" });
        return lead;
      }),

    // Admin: update lead status
    updateStatus: adminProcedure
      .input(z.object({ id: z.number(), status: LeadStatusSchema }))
      .mutation(async ({ input }) => {
        await updateLeadStatus(input.id, input.status);
        return { success: true };
      }),

    // Admin: update lead notes
    updateNotes: adminProcedure
      .input(z.object({ id: z.number(), notes: z.string() }))
      .mutation(async ({ input }) => {
        await updateLeadNotes(input.id, input.notes);
        return { success: true };
      }),

    // Admin: pipeline stats
    stats: adminProcedure.query(async () => {
      return getLeadStats();
    }),

    // Admin: export all leads as JSON (client converts to CSV)
    export: adminProcedure.query(async () => {
      return getAllLeadsForExport();
    }),
  }),

  // ─── CRM integration ────────────────────────────────────────────────────────
  crm: router({
    // Public: submit a new solar lead to the CRM
    submitLead: publicProcedure
      .input(z.object({
        first_name: z.string().min(1),
        last_name: z.string().min(1),
        email: z.string().optional(),
        phone: z.string().optional(),
        address: z.string().optional(),
        city: z.string().optional(),
        state: z.string().optional(),
        zip: z.string().optional(),
        type: z.enum(["new_lead", "service_call"]).default("new_lead"),
        issue_description: z.string().optional(),
        source: z.string().optional(),
        notes: z.string().optional(),
        utm_data: UtmDataSchema,
        // Honeypot field — hidden from humans, bots may fill it
        honeypot: z.string().max(200).default(""),
        // Form timing — epoch ms when form was loaded
        form_loaded_at: z.number().int().min(0).optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        // ── Bot / spam protection ──────────────────────────────────────────
        runSpamChecks(ctx.req, {
          honeypot: input.honeypot,
          address: input.address,
          phone: input.phone,
        });
        // ─────────────────────────────────────────────────────────────────

        // Store locally so this lead shows up in the website's own admin dashboard,
        // regardless of whether the CRM forward below succeeds.
        let localLeadId: number | undefined;
        try {
          const { id } = await createLead({
            firstName: input.first_name,
            lastName: input.last_name,
            email: input.email || undefined,
            phone: input.phone || undefined,
            address: input.address,
            ownershipType: "homeowner",
            interestType: "other",
            source: input.source || "financing",
            notes: input.notes,
          });
          localLeadId = id;
        } catch (e) {
          console.warn("[Leads] Failed to store crm.submitLead lead locally:", e);
        }

        // Missing city / state + a ZIP: fill from the ZIP lookup before forwarding (never blocks).
        const crmPlace = await fillCityStateFromZip(
          { city: input.city || undefined, state: input.state || undefined },
          input.zip,
        );
        const result = await postToCrm({ ...input, city: crmPlace.city, state: crmPlace.state }, localLeadId);
        if (!result.success) {
          // Log but don't fail the user — CRM sync is best-effort
          console.warn("[CRM] Lead sync failed:", result.error);
        } else if (localLeadId) {
          await setLeadCrmInfo(localLeadId, {
            crmDealId: result.deal_id,
            crmCustomerId: result.customer_id,
            crmStatus: "accepted",
          });
        }

        // FALLBACK text only: the CRM alerts staff for every lead it accepts, so this site texts
        // Josh only when the CRM did not confirm the lead (error, timeout, no deal id).
        const crmConfirmed = result.success !== false && !!result.deal_id;
        if (ENV.twilioNotifyNumber && input.type === "new_lead" && !crmConfirmed) {
          const phone = input.phone ?? "";
          const cleanPhone2 = phone.replace(/\D/g, "");
          const formattedPhone2 = cleanPhone2.length === 10
            ? `(${cleanPhone2.slice(0,3)}) ${cleanPhone2.slice(3,6)}-${cleanPhone2.slice(6)}`
            : phone;
          const smsBody = [
            `🚨 NEW PELL SOLAR LEAD — CRM did not confirm (${result.error || "no deal id"}), check the CRM`,
            `Name: ${input.first_name} ${input.last_name}`,
            phone ? `Phone: ${formattedPhone2}` : "",
            phone ? `Call: +1${cleanPhone2}` : "",
            input.email ? `Email: ${input.email}` : "",
            input.address ? `Address: ${[input.address, input.city, input.state, input.zip].filter(Boolean).join(", ")}` : "",
            input.notes ? `Notes: ${input.notes}` : "",
            `Source: ${input.source ?? "website"}`,
          ].filter(Boolean).join("\n");

          sendSms(ENV.twilioNotifyNumber, smsBody).catch((e) =>
            console.warn("[SMS] CRM lead notification failed:", e)
          );
        }

        return result;
      }),
  }),

  // ─── Service Call procedures ─────────────────────────────────────────────
  service: router({
    diagnose: publicProcedure
      .input(z.object({
        firstName: z.string().min(1),
        email: z.string().email(),
        systemType: z.string(),
        inverterBrand: z.string(),
        batteryBrand: z.string(),
        systemAge: z.string(),
        selectedIssues: z.array(z.string()),
        duration: z.string(),
        description: z.string(),
        errorCode: z.string().optional(),
        photoKeys: z.array(z.string()).optional(),
        honeypot: z.string().max(200).default(""),
      }))
      .mutation(async ({ input, ctx }) => {
        // Rate limiting: 5 diagnoses per hour per IP
        const ip = getClientIp(ctx.req);
        const now = Date.now();
        const windowStart = now - DIAGNOSE_RATE_WINDOW_MS;
        const timestamps = (diagnoseRateLimit.get(ip) ?? []).filter((t) => t > windowStart);
        if (timestamps.length >= DIAGNOSE_RATE_MAX) {
          throw new TRPCError({
            code: "TOO_MANY_REQUESTS",
            message: "Too many diagnostic requests. Please wait a while before trying again.",
          });
        }
        timestamps.push(now);
        diagnoseRateLimit.set(ip, timestamps);

        // Spam checks (honeypot + Turnstile if configured)
        if (input.honeypot && input.honeypot.trim().length > 0) {
          // Honeypot filled = bot. Silently return generic message.
          return { diagnosis: "We were unable to generate a diagnostic at this time. Please submit your service request and our team will contact you shortly." };
        }

        // Service symptoms need an equipment-specific human review, not generated repair steps.
        const diagnosis = serviceGuidance(input);
        const modelUsed = "verified-service-guidance-v1";

        // Store diagnosis in database first (create lead record with diagnosis fields)
        let websiteLeadId: number | undefined;
        try {
          const result = await createLead({
            firstName: input.firstName,
            lastName: "", // Only have first name at diagnosis stage
            email: input.email,
            ownershipType: "homeowner",
            interestType: "other",
            source: "service",
            systemType: input.systemType || undefined,
            inverterBrand: input.inverterBrand || undefined,
            batteryBrand: input.batteryBrand || undefined,
            systemAge: input.systemAge || undefined,
            selectedIssues: JSON.stringify(input.selectedIssues),
            duration: input.duration || undefined,
            errorCode: input.errorCode || undefined,
            aiDiagnosis: diagnosis,
            aiModel: modelUsed,
            diagnosisOutcome: "unknown", // Will be updated by submitCall
            diagnosisEmailSentAt: undefined, // Will be set after email sends
            photoKeys: input.photoKeys || undefined,
            notes: `Service guidance provided on ${new Date().toISOString()}; technical diagnosis requires a qualified person`,
          });
          websiteLeadId = result.id;
        } catch (e) {
          console.warn("[Diagnose] Failed to store diagnosis in database:", e);
        }

        // Send diagnosis email to customer with followup links
        const emailSent = await sendDiagnosisEmail({
          to: input.email,
          firstName: input.firstName,
          inverterBrand: input.inverterBrand,
          diagnosis,
          websiteLeadId,
        });

        // Update email sent timestamp if successful
        if (emailSent && websiteLeadId) {
          try {
            await setLeadCrmInfo(websiteLeadId, { crmStatus: "diagnosis_sent" });
          } catch (e) {
            console.warn("[Diagnose] Failed to update email sent timestamp:", e);
          }
        }

        return { diagnosis };
      }),

    submitCall: publicProcedure
      .input(z.object({
        firstName: z.string().min(1),
        lastName: z.string(),
        phone: z.string().optional(),
        email: z.string().optional(),
        address: z.string().optional(),
        systemType: z.string().optional(),
        inverterBrand: z.string().optional(),
        batteryBrand: z.string().optional(),
        systemAge: z.string().optional(),
        selectedIssues: z.array(z.string()).optional(),
        duration: z.string().optional(),
        description: z.string().optional(),
        errorCode: z.string().optional(),
        aiDiagnosis: z.string().optional(),
        diagnosisOutcome: z.enum(["helped", "need_help", "unknown"]).optional(),
        // Separate, optional marketing-texts checkbox on the repair form
        marketingSmsConsent: z.boolean().optional(),
        // The repair form's project-updates checkbox
        smsConsent: z.boolean().optional(),
        photoKeys: z.array(z.string()).optional(),
        // Honeypot field — hidden from humans, bots may fill it
        honeypot: z.string().max(200).default(""),
        // Form timing — epoch ms when form was loaded
        form_loaded_at: z.number().int().min(0).optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        if (!input.phone?.trim() && !input.email?.trim()) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "A phone number or email address is required." });
        }
        // ── Bot / spam protection ──────────────────────────────────────────
        runSpamChecks(ctx.req, {
          honeypot: input.honeypot,
          address: input.address,
          phone: input.phone,
        });
        // ─────────────────────────────────────────────────────────────────
        const issuesSummary = (input.selectedIssues ?? []).join(", ");
        const notes = [
          input.systemType ? `System: ${input.systemType}` : "",
          input.inverterBrand ? `Inverter: ${input.inverterBrand}` : "",
          input.batteryBrand && input.batteryBrand !== "No Battery" ? `Battery: ${input.batteryBrand}` : "",
          input.systemAge ? `Age: ${input.systemAge}` : "",
          issuesSummary ? `Issues: ${issuesSummary}` : "",
          input.duration ? `Duration: ${input.duration}` : "",
          input.errorCode ? `Error Code: ${input.errorCode}` : "",
          input.description ? `Notes: ${input.description}` : "",
        ].filter(Boolean).join(" | ");

        // Check if this is a deflected case (AI resolved it, no CRM ticket needed)
        const isDeflected = input.diagnosisOutcome === "helped";

        if (isDeflected) {
          // Send deflection notification to Josh
          await notifyOwner({
            title: "Customer Declined Service Follow-up",
            content: `${input.firstName} ${input.lastName || ""} (${input.email || input.phone})\n${input.inverterBrand || "Unknown brand"} system\nIssues: ${issuesSummary}\n\nCustomer chose no follow-up. This does not confirm the equipment issue is resolved; no CRM ticket created.`,
          });

          // Store locally with outcome=helped
          try {
            await createLead({
              firstName: input.firstName,
              lastName: input.lastName || "",
              email: input.email || undefined,
              phone: input.phone || undefined,
              address: input.address,
              ownershipType: "homeowner",
              interestType: "other",
              source: "service",
              systemType: input.systemType || undefined,
              inverterBrand: input.inverterBrand || undefined,
              batteryBrand: input.batteryBrand || undefined,
              systemAge: input.systemAge || undefined,
              selectedIssues: JSON.stringify(input.selectedIssues || []),
              duration: input.duration || undefined,
              errorCode: input.errorCode || undefined,
              aiDiagnosis: input.aiDiagnosis || undefined,
              diagnosisOutcome: "helped",
              photoKeys: input.photoKeys || undefined,
              notes: `Customer chose no follow-up - resolution not verified; no service call created\n${notes}`,
            });
          } catch (e) {
            console.warn("[Leads] Failed to store deflected diagnosis:", e);
          }

          return { success: true, deflected: true };
        }

        // Not deflected - proceed with CRM ticket creation
        const crmPayload = {
          first_name: input.firstName,
          last_name: input.lastName || "",
          phone: input.phone,
          email: input.email || "",
          address: input.address || "",
          type: "service_call",
          issue_description: input.description || issuesSummary || "Service request",
          notes,
          source: "website",
        };

        // Step 1: Pre-check if customer exists in CRM
        let customerExists = false;
        try {
          customerExists = await checkCustomerInCrm(input.phone, input.email);
        } catch (e) {
          console.warn("[CRM] Pre-check failed, proceeding with webhook:", e);
        }

        // Build tech brief for the service technician
        const techBrief = [
          `SERVICE TECH BRIEF`,
          `------------------`,
          `Customer: ${input.firstName} ${input.lastName || ""} | ${input.phone}`,
          input.email ? `Email: ${input.email}` : "",
          input.address ? `Address: ${input.address}` : "",
          `System: ${[input.systemType, input.inverterBrand ? `Inverter: ${input.inverterBrand}` : "", input.batteryBrand && input.batteryBrand !== "No Battery" ? `Battery: ${input.batteryBrand}` : "", input.systemAge ? `Age: ${input.systemAge}` : ""].filter(Boolean).join(" | ")}`,
          issuesSummary ? `Issues Reported: ${issuesSummary}` : "",
          input.duration ? `Duration: ${input.duration}` : "",
          input.errorCode ? `Error Code: ${input.errorCode}` : "",
          input.description ? `Customer Description: "${input.description}"` : "",
          input.aiDiagnosis ? `AI Diagnostic: ${input.aiDiagnosis}` : "",
        ].filter(Boolean).join("\n");

        // Step 2: POST to CRM service intake webhook
        let crmResult: { success: boolean; customer_id?: number; deal_id?: number } = { success: false };
        try {
          // Build photo URLs for CRM (needs signed URLs for direct download)
          let photoUrls: Array<{ fileUrl: string; fileKey: string; fileName: string }> = [];
          if (input.photoKeys && input.photoKeys.length > 0) {
            const urlResults = await Promise.all(
              input.photoKeys.map(async (key, idx) => {
                try {
                  const signedUrl = await storageGetSignedUrl(key, 7 * 24 * 60 * 60); // 7 days
                  return signedUrl ? { fileUrl: signedUrl, fileKey: key, fileName: `photo-${idx + 1}.jpg` } : null;
                } catch (e) {
                  console.warn("[CRM] Failed to generate signed URL for photo:", key, e);
                  return null;
                }
              })
            );
            photoUrls = urlResults.filter(Boolean) as Array<{ fileUrl: string; fileKey: string; fileName: string }>;
          }

          const servicePayload = {
            name: `${input.firstName} ${input.lastName || ""}`.trim(),
            email: input.email || "",
            phone: (input.phone || "").replace(/\D/g, ""),
            address: input.address || "",
            serviceType: (input.selectedIssues ?? []).length > 0 ? "repair" : "other",
            problemDescription: input.description || (input.selectedIssues ?? []).join(", ") || "Service request",
            preferredDate: "",
            preferredTime: "",
            source: "service",
            submittedAt: Date.now(),
            // Extra context fields
            systemType: input.systemType || "",
            inverterBrand: input.inverterBrand || "",
            batteryBrand: input.batteryBrand || "",
            systemAge: input.systemAge || "",
            notes,
            customerExists,
            techBrief,
            // Structured fields (alternative to techBrief string)
            system: [input.systemType, input.inverterBrand, input.batteryBrand, input.systemAge].filter(Boolean).join(" | ") || "",
            issuesDuration: input.duration || "",
            customerDescription: input.description || "",
            aiDiagnostic: input.aiDiagnosis || "",
            // Photo URLs for CRM file attachment
            photoFiles: photoUrls.length > 0 ? photoUrls : undefined,
            // consent ticks (project-update texts and/or marketing texts); only real ticks are sent
            contact_consent: repairConsent(input),
          };
          crmResult = await postToCrm({first_name:input.firstName,last_name:input.lastName || '',type:'service_call',service_intake:servicePayload});
        } catch (e) {
          console.error("[CRM] Service intake could not be saved");
          throw new TRPCError({code:"INTERNAL_SERVER_ERROR",message:"We could not save your request. Please try again or call us."});
        }

        // Store locally with all diagnosis fields
        try {
          const { id: localLeadId } = await createLead({
            firstName: input.firstName,
            lastName: input.lastName || "",
            email: input.email || undefined,
            phone: input.phone || undefined,
            address: input.address,
            ownershipType: "homeowner",
            interestType: "other",
            source: "service",
            systemType: input.systemType || undefined,
            inverterBrand: input.inverterBrand || undefined,
            batteryBrand: input.batteryBrand || undefined,
            systemAge: input.systemAge || undefined,
            selectedIssues: JSON.stringify(input.selectedIssues || []),
            duration: input.duration || undefined,
            errorCode: input.errorCode || undefined,
            aiDiagnosis: input.aiDiagnosis || undefined,
            diagnosisOutcome: input.diagnosisOutcome || "unknown",
            photoKeys: input.photoKeys || undefined,
            notes: techBrief,
          });
          const crmDealId = crmResult && "deal_id" in crmResult ? crmResult.deal_id : undefined;
          if (crmDealId) {
            await setLeadCrmInfo(localLeadId, { crmDealId, crmCustomerId: crmResult.customer_id, crmStatus: "accepted" });
          }
        } catch (e) {
          console.warn("[Leads] Failed to store service.submitCall lead locally:", e);
        }

        // SMS notification to Josh for service call submissions
        if (ENV.twilioNotifyNumber) {
          const phone = input.phone ?? "";
          const cleanPhone3 = phone.replace(/\D/g, "");
          const formattedPhone3 = cleanPhone3.length === 10
            ? `(${cleanPhone3.slice(0,3)}) ${cleanPhone3.slice(3,6)}-${cleanPhone3.slice(6)}`
            : phone;
          const smsBody = [
            `🔧 PELL SOLAR SERVICE CALL`,
            `Name: ${input.firstName} ${input.lastName || ""}`.trim(),
            phone ? `Phone: ${formattedPhone3}` : "",
            phone ? `Call: +1${cleanPhone3}` : "",
            input.email ? `Email: ${input.email}` : "",
            input.address ? `Address: ${input.address}` : "",
            input.systemType ? `System: ${input.systemType}` : "",
            input.inverterBrand ? `Inverter: ${input.inverterBrand}` : "",
            input.batteryBrand && input.batteryBrand !== "No Battery" ? `Battery: ${input.batteryBrand}` : "",
            input.systemAge ? `Age: ${input.systemAge}` : "",
            issuesSummary ? `Issues: ${issuesSummary}` : "",
            input.duration ? `Duration: ${input.duration}` : "",
            input.errorCode ? `Error Code: ${input.errorCode}` : "",
            input.description ? `Notes: ${input.description}` : "",
          ].filter(Boolean).join("\n");

          sendSms(ENV.twilioNotifyNumber, smsBody).catch((e) =>
            console.warn("[SMS] Service call notification failed:", e)
          );
        }

        return { success: true, crm: crmResult, customerExists };
      }),

    recordFollowupOutcome: publicProcedure
      .input(z.object({
        leadId: z.number(),
        outcome: z.enum(["helped", "need_help"]),
      }))
      .mutation(async ({ input, ctx }) => {
        const ip = getClientIp((ctx as any).req);

        // Rate limiting: max 10 requests per IP per hour
        const now = Date.now();
        const key = `followup:${ip}`;
        if (!followupRateLimit.has(key)) followupRateLimit.set(key, []);
        const timestamps = followupRateLimit.get(key)!.filter((t) => now - t < FOLLOWUP_RATE_WINDOW_MS);
        if (timestamps.length >= FOLLOWUP_RATE_MAX) {
          throw new TRPCError({ code: "TOO_MANY_REQUESTS", message: "Too many requests. Please try again later." });
        }
        timestamps.push(now);
        followupRateLimit.set(key, timestamps);

        // Get the lead
        const lead = await getLeadById(input.leadId);
        if (!lead) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Lead not found" });
        }

        // Validate that diagnosisOutcome is unknown or null (can only respond once)
        if (lead.diagnosisOutcome && lead.diagnosisOutcome !== "unknown") {
          // Idempotent - just show the panel again
          return {
            success: true,
            outcome: input.outcome,
            alreadyRecorded: true,
          };
        }

        // Record the outcome
        if (input.outcome === "helped") {
          // Update DB
          await recordFollowup(input.leadId, "helped");

          // Send deflection email to Josh
          if (ENV.ownerNotifyEmail) {
            await notifyOwner({
              title: "Customer Declined Service Follow-up",
              content: `${lead.firstName} ${lead.lastName || ""} (${lead.email || lead.phone || "no contact"}) chose no follow-up after service guidance for their ${lead.inverterBrand || "solar"} system.

Service guidance was:
${lead.aiDiagnosis || "(none)"}

Customer declined follow-up. Equipment condition and resolution were not verified.`,
            }).catch((e) => console.warn("[Followup] Failed to send deflection email:", e));
          }

          return {
            success: true,
            outcome: "helped",
            message: "Great! Glad we could help. Call us anytime at (909) 240-5294.",
          };
        } else {
          // outcome === "need_help"
          // Build photo URLs for CRM
          let photoUrls: Array<{ fileUrl: string; fileKey: string; fileName: string }> = [];
          if (lead.photoKeys && lead.photoKeys.length > 0) {
            const urlResults = await Promise.all(
              lead.photoKeys.map(async (key, idx) => {
                try {
                  const signedUrl = await storageGetSignedUrl(key, 7 * 24 * 60 * 60); // 7 days
                  return signedUrl ? { fileUrl: signedUrl, fileKey: key, fileName: `photo-${idx + 1}.jpg` } : null;
                } catch (e) {
                  console.warn("[Followup] Failed to generate signed URL for photo:", key, e);
                  return null;
                }
              })
            );
            photoUrls = urlResults.filter(Boolean) as Array<{ fileUrl: string; fileKey: string; fileName: string }>;
          }

          // Build service payload for CRM
          const servicePayload = {
            name: `${lead.firstName} ${lead.lastName || ""}`.trim(),
            email: lead.email || "",
            phone: lead.phone || "",
            address: lead.address || "",
            serviceType: "repair",
            problemDescription: `Customer followed up after AI diagnosis - still needs help. Original issues: ${lead.selectedIssues || "none"}`,
            preferredDate: "",
            preferredTime: "",
            source: "service_followup",
            submittedAt: Date.now(),
            systemType: lead.systemType || "",
            inverterBrand: lead.inverterBrand || "",
            batteryBrand: lead.batteryBrand || "",
            systemAge: lead.systemAge || "",
            notes: `FOLLOWUP FROM AI DIAGNOSIS\n\nCustomer tried AI diagnosis but still needs help.\n\nOriginal diagnosis:\n${lead.aiDiagnosis || "(none)"}`,
            customerDescription: `Customer clicked "still need help" link after AI diagnosis`,
            aiDiagnostic: lead.aiDiagnosis || "",
            photoFiles: photoUrls.length > 0 ? photoUrls : undefined,
          };

          // Post to CRM service intake webhook
          let crmDealId: number | undefined;
          let crmPendingId: number | undefined;
          try {
            const crmResult = await postToCrm({first_name:lead.firstName,last_name:lead.lastName || '',type:'service_call',service_intake:servicePayload},input.leadId);
            if (crmResult && "deal_id" in crmResult) {
              crmDealId = crmResult.deal_id;
            }
            if (crmResult && "pending_id" in crmResult) {
              crmPendingId = crmResult.pending_id;
            }
          } catch (e) {
            console.error("[Followup] Service request could not be saved");
            throw new TRPCError({code:"INTERNAL_SERVER_ERROR",message:"We could not save your request. Please try again or call us."});
          }

          // Update DB with outcome + CRM info
          await recordFollowup(input.leadId, "need_help", { crmDealId, crmPendingId });

          return {
            success: true,
            outcome: "need_help",
            message: "We've opened a service request and will call you within one business day. You can also call us at (909) 240-5294.",
          };
        }
      }),
  }),

  // ─── Project Photos procedures ──────────────────────────────────────────
  photos: router({
    list: publicProcedure
      .input(z.object({ category: z.enum(["solar", "battery", "ev-charging", "roofing", "other"]).optional() }).optional())
      .query(async ({ input }) => {
        return getProjectPhotos(input?.category);
      }),

    upload: adminProcedure
      .input(z.object({
        title: z.string().min(1),
        description: z.string().optional(),
        imageData: z.string(), // base64
        mimeType: z.string().default("image/jpeg"),
        category: z.enum(["solar", "battery", "ev-charging", "roofing", "other"]).default("solar"),
        location: z.string().optional(),
        featured: z.boolean().default(false),
      }))
      .mutation(async ({ input }) => {
        const buffer = Buffer.from(input.imageData, "base64");
        const ext = input.mimeType.split("/")[1] ?? "jpg";
        const key = `project-photos/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
        const { url } = await storagePut(key, buffer, input.mimeType);
        const id = await createProjectPhoto({
          title: input.title,
          description: input.description ?? null,
          imageUrl: url,
          imageKey: key,
          category: input.category,
          location: input.location ?? null,
          featured: input.featured ? 1 : 0,
          sortOrder: 0,
        });
        return { id, url };
      }),

    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await deleteProjectPhoto(input.id);
        return { success: true };
      }),

    update: adminProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().optional(),
        description: z.string().optional(),
        category: z.enum(["solar", "battery", "ev-charging", "roofing", "other"]).optional(),
        location: z.string().optional(),
        featured: z.boolean().optional(),
        sortOrder: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, featured, ...rest } = input;
        const data: Record<string, unknown> = { ...rest };
        if (featured !== undefined) data.featured = featured ? 1 : 0;
        await updateProjectPhoto(id, data as any);
        return { success: true };
      }),
  }),

  // ─── Unsubscribe procedures ───────────────────────────────────────────────
  unsubscribe: router({
    // Generate a signed token for a given email + campaign
    generateToken: publicProcedure
      .input(z.object({
        email: z.string().email(),
        campaign: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const secret = ENV.jwtSecret || ENV.cookieSecret;
        const expiresAt = Date.now() + 30 * 24 * 60 * 60 * 1000; // 30 days
        const payload = `${input.email}|${expiresAt}|${input.campaign ?? ""}`;
        const signature = crypto
          .createHmac("sha256", secret)
          .update(payload)
          .digest("hex");
        const token = `${Buffer.from(payload).toString("base64url")}.${signature}`;
        return { token };
      }),

    // Process an unsubscribe request: verify token, save to DB, call SendGrid
    process: publicProcedure
      .input(z.object({
        email: z.string().email(),
        token: z.string(),
      }))
      .mutation(async ({ input, ctx }) => {
        const ip = (ctx as any).req?.ip ||
          (ctx as any).req?.headers?.["x-forwarded-for"] ||
          "unknown";

        // Rate limiting: max 5 requests per IP per hour
        const now = Date.now();
        const windowMs = 60 * 60 * 1000;
        const key = `unsub:${ip}`;
        if (!unsubRateLimit.has(key)) unsubRateLimit.set(key, []);
        const timestamps = unsubRateLimit.get(key)!.filter((t) => now - t < windowMs);
        if (timestamps.length >= 5) {
          throw new TRPCError({ code: "TOO_MANY_REQUESTS", message: "Too many requests. Please try again later." });
        }
        timestamps.push(now);
        unsubRateLimit.set(key, timestamps);

        // Verify token signature and expiry
        const secret = ENV.jwtSecret || ENV.cookieSecret;
        const parts = input.token.split(".");
        if (parts.length !== 2) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid unsubscribe link." });
        }
        let payload: string;
        try {
          payload = Buffer.from(parts[0], "base64url").toString("utf8");
        } catch {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid unsubscribe link." });
        }
        const expectedSig = crypto
          .createHmac("sha256", secret)
          .update(payload)
          .digest("hex");
        if (expectedSig !== parts[1]) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid unsubscribe link." });
        }
        const [tokenEmail, expiresAtStr, campaign] = payload.split("|");
        if (tokenEmail.toLowerCase() !== input.email.toLowerCase()) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Email mismatch." });
        }
        if (Date.now() > parseInt(expiresAtStr, 10)) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "This unsubscribe link has expired. Please contact us at info@pellsolar.com." });
        }

        // Check if already unsubscribed
        const existing = await getUnsubscribeByEmail(input.email);
        if (existing) {
          return { success: true, alreadyUnsubscribed: true };
        }

        // Save to database
        await createUnsubscribe({
          email: input.email.toLowerCase(),
          token: input.token.slice(0, 128),
          campaign: campaign || null,
          ipAddress: String(ip).slice(0, 64),
        });

        // Add to SendGrid suppression group 35533
        if (ENV.sendgridApiKey) {
          try {
            const sgRes = await fetch(
              "https://api.sendgrid.com/v3/asm/groups/35533/suppressions",
              {
                method: "POST",
                headers: {
                  Authorization: `Bearer ${ENV.sendgridApiKey}`,
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({ recipient_emails: [input.email.toLowerCase()] }),
              }
            );
            if (!sgRes.ok) {
              const errText = await sgRes.text();
              console.error("[Unsubscribe] SendGrid error:", sgRes.status, errText);
            }
          } catch (err) {
            console.error("[Unsubscribe] SendGrid request failed:", err);
          }
        }

        return { success: true, alreadyUnsubscribed: false };
      }),

    // Admin: list all unsubscribes
    list: adminProcedure
      .query(async () => {
        return getAllUnsubscribes();
      }),
  }),

  // ─── Live Chat ────────────────────────────────────────────────────────────
  chat: chatRouter,

  // ─── Geo procedures ────────────────────────────────────────────────────────
  geo: router({
    geocodeZip: publicProcedure
      .input(z.object({ zip: z.string().length(5) }))
      .query(async ({ input }) => {
        // Map preview only needs a moment more than the lead-forward fill allows.
        const place = await lookupZip(input.zip, 4000);
        if (place) return { lat: place.lat, lng: place.lng, formatted: place.formatted, found: true };
        return { lat: 0, lng: 0, formatted: "", found: false };
      }),
  }),
});

export type AppRouter = typeof appRouter;
