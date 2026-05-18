import { NextRequest } from "next/server";
import { z } from "zod";
import { extractCityState, placeDetails, textSearchPlaces } from "@/lib/googlePlaces";
import { saveLeadWithDeduplication } from "@/lib/leadRepository";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

export const dynamic = "force-dynamic";

const LeadFinderSchema = z.object({
  campaignId: z.string().uuid().optional(),
  campaignName: z.string().min(2).optional(),
  market: z.string().min(2),
  serviceCategory: z.string().min(2),
  queries: z.array(z.string().min(3)).min(1).max(8).optional(),
  maxResultsPerQuery: z.number().int().min(1).max(20).default(10),
});

function buildQueries(serviceCategory: string, market: string) {
  return [
    `${serviceCategory} companies in ${market}`,
    `${serviceCategory} near ${market}`,
    `best ${serviceCategory} ${market}`,
  ];
}

export async function POST(request: NextRequest) {
  try {
    const input = LeadFinderSchema.parse(await request.json());
    const supabase = getSupabaseAdmin();

    let campaignId = input.campaignId;
    if (!campaignId) {
      const { data, error } = await supabase
        .from("lead_search_campaigns")
        .insert({
          name: input.campaignName || `${input.serviceCategory} — ${input.market}`,
          market: input.market,
          service_category: input.serviceCategory,
          status: "running",
          query_plan: input.queries || buildQueries(input.serviceCategory, input.market),
        })
        .select("id")
        .single();
      if (error) throw error;
      campaignId = data.id;
    }

    if (!campaignId) throw new Error("Unable to create or resolve campaign.");
    const activeCampaignId = campaignId;
    const queries = input.queries?.length ? input.queries : buildQueries(input.serviceCategory, input.market);
    const results = [];

    for (const query of queries) {
      const summaries = (await textSearchPlaces(query)).slice(0, input.maxResultsPerQuery);
      for (const summary of summaries) {
        const details = await placeDetails(summary.place_id);
        const { city, state } = extractCityState(details.address_components);
        const phone = details.formatted_phone_number || details.international_phone_number || null;
        const saved = await saveLeadWithDeduplication(supabase, {
          campaignId: activeCampaignId,
          sourceQuery: query,
          googlePlaceId: details.place_id,
          businessName: details.name || summary.name || "Unnamed business",
          websiteUrl: details.website || null,
          phone,
          address: details.formatted_address || summary.formatted_address || null,
          city,
          state,
          rating: details.rating || summary.rating || null,
          reviewCount: details.user_ratings_total || summary.user_ratings_total || null,
          businessStatus: details.business_status || summary.business_status || null,
          categories: details.types || summary.types || [],
          rawGoogleData: details,
        });
        results.push({ query, placeId: details.place_id, name: details.name, ...saved });
      }
    }

    const created = results.filter((r) => r.status === "created").length;
    const duplicates = results.filter((r) => r.status === "duplicate").length;

    await supabase
      .from("lead_search_campaigns")
      .update({ status: "completed", completed_at: new Date().toISOString(), total_found: results.length, total_new: created, total_duplicates: duplicates })
      .eq("id", activeCampaignId);

    return Response.json({ campaignId: activeCampaignId, summary: { searched: results.length, created, duplicates }, results });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Unknown error" }, { status: error instanceof z.ZodError ? 400 : 500 });
  }
}
