export function normalizeDomain(url?: string | null) {
  if (!url) return null;
  try {
    const parsed = new URL(url.startsWith("http") ? url : `https://${url}`);
    return parsed.hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return url.replace(/^https?:\/\//, "").replace(/^www\./, "").split("/")[0]?.toLowerCase() || null;
  }
}

export function normalizePhone(phone?: string | null) {
  if (!phone) return null;
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 11 && digits.startsWith("1")) return digits.slice(1);
  return digits || null;
}

export function normalizeBusinessName(name?: string | null) {
  if (!name) return null;
  return name
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\b(llc|inc|co|company|corp|corporation|ltd|the)\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function normalizeLocation(value?: string | null) {
  if (!value) return null;
  return value.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
}

export function buildDedupeKey(input: {
  googlePlaceId?: string | null;
  domain?: string | null;
  phone?: string | null;
  normalizedName?: string | null;
  city?: string | null;
  state?: string | null;
}) {
  if (input.googlePlaceId) return `place:${input.googlePlaceId}`;
  if (input.domain) return `domain:${input.domain}`;
  if (input.phone) return `phone:${input.phone}`;
  const cityState = [normalizeLocation(input.city), normalizeLocation(input.state)].filter(Boolean).join(",");
  if (input.normalizedName && cityState) return `name-location:${input.normalizedName}:${cityState}`;
  return null;
}
