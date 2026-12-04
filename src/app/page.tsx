import { HomeHero } from '@/components/HomeHero';
import { PublicShell } from '@/components/PublicShell';
import { PAGE_HTML } from '@/content/public-html';

const HOME_BODY = PAGE_HTML.home.replace(/<section class="hero-section"[\s\S]*?<\/section>/, '');

export default function HomePage() {
  return (
    <PublicShell active="/">
      <HomeHero />
      <div dangerouslySetInnerHTML={{ __html: HOME_BODY }} />
    </PublicShell>
  );
}
