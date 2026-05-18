# OpenClaw Lead OS

Phase-one build for a local business lead generation system.

## Phase 1 included

- Next.js + TypeScript + Tailwind app shell
- Google Places lead finder endpoint
- Supabase Postgres migration with required SOP tables
- Deduplication order:
  1. Google Place ID
  2. Website domain
  3. Phone number
  4. Normalized business name + city/state
- Campaign and lead list API routes
- Admin dashboard landing page with a lead finder form

## Setup

1. Create a Supabase project.
2. Run `supabase/migrations/0001_phase_one_lead_os.sql` in Supabase SQL editor or via Supabase CLI.
3. Copy `.env.example` to `.env.local` and set:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `GOOGLE_PLACES_API_KEY`
4. Install and run:

```bash
npm install
npm run dev
```

## API

### `POST /api/lead-finder`

```json
{
  "market": "Columbia, SC",
  "serviceCategory": "roofing contractors",
  "maxResultsPerQuery": 5
}
```

Optional custom queries:

```json
{
  "market": "Columbia, SC",
  "serviceCategory": "roofing contractors",
  "queries": ["roof repair Columbia SC", "commercial roofing Columbia SC"],
  "maxResultsPerQuery": 10
}
```

## Next phases

- Phase 2: website crawler + AI enrichment/scoring
- Phase 3: outreach asset generation + human review queue
- Phase 4: Smartlead/Instantly integrations
- Phase 5: AI-assisted calling workflow and optional Twilio click-to-call
