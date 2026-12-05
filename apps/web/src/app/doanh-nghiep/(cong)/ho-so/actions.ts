'use server';
import { revalidatePath } from 'next/cache';
import { parseBizOpenHours, type BusinessMember } from '@frego/core';
import { bizService } from '@/lib/server/data';
import { failState, okState } from '@/app/doanh-nghiep/_lib/fail';
import { formValues, type FormState } from '@/app/doanh-nghiep/_lib/form-state';

/** "Lưu thay đổi" ở Hồ sơ cửa hàng: chỉ các cột hồ sơ thành viên được sửa (xem BIZ_PROFILE_FIELDS). */
export async function saveProfileAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const v = formValues(fd);
  // Giờ mở cửa (bộ sửa giờ gửi gio.<dòng>.open|close|closed). Sai thì báo lỗi theo dòng, chưa lưu gì.
  const hours = parseBizOpenHours(v, 'gio');
  const hourErrors = Object.entries(hours.errors);
  if (hourErrors.length) {
    return {
      status: 'error',
      message: 'Kiểm tra lại giờ mở cửa.',
      fieldErrors: Object.fromEntries(hourErrors.map(([k, msg]) => [`gio.${k}`, msg ?? ''])),
      at: Date.now(),
    };
  }
  try {
    const { svc } = await bizService();
    // Logo mới (ô chọn ảnh gửi kèm form với name="logo"); không chọn ảnh thì trình duyệt gửi tệp rỗng.
    const logo = fd.get('logo');
    let logoSaved = false;
    if (logo && typeof logo === 'object' && 'arrayBuffer' in logo && logo.size > 0) {
      await svc.updateLogo({ bytes: new Uint8Array(await logo.arrayBuffer()), contentType: logo.type, name: logo.name });
      logoSaved = true;
    }
    // Ngành: ô chọn 6 ngành chỉ để xem (đổi ngành thì đổi loại trên bản đồ là lệnh tin cậy G14), không gửi industry.
    const { message } = await svc.updateProfile({
      name: v.name ?? '',
      address: v.address ?? '',
      ...(v.landmark !== undefined ? { landmark: v.landmark.trim().replace(/\s+/g, ' ').slice(0, 60) } : {}),
      ...(hours.openHours ? { openHours: hours.openHours } : {}),
      invoiceName: (v.invoiceName ?? '').trim(),
      invoiceEmail: v.invoiceEmail ?? '',
      notifyPrefs: { review: v.notifyReview === 'on', lowBalance: v.notifyLowBalance === 'on', weekly: v.notifyWeekly === 'on' },
    });
    revalidatePath('/doanh-nghiep', 'layout');
    return okState(logoSaved ? `Đã đổi logo. ${message}` : message);
  } catch (e) {
    return failState(e);
  }
}

/** Mời thành viên theo email. */
export async function inviteMemberAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const role: BusinessMember['role'] = fd.get('role') === 'owner' ? 'owner' : 'accountant';
  try {
    const { svc } = await bizService();
    const { message } = await svc.inviteMember(String(fd.get('email') ?? ''), role);
    revalidatePath('/doanh-nghiep/ho-so');
    return okState(message);
  } catch (e) {
    return failState(e);
  }
}

/** Xóa thành viên (chủ cửa hàng; không tự xóa mình, không xóa chủ cuối cùng). */
export async function removeMemberAction(memberId: string): Promise<FormState> {
  try {
    const { svc } = await bizService();
    const { message } = await svc.removeMember(memberId);
    revalidatePath('/doanh-nghiep/ho-so');
    return okState(message);
  } catch (e) {
    return failState(e);
  }
}

/**
 * "Lưu ghim" ở khối Vị trí trên bản đồ: lưu toạ độ (cột lat, lng; chủ cửa hàng). Đổi ghim thì chiến dịch đang chạy chờ
 * Frego duyệt lại (DEMO: updateProfile; Supabase: trigger businesses_address_guard).
 */
export async function savePinAction(lat: number, lng: number): Promise<FormState> {
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < 10.3 || lat > 11.2 || lng < 106.3 || lng > 107.1) {
    return { status: 'error', message: 'Ghim đang nằm ngoài TP.HCM. Kéo bản đồ về đúng cửa hàng.', at: Date.now() };
  }
  try {
    const { svc } = await bizService();
    const { rereview } = await svc.updateProfile({ lat: Number(lat.toFixed(6)), lng: Number(lng.toFixed(6)) });
    revalidatePath('/doanh-nghiep', 'layout');
    return {
      ...okState(rereview ? `Đã lưu ghim mới. ${rereview} chiến dịch đang chạy chờ Frego duyệt lại.` : 'Đã lưu ghim mới.'),
      data: { rereview },
    };
  } catch (e) {
    return failState(e, 'Chưa lưu được ghim. Thử lại sau ít phút.');
  }
}
