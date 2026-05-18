export type GooglePlaceSummary = {
  place_id: string;
  name?: string;
  formatted_address?: string;
  rating?: number;
  user_ratings_total?: number;
  business_status?: string;
  types?: string[];
};

export type GooglePlaceDetails = GooglePlaceSummary & {
  formatted_phone_number?: string;
  international_phone_number?: string;
  website?: string;
  url?: string;
  address_components?: Array<{ long_name: string; short_name: string; types: string[] }>;
};

const PLACES_BASE = "https://maps.googleapis.com/maps/api/place";

function apiKey() {
  const key = process.env.GOOGLE_PLACES_API_KEY;
  if (!key) throw new Error("Missing GOOGLE_PLACES_API_KEY.");
  return key;
}

export async function textSearchPlaces(query: string) {
  const url = new URL(`${PLACES_BASE}/textsearch/json`);
  url.searchParams.set("query", query);
  url.searchParams.set("key", apiKey());

  const res = await fetch(url);
  const body = await res.json();
  if (!res.ok || body.status === "REQUEST_DENIED" || body.status === "INVALID_REQUEST") {
    throw new Error(body.error_message || `Google Places search failed with status ${body.status || res.status}`);
  }
  return (body.results || []) as GooglePlaceSummary[];
}

export async function placeDetails(placeId: string) {
  const url = new URL(`${PLACES_BASE}/details/json`);
  url.searchParams.set("place_id", placeId);
  url.searchParams.set("fields", [
    "place_id",
    "name",
    "formatted_address",
    "formatted_phone_number",
    "international_phone_number",
    "website",
    "url",
    "rating",
    "user_ratings_total",
    "business_status",
    "types",
    "address_components",
  ].join(","));
  url.searchParams.set("key", apiKey());

  const res = await fetch(url);
  const body = await res.json();
  if (!res.ok || body.status === "REQUEST_DENIED" || body.status === "INVALID_REQUEST") {
    throw new Error(body.error_message || `Google Places details failed with status ${body.status || res.status}`);
  }
  return body.result as GooglePlaceDetails;
}

export function extractCityState(components?: GooglePlaceDetails["address_components"]) {
  const city = components?.find((c) => c.types.includes("locality"))?.long_name
    || components?.find((c) => c.types.includes("postal_town"))?.long_name
    || components?.find((c) => c.types.includes("administrative_area_level_2"))?.long_name
    || null;
  const state = components?.find((c) => c.types.includes("administrative_area_level_1"))?.short_name || null;
  return { city, state };
}
