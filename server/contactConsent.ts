/**
 * Consent ticks -> the CRM. ONE place for what each website checkbox means, the version of the
 * wording the visitor saw, and the consent-only post used by /sms-updates.
 *
 *  - project-update texts  -> contact_consent.sms            (the CRM's "sms" channel)
 *  - automated / AI calls  -> contact_consent.automated_calls
 *  - marketing texts       -> contact_consent.marketing_sms  (separate, optional box)
 *
 * Change a checkbox's wording -> change its version here.
 */
import { crmWebhookUrl } from "./crmWebhook";
import { getCrmAuthHeaders } from "./crmAuth";

export const QUOTE_SMS_VERSION = "quote-sms-2026-11";
export const REPAIR_SMS_VERSION = "repair-sms-2026-12";
export const SMS_UPDATES_VERSION = "sms-updates-2026-12";
export const MARKETING_TEXT_VERSION = "marketing-sms-2026-12";

/** Quote forms: the two project boxes are sent as ticked / not ticked (as before); marketing only when ticked. */
export function quoteConsent(input: { smsConsent?: boolean; automatedCallConsent?: boolean; marketingSmsConsent?: boolean }) {
  return {
    sms: input.smsConsent ?? null,
    automated_calls: input.automatedCallConsent ?? null,
    marketing_sms: input.marketingSmsConsent === true ? true : undefined,
    marketing_text_version: input.marketingSmsConsent === true ? MARKETING_TEXT_VERSION : undefined,
    recorded_at: new Date().toISOString(),
    text_version: QUOTE_SMS_VERSION,
    source: "website_quote",
  };
}

/**
 * Repair form: only a real tick is sent. An unticked box is never sent as a refusal, so a
 * service customer who leaves it empty is treated exactly as before.
 */
export function repairConsent(input: { smsConsent?: boolean; marketingSmsConsent?: boolean; phone?: string }) {
  if (!input.phone || (input.smsConsent !== true && input.marketingSmsConsent !== true)) return undefined;
  return {
    sms: input.smsConsent === true ? true : undefined,
    sms_text_version: input.smsConsent === true ? REPAIR_SMS_VERSION : undefined,
    marketing_sms: input.marketingSmsConsent === true ? true : undefined,
    marketing_text_version: input.marketingSmsConsent === true ? MARKETING_TEXT_VERSION : undefined,
    text_version: input.smsConsent === true ? REPAIR_SMS_VERSION : MARKETING_TEXT_VERSION,
    recorded_at: new Date().toISOString(),
    source: "website_repair",
  };
}

/** /sms-updates: the required project-updates box. Stored by the CRM against the phone number only. */
export async function postSmsUpdatesConsent(input: { firstName: string; lastName: string; phone: string; email: string }): Promise<{ success: boolean; error?: string }> {
  try {
    const endpoint = crmWebhookUrl().replace(/\/website-lead$/, "/sms-consent");
    const res = await fetch(endpoint, {
      method: "POST",
      signal: AbortSignal.timeout(20000),
      headers: { "Content-Type": "application/json", ...getCrmAuthHeaders() },
      body: JSON.stringify({
        first_name: input.firstName, last_name: input.lastName, phone: input.phone, email: input.email,
        contact_consent: { sms: true, text_version: SMS_UPDATES_VERSION, recorded_at: new Date().toISOString(), source: "website_sms_updates" },
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.success !== true) return { success: false, error: "http_" + res.status };
    return { success: true };
  } catch (err) {
    console.error("[CRM] sms-updates consent post failed:", err);
    return { success: false, error: "network_error" };
  }
}
