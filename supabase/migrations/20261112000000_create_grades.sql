-- Migration: Create grades table
create table if not exists public.grades (
  id text primary key,
  brand text not null,
  origin text not null,
  category text not null,
  sub_category text not null,
  grade text not null,
  application text not null,
  mfi text not null,
  density text not null,
  flow_property_type text not null default 'MFR',
  packaging text not null default '25 kg PE bags',
  payment_terms text not null default 'LC 30-90 days / TT on commercial terms',
  availability text not null default 'Available on request',
  status text not null default 'Pending' check (status in ('Verified', 'Pending')),
  tds_status text not null default 'request' check (tds_status in ('available', 'request', 'pending')),
  tds_url text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.grades add column if not exists flow_property_type text not null default 'MFR';
alter table public.grades add column if not exists packaging text not null default '25 kg PE bags';
alter table public.grades add column if not exists payment_terms text not null default 'LC 30-90 days / TT on commercial terms';
alter table public.grades add column if not exists tds_status text not null default 'request';
alter table public.grades add column if not exists va_content text;
alter table public.grades add column if not exists impact_strength text;
alter table public.grades add column if not exists flexural_modulus text;
alter table public.grades add column if not exists acetaldehyde text;
alter table public.grades add column if not exists colour text;
alter table public.grades add column if not exists carrier_resin text;
alter table public.grades add column if not exists additive_concentration text;
alter table public.grades add column if not exists recommended_dosage text;

create index if not exists grades_brand_idx on public.grades (lower(brand));
create index if not exists grades_category_idx on public.grades (lower(category));
create index if not exists grades_grade_idx on public.grades (lower(grade));

-- Optional update trigger
drop trigger if exists grades_set_updated_at on public.grades;
create trigger grades_set_updated_at
before update on public.grades
for each row execute function public.set_updated_at();
