'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useStore } from '@/lib/store';
import { formatDate, formatIDR } from '@/lib/format';
import { paidTotal, pendingTotal } from '@/lib/readiness';
import { AdminShell } from '@/components/AdminShell';
import { BookingStatusBadge, EmptyState } from '@/components/Ui';
import { Icon } from '@/components/Icon';
import type { Booking } from '@/lib/types';

type PaymentFilter = 'Semua' | 'Belum Bayar' | 'Menunggu Verifikasi' | 'DP Terbayar' | 'Lunas';

function paymentLabel(booking: Booking): Exclude<PaymentFilter, 'Semua'> {
  const paid = paidTotal(booking);
  if (paid >= booking.total) return 'Lunas';
  if (booking.payments.some((payment) => payment.status === 'Menunggu Verifikasi')) return 'Menunggu Verifikasi';
  if (paid >= booking.dpAmount) return 'DP Terbayar';
  return 'Belum Bayar';
}

export default function AdminBookingsPage() {
  const { state } = useStore();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('Semua');
  const [payment, setPayment] = useState<PaymentFilter>('Semua');
  const [rental, setRental] = useState('Semua');

  const rows = useMemo(() => {
    const list = state.bookings
      .map((booking) => ({
        booking,
        car: state.cars.find((car) => car.id === booking.carId),
        payment: paymentLabel(booking),
        paid: paidTotal(booking),
        pending: pendingTotal(booking),
      }))
      .filter((row) => {
        if (status !== 'Semua' && row.booking.status !== status) return false;
        if (payment !== 'Semua' && row.payment !== payment) return false;
        if (rental !== 'Semua' && row.booking.rentalType !== rental) return false;
        if (query.trim()) {
          const haystack = `${row.booking.code} ${row.booking.customerName} ${row.booking.phone} ${row.booking.email} ${row.car?.name || ''} ${row.booking.destination}`.toLowerCase();
          if (!haystack.includes(query.trim().toLowerCase())) return false;
        }
        return true;
      })
      .sort((a, b) => b.booking.createdAt.localeCompare(a.booking.createdAt));
    return list;
  }, [state.bookings, state.cars, query, status, payment, rental]);

  function exportCsv() {
    const header = ['Kode', 'Penyewa', 'Telepon', 'Unit', 'Mulai', 'Selesai', 'Jenis', 'Total', 'Dibayar', 'Status', 'Pembayaran'];
    const lines = rows.map(({ booking, car, payment: pay }) => [
      booking.code,
      booking.customerName,
      booking.phone,
      car?.name || '',
      `${booking.startDate} ${booking.startTime}`,
      `${booking.endDate} ${booking.endTime}`,
      booking.rentalType,
      booking.total,
      paidTotal(booking),
      booking.status,
      pay,
    ]);
    const csv = [header, ...lines].map((line) => line.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'transaksi-sukajalan.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  const counts = {
    all: state.bookings.length,
    active: state.bookings.filter((booking) => !['Selesai', 'Dibatalkan'].includes(booking.status)).length,
    pending: state.bookings.filter((booking) => paymentLabel(booking) === 'Menunggu Verifikasi').length,
    done: state.bookings.filter((booking) => booking.status === 'Selesai').length,
  };

  return (
    <AdminShell
      title="Transaksi & Booking"
      subtitle="Cari transaksi berdasarkan kode, penyewa, unit, atau status. Klik baris untuk verifikasi dan serah terima."
      actions={
        <button type="button" onClick={exportCsv} className="inline-flex h-9 items-center gap-1.5 rounded-[8px] border border-line bg-white px-3 text-[12px] font-semibold text-ink hover:border-brand-700 hover:text-brand-700">
          <Icon name="download" size={14} /> Ekspor CSV
        </button>
      }
    >
      <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          ['Semua', counts.all, 'text-ink'],
          ['Aktif', counts.active, 'text-brand-700'],
          ['Menunggu verifikasi', counts.pending, 'text-[#b26a00]'],
          ['Selesai', counts.done, 'text-[#2e7d32]'],
        ].map(([label, value, color]) => (
          <div key={String(label)} className="card-surface px-4 py-3">
            <p className="text-[9px] font-bold uppercase tracking-[.1em] text-muted">{label}</p>
            <p className={`mt-0.5 text-[19px] font-extrabold ${color}`}>{value}</p>
          </div>
        ))}
      </div>

      <div className="card-surface overflow-hidden">
        <div className="grid gap-2.5 border-b border-line-soft p-4 sm:grid-cols-2 xl:grid-cols-[1.4fr_.8fr_.8fr_.7fr]">
          <label className="relative block">
            <Icon name="search" size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari kode, nama, telepon, unit…"
              className="w-full rounded-[8px] border border-line py-2 pl-9 pr-3 text-[12px] focus:border-brand-700 focus:outline-none focus:ring-[3px] focus:ring-brand-700/15"
            />
          </label>
          <select value={status} onChange={(event) => setStatus(event.target.value)} className="rounded-[8px] border border-line px-2.5 py-2 text-[12px] focus:border-brand-700 focus:outline-none">
            {['Semua', 'Menunggu Pembayaran', 'Dikonfirmasi', 'Berjalan', 'Selesai', 'Dibatalkan'].map((item) => <option key={item}>{item}</option>)}
          </select>
          <select value={payment} onChange={(event) => setPayment(event.target.value as PaymentFilter)} className="rounded-[8px] border border-line px-2.5 py-2 text-[12px] focus:border-brand-700 focus:outline-none">
            {(['Semua', 'Belum Bayar', 'Menunggu Verifikasi', 'DP Terbayar', 'Lunas'] as PaymentFilter[]).map((item) => <option key={item}>{item}</option>)}
          </select>
          <select value={rental} onChange={(event) => setRental(event.target.value)} className="rounded-[8px] border border-line px-2.5 py-2 text-[12px] focus:border-brand-700 focus:outline-none">
            {['Semua', 'Lepas Kunci', 'Dengan Driver'].map((item) => <option key={item}>{item}</option>)}
          </select>
        </div>

        <div className="flex items-center justify-between gap-2 px-4 py-2.5 text-[11px] text-muted">
          <span>{rows.length} transaksi ditampilkan</span>
          {(query || status !== 'Semua' || payment !== 'Semua' || rental !== 'Semua') && (
            <button type="button" onClick={() => { setQuery(''); setStatus('Semua'); setPayment('Semua'); setRental('Semua'); }} className="font-semibold text-brand-700 hover:underline">Reset filter</button>
          )}
        </div>

        {rows.length === 0 ? (
          <div className="p-4">
            <EmptyState title="Tidak ada transaksi" text="Ubah kata kunci atau filter untuk melihat transaksi lain." />
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full min-w-[900px] text-left text-[12px]">
                <thead className="border-y border-line-soft bg-surface/60 text-[9px] uppercase tracking-[.1em] text-muted">
                  <tr>
                    <th className="px-4 py-2.5 font-bold">Kode</th>
                    <th className="px-4 py-2.5 font-bold">Penyewa</th>
                    <th className="px-4 py-2.5 font-bold">Unit</th>
                    <th className="px-4 py-2.5 font-bold">Jadwal</th>
                    <th className="px-4 py-2.5 text-right font-bold">Total</th>
                    <th className="px-4 py-2.5 font-bold">Pembayaran</th>
                    <th className="px-4 py-2.5 font-bold">Status</th>
                    <th className="px-4 py-2.5"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line-soft">
                  {rows.map(({ booking, car, payment: pay, paid }) => (
                    <tr key={booking.code} className="transition hover:bg-surface/50">
                      <td className="px-4 py-3">
                        <Link href={`/admin/bookings/detail?code=${encodeURIComponent(booking.code)}`} className="font-mono text-[11px] font-bold text-brand-700 hover:underline">{booking.code}</Link>
                        <p className="text-[9px] text-muted">{booking.service || booking.rentalType}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-ink">{booking.customerName}</p>
                        <p className="text-[10px] text-muted">{booking.phone}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-ink">{car?.name || '—'}</p>
                        <p className="text-[10px] text-muted">{car?.plate || ''}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-ink">{formatDate(booking.startDate)} → {formatDate(booking.endDate)}</p>
                        <p className="text-[10px] text-muted">{booking.startTime}–{booking.endTime} · {booking.days} hari</p>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <p className="font-bold text-ink">{formatIDR(booking.total)}</p>
                        <p className="text-[10px] text-muted">dibayar {formatIDR(paid)}</p>
                      </td>
                      <td className="px-4 py-3"><PaymentBadge label={pay} /></td>
                      <td className="px-4 py-3"><BookingStatusBadge status={booking.status} /></td>
                      <td className="px-4 py-3 text-right">
                        <Link href={`/admin/bookings/detail?code=${encodeURIComponent(booking.code)}`} className="inline-flex h-7 items-center gap-1 rounded-[6px] bg-brand-700 px-2.5 text-[10px] font-bold text-white">Detail</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="divide-y divide-line-soft lg:hidden">
              {rows.map(({ booking, car, payment: pay }) => (
                <li key={booking.code}>
                  <Link href={`/admin/bookings/detail?code=${encodeURIComponent(booking.code)}`} className="block px-4 py-3 hover:bg-surface/50">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-bold text-brand-700">{booking.code}</span>
                      <BookingStatusBadge status={booking.status} />
                    </div>
                    <p className="mt-1 text-[13px] font-bold text-ink">{booking.customerName}</p>
                    <p className="text-[11px] text-muted">{car?.name} · {formatDate(booking.startDate)} → {formatDate(booking.endDate)}</p>
                    <div className="mt-1.5 flex items-center justify-between gap-2">
                      <PaymentBadge label={pay} />
                      <span className="text-[12px] font-bold text-ink">{formatIDR(booking.total)}</span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </AdminShell>
  );
}

function PaymentBadge({ label }: { label: Exclude<PaymentFilter, 'Semua'> }) {
  const styles = {
    Lunas: 'bg-[#e8f5e9] text-[#2e7d32]',
    'DP Terbayar': 'bg-[#e3f2fd] text-[#1565c0]',
    'Menunggu Verifikasi': 'bg-[#fff8e1] text-[#b26a00]',
    'Belum Bayar': 'bg-[#fdecea] text-[#c62828]',
  };
  return <span className={`inline-flex rounded-[50%] px-2 py-0.5 text-[10px] font-semibold ${styles[label]}`}>{label}</span>;
}
