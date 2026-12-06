-- Frego · Sửa RPC record_ad_view (docs/plan.md › Kế hoạch: sửa CI bước SQL của PR #1, duyệt 06/12/2026).
-- Bản cũ (20261127000800_ad_banners.sql) khai báo biến tên "code", trùng cột user_vouchers.code, nên với mã
-- quán dạng "uv:" câu select báo lỗi 42702 (column reference "code" is ambiguous). Chỉ đổi tên biến thành v_item;
-- hành vi giữ nguyên. Bản JS tương ứng: packages/core/src/db/memory.ts (record_ad_view), không có lỗi này.

create or replace function public.record_ad_view(args jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  u uuid := public._require_user();
  t trips;
  v_item jsonb;
  cid text;
begin
  select * into t from trips where id = args->>'tripId' and user_id = u for update;
  if not found then raise exception 'Không tìm thấy chuyến' using errcode = '42501'; end if;
  if t.ad_viewed_at is not null then return jsonb_build_object('counted', false, 'campaignId', null); end if;

  -- Mã đã gắn cho đúng hãng người dùng chọn, của quán tài trợ.
  select item into v_item from jsonb_array_elements(t.attached) item
  where item->>'service' = t.chosen_service and item->>'source' = 'sponsor'
  limit 1;
  if v_item is null then return jsonb_build_object('counted', false, 'campaignId', null); end if;

  if v_item->>'refId' like 'uv:%' then
    select campaign_id into cid from user_vouchers where id = substr(v_item->>'refId', 4) and user_id = u;
  elsif v_item->>'refId' like 'cp:%' then
    cid := substr(v_item->>'refId', 4);
  end if;
  if cid is null or not exists (select 1 from campaigns where id = cid) then
    return jsonb_build_object('counted', false, 'campaignId', null);
  end if;

  update campaigns set ad_view_count = ad_view_count + 1 where id = cid;
  update trips set ad_viewed_at = now() where id = t.id;
  return jsonb_build_object('counted', true, 'campaignId', cid);
end $$;

grant execute on function public.record_ad_view(jsonb) to authenticated;
