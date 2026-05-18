import { NextRequest } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const supabase = getSupabaseAdmin();
    const { searchParams } = new URL(request.url);
    const campaignId = searchParams.get("campaignId");
    const limit = Math.min(Number(searchParams.get("limit") || 50), 200);

    let query = supabase
      .from("leads")
      .select("id,business_name,website_url,domain,phone,address,city,state,rating,review_count,status,source_query,created_at")
      .order("created_at", { ascending: false })
      .limit(limit);

    if (campaignId) query = query.eq("campaign_id", campaignId);

    const { data, error } = await query;
    if (error) throw error;
    return Response.json({ leads: data });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Unknown error" }, { status: 500 });
  }
}
