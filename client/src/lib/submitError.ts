// Shared by the public forms: what to tell a customer when a submit is rejected.

export const ONE_PHONE_MESSAGE = "Please enter one 10-digit phone number, including the area code.";

// Show the server's own words only for a plain rejection the customer can act on.
// Raw validation output and internal failures get the form's own generic message.
export function customerSubmitError(
  error: { message?: unknown; data?: { code?: string } | null },
  genericMessage: string,
): string {
  const code = error.data?.code;
  if (code !== "BAD_REQUEST" && code !== "TOO_MANY_REQUESTS") return genericMessage;
  const message = typeof error.message === "string" ? error.message.trim() : "";
  const plainSentence = message.length <= 200 && /^[A-Z][A-Za-z0-9 ,.'’()-]*[.!?]$/.test(message);
  return plainSentence ? message : genericMessage;
}
