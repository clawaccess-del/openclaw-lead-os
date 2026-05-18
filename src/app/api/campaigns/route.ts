import { NextRequest } from "next/server";
import { z } from "zod";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

export const dynamic = "force-dynamic";

const CampaignSchema = z.object({
  name: z.string().min(2),
  market: z.string().optional().nullable(),
  serviceCategory: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export async function GET() {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("lead_search_campaigns")
      .select("*, leads(count)")
      .order("created_at", { ascending: false })
      .limit(25);
    if (error) throw error;
    return Response.json({ campaigns: data });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Unknown error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = CampaignSchema.parse(await request.json());
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("lead_search_campaigns")
      .insert({
        name: body.name,
        market: body.market,
        service_category: body.serviceCategory,
        notes: body.notes,
        status: "draft",
      })
      .select("*")
      .single();
    if (error) throw error;
    return Response.json({ campaign: data }, { status: 201 });
  } catch (error) {
    const status = error instanceof z.ZodError ? 400 : 500;
    return Response.json({ error: error instanceof Error ? error.message : "Unknown error" }, { status });
  }
}
