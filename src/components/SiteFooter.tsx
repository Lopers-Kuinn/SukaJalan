import Link from 'next/link';
import { Icon } from './Icon';

const WA = 'https://wa.me/6281234567890';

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
  ['Daftar Akun', '/register'],
];

const socials = [
  { label: 'WhatsApp', href: WA, icon: 'whatsapp' as const, external: true },
  { label: 'Instagram', href: '#', icon: 'camera' as const },
  { label: 'Facebook', href: '#', icon: 'users' as const },
  { label: 'TikTok', href: '#', icon: 'grid' as const },
];

export function SiteFooter() {
  return (
    <footer className="mt-[60px] bg-navy pb-5 pt-[50px] text-[#cfd8dc]">
      <div className="container-site">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-[4fr_2fr_3fr_3fr]">
          <div>
            <div className="flex items-center gap-2.5 text-[22px] font-extrabold leading-none text-white">
              <Icon name="car" size={24} className="text-[#42a5f5]" />
              RentCar - Sistem Rental Mobil
            </div>
            <p className="mt-2.5 max-w-[416px] text-[14px] leading-[1.6] text-[#cfd8dc]">
              Solusi Rental Mobil Terpercaya. Kami adalah perusahaan rental mobil yang telah berpengalaman melayani ribuan pelanggan dengan armada modern dan driver profesional. Komitmen kami: pelayanan terbaik, harga transparan, dan keamanan terjamin.
            </p>
            <div className="mt-3 flex gap-2.5">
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
            <h4 className="mb-[18px] text-[17px] font-bold text-white">Navigasi</h4>
            <ul>
              {navLinks.map(([label, href]) => (
                <li key={href}>
                  <Link href={href} className="block py-[5px] text-[14px] text-[#b0bec5] transition hover:text-[#ffd54f]">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-[18px] text-[17px] font-bold text-white">Bantuan</h4>
            <ul>
              {helpLinks.map(([label, href]) => (
                <li key={href}>
                  <Link href={href} className="block py-[5px] text-[14px] text-[#b0bec5] transition hover:text-[#ffd54f]">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-[18px] text-[17px] font-bold text-white">Kontak</h4>
            <ul className="text-[14px] text-[#b0bec5]">
              <li>
                <a href="/kontak" className="flex gap-2 py-[5px] leading-[1.55] transition hover:text-[#ffd54f]">
                  <Icon name="map-pin" size={14} className="mt-1 shrink-0" />
                  Jl. Kebon Sirih No. 1, Jakarta Pusat, DKI Jakarta 10110
                </a>
              </li>
              <li>
                <a href="tel:021-5555-8888" className="flex items-center gap-2 py-[5px] transition hover:text-[#ffd54f]">
                  <Icon name="phone" size={14} /> 021-5555-8888
                </a>
              </li>
              <li>
                <a href={WA} className="flex items-center gap-2 py-[5px] transition hover:text-[#ffd54f]">
                  <Icon name="whatsapp" size={14} /> 6281234567890
                </a>
              </li>
              <li>
                <a href="mailto:info@rentcar.test" className="flex items-center gap-2 py-[5px] transition hover:text-[#ffd54f]">
                  <Icon name="mail" size={14} /> info@rentcar.test
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-[30px] border-t border-white/10 pt-5 text-center text-[13px] text-[#78909c]">
          © 2026 RentCar - Sistem Rental Mobil. Seluruh hak cipta dilindungi · StarRentCar v1.0.0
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
      className="fixed bottom-6 right-6 z-40 grid h-[60px] w-[60px] place-items-center rounded-full bg-wa text-white shadow-wa transition hover:scale-105 hover:brightness-95"
    >
      <Icon name="whatsapp" size={30} />
    </a>
  );
}
