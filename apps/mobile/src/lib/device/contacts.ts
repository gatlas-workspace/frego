/**
 * 5j2 "Từ danh bạ của bạn": quyền Danh bạ và đọc danh bạ TRÊN MÁY (expo-contacts, API `legacy`).
 * Dữ liệu danh bạ không gửi đi đâu, không lưu lại. Ghép danh bạ với tài khoản Frego cần máy chủ và đồng ý riêng
 * (câu P6, cột `consents.contacts` chưa có, M9) nên CHƯA làm: màn chỉ xin quyền và hiện danh sách bạn DEMO.
 */
import * as Contacts from 'expo-contacts/legacy';
import { deviceSupported, readAccess, type DeviceAccess } from './access';

export function contactsAccess(): Promise<DeviceAccess> {
  return readAccess(() => Contacts.getPermissionsAsync());
}

/** Hộp thoại xin quyền Danh bạ. Chỉ gọi khi người dùng bấm nút trên thẻ xin quyền. */
export function requestContactsAccess(): Promise<DeviceAccess> {
  return readAccess(() => Contacts.requestPermissionsAsync());
}

/**
 * Tên trong danh bạ trên máy, chỉ để hiển thị trên máy (chưa có màn dùng: chờ P6).
 * Chỉ đọc trường tên; không đọc số điện thoại, email.
 */
export async function readContactNames(limit = 200): Promise<string[]> {
  if (!deviceSupported || (await contactsAccess()) !== 'granted') return [];
  try {
    const { data } = await Contacts.getContactsAsync({ fields: [Contacts.Fields.Name], pageSize: limit, sort: Contacts.SortTypes.FirstName });
    return data.map((c) => c.name).filter((n): n is string => !!n);
  } catch {
    return [];
  }
}
