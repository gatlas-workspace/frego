'use client';

// Ví dụ có trạng thái cho bảng thành phần: Tabs / Segmented / Toggle có điều khiển, khung trượt, và các thành phần đợt 0w.
import { useState } from 'react';
import {
  Button,
  Callout,
  Checklist,
  ChoiceGroup,
  DayChips,
  Dialog,
  Drawer,
  FieldGrid,
  Input,
  OpenHoursEditor,
  OPEN_HOURS_ROWS,
  PinMap,
  Segmented,
  Sheet,
  Tabs,
  Toggle,
  isChecklistComplete,
  weekdaysText,
  type ChecklistItem,
  type IsoWeekday,
  type OpenHoursRow,
} from '@/components/web';

export function TabsDemo() {
  const [view, setView] = useState('all');
  return (
    <Tabs
      label="Chế độ xem"
      toolbar
      active={view}
      onChange={setView}
      items={[
        { key: 'all', label: 'Tất cả', count: 4, icon: 'table' },
        { key: 'run', label: 'Đang chạy', count: 1 },
        { key: 'wait', label: 'Chờ duyệt', count: 1 },
        { key: 'end', label: 'Đã kết thúc', count: 1 },
      ]}
    />
  );
}

export function SegmentedDemo() {
  const [r, setR] = useState('500');
  return (
    <div className="w-80">
      <Segmented
        name="ban-kinh-demo"
        label="Bán kính"
        value={r}
        onChange={setR}
        items={[
          { value: '300', label: '300 m' },
          { value: '500', label: '500 m' },
          { value: '800', label: '800 m' },
          { value: '1000', label: '1 km' },
        ]}
      />
    </div>
  );
}

export function ToggleDemo() {
  const [on, setOn] = useState(true);
  return (
    <span className="flex items-center gap-3">
      <Toggle label="Công tắc có điều khiển" checked={on} onChange={setOn} />
      <span className="text-[13px] text-ink-2">{on ? 'Đang bật' : 'Đang tắt'}</span>
    </span>
  );
}

export function DrawerDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" icon="plus" onClick={() => setOpen(true)}>
        Mở khung trượt
      </Button>
      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        title="Thêm mã công khai"
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Hủy
            </Button>
            <Button onClick={() => setOpen(false)}>Lưu và kiểm tra</Button>
          </>
        }
      >
        <div className="flex flex-col gap-1.5">
          <span className="text-[13px] font-medium">Hãng</span>
          <Segmented
            name="hang-demo"
            label="Hãng"
            defaultValue="grab"
            items={[
              { value: 'grab', label: 'Grab' },
              { value: 'be', label: 'Be' },
              { value: 'gsm', label: 'Green SM' },
            ]}
          />
        </div>
        <Input label="Mã" id="km-ma-demo" defaultValue="GRABXMAS" />
        <Input label="Ưu đãi" id="km-uu-dai-demo" defaultValue="Giảm 25.000đ GrabCar từ 120.000đ" />
        <Input label="Điều kiện" id="km-dieu-kien-demo" placeholder="VD: thẻ ngân hàng, giờ, khu vực" />
        <FieldGrid>
          <Input label="Nguồn" id="km-nguon-demo" defaultValue="grab.com" />
          <Input label="Hạn dùng" id="km-han-demo" defaultValue="25/12/2026" />
        </FieldGrid>
        <Callout text="Sau khi lưu, Frego mở nguồn để kiểm tra. Mã chỉ hiện trên app khi kiểm tra xong." />
      </Drawer>
    </>
  );
}

export function ChoiceDemo() {
  const [b, setB] = useState('grab');
  return (
    <ChoiceGroup
      name="hang-xe-demo"
      label="Hãng xe"
      value={b}
      onChange={setB}
      items={[
        { value: 'grab', label: 'Grab', logo: 'grab' },
        { value: 'be', label: 'Be', logo: 'be' },
        { value: 'gsm', label: 'Green SM', logo: 'gsm' },
      ]}
    />
  );
}

/* ---------- Đợt 0w ---------- */

