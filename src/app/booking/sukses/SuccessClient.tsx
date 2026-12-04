'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { useStore } from '@/lib/store';
import { formatDate, formatDateTime, formatIDR, todayISO } from '@/lib/format';
import { paidTotal, pendingTotal } from '@/lib/readiness';
import { bookingSummaryText, waLink } from '@/lib/whatsapp';
import { PublicShell } from '@/components/PublicShell';
import { EmptyState, InfoNote, PaymentStatusBadge, PageBanner, VerificationBadge } from '@/components/Ui';
import { Icon } from '@/components/Icon';
import type { PaymentKind, PaymentMethod } from '@/lib/types';

const MAX_PROOF = 2 * 1024 * 1024;
const ACCEPTED = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];

export function SuccessClient() {
  const params = useSearchParams();
  const code = params.get('code') || '';
  const { state, hydrated, addPayment, getBooking, getCar, getRenter } = useStore();
  const booking = getBooking(code);
  const car = booking ? getCar(booking.carId) : undefined;
  const renter = booking ? getRenter(booking.renterId) : undefined;

  const paid = booking ? paidTotal(booking) : 0;
  const pending = booking ? pendingTotal(booking) : 0;
  const dpRemaining = booking ? Math.max(0, booking.dpAmount - booking.payments.filter((p) => p.kind === 'DP' && p.status === 'Valid').reduce((sum, p) => sum + p.amount, 0)) : 0;
  const outstanding = booking ? Math.max(0, booking.total - paid) : 0;

  const [kind, setKind] = useState<PaymentKind>('DP');
  const [method, setMethod] = useState<PaymentMethod>('Transfer Bank');
  const [amount, setAmount] = useState('');
  const [proof, setProof] = useState<{ name: string; size: number; type: string } | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [copied, setCopied] = useState('');

  useEffect(() => {
    if (!booking) return;
    const nextKind: PaymentKind = dpRemaining > 0 ? 'DP' : 'Pelunasan';
    setKind(nextKind);
    setAmount(String(nextKind === 'DP' ? dpRemaining : outstanding));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [booking?.code, dpRemaining > 0, outstanding]);

  const summary = useMemo(() => (booking ? bookingSummaryText(booking, car) : ''), [booking, car]);

  async function copy(text: string, label: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(label);
      setTimeout(() => setCopied(''), 2200);
    } catch {
      setError('Browser menolak akses clipboard. Salin teks secara manual.');
    }
  }

  function onProof(event: React.ChangeEvent<HTMLInputElement>) {
    setError('');
    const file = event.target.files?.[0];
    if (!file) {
      setProof(null);
      return;
    }
    if (!ACCEPTED.includes(file.type)) {
      setError('Bukti transfer harus JPG, PNG, atau PDF.');
      event.target.value = '';
      return;
    }
    if (file.size > MAX_PROOF) {
      setError('Ukuran bukti maksimal 2 MB.');
      event.target.value = '';
      return;
    }
    setProof({ name: file.name, size: file.size, type: file.type });
  }

  function submitPayment(event: React.FormEvent) {
    event.preventDefault();
    setError('');
    setNotice('');
    if (!booking) return;
    const nominal = Number(amount);
    if (!Number.isFinite(nominal) || nominal <= 0) {
      setError('Nominal pembayaran tidak valid.');
      return;
    }
    if (nominal > outstanding) {
      setError(`Nominal melebihi sisa tagihan ${formatIDR(outstanding)}.`);
      return;
    }
    if (method === 'Transfer Bank' && !proof) {
      setError('Unggah bukti transfer sebelum mengirim.');
      return;
    }
    const result = addPayment(booking.code, {
      kind,
      method,
      amount: nominal,
      proofName: method === 'QRIS' ? 'konfirmasi-qris-demo.png' : proof?.name,
      proofType: method === 'QRIS' ? 'image/png' : proof?.type,
      proofSize: method === 'QRIS' ? 1024 : proof?.size,
    });
    if (!result.ok) {
      setError(result.error || 'Pembayaran gagal dicatat.');
      return;
    }
    setProof(null);
    setNotice('Pembayaran tercatat. Admin akan memverifikasi dan menghubungi Anda via WhatsApp.');
  }

  if (!hydrated) {
    return (
      <PublicShell>
        <div className="container-site py-20">
          <div className="mx-auto h-40 max-w-[640px] animate-pulse rounded-[14px] bg-white" />
        </div>
      </PublicShell>
    );
  }

  if (!booking) {
    return (
      <PublicShell>
        <PageBanner eyebrow="Status booking" title="Booking tidak ditemukan" subtitle="Periksa kembali kode booking atau buat booking baru." />
        <section className="py-12">
          <div className="container-site max-w-[640px]">
            <EmptyState
              title={code ? `Kode ${code} tidak ditemukan` : 'Belum ada kode booking'}
              text="Gunakan kode yang tampil setelah booking dibuat, atau lacak dengan kode tersebut."
              action={
                <div className="flex flex-wrap justify-center gap-2">
                  <Link href="/booking" className="rounded-[8px] bg-brand-700 px-4 py-2.5 text-[13px] font-bold text-white">Booking baru</Link>
                  <Link href="/booking/lacak" className="rounded-[8px] border border-line px-4 py-2.5 text-[13px] font-semibold text-ink">Lacak booking</Link>
                </div>
              }
            />
          </div>
        </section>
      </PublicShell>
    );
  }

  const activeStep = booking.status === 'Berjalan' || booking.status === 'Selesai' ? 3 : paid >= booking.dpAmount ? 1 : 0;
  const waText = summary;

  return (
    <PublicShell>
      <PageBanner
        eyebrow="Booking berhasil"
        title="Booking Berhasil Dibuat"
        subtitle="Simpan kode booking Anda, lalu selesaikan verifikasi dan pembayaran DP."
      />

      <section className="py-9 lg:py-12">
        <div className="container-site">
          <div className="mb-6 rounded-[14px] border border-[#c8e6c9] bg-[#f1f9f2] p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[50%] bg-[#e8f5e9] text-[#2e7d32]">
                  <Icon name="check-circle" size={24} />
                </span>
                <div>
                  <p className="text-[13px] font-bold text-[#1b5e20]">Kode booking Anda</p>
                  <p className="font-mono text-[26px] font-extrabold leading-tight tracking-[.02em] text-ink">{booking.code}</p>
                  <p className="mt-0.5 text-[12px] text-[#2e7d32]">Dibuat {formatDateTime(booking.createdAt)} · status {booking.status}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => copy(booking.code, 'code')} className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#c8e6c9] bg-white px-3.5 py-2.5 text-[12px] font-bold text-[#2e7d32]">
                  <Icon name={copied === 'code' ? 'check' : 'copy'} size={14} /> {copied === 'code' ? 'Tersalin' : 'Salin kode'}
                </button>
                <Link href={`/booking/lacak?code=${encodeURIComponent(booking.code)}`} className="inline-flex items-center gap-1.5 rounded-[8px] bg-brand-700 px-3.5 py-2.5 text-[12px] font-bold text-white">
                  <Icon name="search" size={14} /> Lacak booking
                </Link>
              </div>
            </div>
          </div>

          <ol className="mb-6 grid gap-2 sm:grid-cols-4">
            {[
              ['Booking dibuat', 'check-circle'],
              ['Verifikasi & DP', 'wallet'],
              ['Konfirmasi admin', 'headset'],
              ['Serah terima', 'key'],
            ].map(([label, icon], index) => {
              const done = index < activeStep;
              const current = index === activeStep;
              return (
                <li key={label} className={`flex items-center gap-2.5 rounded-[10px] border px-3.5 py-3 ${done ? 'border-[#c8e6c9] bg-[#f4fbf5]' : current ? 'border-[#bbdefb] bg-[#eef7ff]' : 'border-line-soft bg-white'}`}>
                  <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-[50%] ${done ? 'bg-[#43a047] text-white' : current ? 'bg-brand-700 text-white' : 'bg-surface text-muted'}`}>
                    <Icon name={icon as 'check-circle'} size={16} />
                  </span>
                  <span>
                    <span className="block text-[9px] font-bold uppercase tracking-[.1em] text-muted">Tahap {index + 1}</span>
                    <span className="block text-[12px] font-bold text-ink">{label}</span>
                  </span>
                </li>
              );
            })}
          </ol>

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_352px] lg:items-start">
            <div className="space-y-5">
              {/* Booking detail */}
              <section className="card-surface overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line-soft px-5 py-4">
                  <h2 className="text-[16px] font-extrabold text-ink">Detail booking</h2>
                  <span className={`inline-flex items-center gap-1.5 rounded-[50%] px-2.5 py-1 text-[11px] font-bold ${booking.status === 'Menunggu Pembayaran' ? 'bg-[#fff8e1] text-[#b26a00]' : 'bg-[#e3f2fd] text-[#1565c0]'}`}>
                    {booking.status}
                  </span>
                </div>
                <div className="grid gap-5 px-5 py-4 sm:grid-cols-2">
                  <Detail label="Unit" value={car ? `${car.name} · ${car.plate}` : '—'} />
                  <Detail label="Layanan" value={booking.service || booking.rentalType} />
                  <Detail label="Jadwal" value={`${formatDate(booking.startDate)} ${booking.startTime} → ${formatDate(booking.endDate)} ${booking.endTime}`} />
                  <Detail label="Durasi" value={`${booking.days} hari`} />
                  <Detail label="Penjemputan" value={booking.pickup} />
                  <Detail label="Tujuan" value={booking.destination || '—'} />
                  <Detail label="Penyewa" value={`${booking.customerName} · ${booking.phone}`} />
                  <Detail label="Email" value={booking.email} />
                </div>
                <div className="border-t border-line-soft bg-surface/60 px-5 py-3">
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[11px] text-muted">
                    <span className="inline-flex items-center gap-1.5">Verifikasi penyewa: <VerificationBadge status={renter?.verificationStatus || 'Menunggu'} /></span>
                    <span className="inline-flex items-center gap-1.5">Dokumen: <strong className="font-semibold text-ink">{renter?.docName || '—'}</strong></span>
                  </div>
                </div>
              </section>

              {/* Payment */}
              <section className="card-surface p-5 lg:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="label-caps">Pembayaran</p>
                    <h2 className="mt-1 text-[18px] font-extrabold text-ink">
                      {paid >= booking.dpAmount ? 'Lunasi sisa pembayaran' : 'Bayar DP untuk mengunci jadwal'}
                    </h2>
                    <p className="mt-1 text-[12px] text-muted">
                      DP yang harus dibayar {formatIDR(dpRemaining)} · sisa tagihan {formatIDR(outstanding)}.
                    </p>
                  </div>
                  <span className={`rounded-[50%] px-2.5 py-1 text-[11px] font-bold ${paid >= booking.dpAmount ? 'bg-[#e8f5e9] text-[#2e7d32]' : 'bg-[#fff8e1] text-[#b26a00]'}`}>
                    {paid >= booking.dpAmount ? 'DP terpenuhi' : 'DP belum terpenuhi'}
                  </span>
                </div>

                {pending > 0 && (
                  <div className="mt-4">
                    <InfoNote tone="warning">
                      Ada pembayaran <strong>{formatIDR(pending)}</strong> menunggu verifikasi admin. Anda dapat menambah pembayaran lain atau menunggu verifikasi.
                    </InfoNote>
                  </div>
                )}

                {notice && (
                  <div className="mt-4">
                    <InfoNote tone="success">{notice}</InfoNote>
                  </div>
                )}

                {outstanding > 0 ? (
                  <form onSubmit={submitPayment} className="mt-5" noValidate>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="block">
                        <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[.08em] text-muted">Jenis pembayaran</span>
                        <select className="w-full rounded-[8px] border border-line px-3 py-[10px] text-[13px] focus:border-brand-700 focus:outline-none" value={kind} onChange={(event) => { const value = event.target.value as PaymentKind; setKind(value); setAmount(String(value === 'DP' ? dpRemaining : outstanding)); }}>
                          <option value="DP">DP (30%)</option>
                          <option value="Pelunasan">Pelunasan</option>
                        </select>
                      </label>
                      <label className="block">
                        <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[.08em] text-muted">Nominal</span>
                        <input type="number" min={1} max={outstanding} value={amount} onChange={(event) => setAmount(event.target.value)} className="w-full rounded-[8px] border border-line px-3 py-[10px] text-[13px] focus:border-brand-700 focus:outline-none" />
                      </label>
                    </div>

                    <div className="mt-3 grid grid-cols-2 gap-2.5">
                      {(['Transfer Bank', 'QRIS'] as const).map((item) => (
                        <button
                          key={item}
                          type="button"
                          onClick={() => setMethod(item)}
                          className={`flex items-center gap-2.5 rounded-[10px] border px-3.5 py-3 text-left transition ${method === item ? 'border-brand-700 bg-sky/60' : 'border-line bg-white hover:border-brand-700/40'}`}
                        >
                          <Icon name={item === 'QRIS' ? 'qr' : 'bank'} size={20} className={method === item ? 'text-brand-700' : 'text-muted'} />
                          <span>
                            <span className="block text-[13px] font-bold text-ink">{item}</span>
                            <span className="block text-[11px] text-muted">{item === 'QRIS' ? 'Scan & konfirmasi' : 'Transfer manual'}</span>
                          </span>
                        </button>
                      ))}
                    </div>

                    {method === 'Transfer Bank' ? (
                      <div className="mt-4 rounded-[10px] border border-line-soft bg-surface p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-[.1em] text-muted">Transfer ke rekening</p>
                            <p className="mt-1 text-[15px] font-extrabold text-ink">BCA · 1234567890</p>
                            <p className="text-[12px] text-muted">a.n. CV. Suka Jalan Indonesia</p>
                          </div>
                          <button type="button" onClick={() => copy('1234567890', 'rek')} className="inline-flex items-center gap-1.5 rounded-[7px] border border-line bg-white px-3 py-2 text-[11px] font-bold text-brand-700">
                            <Icon name={copied === 'rek' ? 'check' : 'copy'} size={13} /> {copied === 'rek' ? 'Tersalin' : 'Salin'}
                          </button>
                        </div>
                        <p className="mt-2 text-[11px] leading-relaxed text-muted">Cantumkan kode <strong className="font-mono text-ink">{booking.code}</strong> pada berita transfer.</p>
                      </div>
                    ) : (
                      <div className="mt-4 flex flex-col items-center gap-2 rounded-[10px] border border-line-soft bg-surface p-4 text-center">
                        <div className="grid h-32 w-32 grid-cols-7 gap-0.5 rounded-[6px] bg-white p-2 sh-soft" aria-label="Simulasi QRIS">
                          {Array.from({ length: 49 }).map((_, index) => {
                            const on = [0, 1, 2, 3, 4, 5, 6, 7, 13, 14, 16, 20, 21, 23, 27, 28, 29, 30, 31, 33, 35, 36, 38, 40, 41, 42, 43, 44, 45, 46, 47, 48, 9, 11, 18, 25, 32, 39].includes(index);
                            return <span key={index} className={on ? 'rounded-[1px] bg-[#111]' : 'rounded-[1px] bg-white'} />;
                          })}
                        </div>
                        <p className="text-[11px] font-semibold text-ink">QRIS simulasi · {formatIDR(Number(amount) || 0)}</p>
                        <p className="text-[10px] text-muted">Demo statis: QR tidak terhubung ke payment gateway. Klik tombol di bawah untuk mencatat pembayaran.</p>
                      </div>
                    )}

                    <div className="mt-4">
                      <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[.08em] text-muted">
                        {method === 'Transfer Bank' ? 'Bukti transfer (wajib)' : 'Bukti tangkapan QRIS (opsional)'}
                      </span>
                      <label className="flex cursor-pointer items-center gap-3 rounded-[9px] border border-dashed border-line bg-white px-3.5 py-3 transition hover:border-brand-700/50 hover:bg-sky/30">
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[50%] bg-surface text-brand-700">
                          <Icon name="upload" size={17} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[12px] font-semibold text-ink">{proof ? proof.name : 'Pilih berkas JPG/PNG/PDF'}</span>
                          <span className="block text-[10px] text-muted">{proof ? `${(proof.size / 1024).toFixed(0)} KB` : 'Maksimal 2 MB'}</span>
                        </span>
                        <input type="file" accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf" className="sr-only" onChange={onProof} />
                      </label>
                    </div>

                    {error && <div className="mt-3"><InfoNote tone="danger">{error}</InfoNote></div>}

                    <button type="submit" className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-[8px] bg-brand-700 text-[14px] font-bold text-white transition hover:bg-brand-800">
                      <Icon name="wallet" size={17} /> Kirim Konfirmasi Pembayaran
                    </button>
                    <p className="mt-2 text-center text-[10px] text-muted">Demo statis: berkas tidak diunggah; admin memverifikasi dari antrean pembayaran.</p>
                  </form>
                ) : (
                  <div className="mt-4">
                    <InfoNote tone="success">Seluruh tagihan sudah tercatat lunas. Silakan datang sesuai jadwal untuk serah terima unit.</InfoNote>
                  </div>
                )}
              </section>

              {/* Payment history */}
              <section className="card-surface p-5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-[15px] font-extrabold text-ink">Riwayat pembayaran</h2>
                  <span className="text-[11px] text-muted">{booking.payments.length} transaksi</span>
                </div>
                {booking.payments.length === 0 ? (
                  <p className="mt-3 rounded-[9px] border border-dashed border-line bg-surface px-4 py-5 text-center text-[12px] text-muted">Belum ada pembayaran. Bayar DP untuk memulai verifikasi.</p>
                ) : (
                  <ul className="mt-3 space-y-2">
                    {booking.payments.map((payment) => (
                      <li key={payment.id} className="flex flex-wrap items-center justify-between gap-2 rounded-[9px] border border-line-soft px-3.5 py-3">
                        <div>
                          <p className="text-[12px] font-bold text-ink">{payment.kind} · {formatIDR(payment.amount)}</p>
                          <p className="text-[10px] text-muted">{payment.method} · {formatDateTime(payment.createdAt)} · {payment.proofName || 'tanpa berkas'}</p>
                          {payment.rejectionReason && <p className="mt-0.5 text-[10px] text-danger">Alasan: {payment.rejectionReason}</p>}
                        </div>
                        <PaymentStatusBadge status={payment.status} />
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>

            {/* Sidebar */}
            <aside className="space-y-4 lg:sticky lg:top-[88px]">
              <div className="card-surface p-5">
                <p className="label-caps">Ringkasan biaya</p>
                <div className="mt-3 space-y-2 text-[12px]">
                  <Row label={`Sewa ${booking.days} hari`} value={formatIDR(booking.dailyRate * booking.days)} />
                  {booking.driverFee > 0 && <Row label="Biaya driver" value={formatIDR(booking.driverFee)} />}
                  <Row label="Subtotal" value={formatIDR(booking.subtotal)} />
                  {booking.discount > 0 && <Row label={`Promo ${booking.promoCode}`} value={`− ${formatIDR(booking.discount)}`} accent="text-[#2e7d32]" />}
                </div>
                <div className="my-3 border-t border-dashed border-line" />
                <Row label="Total" value={formatIDR(booking.total)} bold />
                <div className="mt-2 space-y-1.5 rounded-[9px] bg-surface p-3 text-[11px]">
                  <Row label="DP (30%)" value={formatIDR(booking.dpAmount)} />
                  <Row label="Sudah valid" value={formatIDR(paid)} accent="text-[#2e7d32]" />
                  {pending > 0 && <Row label="Menunggu verifikasi" value={formatIDR(pending)} accent="text-[#b26a00]" />}
                  <Row label="Sisa tagihan" value={formatIDR(outstanding)} bold />
                </div>
                <div className="mt-4 grid gap-2">
                  <Link href={`/booking/invoice?code=${encodeURIComponent(booking.code)}`} className="inline-flex h-10 items-center justify-center gap-2 rounded-[8px] border border-line text-[12px] font-bold text-ink hover:border-brand-700 hover:text-brand-700">
                    <Icon name="document" size={15} /> Lihat invoice
                  </Link>
                  <Link href="/booking/lacak" className="inline-flex h-10 items-center justify-center gap-2 rounded-[8px] text-[12px] font-semibold text-brand-700 hover:underline">
                    Lacak status booking <Icon name="arrow-right" size={14} />
                  </Link>
                </div>
              </div>

              <div className="card-surface p-5">
                <div className="flex items-center gap-2">
                  <span className="grid h-8 w-8 place-items-center rounded-[50%] bg-[#e8f5e9] text-[#2e7d32]"><Icon name="whatsapp" size={17} /></span>
                  <div>
                    <p className="text-[13px] font-bold text-ink">Konfirmasi via WhatsApp</p>
                    <p className="text-[10px] text-muted">Kirim ringkasan otomatis ke admin</p>
                  </div>
                </div>
                <pre className="mt-3 max-h-[168px] overflow-auto whitespace-pre-wrap rounded-[8px] bg-surface p-3 font-sans text-[10px] leading-relaxed text-muted">{waText}</pre>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => copy(waText, 'wa')} className="inline-flex h-9 items-center justify-center gap-1.5 rounded-[7px] border border-line text-[11px] font-bold text-ink hover:border-brand-700 hover:text-brand-700">
                    <Icon name={copied === 'wa' ? 'check' : 'copy'} size={13} /> {copied === 'wa' ? 'Tersalin' : 'Salin teks'}
                  </button>
                  <a href={waLink(waText)} target="_blank" rel="noreferrer" className="inline-flex h-9 items-center justify-center gap-1.5 rounded-[7px] bg-wa text-[11px] font-bold text-white">
                    <Icon name="whatsapp" size={14} /> Buka WA
                  </a>
                </div>
              </div>

              <div className="card-surface p-5">
                <p className="text-[12px] font-bold text-ink">Apa berikutnya?</p>
                <ol className="mt-2 space-y-2 text-[11px] leading-relaxed text-muted">
                  <li className="flex gap-2"><span className="font-bold text-brand-700">1.</span> Admin memverifikasi bukti transfer dan dokumen KTP/SIM.</li>
                  <li className="flex gap-2"><span className="font-bold text-brand-700">2.</span> Anda menerima konfirmasi jadwal via WhatsApp.</li>
                  <li className="flex gap-2"><span className="font-bold text-brand-700">3.</span> Serah terima unit: checklist, odometer, BBM, dan foto bersama.</li>
                </ol>
                <p className="mt-3 text-[10px] text-muted">Hari ini {formatDate(todayISO())}</p>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[10px] font-bold uppercase tracking-[.1em] text-muted">{label}</p>
      <p className="mt-0.5 text-[13px] font-semibold leading-relaxed text-ink">{value}</p>
    </div>
  );
}

function Row({ label, value, bold = false, accent = '' }: { label: string; value: string; bold?: boolean; accent?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <span className="text-muted">{label}</span>
      <span className={`text-right ${bold ? 'text-[15px] font-extrabold text-brand-900' : 'font-semibold'} ${accent || 'text-ink'}`}>{value}</span>
    </div>
  );
}
