import Link from 'next/link';
import { Icon } from './Icon';

const WA = 'https://wa.me/6281250001234';

const navLinks = [
  ['Beranda', '/'],
  ['Daftar Mobil', '/cars'],
  ['Promo', '/promo-aktif'],
  ['Tentang', '/tentang'],
  ['Kontak', '/kontak'],
];

const helpLinks = [
  ['Cara Booking', '/cara-booking'],
  ['FAQ', '/faq'],
  ['Cek Status Booking', '/booking/lacak'],
  ['Login Customer', '/admin/login'],
  ['Daftar Akun', '/admin/login'],
];

const socials = [
  { label: 'WhatsApp', href: WA, icon: 'whatsapp' as const, external: true },
  { label: 'Instagram', href: '#', icon: 'camera' as const },
  { label: 'Facebook', href: '#', icon: 'users' as const },
  { label: 'TikTok', href: '#', icon: 'grid' as const },
];

export function SiteFooter() {
  return (
    <footer className="bg-navy pb-5 pt-[50px] text-[#cfd8dc]">
      <div className="container-site">
        <div className="grid grid-cols-1 gap-x-6 gap-y-[26px] md:grid-cols-2 lg:grid-cols-[416px_196px_306px_306px]">
          <div>
            <div className="flex items-center gap-[10px] text-[22px] font-extrabold leading-[1.2] text-white">
              <Icon name="car" size={24} className="shrink-0 text-[#42a5f5]" />
              <span>Suka Jalan - Sistem Rental Mobil</span>
            </div>
            <p className="mb-0 mt-[17px] max-w-[416px] text-[14px] leading-[1.6] text-[#cfd8dc]">
              Solusi Rental Mobil Terpercaya. Kami adalah perusahaan rental mobil yang telah berpengalaman melayani ribuan
              pelanggan dengan armada modern dan driver profesional. Komitmen kami: pelayanan terbaik, harga transparan, dan
              keamanan terjamin.
            </p>
            <div className="mt-[14px] flex gap-[10px]">
              {socials.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target={social.external ? '_blank' : undefined}
                  rel={social.external ? 'noreferrer' : undefined}
                  title={social.label}
                  aria-label={social.label}
                  className="grid h-[38px] w-[38px] place-items-center rounded-[8px] bg-white/[.08] text-[#b0bec5] transition hover:bg-brand-700 hover:text-white"
                >
                  <Icon name={social.icon} size={17} />
                </a>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-[18px] text-[17px] font-bold leading-[1.2] text-white">Navigasi</div>
            <ul className="m-0 list-none p-0">
              {navLinks.map(([label, href]) => (
                <li key={href}>
                  <Link href={href} className="block py-[5px] text-[14px] leading-[1.5] text-[#b0bec5] transition hover:text-[#ffd54f]">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="mb-[18px] text-[17px] font-bold leading-[1.2] text-white">Bantuan</div>
            <ul className="m-0 list-none p-0">
              {helpLinks.map(([label, href]) => (
                <li key={label}>
                  <Link href={href} className="block py-[5px] text-[14px] leading-[1.5] text-[#b0bec5] transition hover:text-[#ffd54f]">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="mb-[18px] text-[17px] font-bold leading-[1.2] text-white">Kontak</div>
            <ul className="m-0 list-none p-0 text-[14px] text-[#b0bec5]">
              <li>
                <a href="/kontak" className="flex gap-[9px] py-[5px] leading-[1.55] transition hover:text-[#ffd54f]">
                  <Icon name="map-pin" size={14} className="mt-[3px] shrink-0" />
                  Jl. Ahmad Yani No. 10, Samarinda, Kalimantan Timur 75111
                </a>
              </li>
              <li>
                <a href="tel:0541-700123" className="flex items-center gap-[9px] py-[5px] transition hover:text-[#ffd54f]">
                  <Icon name="phone" size={14} /> 0541-700123
                </a>
              </li>
              <li>
                <a href={WA} className="flex items-center gap-[9px] py-[5px] transition hover:text-[#ffd54f]">
                  <Icon name="whatsapp" size={14} /> 6281250001234
                </a>
              </li>
              <li>
                <a href="mailto:info@sukajalan.test" className="flex items-center gap-[9px] py-[5px] transition hover:text-[#ffd54f]">
                  <Icon name="mail" size={14} /> info@sukajalan.test
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-[30px] border-t border-white/10 pt-5 text-center text-[13px] text-[#78909c]">
          © 2026 Suka Jalan - Sistem Rental Mobil. Seluruh hak cipta dilindungi · SJ v1.0.0
        </div>
      </div>
    </footer>
  );
}

export function FloatingWhatsApp() {
  return (
    <a
      href={WA}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat WhatsApp admin"
      className="fixed bottom-6 right-6 z-40 grid h-[60px] w-[60px] place-items-center rounded-[50%] bg-wa text-white sh-wa transition hover:scale-105 hover:brightness-95"
    >
      <Icon name="whatsapp" size={30} />
    </a>
  );
}
