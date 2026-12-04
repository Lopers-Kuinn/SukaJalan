'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useMemo, useState } from 'react';
import { useStore } from '@/lib/store';
import { formatDate, formatDateTime, formatIDR } from '@/lib/format';
import { handoverBlockers, paidTotal, pendingTotal } from '@/lib/readiness';
import { PublicShell } from '@/components/PublicShell';
import { BookingStatusBadge, EmptyState, InfoNote, PageBanner, PaymentStatusBadge, VerificationBadge } from '@/components/Ui';
import { Icon } from '@/components/Icon';

const samples = ['SJL-2026-001', 'SJL-2026-003', 'SJL-2026-006'];

export function TrackClient() {
  const params = useSearchParams();
  const initial = (params.get('code') || '').toUpperCase();
  const { hydrated, state, getBooking, getCar, getRenter } = useStore();
  const [input, setInput] = useState(initial);
  const [code, setCode] = useState(initial);

  const booking = useMemo(() => (code ? getBooking(code) : undefined), [code, getBooking]);
  const car = booking ? getCar(booking.carId) : undefined;
  const renter = booking ? getRenter(booking.renterId) : undefined;

  function search(event: React.FormEvent) {
    event.preventDefault();
    setCode(input.trim().toUpperCase());
  }

  const steps = booking
    ? [
        { label: 'Booking dibuat', done: true, detail: formatDateTime(booking.createdAt), icon: 'check-circle' },
        { label: 'Verifikasi KTP/SIM', done: renter?.verificationStatus === 'Disetujui', detail: renter ? renter.verificationStatus : 'Menunggu', icon: 'id-card' },
        { label: 'Pembayaran DP', done: paidTotal(booking) >= booking.dpAmount, detail: `${formatIDR(paidTotal(booking))} valid${pendingTotal(booking) > 0 ? ` · ${formatIDR(pendingTotal(booking))} menunggu verifikasi` : ''}`, icon: 'wallet' },
        { label: 'Pelunasan sewa', done: paidTotal(booking) >= booking.total, detail: paidTotal(booking) >= booking.total ? 'Lunas — siap serah terima' : `Sisa ${formatIDR(Math.max(0, booking.total - paidTotal(booking)))}`, icon: 'check-circle' },
        { label: 'Konfirmasi admin', done: ['Dikonfirmasi', 'Berjalan', 'Selesai'].includes(booking.status), detail: booking.status, icon: 'headset' },
        { label: 'Serah terima unit', done: Boolean(booking.contract.checkedOutAt), detail: booking.contract.checkedOutAt ? formatDateTime(booking.contract.checkedOutAt) : 'Belum dilakukan', icon: 'key' },
        { label: 'Pengembalian & selesai', done: booking.status === 'Selesai', detail: booking.contract.returnedAt ? formatDateTime(booking.contract.returnedAt) : 'Belum dilakukan', icon: 'refresh' },
      ]
    : [];

  const blockers = booking ? handoverBlockers(booking, renter) : [];

  return (
    <PublicShell>
      <PageBanner
        eyebrow="Pelacakan"
        title="Cek Status Booking"
        subtitle="Masukkan kode booking untuk melihat verifikasi, pembayaran, dan kesiapan serah terima."
      />

      <section className="py-9 lg:py-12">
        <div className="container-site">
          <div className="mx-auto max-w-[720px]">
            <form onSubmit={search} className="card-surface p-5">
              <label className="block">
                <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[.1em] text-muted">Kode booking</span>
                <div className="flex gap-2">
                  <div className="relative min-w-0 flex-1">
                    <Icon name="search" size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
                    <input
                      value={input}
                      onChange={(event) => setInput(event.target.value.toUpperCase())}
                      placeholder="SJL-2026-001"
                      className="w-full rounded-[8px] border border-line py-[11px] pl-9 pr-3 font-mono text-[14px] tracking-[.04em] focus:border-brand-700 focus:outline-none focus:ring-[3px] focus:ring-brand-700/15"
                    />
                  </div>
                  <button type="submit" className="inline-flex shrink-0 items-center gap-1.5 rounded-[8px] bg-brand-700 px-4 text-[13px] font-bold text-white hover:bg-brand-800">
                    Lacak
                  </button>
                </div>
              </label>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-muted">
                Coba contoh:
                {samples.map((sample) => (
                  <button key={sample} type="button" onClick={() => { setInput(sample); setCode(sample); }} className="rounded-[50%] border border-line bg-surface px-2.5 py-1 font-mono text-[10px] font-semibold text-brand-700 hover:border-brand-700">
                    {sample}
                  </button>
                ))}
              </div>
            </form>

            {!hydrated && <div className="mt-6 h-48 animate-pulse rounded-[14px] bg-white" />}

            {hydrated && code && !booking && (
              <div className="mt-6">
                <EmptyState
                  title={`Booking ${code} tidak ditemukan`}
                  text="Periksa kembali kode booking pada halaman sukses atau WhatsApp konfirmasi. Kode berformat SJL-TAHUN-NOMOR."
                  action={<Link href="/booking" className="rounded-[8px] bg-brand-700 px-4 py-2.5 text-[13px] font-bold text-white">Buat booking baru</Link>}
                />
              </div>
            )}

            {booking && (
              <div className="mt-6 space-y-5">
                <div className="card-surface overflow-hidden">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line-soft bg-surface/60 px-5 py-4">
                    <div>
                      <p className="font-mono text-[18px] font-extrabold text-ink">{booking.code}</p>
                      <p className="text-[12px] text-muted">{booking.customerName} · {booking.phone}</p>
                    </div>
                    <BookingStatusBadge status={booking.status} />
                  </div>
                  <div className="grid gap-4 px-5 py-4 sm:grid-cols-2">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[.1em] text-muted">Unit</p>
                      <p className="mt-0.5 text-[14px] font-bold text-ink">{car ? `${car.name} · ${car.plate}` : '—'}</p>
                      <p className="text-[11px] text-muted">{car ? `${car.category} · ${car.seats} orang · ${car.transmission}` : ''}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[.1em] text-muted">Jadwal</p>
                      <p className="mt-0.5 text-[13px] font-semibold text-ink">{formatDate(booking.startDate)} {booking.startTime}</p>
                      <p className="text-[11px] text-muted">s/d {formatDate(booking.endDate)} {booking.endTime} · {booking.days} hari</p>
                      <p className="text-[10px] font-semibold text-brand-700">{booking.service || booking.rentalType}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[.1em] text-muted">Verifikasi penyewa</p>
                      <div className="mt-1"><VerificationBadge status={renter?.verificationStatus || 'Menunggu'} /></div>
                      {renter?.verificationNote && <p className="mt-1 text-[10px] leading-relaxed text-muted">{renter.verificationNote}</p>}
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[.1em] text-muted">Pembayaran</p>
                      <p className="mt-0.5 text-[13px] font-semibold text-ink">{formatIDR(paidTotal(booking))} / {formatIDR(booking.total)}</p>
                      <p className="text-[11px] text-muted">DP {formatIDR(booking.dpAmount)} · sisa {formatIDR(Math.max(0, booking.total - paidTotal(booking)))}</p>
                      {booking.quoteNote && <p className="mt-1 text-[10px] italic text-muted">Catatan quotation: {booking.quoteNote}</p>}
                    </div>
                  </div>
                </div>

                <div className="card-surface p-5">
                  <h2 className="text-[15px] font-extrabold text-ink">Progres booking</h2>
                  <ol className="mt-4 space-y-0">
                    {steps.map((step, index) => (
                      <li key={step.label} className="flex gap-3">
                        <div className="flex flex-col items-center">
                          <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-[50%] ${step.done ? 'bg-[#43a047] text-white' : 'border border-line bg-white text-muted'}`}>
                            <Icon name={step.done ? 'check' : (step.icon as 'id-card')} size={15} />
                          </span>
                          {index < steps.length - 1 && <span className={`my-0.5 w-0.5 flex-1 ${step.done ? 'bg-[#a5d6a7]' : 'bg-line'}`} />}
                        </div>
                        <div className={`pb-4 ${index === steps.length - 1 ? 'pb-0' : ''}`}>
                          <p className={`text-[13px] font-bold ${step.done ? 'text-ink' : 'text-muted'}`}>{step.label}</p>
                          <p className="text-[11px] text-muted">{step.detail}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="card-surface p-5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-[15px] font-extrabold text-ink">Pembayaran</h2>
                    <Link href={`/booking/sukses?code=${encodeURIComponent(booking.code)}`} className="text-[11px] font-bold text-brand-700 hover:underline">Kelola pembayaran →</Link>
                  </div>
                  {booking.payments.length === 0 ? (
                    <p className="mt-2 text-[12px] text-muted">Belum ada pembayaran tercatat.</p>
                  ) : (
                    <ul className="mt-3 space-y-2">
                      {booking.payments.map((payment) => (
                        <li key={payment.id} className="flex flex-wrap items-center justify-between gap-2 rounded-[8px] border border-line-soft px-3 py-2.5">
                          <span className="text-[12px] font-semibold text-ink">{payment.kind} · {formatIDR(payment.amount)} <span className="font-normal text-muted">via {payment.method}</span></span>
                          <PaymentStatusBadge status={payment.status} />
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {blockers.length > 0 && (
                  <div>
                    <InfoNote tone="warning">
                      <strong>Syarat serah terima belum lengkap:</strong> {blockers.join(' ')}
                    </InfoNote>
                  </div>
                )}

                {booking.contract.checkedOutAt && (
                  <div className="card-surface p-5">
                    <h2 className="text-[15px] font-extrabold text-ink">Berita acara serah terima</h2>
                    <div className="mt-2 grid gap-3 sm:grid-cols-3">
                      <div><p className="text-[10px] uppercase tracking-[.08em] text-muted">Odometer awal</p><p className="text-[13px] font-bold text-ink">{booking.contract.odoStart?.toLocaleString('id-ID') || '—'} km</p></div>
                      <div><p className="text-[10px] uppercase tracking-[.08em] text-muted">BBM awal</p><p className="text-[13px] font-bold text-ink">{booking.contract.fuelStart ?? '—'}%</p></div>
                      <div><p className="text-[10px] uppercase tracking-[.08em] text-muted">Foto awal</p><p className="text-[13px] font-bold text-ink">{booking.contract.photosStart.length} berkas</p></div>
                    </div>
                    <Link href={`/booking/invoice?code=${encodeURIComponent(booking.code)}`} className="mt-4 inline-flex items-center gap-1.5 text-[12px] font-bold text-brand-700 hover:underline">
                      <Icon name="document" size={14} /> Lihat invoice &amp; kontrak
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
