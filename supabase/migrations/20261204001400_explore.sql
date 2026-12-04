-- Frego · Khám phá (docs/plan.md › Khám phá, duyệt 04/12/2026):
--   1. Bảng pois: địa điểm công khai (nhập từ OpenStreetMap bằng supabase/scripts/import-osm-pois.mjs, ghi nguồn
--      © OpenStreetMap contributors) hoặc Frego tự thêm. Ai cũng đọc, chỉ quản trị ops ghi.
--   2. Bảng favorite_places: nơi người dùng thả tim. Chỉ chủ tài khoản đọc/thêm/xóa; doanh nghiệp, người khác không đọc.
--      Tổng lượt thích và danh sách người thích (tên đã che) chỉ qua RPC place_like_counts, place_likers.
--   3. consents: explore_tracking (đồng ý ghi ô khám phá trên máy), public_likes (hiện tên đã che khi thích địa điểm).
-- Bản JS tương ứng: packages/core/src/db/memory.ts (place_like_counts, place_likers) — sửa một bên phải sửa bên kia.
-- Cách dùng bảng: packages/core/src/services/explore.ts. Test: packages/core/test/explore.test.ts, supabase/tests/rls.test.sql.

-- ═════════════════════════════ 1. ĐỊA ĐIỂM (POI) ═════════════════════════════

create table public.pois (
  id text primary key,
  name text not null check (char_length(name) between 1 and 200),
  -- PoiKind trong packages/core/src/types.ts
  kind text not null default 'other'
    check (kind in ('cafe', 'food', 'park', 'museum', 'shop', 'station', 'culture', 'other')),
  address text not null default '',
  district text not null default '',
  lat double precision not null check (lat between -90 and 90),
  lng double precision not null check (lng between -180 and 180),
  -- Giờ mở cửa dạng OSM ("Mo-Su 07:00-22:00") hoặc rỗng
  opening_hours text not null default '',
  source text not null default 'frego' check (source in ('osm', 'frego')),
  -- "node/123", "way/456" khi nhập từ OSM; null khi Frego tự thêm (nhiều null không trùng nhau)
  osm_id text unique,
  check ((source = 'osm') = (osm_id is not null))
);
-- Bản đồ đọc theo khung nhìn: lat between … and lng between … (PostgREST gte/lte).
create index pois_lat_lng_idx on public.pois (lat, lng);

alter table public.pois enable row level security;
-- Khách, người dùng, doanh nghiệp đều đọc được (dữ liệu công khai). Chỉ quản trị ops sửa; trình nhập OSM dùng service_role.
create policy pois_read on public.pois for select using (true);
create policy pois_admin on public.pois for all
  using (public.is_admin('ops')) with check (public.is_admin('ops'));
revoke all on public.pois from public, anon, authenticated;
grant select on public.pois to anon, authenticated;
grant insert, update, delete on public.pois to authenticated;
grant select, insert, update, delete on public.pois to service_role;

-- ═════════════════════════════ 2. NƠI YÊU THÍCH ═════════════════════════════

create table public.favorite_places (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  -- "poi:<id>" | "biz:<businessId>" | "geo:lat,lng" (6 chữ số thập phân)
  place_ref text not null check (place_ref ~ '^(poi|biz|geo):.+' and char_length(place_ref) <= 200),
  -- Tên, địa chỉ, toạ độ chép lại để hiện được cả khi địa điểm gốc đổi
  name text not null default '' check (char_length(name) <= 200),
  address text not null default '' check (char_length(address) <= 500),
  kind text not null default 'other'
    check (kind in ('cafe', 'food', 'park', 'museum', 'shop', 'station', 'culture', 'other')),
  lat double precision not null check (lat between -90 and 90),
  lng double precision not null check (lng between -180 and 180),
  created_at timestamptz not null default now(),
  unique (user_id, place_ref)
);
create index favorite_places_ref_idx on public.favorite_places (place_ref, created_at desc);
create index favorite_places_user_idx on public.favorite_places (user_id, created_at desc);

