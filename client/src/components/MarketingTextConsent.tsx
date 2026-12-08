// Separate, optional, never pre-ticked consent for MARKETING text messages.
// It is not the project-updates consent and is never required to submit a form.
// The wording version below is sent to the CRM with the tick, so the exact text a
// visitor agreed to is on record. Change the wording -> change the version.
export const MARKETING_TEXT_VERSION = "marketing-sms-2026-12";

export default function MarketingTextConsent({ id, checked, onChange }: { id: string; checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <div data-consent="marketing-texts" style={{ margin: "12px 0 8px", padding: "12px 14px", background: "#fffbeb", border: "1.5px solid #f3d36b", borderRadius: "10px", display: "flex", alignItems: "flex-start", gap: "10px", textAlign: "left" }}>
      <input
        type="checkbox"
        id={id}
        name="marketingSmsConsent"
        checked={checked}
        onChange={e => onChange(e.target.checked)}
        style={{ marginTop: "2px", width: "16px", height: "16px", flexShrink: 0, accentColor: "#2BABE2", cursor: "pointer" }}
      />
      <label htmlFor={id} style={{ fontSize: "12px", color: "#374151", lineHeight: 1.5, cursor: "pointer" }}>
        <strong>Optional:</strong> Yes, also send me marketing text messages from Pell Solar (offers, promotions and referral program news) at the mobile number I provided. Message frequency varies. Msg &amp; data rates may apply. Reply <strong>STOP</strong> to opt out, <strong>HELP</strong> for help.{" "}
        <a href="/terms-and-conditions" target="_blank" rel="noopener noreferrer" style={{ color: "#2BABE2", fontWeight: 600 }}>Terms</a>{" and "}
        <a href="/privacy-policy" target="_blank" rel="noopener noreferrer" style={{ color: "#2BABE2", fontWeight: 600 }}>Privacy Policy</a>.
        <span style={{ display: "block", marginTop: "3px", color: "#6b7280", fontSize: "11px" }}>Not required to get a quote, request service or buy anything. Separate from project update texts.</span>
      </label>
    </div>
  );
}
