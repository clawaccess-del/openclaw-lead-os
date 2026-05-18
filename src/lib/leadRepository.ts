import type { SupabaseClient } from "@supabase/supabase-js";
import { buildDedupeKey, normalizeBusinessName, normalizeDomain, normalizePhone } from "./normalize";

export type LeadInput = {
  campaignId: string;
  sourceQuery: string;
  googlePlaceId?: string | null;
  businessName: string;
  websiteUrl?: string | null;
  phone?: string | null;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  rating?: number | null;
  reviewCount?: number | null;
  businessStatus?: string | null;
  categories?: string[] | null;
  rawGoogleData?: unknown;
};

export async function findExistingLead(supabase: SupabaseClient, lead: LeadInput) {
  const normalizedDomain = normalizeDomain(lead.websiteUrl);
  const normalizedPhone = normalizePhone(lead.phone);
  const normalizedName = normalizeBusinessName(lead.businessName);

  const checks = [
    lead.googlePlaceId ? { column: "google_place_id", value: lead.googlePlaceId, strategy: "google_place_id" } : null,
    normalizedDomain ? { column: "domain", value: normalizedDomain, strategy: "domain" } : null,
    normalizedPhone ? { column: "phone_normalized", value: normalizedPhone, strategy: "phone" } : null,
  ].filter(Boolean) as Array<{ column: string; value: string; strategy: string }>;

  for (const check of checks) {
    const { data, error } = await supabase.from("leads").select("id").eq(check.column, check.value).maybeSingle();
    if (error) throw error;
    if (data) return { id: data.id as string, strategy: check.strategy };
  }

  if (normalizedName && lead.city && lead.state) {
    const { data, error } = await supabase
      .from("leads")
      .select("id")
      .eq("business_name_normalized", normalizedName)
      .ilike("city", lead.city)
      .ilike("state", lead.state)
      .maybeSingle();
    if (error) throw error;
    if (data) return { id: data.id as string, strategy: "name_city_state" };
  }

  return null;
}

export async function saveLeadWithDeduplication(supabase: SupabaseClient, lead: LeadInput) {
  const normalizedDomain = normalizeDomain(lead.websiteUrl);
  const normalizedPhone = normalizePhone(lead.phone);
  const normalizedName = normalizeBusinessName(lead.businessName);
  const dedupeKey = buildDedupeKey({
    googlePlaceId: lead.googlePlaceId,
    domain: normalizedDomain,
    phone: normalizedPhone,
    normalizedName,
    city: lead.city,
    state: lead.state,
  });

  const existing = await findExistingLead(supabase, lead);
  if (existing) {
    await supabase.from("lead_activity").insert({
      lead_id: existing.id,
      campaign_id: lead.campaignId,
      activity_type: "duplicate_detected",
      summary: `Duplicate found by ${existing.strategy} from query: ${lead.sourceQuery}`,
      metadata: { source_query: lead.sourceQuery },
    });
    return { id: existing.id, status: "duplicate" as const, strategy: existing.strategy };
  }

  const { data, error } = await supabase
    .from("leads")
    .insert({
      campaign_id: lead.campaignId,
      source_query: lead.sourceQuery,
      google_place_id: lead.googlePlaceId,
      business_name: lead.businessName,
      business_name_normalized: normalizedName,
      website_url: lead.websiteUrl,
      domain: normalizedDomain,
      phone: lead.phone,
      phone_normalized: normalizedPhone,
      address: lead.address,
      city: lead.city,
      state: lead.state,
      rating: lead.rating,
      review_count: lead.reviewCount,
      business_status: lead.businessStatus,
      categories: lead.categories || [],
      dedupe_key: dedupeKey,
      raw_google_data: lead.rawGoogleData || {},
      status: "new",
    })
    .select("id")
    .single();

  if (error) throw error;

  await supabase.from("lead_activity").insert({
    lead_id: data.id,
    campaign_id: lead.campaignId,
    activity_type: "lead_created",
    summary: `Lead created from query: ${lead.sourceQuery}`,
    metadata: { source_query: lead.sourceQuery },
  });

  return { id: data.id as string, status: "created" as const, strategy: "new" };
}
