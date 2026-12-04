'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useStore } from '@/lib/store';
import { formatDate, formatDateTime, formatIDR } from '@/lib/format';
import { AdminShell } from '@/components/AdminShell';
import { EmptyState, InfoNote, PaymentStatusBadge } from '@/components/Ui';
import { Icon } from '@/components/Icon';
import type { Booking, Payment, PaymentStatus } from '@/lib/types';

type Filter = 'Semua' | PaymentStatus;

interface Row {
  booking: Booking;
  payment: Payment;
  car?: string;
}

export default function AdminPaymentsPage() {
  const { state, verifyPayment } = useStore();
  const readOnly = state.session?.role === 'owner';
  const [filter, setFilter] = useState<Filter>('Menunggu Verifikasi');
  const [query, setQuery] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [reason, setReason] = useState('');

  const allRows = useMemo<Row[]>(() => {
    const rows: Row[] = [];
    for (const booking of state.bookings) {
      const car = state.cars.find((item) => item.id === booking.carId)?.name;
      for (const payment of booking.payments) rows.push({ booking, payment, car });
    }
    return rows.sort((a, b) => b.payment.createdAt.localeCompare(a.payment.createdAt));
  }, [state.bookings, state.cars]);

  const rows = useMemo(() => {
    return allRows.filter((row) => {
      if (filter !== 'Semua' && row.payment.status !== filter) return false;
      if (query.trim()) {
        const haystack = `${row.booking.code} ${row.booking.customerName} ${row.car || ''} ${row.payment.method} ${row.payment.kind}`.toLowerCase();
        if (!haystack.includes(query.trim().toLowerCase())) return false;
      }
      return true;
    });
  }, [allRows, filter, query]);

  const totals = useMemo(() => {
    const pending = allRows.filter((row) => row.payment.status === 'Menunggu Verifikasi');
    const valid = allRows.filter((row) => row.payment.status === 'Valid');
    const rejected = allRows.filter((row) => row.payment.status === 'Tidak Valid');
    return {
      pending,
      valid,
      rejected,
      pendingAmount: pending.reduce((sum, row) => sum + row.payment.amount, 0),
      validAmount: valid.reduce((sum, row) => sum + row.payment.amount, 0),
    };
  }, [allRows]);

  function flash(message: string, isError = false) {
    setNotice(isError ? '' : message);
    setError(isError ? message : '');
    setTimeout(() => { setNotice(''); setError(''); }, 4000);
  }

  function handleVerify(row: Row, valid: boolean, rejection?: string) {
    if (!valid && !rejection?.trim()) {
      flash('Alasan penolakan wajib diisi.', true);
      return;
    }
    verifyPayment(row.booking.code, row.payment.id, valid, rejection?.trim());
    setRejectingId(null);
    setReason('');
    flash(valid ? `Pembayaran ${row.booking.code} dinyatakan valid.` : `Pembayaran ${row.booking.code} ditolak.`);
  }

  return (
    <AdminShell
      title="Antrean Pembayaran"
      subtitle="Verifikasi bukti transfer dan QRIS. Nominal, metode, serta berkas harus sesuai sebelum dinyatakan valid."
      actions={
        <Link href="/admin/bookings" className="inline-flex h-9 items-center gap-1.5 rounded-[8px] border border-line bg-white px-3 text-[12px] font-semibold text-ink hover:border-brand-700 hover:text-brand-700">
          <Icon name="list" size={14} /> Semua transaksi
        </Link>
      }
    >
      {(notice || error) && <div className="mb-4"><InfoNote tone={error ? 'danger' : 'success'}>{error || notice}</InfoNote></div>}

      <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Menunggu verifikasi" value={String(totals.pending.length)} note={formatIDR(totals.pendingAmount)} tone="warn" icon="clock" />
        <Stat label="Pembayaran valid" value={String(totals.valid.length)} note={formatIDR(totals.validAmount)} tone="ok" icon="check-circle" />
        <Stat label="Ditolak" value={String(totals.rejected.length)} note="Perlu bukti ulang" tone="danger" icon="x" />
        <Stat label="Total transaksi" value={String(allRows.length)} note="Seluruh pembayaran tercatat" tone="info" icon="wallet" />
      </div>

      <div className="card-surface overflow-hidden">
        <div className="flex flex-col gap-2.5 border-b border-line-soft p-4 sm:flex-row sm:items-center">
          <div className="hide-scrollbar flex gap-1.5 overflow-x-auto">
            {(['Menunggu Verifikasi', 'Valid', 'Tidak Valid', 'Semua'] as Filter[]).map((item) => {
              const count = item === 'Semua' ? allRows.length : allRows.filter((row) => row.payment.status === item).length;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setFilter(item)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-[50%] px-3 py-1.5 text-[11px] font-bold transition ${filter === item ? 'bg-brand-700 text-white' : 'border border-line bg-white text-ink hover:border-brand-700/40'}`}
                >
                  {item} <span className={`rounded-[50%] px-1.5 text-[9px] ${filter === item ? 'bg-white/20' : 'bg-surface text-muted'}`}>{count}</span>
                </button>
              );
            })}
          </div>
          <label className="relative block sm:ml-auto sm:w-[240px]">
            <Icon name="search" size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari kode / nama / unit" className="w-full rounded-[8px] border border-line py-2 pl-8 pr-3 text-[12px] focus:border-brand-700 focus:outline-none focus:ring-[3px] focus:ring-brand-700/15" />
          </label>
        </div>

        {rows.length === 0 ? (
          <div className="p-4">
            <EmptyState title="Tidak ada pembayaran" text="Tidak ada data pembayaran yang cocok dengan filter saat ini." />
          </div>
        ) : (
          <ul className="divide-y divide-line-soft">
            {rows.map((row) => {
              const { booking, payment, car } = row;
              const busy = rejectingId === payment.id;
              return (
                <li key={`${booking.code}-${payment.id}`} className="px-4 py-4 lg:px-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link href={`/admin/bookings/detail?code=${encodeURIComponent(booking.code)}`} className="font-mono text-[11px] font-bold text-brand-700 hover:underline">{booking.code}</Link>
                        <span className="text-[11px] text-muted">·</span>
                        <p className="text-[13px] font-bold text-ink">{booking.customerName}</p>
                        <PaymentStatusBadge status={payment.status} />
                      </div>
                      <p className="mt-1 text-[11px] text-muted">{car || 'Unit'} · {formatDate(booking.startDate)} → {formatDate(booking.endDate)}</p>
                      <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-[11px] text-muted">
                        <span><strong className="font-semibold text-ink">{payment.kind}</strong> · {payment.method}</span>
                        <span>Nominal <strong className="font-semibold text-ink">{formatIDR(payment.amount)}</strong></span>
                        <span>Diupload {formatDateTime(payment.createdAt)}</span>
                      </div>
                      <div className="mt-2 flex items-center gap-1.5 rounded-[7px] border border-line-soft bg-surface px-2.5 py-1.5 text-[11px] text-ink">
                        <Icon name="document" size={13} className="text-muted" />
                        <span className="truncate">{payment.proofName || 'Tanpa berkas'}</span>
                        {payment.proofSize && <span className="shrink-0 text-[10px] text-muted">({(payment.proofSize / 1024).toFixed(0)} KB)</span>}
                      </div>
                      {payment.rejectionReason && <p className="mt-1.5 text-[10px] font-semibold text-danger">Alasan penolakan: {payment.rejectionReason}</p>}
                      {payment.verifiedAt && <p className="mt-1 text-[10px] text-muted">Diverifikasi {formatDateTime(payment.verifiedAt)}</p>}
                    </div>

                    <div className="flex w-full shrink-0 flex-col items-stretch gap-1.5 sm:w-auto sm:items-end">
                      {payment.status === 'Menunggu Verifikasi' && !busy && !readOnly && (
                        <div className="flex gap-1.5">
                          <button type="button" onClick={() => handleVerify(row, true)} className="inline-flex h-8 items-center gap-1 rounded-[7px] bg-[#2e7d32] px-3 text-[11px] font-bold text-white hover:brightness-95">
                            <Icon name="check" size={12} /> Valid
                          </button>
                          <button type="button" onClick={() => { setRejectingId(payment.id); setReason(''); }} className="inline-flex h-8 items-center gap-1 rounded-[7px] border border-[#f5c6cb] bg-white px-3 text-[11px] font-bold text-[#c62828] hover:bg-[#fdecea]">
                            <Icon name="x" size={12} /> Tolak
                          </button>
                        </div>
                      )}
                      <Link href={`/admin/bookings/detail?code=${encodeURIComponent(booking.code)}`} className="inline-flex h-8 items-center justify-center gap-1 rounded-[7px] border border-line bg-white px-3 text-[11px] font-semibold text-ink hover:border-brand-700 hover:text-brand-700">
                        Buka transaksi <Icon name="arrow-right" size={12} />
                      </Link>
                    </div>
                  </div>

                  {busy && !readOnly && (
                    <div className="mt-3 rounded-[9px] border border-[#f5c6cb] bg-[#fdecea] p-3">
                      <p className="text-[11px] font-bold text-[#a3221a]">Alasan penolakan (wajib)</p>
                      <textarea value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Contoh: nominal transfer tidak sesuai dengan tagihan DP." className="mt-1.5 min-h-[54px] w-full rounded-[7px] border border-[#f5c6cb] bg-white px-2.5 py-2 text-[12px] focus:border-danger focus:outline-none" />
                      <div className="mt-2 flex gap-1.5">
                        <button type="button" onClick={() => handleVerify(row, false, reason)} className="rounded-[6px] bg-[#c62828] px-3 py-1.5 text-[10px] font-bold text-white">Tolak pembayaran</button>
                        <button type="button" onClick={() => { setRejectingId(null); setReason(''); }} className="rounded-[6px] border border-line bg-white px-3 py-1.5 text-[10px] font-semibold text-ink">Batal</button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <InfoNote tone="info">
        Demo statis: berkas bukti tidak benar-benar tersimpan. Verifikasi mengubah status pembayaran dan tercatat pada audit log. Penolakan wajib memiliki alasan agar penyewa dapat mengunggah bukti baru.
      </InfoNote>
    </AdminShell>
  );
}

function Stat({ label, value, note, tone, icon }: { label: string; value: string; note: string; tone: 'warn' | 'ok' | 'danger' | 'info'; icon: 'clock' | 'check-circle' | 'x' | 'wallet' }) {
  const tones = {
    warn: 'bg-[#fff8e1] text-[#b26a00]',
    ok: 'bg-[#e8f5e9] text-[#2e7d32]',
    danger: 'bg-[#fdecea] text-[#c62828]',
    info: 'bg-[#e3f2fd] text-[#1565c0]',
  };
  return (
    <div className="card-surface flex items-start justify-between gap-2 p-4">
      <div>
        <p className="text-[9px] font-bold uppercase tracking-[.1em] text-muted">{label}</p>
        <p className="mt-1 text-[21px] font-extrabold leading-none text-ink">{value}</p>
        <p className="mt-1 text-[10px] text-muted">{note}</p>
      </div>
      <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-[8px] ${tones[tone]}`}><Icon name={icon} size={16} /></span>
    </div>
  );
}
