declare function gtag(command: string, action: string, params?: Record<string, string>): void;
declare function fbq(command: string, event: string, params?: Record<string, string>): void;

export type CtaLocation =
  | "hero"
  | "features"
  | "reimagined"
  | "quickstart"
  | "ship_anything"
  | "competitors"
  | "pricing"
  | "open_source"
  | "founder_contact"
  | "navbar"
  | "waitlist";

export function trackEvent(
  name: string,
  params?: Record<string, string>,
) {
  try {
    if (typeof gtag !== "undefined") {
      gtag("event", name, params);
    }
  } catch {
    // GA not loaded (dev / ad blocker) — fail silently
  }
}

export function trackCta(location: CtaLocation, label: string) {
  trackEvent("cta_click", { cta_location: location, cta_label: label });
}

/** Fire Meta Pixel Lead event on any contact/booking action. */
export function trackContact(label: string) {
  trackEvent("contact_click", { contact_label: label });
  try {
    if (typeof fbq !== "undefined") {
      fbq("track", "Lead", { content_name: label });
    }
  } catch {
    // Pixel not loaded — fail silently
  }
}

/** Appends a Telegram deep-link start param so bot-side analytics can correlate. */
export function telegramUrl(base: string, ref: string) {
  const sep = base.includes("?") ? "&" : "?";
  return `${base}${sep}start=${ref}`;
}
