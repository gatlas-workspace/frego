// 5j3 / 5j4 / 5j5 · Một hẹn rủ bạn theo mã (/ru-ban/7KQ2M). Người tạo thấy V32-RuBanDaGui; người được mời thấy
// V32-RuBanNhan (chưa trả lời) hoặc V32-RuBanDongY (đã đồng ý). Dữ liệu DEMO, chờ migration M9.
import { Redirect, useLocalSearchParams } from 'expo-router';
import { useApi } from '@/lib/api';
import { AcceptedView, InviteView } from '@/components/screens/meetup/GuestViews';
import { HostView } from '@/components/screens/meetup/HostView';
import { MeetupFrame, MeetupQueryState } from '@/components/screens/meetup/MeetupParts';
import { useMeetup } from '@/components/screens/meetup/useMeetup';

export default function MeetupScreen() {
  const { status } = useApi();
  const { ma } = useLocalSearchParams<{ ma: string }>();
  const q = useMeetup(String(ma ?? ''));

  if (status === 'signedOut') return <Redirect href="/chao-mung" />;

  const m = q.data;
  if (!m) {
    return (
      <MeetupFrame backLabel="Quay lại">
        <MeetupQueryState isLoading={q.isLoading || status === 'loading'} isError={q.isError} onRetry={() => q.refetch()} retrying={q.isRefetching} />
      </MeetupFrame>
    );
  }
  if (m.role === 'host') return <HostView meetup={m} />;
  if (m.myStatus === 'accepted') return <AcceptedView meetup={m} />;
  return <InviteView meetup={m} />;
}