export function SheetDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Xem thể lệ (Sheet)
      </Button>
      <Sheet open={open} onClose={() => setOpen(false)} title="Thể lệ giới thiệu" scrimLabel="Đóng thể lệ">
        <ul className="m-0 flex list-disc flex-col gap-2 pl-[18px]">
          <li>Bạn nhận 200 điểm, bạn bè nhận 100 điểm khi bạn bè báo giá thật chuyến đầu tiên trong 30 ngày kể từ lúc nhập mã.</li>
          <li>Bạn bè phải là tài khoản mới và nhập mã trong 7 ngày đầu. Không tự nhập mã của mình.</li>
          <li>Tối đa 10 lượt được thưởng mỗi tháng. Điểm không đổi ra tiền mặt.</li>
        </ul>
      </Sheet>
    </>
  );
}

export function DialogDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="danger" onClick={() => setOpen(true)}>
        Cho hết hạn (Dialog)
      </Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        role="alertdialog"
        title="Cho hết hạn mã BENXE?"
        description="Mã ẩn khỏi app ngay. Có thể mở lại sau, mỗi lần đổi ghi vào nhật ký."
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Hủy
            </Button>
            <Button variant="danger" onClick={() => setOpen(false)}>
              Cho hết hạn
            </Button>
          </>
        }
      />
    </>
  );
}

export function DayChipsDemo() {
  const [days, setDays] = useState<IsoWeekday[]>([1, 2, 3, 4, 5, 6, 7]);
  return (
    <div className="flex flex-col gap-2">
      <DayChips
        id="ngay-tang-demo"
        label="Ngày tặng"
        name="ngay-tang"
        value={days}
        onChange={setDays}
        error={days.length === 0 ? 'Chọn ít nhất 1 ngày.' : undefined}
      />
      <span className="text-[13px] text-ink-2">{days.length ? `Tặng ${weekdaysText(days)}` : 'Chưa chọn ngày tặng'}</span>
    </div>
  );
}

export function OpenHoursDemo() {
  const [rows, setRows] = useState<OpenHoursRow[]>(OPEN_HOURS_ROWS);
  const errors: Record<string, string> = {};
  for (const r of rows) if (!r.closed && r.close <= r.open) errors[r.key] = 'Giờ đóng phải sau giờ mở.';
  return (
    <div className="w-full max-w-[420px]">
      <OpenHoursEditor name="gio-mo-cua" value={rows} onChange={setRows} errors={errors} />
    </div>
  );
}

const counterChecks: ChecklistItem[] = [
  { key: 'ro-rang', title: 'Ưu đãi rõ ràng', text: 'Nói rõ món, mua bao nhiêu, tặng gì' },
  { key: 'gio', title: 'Giờ hợp lý', text: 'Trong giờ mở cửa 07:00–22:00' },
  { key: 'tien-mat', title: 'Không hứa giá trị tiền mặt', text: 'Không quy ra tiền, không đổi thành tiền' },
];

export function ChecklistDemo() {
  const [checked, setChecked] = useState<string[]>([]);
  const [tried, setTried] = useState(false);
  const done = isChecklistComplete(counterChecks, checked);
  return (
    <div className="flex w-full max-w-[420px] flex-col gap-3">
      <Checklist
        id="kiem-quay-demo"
        title="Kiểm ưu đãi tại quầy"
        items={counterChecks}
        value={checked}
        onChange={(c) => {
          setChecked(c);
          setTried(false);
        }}
        error={tried && !done ? 'Đánh dấu đủ 3 mục trước khi duyệt.' : undefined}
      />
      <div>
        <Button size="sm" icon="check" onClick={() => setTried(true)}>
          Duyệt
        </Button>
      </div>
    </div>
  );
}

export function PinMapDemo() {
  const [saved, setSaved] = useState<string | null>(null);
  return (
    <div className="flex w-full flex-col gap-2">
      <PinMap
        initial={{ lat: 10.7735, lng: 106.7006 }}
        saving={false}
        saveLabel="Lưu ghim"
        onSave={(p) => setSaved(`${p.lat.toFixed(5)}, ${p.lng.toFixed(5)}`)}
      />
      <span className="text-[12px] text-ink-2">Chỉ xem (readOnly): Hồ sơ lúc chưa sửa ghim, Duyệt “Vị trí mới”</span>
      <PinMap readOnly initial={{ lat: 10.7735, lng: 106.7006 }} ariaLabel="Bản đồ vị trí ghim mẫu" />
      {saved ? (
        <span role="status" className="text-[13px] text-ink-2">
          Đã lưu ghim (mẫu): {saved}
        </span>
      ) : null}
    </div>
  );
}
