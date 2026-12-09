/** Couple names used by the invitation and the /admin link generator. */
export const GROOM_NAME = "Chathura";
export const BRIDE_NAME = "Kavindi";

/** Event details shown in the shared WhatsApp message. */
export const EVENT_DATE = "January 17, 2027 (Sunday)";
export const EVENT_TIME = "10:00 AM Onwards";
export const EVENT_VENUE = "Royal Green Paradise Hotel, Wellawaya";

export const PREFIXES = [
  { code: "mr", label: "Mr." },
  { code: "mrs", label: "Mrs." },
  { code: "miss", label: "Miss" },
  { code: "mrmrs", label: "Mr. & Mrs." },
  { code: "family", label: "Family" },
  { code: "dear", label: "Dear" },
] as const;

export type PrefixCode = (typeof PREFIXES)[number]["code"];

const isPrefixCode = (value: string | null): value is PrefixCode =>
  PREFIXES.some((p) => p.code === value);

export const cleanName = (name: string) => name.trim().replace(/\s+/g, " ");

/**
 * The guest's name as it appears in the invitation, e.g. "Mr. Sanjaya" or
 * "Sanjaya and Family". "Dear" adds nothing here: the greeting supplies it.
 */
export function formatDisplayName(prefix: PrefixCode, name: string): string {
  const n = cleanName(name);
  if (!n) return "";
  switch (prefix) {
    case "family":
      return `${n} and Family`;
    case "dear":
      return n;
    default:
      return `${PREFIXES.find((p) => p.code === prefix)!.label} ${n}`;
  }
}

export const formatGreeting = (displayName: string) => `Dear ${displayName} ❤️`;

/** {baseURL}/{guestName}, with the prefix carried as ?p= so the page can show it. */
export function buildInviteLink(baseUrl: string, prefix: PrefixCode, name: string): string {
  const base = baseUrl.replace(/\/+$/, "");
  const query = prefix === "dear" ? "" : `?p=${prefix}`;
  return `${base}/${encodeURIComponent(cleanName(name))}${query}`;
}

export function buildInviteMessage(displayName: string, link: string): string {
  return `${formatGreeting(displayName)}

With joyful hearts, we warmly invite you to celebrate one of the most special days of our lives as we begin our journey together.

📅 Date: ${EVENT_DATE}
⏰ Time: ${EVENT_TIME}
📍 Venue: ${EVENT_VENUE}

Please view our wedding invitation and all the event details through the link below 🌐:

${link}

Your presence would truly mean the world to us, and we would be honored to celebrate this beautiful moment together.

With love,
❤️ ${GROOM_NAME} & ${BRIDE_NAME}`;
}

/** Reads the guest from a URL like /Sanjaya?p=mr. Returns "" when there is none. */
export function readGuestFromLocation(loc: Location = window.location): string {
  const segment = loc.pathname.replace(/^\/+|\/+$/g, "").split("/")[0] ?? "";
  if (!segment) return "";
  let name: string;
  try {
    name = decodeURIComponent(segment);
  } catch {
    return "";
  }
  const p = new URLSearchParams(loc.search).get("p");
  return formatDisplayName(isPrefixCode(p) ? p : "dear", name);
}
