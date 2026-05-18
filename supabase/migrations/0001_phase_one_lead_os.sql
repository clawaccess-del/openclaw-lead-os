create extension if not exists "pgcrypto";

create table if not exists public.lead_search_campaigns (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  market text,
  service_category text,
  status text not null default 'draft' check (status in ('draft','running','completed','failed','paused')),
  query_plan jsonb not null default '[]'::jsonb,
  total_found integer not null default 0,
  total_new integer not null default 0,
  total_duplicates integer not null default 0,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  completed_at timestamptz
);

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid references public.lead_search_campaigns(id) on delete set null,
  source_query text,
  google_place_id text,
  business_name text not null,
  business_name_normalized text,
  website_url text,
  domain text,
  phone text,
  phone_normalized text,
  address text,
  city text,
  state text,
  country text default 'US',
  rating numeric(3,2),
  review_count integer,
  business_status text,
  categories text[] not null default '{}',
  dedupe_key text,
  status text not null default 'new' check (status in ('new','enrichment_queued','enriched','review_ready','approved','rejected','do_not_contact','sent_to_outreach')),
  do_not_contact boolean not null default false,
  raw_google_data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists leads_google_place_id_unique on public.leads (google_place_id) where google_place_id is not null;
create unique index if not exists leads_domain_unique on public.leads (domain) where domain is not null;
create unique index if not exists leads_phone_normalized_unique on public.leads (phone_normalized) where phone_normalized is not null;
create unique index if not exists leads_name_city_state_unique on public.leads (business_name_normalized, city, state) where business_name_normalized is not null and city is not null and state is not null;
create index if not exists leads_campaign_id_idx on public.leads (campaign_id);
create index if not exists leads_status_idx on public.leads (status);
create index if not exists leads_city_state_idx on public.leads (city, state);

create table if not exists public.lead_enrichment (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id) on delete cascade,
  crawl_status text not null default 'pending',
  homepage_url text,
  crawled_pages jsonb not null default '[]'::jsonb,
  extracted_signals jsonb not null default '{}'::jsonb,
  seo_gaps jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.lead_scores (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id) on delete cascade,
  website_quality integer,
  service_clarity integer,
  service_area_targeting integer,
  local_seo_opportunity integer,
  content_quality integer,
  conversion_quality integer,
  schema_usage integer,
  total_score integer,
  recommendations jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.outreach_assets (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id) on delete cascade,
  first_line text,
  pitch_angle text,
  email_sequence jsonb not null default '[]'::jsonb,
  call_opener text,
  voicemail_script text,
  follow_up_message text,
  review_status text not null default 'draft' check (review_status in ('draft','needs_review','approved','rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.outreach_status (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id) on delete cascade,
  provider text check (provider in ('smartlead','instantly','manual','twilio')),
  provider_lead_id text,
  provider_campaign_id text,
  status text not null default 'not_started',
  last_synced_at timestamptz,
  reply_received_at timestamptz,
  bounced_at timestamptz,
  unsubscribed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.lead_activity (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid references public.leads(id) on delete cascade,
  campaign_id uuid references public.lead_search_campaigns(id) on delete set null,
  activity_type text not null,
  summary text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists set_campaigns_updated_at on public.lead_search_campaigns;
create trigger set_campaigns_updated_at before update on public.lead_search_campaigns for each row execute function public.set_updated_at();

drop trigger if exists set_leads_updated_at on public.leads;
create trigger set_leads_updated_at before update on public.leads for each row execute function public.set_updated_at();

drop trigger if exists set_enrichment_updated_at on public.lead_enrichment;
create trigger set_enrichment_updated_at before update on public.lead_enrichment for each row execute function public.set_updated_at();

drop trigger if exists set_assets_updated_at on public.outreach_assets;
create trigger set_assets_updated_at before update on public.outreach_assets for each row execute function public.set_updated_at();

drop trigger if exists set_outreach_status_updated_at on public.outreach_status;
create trigger set_outreach_status_updated_at before update on public.outreach_status for each row execute function public.set_updated_at();
