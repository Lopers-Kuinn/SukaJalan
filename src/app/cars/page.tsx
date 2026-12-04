import { CarsFilterScript } from '@/components/CarsFilterScript';
import { PublicShell } from '@/components/PublicShell';
import { PAGE_HTML } from '@/content/public-html';

export const metadata = {
  title: 'Daftar Mobil Tersedia · Suka Jalan',
};

export default function CarsPage() {
  return (
    <PublicShell active="/cars">
      <div dangerouslySetInnerHTML={{ __html: PAGE_HTML.cars }} />
      <CarsFilterScript />
    </PublicShell>
  );
}
