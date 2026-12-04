'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { useStore } from '@/lib/store';
import { Icon, type IconName } from './Icon';

const nav: { href: string; label: string; icon: IconName; exact?: boolean }[] = [
  { href: '/admin', label: 'Ringkasan', icon: 'grid', exact: true },
  { href: '/admin/bookings', label: 'Transaksi', icon: 'list' },
  { href: '/admin/payments', label: 'Pembayaran', icon: 'wallet' },
  { href: '/admin/fleet', label: 'Armada & Jadwal', icon: 'car' },
  { href: '/admin/renters', label: 'Penyewa', icon: 'id-card' },
  { href: '/admin/corporate', label: 'Korporat', icon: 'building' },
  { href: '/admin/audit', label: 'Audit Log', icon: 'history' },
];

export function AdminShell({
  title,
  subtitle,
  eyebrow = 'Dashboard operasional',
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { state, hydrated, logout } = useStore();
  const session = state.session;
  const allowed = Boolean(session && ['admin', 'owner'].includes(session.role));

  const pendingPayments = state.bookings.reduce((sum, booking) => sum + booking.payments.filter((payment) => payment.status === 'Menunggu Verifikasi').length, 0);
  const pendingRenters = state.renters.filter((renter) => renter.verificationStatus === 'Menunggu' || renter.verificationStatus === 'Perlu Perbaikan').length;

  const badgeFor = (href: string) => (href === '/admin/payments' ? pendingPayments : href === '/admin/renters' ? pendingRenters : 0);
  const active = (href: string, exact?: boolean) => (exact ? pathname === href : pathname.startsWith(href));

  function signOut() {
    logout();
    router.replace('/admin/login');
  }

  if (!hydrated) {
    return (
      <div className="min-h-screen bg-surface p-6">
        <div className="mx-auto mt-16 h-40 max-w-[760px] animate-pulse rounded-[14px] bg-white" />
      </div>
    );
  }

  if (!allowed) {
    return (
      <div className="grid min-h-screen place-items-center bg-surface p-4">
        <div className="card-surface w-full max-w-[440px] p-7 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-[50%] bg-sky text-brand-700">
            <Icon name="lock" size={26} />
          </span>
          <h1 className="mt-4 text-[21px] font-extrabold text-ink">Akses terbatas</h1>
          <p className="mt-1.5 text-[13px] leading-relaxed text-muted">
            Halaman ini hanya untuk admin dan owner. Masuk dengan akun demo yang tersedia.
          </p>
          <div className="mt-5 grid gap-2">
            <Link href="/admin/login" className="inline-flex h-10 items-center justify-center gap-2 rounded-[8px] bg-brand-700 text-[13px] font-bold text-white">
              <Icon name="lock" size={15} /> Masuk dashboard
            </Link>
            <Link href="/" className="inline-flex h-10 items-center justify-center gap-2 rounded-[8px] border border-line text-[13px] font-semibold text-ink hover:border-brand-700 hover:text-brand-700">
              Kembali ke situs
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const sidebar = (
    <>
      <div className="flex h-[68px] items-center gap-2.5 border-b border-line-soft px-5">
        <Link href="/admin" className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-[10px] bg-gradient-to-br from-brand-900 to-brand-700 text-white">
            <Icon name="key" size={19} />
          </span>
          <span className="leading-none">
            <span className="block text-[16px] font-extrabold tracking-[-0.02em] text-brand-900">Suka Jalan</span>
            <span className="mt-1 block text-[8px] font-bold uppercase tracking-[.18em] text-muted">Rentcar &amp; Travel</span>
          </span>
        </Link>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Navigasi dashboard">
        <p className="px-2 pb-1 text-[9px] font-bold uppercase tracking-[.16em] text-muted">Menu</p>
        {nav.map((item) => {
          const badge = badgeFor(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-2.5 rounded-[8px] px-2.5 py-2.5 text-[13px] font-medium transition ${
                active(item.href, item.exact) ? 'bg-sky text-brand-700' : 'text-ink hover:bg-surface'
              }`}
            >
              <Icon name={item.icon} size={17} className={active(item.href, item.exact) ? 'text-brand-700' : 'text-muted'} />
              <span className="flex-1">{item.label}</span>
              {badge > 0 && <span className="rounded-[50%] bg-orange px-1.5 py-0.5 text-[9px] font-bold text-white">{badge}</span>}
            </Link>
          );
        })}

        <div className="mt-3 border-t border-line-soft pt-3">
          <p className="px-2 pb-1 text-[9px] font-bold uppercase tracking-[.16em] text-muted">Situs publik</p>
          <Link href="/" className="flex items-center gap-2.5 rounded-[8px] px-2.5 py-2.5 text-[13px] text-ink hover:bg-surface">
            <Icon name="external" size={16} className="text-muted" /> Lihat situs
          </Link>
        </div>
      </nav>

      <div className="border-t border-line-soft p-3">
        <div className="rounded-[9px] bg-surface p-3">
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-[50%] bg-brand-700 text-[11px] font-bold text-white">
              {session?.name.split(' ').map((part) => part[0]).slice(0, 2).join('')}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[11px] font-bold text-ink">{session?.name}</p>
              <p className="text-[9px] uppercase tracking-[.1em] text-muted">{session?.role}</p>
            </div>
          </div>
          <button type="button" onClick={signOut} className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-[7px] border border-line bg-white py-1.5 text-[11px] font-semibold text-ink hover:border-danger/40 hover:text-danger">
            <Icon name="logout" size={13} /> Keluar
          </button>
        </div>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-surface lg:flex">
      <aside className="sticky top-0 hidden h-screen w-[246px] shrink-0 flex-col border-r border-line-soft bg-white lg:flex">{sidebar}</aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-40 border-b border-line-soft bg-white/95 backdrop-blur">
          <div className="flex h-[60px] items-center justify-between gap-3 px-4 lg:px-7">
            <div className="flex items-center gap-2.5 lg:hidden">
              <Link href="/admin" className="flex items-center gap-2">
                <span className="grid h-8 w-8 place-items-center rounded-[9px] bg-gradient-to-br from-brand-900 to-brand-700 text-white"><Icon name="key" size={17} /></span>
                <span className="text-[15px] font-extrabold text-brand-900">Suka Jalan</span>
              </Link>
            </div>
            <div className="hidden items-center gap-2 text-[12px] text-muted lg:flex">
              <span className="h-1.5 w-1.5 rounded-[50%] bg-[#43a047]" />
              Data demo tersimpan di browser ini
            </div>
            <div className="flex items-center gap-2">
              <span className={`hidden items-center gap-1 rounded-[50%] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[.08em] sm:inline-flex ${session?.role === 'owner' ? 'bg-[#f3e5f5] text-[#6a1b9a]' : 'bg-sky text-brand-700'}`}>
                <Icon name={session?.role === 'owner' ? 'shield' : 'user'} size={12} /> {session?.role}
              </span>
              <Link href="/" className="grid h-8 w-8 place-items-center rounded-[7px] border border-line text-muted hover:text-brand-700" aria-label="Lihat situs">
                <Icon name="external" size={15} />
              </Link>
              <button type="button" onClick={signOut} className="grid h-8 w-8 place-items-center rounded-[7px] border border-line text-muted hover:border-danger/40 hover:text-danger" aria-label="Keluar">
                <Icon name="logout" size={15} />
              </button>
            </div>
          </div>
          <nav className="hide-scrollbar flex gap-1 overflow-x-auto border-t border-line-soft px-3 py-2 lg:hidden" aria-label="Navigasi dashboard seluler">
            {nav.map((item) => {
              const badge = badgeFor(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-[7px] px-2.5 py-1.5 text-[12px] font-medium ${
                    active(item.href, item.exact) ? 'bg-sky text-brand-700' : 'text-ink'
                  }`}
                >
                  <Icon name={item.icon} size={14} /> {item.label}
                  {badge > 0 && <span className="rounded-[50%] bg-orange px-1.5 text-[9px] font-bold text-white">{badge}</span>}
                </Link>
              );
            })}
          </nav>
        </header>

        <main className="px-4 py-6 lg:px-7 lg:py-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[.16em] text-brand-700">{eyebrow}</p>
              <h1 className="mt-1 text-[24px] font-extrabold leading-tight text-ink lg:text-[28px]">{title}</h1>
              {subtitle && <p className="mt-1 max-w-[720px] text-[12px] leading-relaxed text-muted">{subtitle}</p>}
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
