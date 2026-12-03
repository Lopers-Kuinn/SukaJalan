'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Icon } from './Icon';

const navItems = [
  { href: '/', label: 'Beranda' },
  { href: '/cars', label: 'Daftar Mobil' },
  { href: '/promo-aktif', label: 'Promo' },
  { href: '/tentang', label: 'Tentang' },
  { href: '/cara-booking', label: 'Cara Booking' },
  { href: '/faq', label: 'FAQ' },
  { href: '/kontak', label: 'Kontak' },
];

const WA = 'https://wa.me/6281234567890';

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="StarRentCar — Beranda">
      <Icon name="car" size={compact ? 23 : 26} className="text-brand-700" />
      <span className={`font-bold tracking-[-0.02em] text-brand-900 ${compact ? 'text-[19px]' : 'text-[22px]'}`}>
        StarRentCar
      </span>
    </Link>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const active = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));

  return (
    <div className="sticky top-0 z-50 bg-white shadow-[0_2px_8px_rgba(0,0,0,.06)]">
      <nav className="px-0 py-[14px]" aria-label="Navigasi utama">
        <div className="container-site flex min-h-[40px] items-center justify-between gap-3">
        <Brand />

        <div className="hidden flex-1 items-center justify-center gap-1 lg:flex">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-[8px] px-3.5 py-2 text-[16px] font-medium transition-colors ${
                active(item.href)
                  ? 'bg-sky text-brand-700'
                  : 'text-ink hover:bg-surface hover:text-brand-700'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <a
            href={WA}
            target="_blank"
            rel="noreferrer"
            className="hidden items-center gap-2 rounded-[8px] bg-wa px-4 py-2 text-[16px] font-semibold text-white shadow-soft transition hover:brightness-95 lg:inline-flex"
          >
            <Icon name="whatsapp" size={17} /> WhatsApp
          </a>
          <Link
            href="/admin/login"
            className="hidden items-center gap-1.5 rounded-[8px] bg-brand-700 px-5 py-2 text-[16px] font-semibold text-white transition hover:bg-brand-800 lg:inline-flex"
          >
            Login
          </Link>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="grid h-10 w-10 place-items-center rounded-[8px] border border-line text-ink transition hover:bg-surface lg:hidden"
            aria-label="Buka menu navigasi"
            aria-expanded={open}
          >
            <Icon name="menu" size={22} />
          </button>
        </div>
        </div>
      </nav>

      {open && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <button
            type="button"
            aria-label="Tutup menu"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-[#0b1b33]/55 backdrop-blur-[2px] animate-fade"
          />
          <aside
            aria-label="Menu navigasi seluler"
            className="absolute right-0 top-0 flex h-full w-[86%] max-w-[340px] flex-col bg-white shadow-2xl animate-drawer"
          >
            <div className="flex items-center justify-between border-b border-line-soft px-5 py-4">
              <Brand compact />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="grid h-10 w-10 place-items-center rounded-[8px] border border-line text-ink hover:bg-surface"
                aria-label="Tutup menu"
                autoFocus
              >
                <Icon name="x" size={21} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4">
              <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[.16em] text-muted">Navigasi</p>
              <div className="flex flex-col gap-1">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={`flex items-center justify-between rounded-[8px] px-3 py-3 text-[15px] font-medium ${
                      active(item.href) ? 'bg-sky text-brand-700' : 'text-ink hover:bg-surface'
                    }`}
                  >
                    {item.label}
                    <Icon name="chevron-right" size={16} className="opacity-50" />
                  </Link>
                ))}
              </div>
              <div className="my-4 border-t border-line-soft" />
              <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[.16em] text-muted">Akun &amp; bantuan</p>
              <div className="flex flex-col gap-1">
                <Link href="/booking/lacak" onClick={() => setOpen(false)} className="rounded-[8px] px-3 py-2.5 text-[14px] text-ink hover:bg-surface">
                  Cek Status Booking
                </Link>
                <Link href="/admin/login" onClick={() => setOpen(false)} className="rounded-[8px] px-3 py-2.5 text-[14px] text-ink hover:bg-surface">
                  Login Admin / Owner
                </Link>
              </div>
            </div>

            <div className="space-y-2 border-t border-line-soft p-4">
              <Link
                href="/cars"
                onClick={() => setOpen(false)}
                className="flex w-full items-center justify-center gap-2 rounded-[8px] bg-brand-700 px-4 py-3 text-[15px] font-bold text-white"
              >
                Booking Sekarang <Icon name="arrow-right" size={17} />
              </Link>
              <a
                href={WA}
                target="_blank"
                rel="noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-[8px] bg-wa px-4 py-3 text-[15px] font-bold text-white"
              >
                <Icon name="whatsapp" size={18} /> Chat WhatsApp
              </a>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
