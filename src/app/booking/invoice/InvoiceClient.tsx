'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useStore } from '@/lib/store';
import { formatDate, formatDateTime, formatIDR } from '@/lib/format';
import { depositTotal, paidTotal, pendingTotal } from '@/lib/readiness';
import { EmptyState, PaymentStatusBadge } from '@/components/Ui';
import { Icon } from '@/components/Icon';

export function InvoiceClient() {
  const params = useSearchParams();
  const code = params.get('code') || '';
  const { hydrated, getBooking, getCar, getRenter } = useStore();
  const booking = getBooking(code);
  const car = booking ? getCar(booking.carId) : undefined;
  const renter = booking ? getRenter(booking.renterId) : undefined;

  if (!hydrated) {
    return <div className="container-site py-16"><div className="mx-auto h-64 max-w-[760px] animate-pulse rounded-[14px] bg-white" /></div>;
  }

  if (!booking) {
    return (
      <div className="container-site py-16">
        <div className="mx-auto max-w-[640px]">
          <EmptyState
            title={code ? `Invoice ${code} tidak ditemukan` : 'Pilih booking terlebih dahulu'}
            text="Invoice dibuat otomatis setelah booking. Buka dari halaman booking berhasil atau lacak booking."
            action={<Link href="/booking/lacak" className="rounded-[8px] bg-brand-700 px-4 py-2.5 text-[13px] font-bold text-white">Lacak booking</Link>}
          />
        </div>
      </div>
    );
  }

  const paid = paidTotal(booking);
  const depositPaid = depositTotal(booking);
  const pending = pendingTotal(booking);
  const outstanding = Math.max(0, booking.total - paid);
  const status = outstanding === 0 ? 'Lunas' : paid > 0 ? 'DP Terbayar' : 'Belum Dibayar';
  const contract = booking.contract;

  return (
    <div className="min-h-screen bg-surface py-6 print:bg-white print:py-0">
      <div className="mx-auto max-w-[840px] px-3 print:max-w-none print:px-0">
        <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-2">
          <Link href={`/booking/sukses?code=${encodeURIComponent(booking.code)}`} className="inline-flex items-center gap-1.5 rounded-[8px] border border-line bg-white px-3.5 py-2 text-[12px] font-semibold text-ink hover:border-brand-700 hover:text-brand-700">
            <Icon name="arrow-left" size={14} /> Kembali ke booking
          </Link>
          <div className="flex gap-2">
            <Link href={`/booking/lacak?code=${encodeURIComponent(booking.code)}`} className="inline-flex items-center gap-1.5 rounded-[8px] border border-line bg-white px-3.5 py-2 text-[12px] font-semibold text-ink hover:border-brand-700 hover:text-brand-700">
              <Icon name="search" size={14} /> Lacak
            </Link>
            <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded-[8px] bg-brand-700 px-3.5 py-2 text-[12px] font-bold text-white">
              <Icon name="printer" size={14} /> Cetak / PDF
            </button>
          </div>
        </div>

        <article className="print-sheet card-surface overflow-hidden">
          <h1 className="sr-only">Invoice {booking.code}</h1>
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line-soft bg-gradient-to-br from-[#0d47a1] to-[#1565c0] px-7 py-6 text-white">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-[10px] bg-white/15"><Icon name="key" size={24} /></span>
              <div>
                <p className="text-[20px] font-extrabold tracking-[-0.02em]">Suka Jalan</p>
                <p className="text-[10px] uppercase tracking-[.18em] text-white/70">Rental &amp; Transportasi</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#90caf9]">Invoice</p>
              <p className="font-mono text-[16px] font-extrabold">INV/{booking.code}</p>
              <p className="text-[11px] text-white/75">Terbit {formatDate(booking.createdAt.slice(0, 10))}</p>
            </div>
          </div>

          <div className="grid gap-6 border-b border-line-soft px-7 py-6 sm:grid-cols-2">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[.14em] text-muted">Diterbitkan oleh</p>
              <p className="mt-1 text-[13px] font-bold text-ink">CV. Suka Jalan Indonesia</p>
              <p className="text-[12px] leading-relaxed text-muted">Jl. Ahmad Yani No. 10<br />Samarinda, Kalimantan Timur 75111</p>
              <p className="mt-1 text-[12px] text-muted">0541-700123 · info@sukajalan.test</p>
            </div>
            <div className="sm:text-right">
              <p className="text-[10px] font-bold uppercase tracking-[.14em] text-muted">Ditagihkan kepada</p>
              <p className="mt-1 text-[13px] font-bold text-ink">{booking.customerName}</p>
              <p className="text-[12px] leading-relaxed text-muted">{renter?.address || '—'}</p>
              <p className="mt-1 text-[12px] text-muted">{booking.phone} · {booking.email}</p>
              <p className="mt-1 text-[11px] text-muted">KTP {renter?.ktpNumber || '—'} · SIM {renter?.simNumber || '—'}</p>
            </div>
          </div>

          <div className="grid gap-4 border-b border-line-soft px-7 py-5 sm:grid-cols-4">
            <Info label="Kode booking" value={booking.code} mono />
            <Info label="Unit" value={car ? `${car.name} (${car.plate})` : '—'} />
            <Info label="Periode" value={`${formatDate(booking.startDate)} – ${formatDate(booking.endDate)}`} />
            <Info label="Status" value={status} />
          </div>

          <div className="px-7 py-6">
            <table className="w-full text-left text-[12px]">
              <thead>
                <tr className="border-b border-line text-[10px] uppercase tracking-[.08em] text-muted">
                  <th className="pb-2 font-bold">Deskripsi</th>
                  <th className="pb-2 text-center font-bold">Qty</th>
                  <th className="pb-2 text-right font-bold">Harga</th>
                  <th className="pb-2 text-right font-bold">Jumlah</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-soft">
                <tr>
                  <td className="py-2.5">
                    <p className="font-semibold text-ink">{booking.service || booking.rentalType} — {car?.name || 'unit'}</p>
                    <p className="text-[11px] text-muted">{formatDate(booking.startDate)} {booking.startTime} s/d {formatDate(booking.endDate)} {booking.endTime}</p>
                  </td>
                  <td className="py-2.5 text-center">{booking.days} hari</td>
                  <td className="py-2.5 text-right">{formatIDR(booking.dailyRate)}</td>
                  <td className="py-2.5 text-right font-semibold">{formatIDR(booking.dailyRate * booking.days)}</td>
                </tr>
                {booking.driverFee > 0 && (
                  <tr>
                    <td className="py-2.5 font-semibold text-ink">Biaya driver</td>
                    <td className="py-2.5 text-center">{booking.days} hari</td>
                    <td className="py-2.5 text-right">{formatIDR(150000)}</td>
                    <td className="py-2.5 text-right font-semibold">{formatIDR(booking.driverFee)}</td>
                  </tr>
                )}
                {booking.discount > 0 && (
                  <tr>
                    <td className="py-2.5 font-semibold text-[#2e7d32]">Diskon promo {booking.promoCode}</td>
                    <td className="py-2.5 text-center">—</td>
                    <td className="py-2.5 text-right">—</td>
                    <td className="py-2.5 text-right font-semibold text-[#2e7d32]">− {formatIDR(booking.discount)}</td>
                  </tr>
                )}
              </tbody>
            </table>

            <div className="mt-5 flex flex-col items-end gap-1.5 text-[12px]">
              <Line label="Subtotal" value={formatIDR(booking.subtotal)} />
              {booking.discount > 0 && <Line label="Diskon" value={`− ${formatIDR(booking.discount)}`} />}
              <Line label="Total tagihan" value={formatIDR(booking.total)} bold />
              <Line label="Pembayaran sewa valid" value={formatIDR(paid)} />
              {pending > 0 && <Line label="Menunggu verifikasi" value={formatIDR(pending)} />}
              <Line label="Sisa tagihan sewa" value={formatIDR(outstanding)} bold accent={outstanding > 0 ? 'text-[#c62828]' : 'text-[#2e7d32]'} />
              <Line label="Deposit jaminan (terpisah)" value={formatIDR(depositPaid || contract.deposit)} />
            </div>
          </div>

          <div className="grid gap-5 border-t border-line-soft bg-surface/60 px-7 py-5 sm:grid-cols-2">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[.12em] text-muted">Instruksi pembayaran</p>
              <p className="mt-1 text-[12px] font-bold text-ink">BCA · 1234567890</p>
              <p className="text-[11px] text-muted">a.n. CV. Suka Jalan Indonesia</p>
              <p className="mt-1 text-[11px] leading-relaxed text-muted">Cantumkan kode <span className="font-mono font-semibold text-ink">{booking.code}</span> pada berita transfer. DP 30% wajib dibayar untuk mengunci jadwal.</p>
              <p className="mt-1.5 text-[11px] text-muted">QRIS tersedia pada halaman pembayaran booking.</p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[.12em] text-muted">Riwayat pembayaran</p>
              {booking.payments.length === 0 ? (
                <p className="mt-1 text-[11px] text-muted">Belum ada pembayaran.</p>
              ) : (
                <ul className="mt-1 space-y-1">
                  {booking.payments.map((payment) => (
                    <li key={payment.id} className="flex flex-wrap items-center justify-between gap-1 text-[11px]">
                      <span className="text-ink">{payment.kind} · {formatIDR(payment.amount)}</span>
                      <PaymentStatusBadge status={payment.status} className="!px-2 !py-0.5 !text-[9px]" />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {(contract.odoStart !== undefined || contract.odoEnd !== undefined) && (
            <div className="border-t border-line-soft px-7 py-5">
              <p className="text-[10px] font-bold uppercase tracking-[.12em] text-muted">Lampiran serah terima</p>
              <div className="mt-2 grid grid-cols-2 gap-3 text-[11px] sm:grid-cols-4">
                <Info label="Odometer awal" value={contract.odoStart !== undefined ? `${contract.odoStart.toLocaleString('id-ID')} km` : '—'} />
                <Info label="BBM awal" value={contract.fuelStart !== undefined ? `${contract.fuelStart}%` : '—'} />
                <Info label="Odometer akhir" value={contract.odoEnd !== undefined ? `${contract.odoEnd.toLocaleString('id-ID')} km` : '—'} />
                <Info label="BBM akhir" value={contract.fuelEnd !== undefined ? `${contract.fuelEnd}%` : '—'} />
              </div>
              <p className="mt-2 text-[11px] text-muted">
                Status dokumen: <span className="font-semibold text-ink">{contract.status}</span>
                {contract.checkedOutAt ? ` · diserahkan ${formatDateTime(contract.checkedOutAt)}` : ''}
                {contract.returnedAt ? ` · dikembalikan ${formatDateTime(contract.returnedAt)}` : ''}
              </p>
              {contract.damageNote && <p className="mt-1 text-[11px] text-[#c62828]">Catatan kerusakan: {contract.damageNote}</p>}
            </div>
          )}

          <div className="flex flex-wrap items-end justify-between gap-6 border-t border-line-soft px-7 py-6">
            <div className="max-w-[420px]">
              <p className="text-[10px] font-bold uppercase tracking-[.12em] text-muted">Catatan</p>
              <p className="mt-1 text-[11px] leading-relaxed text-muted">
                Invoice ini dibuat otomatis oleh sistem demo. Pembatalan dan perubahan jadwal mengikuti syarat sewa yang berlaku.
                DP dapat dialihkan maksimal 2×24 jam sebelum jadwal.
              </p>
            </div>
            <div className="text-center">
              <p className="mb-8 text-[11px] text-muted">Hormat kami,</p>
              <p className="border-t border-line pt-1 text-[12px] font-bold text-ink">Admin Operasional</p>
              <p className="text-[10px] text-muted">Suka Jalan</p>
            </div>
          </div>
        </article>
        <p className="no-print mt-3 text-center text-[11px] text-muted">Dokumen demo — bukan invoice pajak resmi. Data pelanggan adalah data dummy.</p>
      </div>
    </div>
  );
}

function Info({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <p className="text-[9px] font-bold uppercase tracking-[.1em] text-muted">{label}</p>
      <p className={`mt-0.5 text-[12px] font-semibold text-ink ${mono ? 'font-mono' : ''}`}>{value}</p>
    </div>
  );
}

function Line({ label, value, bold = false, accent = '' }: { label: string; value: string; bold?: boolean; accent?: string }) {
  return (
    <div className="flex w-[280px] max-w-full items-baseline justify-between gap-3">
      <span className="text-muted">{label}</span>
      <span className={`${bold ? 'text-[14px] font-extrabold text-ink' : 'font-semibold text-ink'} ${accent}`}>{value}</span>
    </div>
  );
}
