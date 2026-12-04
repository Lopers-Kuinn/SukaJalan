import Script from 'next/script';
import '@/app/vendor/bootstrap.min.css';
import '@/app/vendor/fontawesome.css';
import '@/app/public.css';
import { FOOTER_HTML, NAV_HTML } from '@/content/public-html';

const WA = 'https://wa.me/6281250001234';

function navHtml(active?: string) {
  let nav = NAV_HTML;
  if (active && active !== '/') {
    nav = nav.replace('class="nav-link active" href="/"', 'class="nav-link" href="/"');
    nav = nav.replace(`class="nav-link " href="${active}"`, `class="nav-link active" href="${active}"`);
  }
  return nav;
}

export function PublicShell({ children, active }: { children: React.ReactNode; active?: string }) {
  return (
    <div className="public-body min-h-screen">
      <div dangerouslySetInnerHTML={{ __html: navHtml(active) }} />
      {children}
      <div dangerouslySetInnerHTML={{ __html: FOOTER_HTML }} />
      <a className="float-wa" href={WA} target="_blank" rel="noreferrer" title="Chat WhatsApp">
        <i className="fab fa-whatsapp" />
      </a>
      <Script src="/vendor/bootstrap.bundle.min.js" strategy="afterInteractive" />
    </div>
  );
}
