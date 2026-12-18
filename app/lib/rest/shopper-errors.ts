/** The part of a REST error this file reads. Declared here, not imported from
 *  `client.server`, so a component may show a message without pulling a server
 *  module into the browser bundle. */
export interface ApiErrorShape {
  code: string;
  message: string;
  status?: number;
}

/**
 * What a shopper is told when a request fails.
 *
 * The API writes two kinds of message. Most are already for people — a declined
 * card, an empty cart, a field that did not validate — and those go through
 * untouched, because they say more than anything written here could. A few
 * describe the wire protocol instead ("This Idempotency-Key was used for a
 * different request"), and those are only meaningful to us: the shopper reads a
 * word from our transport layer and has nothing to do about it.
 *
 * So this replaces by `code`, never by matching message text, and only where
 * the API's own wording could not help. The original always stays in the
 * console.
 */
const BY_CODE: Record<string, string> = {
  idempotency_conflict:
    "We couldn't open a secure card session for this order. Refresh the page and try again.",
  conflict:
    "This order is already being paid. Give it a moment, then refresh the page to see where it got to.",
  rate_limited: "Too many attempts. Wait a moment, then try again.",
  internal_error: "Something went wrong on our side. Please try again.",
  http_error: "We couldn't reach the store. Check your connection and try again.",
  invalid_signature: "This store isn't set up to take payments yet. Please contact us.",
  ip_not_allowed: "This store isn't set up to take payments yet. Please contact us.",
  version_sunset: "This store needs updating before it can take payments. Please contact us.",
};

/** The sentence to show a shopper for a failed request. */
export function shopperMessage(error: ApiErrorShape): string {
  return BY_CODE[error.code] || error.message;
}