alter table public.favorite_places enable row level security;
-- Chỉ chủ tài khoản đọc/thêm/xóa dòng của mình (không sửa: bỏ thích rồi thích lại). Không có chính sách cho doanh
-- nghiệp hay quản trị: nơi yêu thích là dữ liệu vị trí nhạy cảm, người khác chỉ thấy số tổng / tên đã che qua RPC.
-- Xóa tài khoản (delete_my_account → auth.users → profiles) xóa theo "on delete cascade".
create policy favorite_places_self_read on public.favorite_places for select
  using (user_id = auth.uid());
create policy favorite_places_self_insert on public.favorite_places for insert
  with check (user_id = auth.uid());
create policy favorite_places_self_delete on public.favorite_places for delete
  using (user_id = auth.uid());
revoke all on public.favorite_places from public, anon, authenticated;
grant select, insert, delete on public.favorite_places to authenticated;
grant select, insert, update, delete on public.favorite_places to service_role;

-- ═════════════════════════════ 3. ĐỒNG Ý (consents) ═════════════════════════════
-- Người dùng đọc/thêm/sửa dòng của mình qua chính sách consents_self có sẵn (20261122000200_rls.sql).

alter table public.consents add column explore_tracking boolean not null default false;
alter table public.consents add column public_likes boolean not null default false;

-- ═════════════════════════════ 4. RPC ═════════════════════════════
-- Tham số: một jsonb "args", khóa camelCase như app gửi (placeRefs, placeRef, limit). Kết quả đổi sang camelCase ở app.

-- Tổng lượt thích của tối đa 500 địa điểm / lần; bỏ địa điểm 0 lượt thích. Chỉ số tổng, không lộ ai thích.
create or replace function public.place_like_counts(args jsonb)
returns jsonb language sql stable security definer set search_path = public as $$
  with refs as (
    select r.ref
    from jsonb_array_elements_text(
      case when jsonb_typeof(args->'placeRefs') = 'array' then args->'placeRefs' else '[]'::jsonb end
    ) with ordinality as r(ref, ord)
    where r.ord <= 500
  )
  select coalesce(jsonb_agg(jsonb_build_object('place_ref', c.place_ref, 'count', c.n)), '[]'::jsonb)
  from (
    select f.place_ref, count(*)::int as n
    from favorite_places f
    where f.place_ref in (select ref from refs)
    group by f.place_ref
  ) c;
$$;

-- Danh sách người thích một địa điểm: count (tổng), liked_by_me (người đang đăng nhập đã thích), names (tên đã che
-- "Lan N." của người tự bật consents.public_likes, trừ chính mình, mới nhất trước, tối đa limit 0..50, mặc định 20),
-- others = count − số tên − (1 nếu liked_by_me). Không bao giờ trả id người dùng.
create or replace function public.place_likers(args jsonb)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  u uuid := auth.uid();
  v_ref text := coalesce(args->>'placeRef', '');
  v_limit int := 20;
  total int;
  mine boolean;
  shown text[];
begin
  if args ? 'limit' and jsonb_typeof(args->'limit') = 'number' then
    v_limit := greatest(0, least(floor((args->>'limit')::numeric), 50))::int;
  end if;
  select count(*)::int into total from favorite_places where place_ref = v_ref;
  mine := u is not null and exists (select 1 from favorite_places where place_ref = v_ref and user_id = u);
  select coalesce(array_agg(s.n order by s.created_at desc, s.id), '{}') into shown
  from (
    select public._mask_name(p.display_name) as n, f.created_at, f.id
    from favorite_places f
    join consents c on c.user_id = f.user_id and c.public_likes
    join profiles p on p.id = f.user_id
    where f.place_ref = v_ref and f.user_id is distinct from u
    order by f.created_at desc, f.id
    limit v_limit
  ) s;
  return jsonb_build_object(
    'count', total,
    'liked_by_me', mine,
    'names', to_jsonb(shown),
    'others', total - coalesce(array_length(shown, 1), 0) - case when mine then 1 else 0 end
  );
end $$;

-- ═════════════════════════════ Quyền gọi ═════════════════════════════
-- Bản đồ Khám phá mở cho khách chưa đăng nhập: cả hai RPC chỉ trả số tổng / tên đã che.

revoke all on function public.place_like_counts(jsonb), public.place_likers(jsonb) from public;
grant execute on function public.place_like_counts(jsonb), public.place_likers(jsonb) to anon, authenticated;
