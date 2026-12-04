'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useStore } from '@/lib/store';
import { formatDate, formatDateTime, formatIDR, formatShortIDR, todayISO } from '@/lib/format';
import { daysPastDue, invoiceOutstanding, invoiceStatus } from '@/lib/pricing';
import { paidTotal } from '@/lib/readiness';
import { AdminShell } from '@/components/AdminShell';
import { BookingStatusBadge } from '@/components/Ui';
import { Icon } from '@/components/Icon';

export default function AdminDashboardPage() {
  const { state, resetDemo } = useStore();
  const [resetNotice, setResetNotice] = useState('');
  const isOwner = state.session?.role === 'owner';

  const metrics = useMemo(() => {
    const revenue = state.bookings.reduce((sum, booking) => sum + paidTotal(booking), 0);
    const commission = state.bookings.reduce((sum, booking) => {
      const ratio = booking.total > 0 ? paidTotal(booking) / booking.total : 0;
      return sum + Math.round(booking.commissionAmount * ratio);
    }, 0);
    const active = state.bookings.filter((booking) => !['Selesai', 'Dibatalkan'].includes(booking.status));
    const pendingPayments = state.bookings.flatMap((booking) => booking.payments.filter((payment) => payment.status === 'Menunggu Verifikasi').map((payment) => ({ booking, payment })));
    const pendingRenters = state.renters.filter((renter) => renter.verificationStatus === 'Menunggu' || renter.verificationStatus === 'Perlu Perbaikan');
    const readyCars = state.cars.filter((car) => car.status === 'Tersedia').length;
    const maintenance = state.cars.filter((car) => car.status === 'Maintenance').length;
    const receivables = state.corporates.flatMap((corporate) => corporate.invoices.filter((invoice) => invoiceOutstanding(invoice) > 0).map((invoice) => ({ corporate, invoice })));
    const overdue = receivables.filter(({ invoice }) => invoiceStatus(invoice) === 'Overdue');
    const upcoming = state.bookings
      .filter((booking) => booking.endDate >= todayISO() && !['Selesai', 'Dibatalkan'].includes(booking.status))
      .sort((a, b) => a.startDate.localeCompare(b.startDate))
      .slice(0, 6);
    const today = new Date(todayISO());
    const horizon = new Date(todayISO());
    horizon.setDate(horizon.getDate() + 30);
    const bookedDays = state.bookings
      .filter((booking) => !['Dibatalkan', 'Selesai'].includes(booking.status))
      .reduce((sum, booking) => {
        const start = new Date(`${booking.startDate}T00:00:00`);
        const end = new Date(`${booking.endDate}T00:00:00`);
        const from = start > today ? start : today;
        const to = end < horizon ? end : horizon;
        const days = Math.max(0, Math.round((to.getTime() - from.getTime()) / 86400000) + 1);
        return sum + days;
      }, 0);
    const utilization = state.cars.length > 0 ? Math.min(100, Math.round((bookedDays / (state.cars.length * 30)) * 100)) : 0;
    return { revenue, commission, active, pendingPayments, pendingRenters, readyCars, maintenance, receivables, overdue, upcoming, utilization };
  }, [state]);

  const upcoming = metrics.upcoming.map((booking) => ({
    booking,
    car: state.cars.find((car) => car.id === booking.carId),
  }));

  return (
    <AdminShell
      title={`Selamat datang, ${state.session?.name.split(' ')[0] || 'Admin'}`}
      subtitle="Ringkasan operasional hari ini — pembayaran, verifikasi penyewa, jadwal armada, dan tagihan korporat."
      eyebrow={isOwner ? 'Owner overview' : 'Admin overview'}
      actions={
        <>
          <Link href="/admin/bookings" className="inline-flex h-9 items-center gap-1.5 rounded-[8px] border border-line bg-white px-3 text-[12px] font-semibold text-ink hover:border-brand-700 hover:text-brand-700">
            <Icon name="list" size={14} /> Semua transaksi
          </Link>
          <Link href="/admin/payments" className="inline-flex h-9 items-center gap-1.5 rounded-[8px] bg-brand-700 px-3 text-[12px] font-bold text-white">
            <Icon name="wallet" size={14} /> Verifikasi ({metrics.pendingPayments.length})
          </Link>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Metric icon="wallet" label="Pendapatan tercatat" value={formatShortIDR(metrics.revenue)} note={`${metrics.active.length} transaksi aktif`} tint="#e3f2fd" color="#1565c0" />
        <Metric icon="calendar" label="Booking aktif" value={String(metrics.active.length)} note={`${state.bookings.length} total transaksi`} tint="#e8f5e9" color="#2e7d32" />
        <Metric icon="car" label="Unit siap jalan" value={`${metrics.readyCars}/${state.cars.length}`} note={metrics.maintenance > 0 ? `${metrics.maintenance} unit maintenance` : 'Semua unit terawat'} tint="#fff3e0" color="#e65100" />
        <Metric icon="id-card" label="Perlu verifikasi" value={String(metrics.pendingPayments.length + metrics.pendingRenters.length)} note={`${metrics.pendingPayments.length} pembayaran · ${metrics.pendingRenters.length} penyewa`} tint="#fdecea" color="#c62828" />
        <Metric icon="chart" label="Utilitas armada" value={`${metrics.utilization}%`} note="30 hari ke depan" tint="#f3e5f5" color="#6a1b9a" />
      </div>

      {isOwner && (
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div className="card-surface p-4">
            <p className="text-[10px] font-bold uppercase tracking-[.1em] text-muted">Komisi terhitung</p>
            <p className="mt-1 text-[20px] font-extrabold text-ink">{formatIDR(metrics.commission)}</p>
            <p className="mt-0.5 text-[10px] text-muted">Proporsional terhadap pembayaran valid</p>
          </div>
          <div className="card-surface p-4">
            <p className="text-[10px] font-bold uppercase tracking-[.1em] text-muted">Piutang korporat</p>
            <p className="mt-1 text-[20px] font-extrabold text-ink">{formatIDR(metrics.receivables.reduce((sum, item) => sum + invoiceOutstanding(item.invoice), 0))}</p>
            <p className="mt-0.5 text-[10px] text-muted">{metrics.receivables.length} invoice belum lunas</p>
          </div>
          <div className="card-surface p-4">
            <p className="text-[10px] font-bold uppercase tracking-[.1em] text-muted">Invoice overdue</p>
            <p className={`mt-1 text-[20px] font-extrabold ${metrics.overdue.length > 0 ? 'text-[#c62828]' : 'text-[#2e7d32]'}`}>{metrics.overdue.length}</p>
            <p className="mt-0.5 text-[10px] text-muted">
              {metrics.overdue.length > 0 ? `Total ${formatIDR(metrics.overdue.reduce((sum, item) => sum + item.invoice.amount, 0))}` : 'Tidak ada keterlambatan'}
            </p>
          </div>
        </div>
      )}

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.25fr_.75fr]">
        <section className="card-surface overflow-hidden">
          <div className="flex items-center justify-between gap-2 border-b border-line-soft px-5 py-4">
            <div>
              <h2 className="text-[15px] font-extrabold text-ink">Jadwal terdekat</h2>
              <p className="text-[11px] text-muted">Transaksi aktif yang perlu disiapkan</p>
            </div>
            <Link href="/admin/fleet" className="text-[11px] font-bold text-brand-700 hover:underline">Kalender armada →</Link>
          </div>
          {upcoming.length === 0 ? (
            <p className="px-5 py-8 text-center text-[12px] text-muted">Tidak ada jadwal aktif.</p>
          ) : (
            <ul className="divide-y divide-line-soft">
              {upcoming.map(({ booking, car }) => (
                <li key={booking.code}>
                  <Link href={`/admin/bookings/detail?code=${encodeURIComponent(booking.code)}`} className="flex items-center gap-3 px-5 py-3 transition hover:bg-surface/60">
                    <div className="grid h-11 w-12 shrink-0 place-items-center rounded-[8px] bg-surface text-center">
                      <span className="text-[9px] font-bold uppercase tracking-[.06em] text-muted">{formatDate(booking.startDate).split(' ')[1]}</span>
                      <span className="text-[15px] font-extrabold leading-none text-ink">{booking.startDate.slice(-2)}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12px] font-bold text-ink">{car?.name || 'Unit'} · {booking.customerName}</p>
                      <p className="truncate text-[10px] text-muted">{booking.code} · {formatDate(booking.startDate)} {booking.startTime} → {formatDate(booking.endDate)} · {booking.service || booking.rentalType}</p>
                    </div>
                    <div className="hidden shrink-0 sm:block"><BookingStatusBadge status={booking.status} /></div>
                    <span className="shrink-0 text-[11px] font-bold text-ink">{formatIDR(booking.total)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="space-y-4">
          <div className="card-surface p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[15px] font-extrabold text-ink">Perlu tindakan</h2>
              <span className="rounded-[50%] bg-[#fff3e0] px-2 py-0.5 text-[10px] font-bold text-[#e65100]">{metrics.pendingPayments.length + metrics.pendingRenters.length + metrics.overdue.length}</span>
            </div>
            <ul className="mt-3 space-y-2">
              <ActionRow href="/admin/payments" icon="wallet" label={`${metrics.pendingPayments.length} bukti pembayaran menunggu`} tone={metrics.pendingPayments.length > 0 ? 'warn' : 'ok'} />
              <ActionRow href="/admin/renters" icon="id-card" label={`${metrics.pendingRenters.length} penyewa perlu verifikasi`} tone={metrics.pendingRenters.length > 0 ? 'warn' : 'ok'} />
              <ActionRow href="/admin/corporate" icon="building" label={`${metrics.overdue.length} invoice korporat overdue`} tone={metrics.overdue.length > 0 ? 'danger' : 'ok'} />
              <ActionRow href="/admin/fleet" icon="car" label={`${metrics.maintenance} unit dalam perawatan`} tone={metrics.maintenance > 0 ? 'warn' : 'ok'} />
            </ul>
          </div>

          {isOwner && (
            <div className="card-surface p-5">
              <p className="label-caps">Kontrol demo</p>
              <p className="mt-1 text-[12px] leading-relaxed text-muted">Kembalikan seluruh data ke kondisi awal seed. Tindakan ini menghapus perubahan lokal.</p>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm('Reset semua data demo ke kondisi awal?')) {
                    resetDemo();
                    setResetNotice('Data demo berhasil direset.');
                    setTimeout(() => setResetNotice(''), 2500);
                  }
                }}
                className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-[8px] border border-[#f5c6cb] bg-white py-2 text-[12px] font-bold text-[#c62828] hover:bg-[#fdecea]"
              >
                <Icon name="refresh" size={14} /> Reset data demo
              </button>
              {resetNotice && <p className="mt-2 text-[11px] font-semibold text-[#2e7d32]">{resetNotice}</p>}
            </div>
          )}
        </section>
      </div>

      <section className="card-surface mt-4 overflow-hidden">
        <div className="flex items-center justify-between gap-2 border-b border-line-soft px-5 py-4">
          <div>
            <h2 className="text-[15px] font-extrabold text-ink">Aktivitas terakhir</h2>
            <p className="text-[11px] text-muted">Jejak audit perubahan data</p>
          </div>
          <Link href="/admin/audit" className="text-[11px] font-bold text-brand-700 hover:underline">Lihat semua →</Link>
        </div>
        <ul className="divide-y divide-line-soft">
          {state.audits.slice(0, 5).map((entry) => (
            <li key={entry.id} className="flex items-start gap-3 px-5 py-3">
              <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-[50%] bg-surface text-brand-700"><Icon name="history" size={14} /></span>
              <div className="min-w-0 flex-1">
                <p className="text-[12px] font-semibold text-ink">{entry.action} · <span className="font-mono text-[11px] text-brand-700">{entry.entity}</span></p>
                <p className="text-[11px] text-muted">{entry.detail}</p>
              </div>
              <span className="shrink-0 text-[10px] text-muted">{formatDateTime(entry.at)}</span>
            </li>
          ))}
        </ul>
      </section>
    </AdminShell>
  );
}

function Metric({ icon, label, value, note, tint, color }: { icon: 'wallet' | 'calendar' | 'car' | 'id-card' | 'chart'; label: string; value: string; note: string; tint: string; color: string }) {
  return (
    <article className="card-surface p-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[.1em] text-muted">{label}</p>
          <p className="mt-1.5 text-[22px] font-extrabold leading-none text-ink">{value}</p>
          <p className="mt-1.5 text-[10px] text-muted">{note}</p>
        </div>
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[9px]" style={{ background: tint, color }}><Icon name={icon} size={18} /></span>
      </div>
    </article>
  );
}

function ActionRow({ href, icon, label, tone }: { href: string; icon: 'wallet' | 'id-card' | 'building' | 'car'; label: string; tone: 'ok' | 'warn' | 'danger' }) {
  const tones = { ok: 'bg-[#e8f5e9] text-[#2e7d32]', warn: 'bg-[#fff8e1] text-[#b26a00]', danger: 'bg-[#fdecea] text-[#c62828]' };
  return (
    <li>
      <Link href={href} className="flex items-center gap-2.5 rounded-[8px] border border-line-soft px-3 py-2 transition hover:border-brand-700/30 hover:bg-surface/60">
        <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-[7px] ${tones[tone]}`}><Icon name={icon} size={14} /></span>
        <span className="flex-1 text-[11px] font-semibold text-ink">{label}</span>
        <Icon name="chevron-right" size={14} className="text-muted" />
      </Link>
    </li>
  );
}
