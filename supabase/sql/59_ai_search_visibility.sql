-- AI/search visibility and first-party referral analytics
-- Prices remain private until an administrator explicitly enables is_public.

begin;

alter table public.prices
  add column if not exists is_public boolean not null default false;

drop policy if exists "public_read_published_prices" on public.prices;
create policy "public_read_published_prices"
on public.prices
for select
to anon, authenticated
using (
  is_public = true
  and exists (
    select 1
    from public.products
    where public.products.id = public.prices.product_id
      and public.products.is_active = true
  )
);

grant select on table public.prices to anon, authenticated;

create table if not exists public.analytics_sources (
  source text not null,
  path text not null,
  total_views bigint not null default 0,
  unique_visitors bigint not null default 0,
  last_viewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (source, path),
  constraint analytics_sources_source_check
    check (source in ('chatgpt', 'google', 'bing', 'direct', 'referral'))
);

create table if not exists public.analytics_source_visitors (
  source text not null,
  path text not null,
  visitor_hash text not null,
  views bigint not null default 1,
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  primary key (source, path, visitor_hash),
  foreign key (source, path)
    references public.analytics_sources(source, path)
    on delete cascade
);

alter table public.analytics_sources enable row level security;
alter table public.analytics_source_visitors enable row level security;

drop policy if exists "public_read_analytics_sources" on public.analytics_sources;
create policy "public_read_analytics_sources"
on public.analytics_sources
for select
to anon, authenticated
using (true);

grant select on table public.analytics_sources to anon, authenticated;
revoke all on table public.analytics_source_visitors from anon, authenticated;

drop function if exists public.record_page_view(text, text, text);

create function public.record_page_view(
  p_path text,
  p_page_title text default null,
  p_visitor_hash text default null,
  p_source text default 'direct'
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  clean_path text;
  clean_title text;
  clean_visitor text;
  clean_source text;
  blog_slug text;
  page_total bigint;
  page_unique bigint;
  blog_total bigint;
  blog_unique bigint;
  source_total bigint;
  source_unique bigint;
begin
  clean_path := nullif(split_part(coalesce(p_path, ''), '?', 1), '');
  clean_title := nullif(left(coalesce(p_page_title, ''), 240), '');
  clean_visitor := nullif(left(coalesce(p_visitor_hash, ''), 160), '');
  clean_source := lower(nullif(left(coalesce(p_source, ''), 32), ''));

  if clean_path is null or clean_path !~ '^/' then
    clean_path := '/';
  end if;

  if clean_source is null or clean_source not in ('chatgpt', 'google', 'bing', 'direct', 'referral') then
    clean_source := 'direct';
  end if;

  insert into public.analytics_pages (path, page_title, total_views, unique_visitors, last_viewed_at, updated_at)
  values (clean_path, clean_title, 1, 0, now(), now())
  on conflict (path) do update
  set total_views = public.analytics_pages.total_views + 1,
      page_title = coalesce(excluded.page_title, public.analytics_pages.page_title),
      last_viewed_at = now(),
      updated_at = now();

  if clean_visitor is not null then
    insert into public.analytics_page_visitors (path, visitor_hash, views, first_seen_at, last_seen_at)
    values (clean_path, clean_visitor, 1, now(), now())
    on conflict (path, visitor_hash) do update
    set views = public.analytics_page_visitors.views + 1,
        last_seen_at = now();

    if not exists (
      select 1 from public.analytics_page_visitors
      where path = clean_path and visitor_hash = clean_visitor and views > 1
    ) then
      update public.analytics_pages
      set unique_visitors = unique_visitors + 1, updated_at = now()
      where path = clean_path;
    end if;
  end if;

  insert into public.analytics_sources (source, path, total_views, unique_visitors, last_viewed_at, updated_at)
  values (clean_source, clean_path, 1, 0, now(), now())
  on conflict (source, path) do update
  set total_views = public.analytics_sources.total_views + 1,
      last_viewed_at = now(),
      updated_at = now();

  if clean_visitor is not null then
    insert into public.analytics_source_visitors (source, path, visitor_hash, views, first_seen_at, last_seen_at)
    values (clean_source, clean_path, clean_visitor, 1, now(), now())
    on conflict (source, path, visitor_hash) do update
    set views = public.analytics_source_visitors.views + 1,
        last_seen_at = now();

    if not exists (
      select 1 from public.analytics_source_visitors
      where source = clean_source and path = clean_path
        and visitor_hash = clean_visitor and views > 1
    ) then
      update public.analytics_sources
      set unique_visitors = unique_visitors + 1, updated_at = now()
      where source = clean_source and path = clean_path;
    end if;
  end if;

  if clean_path ~ '^/blog/[^/]+/?$' then
    blog_slug := split_part(clean_path, '/', 3);

    insert into public.blog_views (slug, total_views, unique_visitors, last_viewed_at, updated_at)
    values (blog_slug, 1, 0, now(), now())
    on conflict (slug) do update
    set total_views = public.blog_views.total_views + 1,
        last_viewed_at = now(), updated_at = now();

    if clean_visitor is not null then
      insert into public.blog_viewers (slug, visitor_hash, views, first_seen_at, last_seen_at)
      values (blog_slug, clean_visitor, 1, now(), now())
      on conflict (slug, visitor_hash) do update
      set views = public.blog_viewers.views + 1, last_seen_at = now();

      if not exists (
        select 1 from public.blog_viewers
        where slug = blog_slug and visitor_hash = clean_visitor and views > 1
      ) then
        update public.blog_views
        set unique_visitors = unique_visitors + 1, updated_at = now()
        where slug = blog_slug;
      end if;
    end if;
  end if;

  select total_views, unique_visitors into page_total, page_unique
  from public.analytics_pages where path = clean_path;

  select total_views, unique_visitors into source_total, source_unique
  from public.analytics_sources where source = clean_source and path = clean_path;

  if blog_slug is not null then
    select total_views, unique_visitors into blog_total, blog_unique
    from public.blog_views where slug = blog_slug;
  end if;

  return jsonb_build_object(
    'path', clean_path,
    'source', clean_source,
    'pageViews', coalesce(page_total, 0),
    'pageVisitors', coalesce(page_unique, 0),
    'sourceViews', coalesce(source_total, 0),
    'sourceVisitors', coalesce(source_unique, 0),
    'blogSlug', blog_slug,
    'blogViews', coalesce(blog_total, 0),
    'blogVisitors', coalesce(blog_unique, 0)
  );
end;
$$;

revoke all on function public.record_page_view(text, text, text, text) from public;
grant execute on function public.record_page_view(text, text, text, text) to anon, authenticated;

create index if not exists analytics_sources_source_views_idx
  on public.analytics_sources (source, total_views desc);
create index if not exists analytics_sources_last_viewed_idx
  on public.analytics_sources (last_viewed_at desc);

commit;
