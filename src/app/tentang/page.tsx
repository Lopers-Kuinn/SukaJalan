import { PublicShell } from '@/components/PublicShell';
import { PAGE_HTML } from '@/content/public-html';

export const metadata = { title: 'Tentang Kami · Suka Jalan' };

export default function AboutPage() {
  return (
    <PublicShell active="/tentang">
      <div dangerouslySetInnerHTML={{ __html: PAGE_HTML.tentang }} />
    </PublicShell>
  );
}
