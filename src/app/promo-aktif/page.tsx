import { PublicShell } from '@/components/PublicShell';
import { PAGE_HTML } from '@/content/public-html';

export const metadata = {
  title: 'Promo Spesial · Suka Jalan',
};

export default function PromoPage() {
  return (
    <PublicShell active="/promo-aktif">
      <div dangerouslySetInnerHTML={{ __html: PAGE_HTML['promo-aktif'] }} />
    </PublicShell>
  );
}
