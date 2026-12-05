// Hook đọc / xin quyền trên máy cho màn hình. Đọc lại khi app trở lại từ nền (người dùng vừa vào Cài đặt điện thoại).
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { useOnAppActive, type DeviceAccess } from './access';
import { contactsAccess, requestContactsAccess } from './contacts';
import { notificationAccess, requestNotificationAccess } from './notifications';

const accessKey = (kind: string) => ['device', 'access', kind] as const;

function useAccess(kind: string, read: () => Promise<DeviceAccess>, request: () => Promise<DeviceAccess>) {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: accessKey(kind), queryFn: read, staleTime: 0 });
  useOnAppActive(() => {
    qc.invalidateQueries({ queryKey: accessKey(kind) });
  });
  /** Hộp thoại xin quyền của hệ điều hành. Chỉ gọi sau thao tác của người dùng. */
  const ask = useCallback(async () => {
    const a = await request();
    qc.setQueryData(accessKey(kind), a);
    return a;
  }, [qc, kind, request]);
  return { access: q.data, ask };
}

/** Quyền thông báo (L6: Cài đặt thông báo, 4j). */
export function useNotificationAccess() {
  return useAccess('notifications', notificationAccess, requestNotificationAccess);
}

/** Quyền Danh bạ (5j2). */
export function useContactsAccess() {
  return useAccess('contacts', contactsAccess, requestContactsAccess);
}
