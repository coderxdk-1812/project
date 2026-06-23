-- ============================================================
-- Lumière – Luxury Hair Accessories
-- Initial Schema Migration
-- ============================================================

-- Enable UUID generation
create extension if not exists "pgcrypto";

-- ============================================================
-- TABLES
-- ============================================================

-- Categories
create table if not exists public.categories (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  slug          text not null unique,
  description   text,
  display_order integer not null default 0,
  is_active     boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- Products
create table if not exists public.products (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  slug          text not null unique,
  description   text,
  price         numeric(10, 2) not null default 0,
  category_id   uuid references public.categories(id) on delete set null,
  is_active     boolean not null default true,
  display_order integer not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- Product Variants (colour variants)
create table if not exists public.product_variants (
  id            uuid primary key default gen_random_uuid(),
  product_id    uuid not null references public.products(id) on delete cascade,
  colour_name   text not null,
  colour_hex    text,
  stock         integer not null default 0 check (stock >= 0),
  is_active     boolean not null default true,
  display_order integer not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- Product Images
create table if not exists public.product_images (
  id            uuid primary key default gen_random_uuid(),
  product_id    uuid not null references public.products(id) on delete cascade,
  variant_id    uuid references public.product_variants(id) on delete cascade,
  storage_path  text not null,
  public_url    text not null,
  alt_text      text,
  is_primary    boolean not null default false,
  display_order integer not null default 0,
  created_at    timestamptz not null default now()
);

-- Site Settings (key-value store)
create table if not exists public.site_settings (
  id          uuid primary key default gen_random_uuid(),
  key         text not null unique,
  value       text,
  description text,
  updated_at  timestamptz not null default now()
);

-- ============================================================
-- INDEXES
-- ============================================================

create index if not exists idx_products_category_id    on public.products(category_id);
create index if not exists idx_products_is_active      on public.products(is_active);
create index if not exists idx_products_display_order  on public.products(display_order);
create index if not exists idx_products_slug           on public.products(slug);

create index if not exists idx_variants_product_id     on public.product_variants(product_id);
create index if not exists idx_variants_is_active      on public.product_variants(is_active);

create index if not exists idx_images_product_id       on public.product_images(product_id);
create index if not exists idx_images_variant_id       on public.product_images(variant_id);
create index if not exists idx_images_is_primary       on public.product_images(is_primary);

create index if not exists idx_categories_slug         on public.categories(slug);
create index if not exists idx_categories_is_active    on public.categories(is_active);

create index if not exists idx_settings_key            on public.site_settings(key);

-- ============================================================
-- UPDATED_AT TRIGGERS
-- ============================================================

create or replace function public.handle_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_categories_updated_at    on public.categories;
drop trigger if exists set_products_updated_at      on public.products;
drop trigger if exists set_variants_updated_at      on public.product_variants;
drop trigger if exists set_site_settings_updated_at on public.site_settings;

create trigger set_categories_updated_at
  before update on public.categories
  for each row execute function public.handle_updated_at();

create trigger set_products_updated_at
  before update on public.products
  for each row execute function public.handle_updated_at();

create trigger set_variants_updated_at
  before update on public.product_variants
  for each row execute function public.handle_updated_at();

create trigger set_site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.handle_updated_at();

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

alter table public.categories      enable row level security;
alter table public.products        enable row level security;
alter table public.product_variants enable row level security;
alter table public.product_images  enable row level security;
alter table public.site_settings   enable row level security;

-- ── Public read policies ─────────────────────────────────────

-- Anyone can read active categories
create policy "public_read_active_categories"
  on public.categories for select
  using (is_active = true);

-- Anyone can read active products
create policy "public_read_active_products"
  on public.products for select
  using (is_active = true);

-- Anyone can read variants of active products
create policy "public_read_active_variants"
  on public.product_variants for select
  using (
    exists (
      select 1 from public.products p
      where p.id = product_id and p.is_active = true
    )
  );

-- Anyone can read product images
create policy "public_read_product_images"
  on public.product_images for select
  using (true);

-- Anyone can read site settings
create policy "public_read_site_settings"
  on public.site_settings for select
  using (true);

-- ── Authenticated admin policies ────────────────────────────

-- Authenticated users can do everything on categories
create policy "auth_all_categories"
  on public.categories for all
  to authenticated
  using (true)
  with check (true);

-- Authenticated users can do everything on products
create policy "auth_all_products"
  on public.products for all
  to authenticated
  using (true)
  with check (true);

-- Authenticated users can do everything on variants
create policy "auth_all_variants"
  on public.product_variants for all
  to authenticated
  using (true)
  with check (true);

-- Authenticated users can do everything on images
create policy "auth_all_images"
  on public.product_images for all
  to authenticated
  using (true)
  with check (true);

-- Authenticated users can do everything on settings
create policy "auth_all_settings"
  on public.site_settings for all
  to authenticated
  using (true)
  with check (true);

-- ============================================================
-- STORAGE BUCKET & POLICIES
-- ============================================================

-- Create the product-images bucket (public)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  5242880,  -- 5 MB
  array['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update set
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];

-- Public can view images
create policy "public_read_product_images_storage"
  on storage.objects for select
  using (bucket_id = 'product-images');

-- Authenticated users can upload images
create policy "auth_upload_product_images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'product-images');

-- Authenticated users can update images
create policy "auth_update_product_images"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'product-images');

-- Authenticated users can delete images
create policy "auth_delete_product_images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'product-images');

-- ============================================================
-- SEED DATA – Default Site Settings
-- ============================================================

insert into public.site_settings (key, value, description) values
  ('brand_name',      'Lumière',                                                        'Brand name displayed in header and footer'),
  ('hero_tagline',    'Adorn Yourself in Gold',                                         'Large hero heading on homepage'),
  ('hero_subtitle',   'Handcrafted luxury hair accessories for the modern woman',        'Subtitle text beneath hero heading'),
  ('instagram_username', 'luxehairaccessories',                                         'Instagram username without @'),
  ('instagram_url',   'https://instagram.com/luxehairaccessories',                      'Full Instagram profile URL'),
  ('contact_email',   '',                                                                'Contact email shown in footer'),
  ('contact_phone',   '',                                                                'Contact phone shown in footer')
on conflict (key) do nothing;

-- ============================================================
-- SEED DATA – Categories
-- ============================================================

insert into public.categories (name, slug, description, display_order, is_active) values
  ('Hair Clips', 'hair-clips', 'Luxury floral hair clips with gold detailing', 1, true)
on conflict (slug) do nothing;

-- ============================================================
-- SEED DATA – Products & Variants
-- ============================================================

do $$
declare
  v_category_id uuid;
  v_aurora_id   uuid;
  v_plumeria_id uuid;
  v_crystal_id  uuid;
begin

  select id into v_category_id from public.categories where slug = 'hair-clips';

  -- ── Aurora Bloom Collection ──────────────────────────────
  insert into public.products (name, slug, description, price, category_id, is_active, display_order)
  values (
    'Aurora Bloom Collection',
    'aurora-bloom-collection',
    'Elegant floral clips featuring gold veined detailing.',
    150,
    v_category_id,
    true,
    1
  )
  on conflict (slug) do nothing
  returning id into v_aurora_id;

  if v_aurora_id is not null then
    insert into public.product_variants (product_id, colour_name, colour_hex, stock, is_active, display_order) values
      (v_aurora_id, 'Ivory Gold',      '#F5EDD0', 2, true, 1),
      (v_aurora_id, 'Blush Gold',      '#F2C4B0', 2, true, 2),
      (v_aurora_id, 'Mist Blue Gold',  '#B8C8D8', 2, true, 3),
      (v_aurora_id, 'Pearl White Gold','#F0EDE6', 2, true, 4);
  end if;

  -- ── Plumeria Luxe Clip ───────────────────────────────────
  insert into public.products (name, slug, description, price, category_id, is_active, display_order)
  values (
    'Plumeria Luxe Clip',
    'plumeria-luxe-clip',
    'Premium tropical-inspired floral clip featuring a soft yellow centre.',
    180,
    v_category_id,
    true,
    2
  )
  on conflict (slug) do nothing
  returning id into v_plumeria_id;

  if v_plumeria_id is not null then
    insert into public.product_variants (product_id, colour_name, colour_hex, stock, is_active, display_order) values
      (v_plumeria_id, 'Classic White', '#FDFCF8', 3, true, 1);
  end if;

  -- ── Crystal Bloom Collection ─────────────────────────────
  insert into public.products (name, slug, description, price, category_id, is_active, display_order)
  values (
    'Crystal Bloom Collection',
    'crystal-bloom-collection',
    'Minimal transparent floral clips with a modern glass-inspired aesthetic.',
    200,
    v_category_id,
    true,
    3
  )
  on conflict (slug) do nothing
  returning id into v_crystal_id;

  if v_crystal_id is not null then
    insert into public.product_variants (product_id, colour_name, colour_hex, stock, is_active, display_order) values
      (v_crystal_id, 'Crystal Clear', '#E8F4F8', 0, true, 1),
      (v_crystal_id, 'Rose Crystal',  '#F4D4D8', 0, true, 2),
      (v_crystal_id, 'Peach Crystal', '#F4DCC8', 0, true, 3);
  end if;

end $$;
