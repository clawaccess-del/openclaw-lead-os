import { LeadFinderForm } from "@/components/LeadFinderForm";

const features = [
  "Google Places text search and details pull",
  "Supabase campaign and lead storage",
  "Deduplication by Place ID, domain, phone, then name + market",
  "Activity log entries for created and duplicate leads",
];

const tables = [
  "lead_search_campaigns",
  "leads",
  "lead_activity",
  "lead_enrichment",
  "lead_scores",
  "outreach_assets",
  "outreach_status",
];

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <section className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-6 py-10 md:py-16">
        <div className="grid items-center gap-10 lg:grid-cols-[1fr_460px]">
          <div>
            <p className="mb-4 inline-flex rounded-full border border-cyan-300/40 bg-cyan-300/10 px-4 py-2 text-sm font-medium text-cyan-200">
              OpenClaw Lead OS · Phase 1
            </p>
            <h1 className="max-w-4xl text-4xl font-bold tracking-tight text-white md:text-6xl">
              A lead finder foundation for local-business growth campaigns.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">
              Search a market, pull qualified business records from Google Places, normalize the data, and store clean leads in Supabase without creating duplicate records.
            </p>
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {features.map((feature) => (
                <div key={feature} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 text-sm text-slate-200">
                  {feature}
                </div>
              ))}
            </div>
          </div>
          <LeadFinderForm />
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="rounded-3xl border border-slate-800 bg-slate-900/50 p-6">
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-cyan-200">Workflow</p>
            <ol className="mt-5 space-y-4 text-sm text-slate-300">
              <li>1. Create or select a search campaign.</li>
              <li>2. Generate search queries or provide your own.</li>
              <li>3. Pull Places results and details for each business.</li>
              <li>4. Normalize website, phone, name, city, and state.</li>
              <li>5. Save only new leads and log duplicates.</li>
            </ol>
          </div>
          <div className="rounded-3xl border border-slate-800 bg-slate-900/50 p-6 lg:col-span-2">
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-cyan-200">Database foundation</p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {tables.map((table) => (
                <div key={table} className="rounded-2xl bg-slate-950 p-4 font-mono text-sm text-slate-200">
                  {table}
                </div>
              ))}
            </div>
            <p className="mt-5 text-sm leading-6 text-slate-400">
              Phase-one routes are ready for real credentials. Later phases can attach crawler, scoring, review, and outreach systems to the same schema without reworking the ingestion layer.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
