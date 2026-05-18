"use client";

import { useState } from "react";

type RunResult = {
  campaignId: string;
  summary: { searched: number; created: number; duplicates: number };
};

export function LeadFinderForm() {
  const [market, setMarket] = useState("Columbia, SC");
  const [serviceCategory, setServiceCategory] = useState("roofing contractors");
  const [queries, setQueries] = useState("");
  const [maxResultsPerQuery, setMaxResultsPerQuery] = useState(5);
  const [result, setResult] = useState<RunResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function runFinder() {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const customQueries = queries
        .split("\n")
        .map((query) => query.trim())
        .filter(Boolean);
      const response = await fetch("/api/lead-finder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          market,
          serviceCategory,
          maxResultsPerQuery,
          queries: customQueries.length ? customQueries : undefined,
        }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Lead finder failed");
      setResult(body);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-950/80 p-6 shadow-2xl shadow-cyan-950/30">
      <div className="grid gap-4 md:grid-cols-2">
        <label className="space-y-2">
          <span className="text-sm font-medium text-slate-300">Market</span>
          <input
            value={market}
            onChange={(event) => setMarket(event.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none ring-cyan-400 transition focus:ring-2"
            placeholder="Columbia, SC"
          />
        </label>
        <label className="space-y-2">
          <span className="text-sm font-medium text-slate-300">Service category</span>
          <input
            value={serviceCategory}
            onChange={(event) => setServiceCategory(event.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none ring-cyan-400 transition focus:ring-2"
            placeholder="roofing contractors"
          />
        </label>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-[1fr_180px]">
        <label className="space-y-2">
          <span className="text-sm font-medium text-slate-300">Optional custom queries, one per line</span>
          <textarea
            value={queries}
            onChange={(event) => setQueries(event.target.value)}
            className="min-h-28 w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none ring-cyan-400 transition focus:ring-2"
            placeholder="Leave blank to generate standard Places searches"
          />
        </label>
        <label className="space-y-2">
          <span className="text-sm font-medium text-slate-300">Max per query</span>
          <input
            type="number"
            min={1}
            max={20}
            value={maxResultsPerQuery}
            onChange={(event) => setMaxResultsPerQuery(Number(event.target.value))}
            className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none ring-cyan-400 transition focus:ring-2"
          />
          <p className="text-xs text-slate-500">Keep this low while validating API keys.</p>
        </label>
      </div>

      <button
        type="button"
        onClick={runFinder}
        disabled={loading}
        className="mt-5 rounded-xl bg-cyan-300 px-5 py-3 font-semibold text-slate-950 transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Searching Google Places…" : "Run phase-one lead finder"}
      </button>

      {error && <p className="mt-4 rounded-xl border border-red-500/40 bg-red-950/40 p-3 text-sm text-red-200">{error}</p>}
      {result && (
        <div className="mt-4 rounded-xl border border-emerald-500/40 bg-emerald-950/30 p-4 text-sm text-emerald-100">
          <p className="font-semibold">Campaign created: {result.campaignId}</p>
          <p className="mt-1">Searched {result.summary.searched} listings · created {result.summary.created} new leads · skipped {result.summary.duplicates} duplicates.</p>
        </div>
      )}
    </div>
  );
}
