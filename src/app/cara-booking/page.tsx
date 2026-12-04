import { PublicShell } from '@/components/PublicShell';
import { PAGE_HTML } from '@/content/public-html';

export const metadata = { title: 'Cara Booking · Suka Jalan' };

export default function CaraBookingPage() {
  return (
    <PublicShell active="/cara-booking">
      <div dangerouslySetInnerHTML={{ __html: PAGE_HTML['cara-booking'] }} />
    </PublicShell>
  );
}
