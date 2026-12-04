'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { useStore } from '@/lib/store';
import { formatDate, formatDateTime, formatIDR } from '@/lib/format';
import { depositTotal, paidTotal, pendingTotal, handoverReadiness } from '@/lib/readiness';
import { AdminShell } from '@/components/AdminShell';
import { BookingStatusBadge, CarStatusBadge, EmptyState, InfoNote, PaymentStatusBadge, VerificationBadge } from '@/components/Ui';
import { Icon } from '@/components/Icon';
import type { Contract, Payment, VerificationStatus } from '@/lib/types';
import { bookingSummaryText, waLink } from '@/lib/whatsapp';

export function BookingDetailClient() {
  const params = useSearchParams();
  const code = (params.get('code') || '').toUpperCase();
  const { state, hydrated, getBooking, getCar, getRenter, verifyPayment, reviewRenter, updateBookingStatus, updateCarStatus, saveContract, completeHandover, completeReturn, updateQuotation, addPayment } = useStore();
  const booking = getBooking(code);
  const car = booking ? getCar(booking.carId) : undefined;
  const renter = booking ? getRenter(booking.renterId) : undefined;
  const isOwner = state.session?.role === 'owner';

  const [draft, setDraft] = useState<Contract | null>(null);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [renterNote, setRenterNote] = useState('');
  const [needsMaintenance, setNeedsMaintenance] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const [copied, setCopied] = useState(false);
  const [quoteDraft, setQuoteDraft] = useState({ dailyRate: 0, driverFee: 0, discount: 0, note: '' });
  const [payForm, setPayForm] = useState({ kind: 'Pelunasan' as 'DP' | 'Pelunasan', method: 'Transfer Bank' as 'Transfer Bank' | 'QRIS', amount: 0 });

  useEffect(() => {
    if (booking) {
      setDraft(JSON.parse(JSON.stringify(booking.contract)) as Contract);
      setRenterNote('');
      setNotice('');
      setError('');
      setQuoteDraft({ dailyRate: booking.dailyRate, driverFee: booking.driverFee, discount: booking.discount, note: booking.quoteNote || '' });
      setPayForm((prev) => ({ ...prev, amount: Math.max(0, booking.total - paidTotal(booking)) }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [booking?.code, booking?.contract.status, booking?.status]);

  const relatedAudits = useMemo(
    () => state.audits.filter((entry) => entry.entity === code || (renter && entry.entity === renter.name)).slice(0, 8),
    [state.audits, code, renter],
  );

  if (!hydrated) {
    return <AdminShell title="Detail transaksi"><div className="h-64 animate-pulse rounded-[14px] bg-white" /></AdminShell>;
  }

  if (!booking) {
    return (
      <AdminShell title="Detail transaksi" subtitle="Transaksi tidak ditemukan.">
        <EmptyState
          title={code ? `Kode ${code} tidak ditemukan` : 'Pilih transaksi'}
          text="Buka detail dari daftar transaksi atau gunakan kode booking yang valid."
          action={<Link href="/admin/bookings" className="rounded-[8px] bg-brand-700 px-4 py-2.5 text-[13px] font-bold text-white">Kembali ke transaksi</Link>}
        />
      </AdminShell>
    );
  }

  const paid = paidTotal(booking);
  const depositPaid = depositTotal(booking);
  const pending = pendingTotal(booking);
  const outstanding = Math.max(0, booking.total - paid);
  const checks = handoverReadiness(booking, renter);
  const canPrint = Boolean(booking.contract.checkedOutAt);

  function flash(message: string, isError = false) {
    setNotice(isError ? '' : message);
    setError(isError ? message : '');
    setTimeout(() => { setNotice(''); setError(''); }, 4000);
  }

  function setChecklist(side: 'checklistStart' | 'checklistEnd', index: number, condition: 'Baik' | 'Perlu Catatan', note?: string) {
    if (!draft) return;
    const list = draft[side].map((item, position) => (position === index ? { ...item, condition, note: note ?? item.note } : item));
    setDraft({ ...draft, [side]: list });
  }

  function addPhotos(side: 'photosStart' | 'photosEnd', files: FileList | null) {
    if (!draft || !files) return;
    setPhotoError('');
    const accepted: string[] = [];
    for (const file of Array.from(files)) {
      if (!file.type.startsWith('image/')) {
        setPhotoError('Foto harus berupa gambar JPG/PNG.');
        continue;
      }
      if (file.size > 5 * 1024 * 1024) {
        setPhotoError('Ukuran foto maksimal 5 MB.');
        continue;
      }
      accepted.push(file.name);
    }
    if (accepted.length > 0) setDraft({ ...draft, [side]: [...draft[side], ...accepted].slice(0, 8) });
  }

  function runHandover() {
    if (!draft) return;
    saveContract(booking!.code, draft);
    const result = completeHandover(booking!.code, draft);
    flash(result.ok ? 'Serah terima tersimpan. Status booking menjadi Berjalan.' : result.error || 'Gagal menyimpan serah terima.', !result.ok);
  }

  function runReturn() {
    if (!draft) return;
    if (draft.odoEnd === undefined || draft.fuelEnd === undefined) {
      flash('Odometer dan BBM akhir wajib diisi.', true);
      return;
    }
    if (draft.photosEnd.length === 0) {
      flash('Minimal satu foto pengembalian wajib dilampirkan.', true);
      return;
    }
    const result = completeReturn(booking!.code, draft, needsMaintenance);
    if (result.ok) flash(`Pengembalian tersimpan. Unit menjadi ${needsMaintenance ? 'Maintenance' : 'Tersedia'}.`);
    else flash(result.error || 'Gagal menyimpan pengembalian.', true);
  }

  return (
    <AdminShell
      title={booking.code}
      subtitle={`${booking.customerName} · ${car?.name || 'Unit'} · ${formatDate(booking.startDate)} s/d ${formatDate(booking.endDate)}`}
      eyebrow="Detail transaksi"
      actions={
        <>
          <Link href="/admin/bookings" className="inline-flex h-9 items-center gap-1.5 rounded-[8px] border border-line bg-white px-3 text-[12px] font-semibold text-ink hover:border-brand-700 hover:text-brand-700">
            <Icon name="arrow-left" size={14} /> Daftar
          </Link>
          <Link href={`/booking/invoice?code=${encodeURIComponent(booking.code)}`} className="inline-flex h-9 items-center gap-1.5 rounded-[8px] border border-line bg-white px-3 text-[12px] font-semibold text-ink hover:border-brand-700 hover:text-brand-700">
            <Icon name="document" size={14} /> Invoice
          </Link>
          <Link href={`/admin/handover/print?code=${encodeURIComponent(booking.code)}`} className={`inline-flex h-9 items-center gap-1.5 rounded-[8px] px-3 text-[12px] font-bold text-white ${canPrint ? 'bg-brand-700' : 'pointer-events-none bg-muted-soft'}`}>
            <Icon name="printer" size={14} /> Cetak berita acara
          </Link>
        </>
      }
    >
      {(notice || error) && (
        <div className="mb-4">
          <InfoNote tone={error ? 'danger' : 'success'}>{error || notice}</InfoNote>
        </div>
      )}

      <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <InfoTile label="Status booking" value={<BookingStatusBadge status={booking.status} />} />
        <InfoTile label="Verifikasi penyewa" value={<VerificationBadge status={renter?.verificationStatus || 'Menunggu'} />} />
        <InfoTile label="Pembayaran sewa" value={<span className="text-[15px] font-extrabold text-ink">{formatIDR(paid)}</span>} note={pending > 0 ? `${formatIDR(pending)} menunggu verifikasi` : `Sisa ${formatIDR(outstanding)}`} />
        <InfoTile label="Total tagihan" value={<span className="text-[15px] font-extrabold text-brand-900">{formatIDR(booking.total)}</span>} note={`DP ${formatIDR(booking.dpAmount)} · ${booking.days} hari`} />
        <InfoTile label="Deposit jaminan" value={<span className="text-[15px] font-extrabold text-ink">{formatIDR(depositPaid || booking.contract.deposit)}</span>} note="Dicatat terpisah dari sewa" />
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(300px,.65fr)]">
        <div className="space-y-4">
          {/* Rental + cost */}
          <section className="card-surface overflow-hidden">
            <div className="flex items-center justify-between gap-2 border-b border-line-soft px-5 py-3.5">
              <h2 className="text-[14px] font-extrabold text-ink">Rincian sewa</h2>
              <span className="text-[10px] text-muted">Dibuat {formatDateTime(booking.createdAt)}</span>
            </div>
            <div className="grid gap-4 px-5 py-4 sm:grid-cols-2">
              <Field label="Unit" value={car ? `${car.name} (${car.plate})` : '—'} />
              <Field label="Jenis layanan" value={booking.service || booking.rentalType} />
              <Field label="Penjemputan" value={booking.pickup} />
              <Field label="Tujuan" value={booking.destination || '—'} />
              <Field label="Mulai" value={`${formatDate(booking.startDate)} · ${booking.startTime}`} />
              <Field label="Selesai" value={`${formatDate(booking.endDate)} · ${booking.endTime}`} />
              <Field label="Penyewa" value={`${booking.customerName} · ${booking.phone}`} />
              <Field label="Email" value={booking.email} />
              {booking.corporateId && <Field label="Korporat" value={state.corporates.find((item) => item.id === booking.corporateId)?.company || '—'} />}
              {booking.notes && <div className="sm:col-span-2"><Field label="Catatan penyewa" value={booking.notes} /></div>}
            </div>
            <div className="border-t border-line-soft bg-surface/60 px-5 py-4">
              <div className="flex flex-col items-end gap-1.5 text-[12px]">
                <CostLine label={`Sewa ${booking.days} hari × ${formatIDR(booking.dailyRate)}`} value={formatIDR(booking.dailyRate * booking.days)} />
                {booking.driverFee > 0 && <CostLine label="Biaya driver" value={formatIDR(booking.driverFee)} />}
                {booking.discount > 0 && <CostLine label={`Diskon ${booking.promoCode}`} value={`− ${formatIDR(booking.discount)}`} />}
                <CostLine label="Total" value={formatIDR(booking.total)} bold />
                <CostLine label="DP (30%)" value={formatIDR(booking.dpAmount)} />
                <CostLine label="Dibayar valid" value={formatIDR(paid)} />
                <CostLine label="Sisa tagihan" value={formatIDR(outstanding)} bold />
                {isOwner && <CostLine label={`Komisi ${booking.commissionRate}%`} value={formatIDR(booking.commissionAmount)} accent="text-[#6a1b9a]" />}
                {booking.quoteNote && <p className="mt-1 max-w-[360px] text-right text-[10px] italic text-muted">{booking.quoteNote}</p>}
              </div>
            </div>
          </section>

          {/* Quotation (FR-05 / FR-06) */}
          <section className="card-surface overflow-hidden">
            <div className="flex items-center justify-between gap-2 border-b border-line-soft px-5 py-3.5">
              <div>
                <h2 className="text-[14px] font-extrabold text-ink">Quotation admin</h2>
                <p className="text-[10px] text-muted">Sesuaikan tarif dan diskon; nilai tersimpan pada transaksi ini saja.</p>
              </div>
              {booking.quoteNote && <span className="rounded-[50%] bg-[#e8f5e9] px-2 py-0.5 text-[9px] font-bold text-[#2e7d32]">Quotation tersimpan</span>}
            </div>
            <div className="grid gap-3 px-5 py-4 sm:grid-cols-4">
              <label className="block">
                <span className="mb-1 block text-[10px] font-bold uppercase tracking-[.08em] text-muted">Tarif harian</span>
                <input type="number" min={0} value={quoteDraft.dailyRate} onChange={(event) => setQuoteDraft({ ...quoteDraft, dailyRate: Number(event.target.value) })} className="w-full rounded-[7px] border border-line px-2.5 py-2 text-[12px] focus:border-brand-700 focus:outline-none" />
              </label>
              <label className="block">
                <span className="mb-1 block text-[10px] font-bold uppercase tracking-[.08em] text-muted">Biaya driver</span>
                <input type="number" min={0} value={quoteDraft.driverFee} onChange={(event) => setQuoteDraft({ ...quoteDraft, driverFee: Number(event.target.value) })} className="w-full rounded-[7px] border border-line px-2.5 py-2 text-[12px] focus:border-brand-700 focus:outline-none" />
              </label>
              <label className="block">
                <span className="mb-1 block text-[10px] font-bold uppercase tracking-[.08em] text-muted">Diskon</span>
                <input type="number" min={0} value={quoteDraft.discount} onChange={(event) => setQuoteDraft({ ...quoteDraft, discount: Number(event.target.value) })} className="w-full rounded-[7px] border border-line px-2.5 py-2 text-[12px] focus:border-brand-700 focus:outline-none" />
              </label>
              <label className="block">
                <span className="mb-1 block text-[10px] font-bold uppercase tracking-[.08em] text-muted">Catatan quotation</span>
                <input value={quoteDraft.note} onChange={(event) => setQuoteDraft({ ...quoteDraft, note: event.target.value })} placeholder="mis. paket corporate" className="w-full rounded-[7px] border border-line px-2.5 py-2 text-[12px] focus:border-brand-700 focus:outline-none" />
              </label>
            </div>
            <div className="border-t border-line-soft bg-surface/60 px-5 py-3">
              <button
                type="button"
                disabled={isOwner}
                onClick={() => {
                  const result = updateQuotation(booking.code, quoteDraft);
                  flash(result.ok ? 'Quotation tersimpan dan terlihat oleh penyewa.' : result.error || 'Gagal menyimpan quotation.', !result.ok);
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-[8px] bg-brand-700 px-3.5 text-[12px] font-bold text-white hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Icon name="document" size={14} /> Simpan quotation
              </button>
              <span className="ml-2 text-[10px] text-muted">Total kini {formatIDR(booking.total)} · DP dapat berubah setelah disimpan.</span>
            </div>
          </section>

          {/* Payments */}
          <section className="card-surface overflow-hidden">
            <div className="flex items-center justify-between gap-2 border-b border-line-soft px-5 py-3.5">
              <h2 className="text-[14px] font-extrabold text-ink">Pembayaran</h2>
              <span className="text-[10px] text-muted">{booking.payments.length} transaksi</span>
            </div>
            {booking.payments.length === 0 ? (
              <p className="px-5 py-6 text-center text-[12px] text-muted">Belum ada pembayaran diunggah penyewa.</p>
            ) : (
              <ul className="divide-y divide-line-soft">
                {booking.payments.map((payment) => (
                  <PaymentRow key={payment.id} payment={payment} onVerify={(valid, reason) => { verifyPayment(booking.code, payment.id, valid, reason); flash(valid ? 'Pembayaran dinyatakan valid.' : 'Pembayaran ditolak dengan alasan tercatat.'); }} />
                ))}
              </ul>
            )}
            {!isOwner && (
              <div className="flex flex-wrap items-end gap-1.5 border-t border-line-soft bg-surface/60 px-5 py-3">
                <label className="block">
                  <span className="mb-1 block text-[9px] font-bold uppercase tracking-[.08em] text-muted">Catat pembayaran</span>
                  <select aria-label="Jenis pembayaran manual" value={payForm.kind} onChange={(event) => setPayForm({ ...payForm, kind: event.target.value as 'DP' | 'Pelunasan' })} className="rounded-[6px] border border-line bg-white px-2 py-1.5 text-[10px]">
                    <option value="DP">DP</option>
                    <option value="Pelunasan">Pelunasan</option>
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1 block text-[9px] font-bold uppercase tracking-[.08em] text-muted">Metode</span>
                  <select aria-label="Metode pembayaran manual" value={payForm.method} onChange={(event) => setPayForm({ ...payForm, method: event.target.value as 'Transfer Bank' | 'QRIS' })} className="rounded-[6px] border border-line bg-white px-2 py-1.5 text-[10px]">
                    <option>Transfer Bank</option>
                    <option>QRIS</option>
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1 block text-[9px] font-bold uppercase tracking-[.08em] text-muted">Nominal</span>
                  <input aria-label="Nominal pembayaran manual" type="number" min={1} value={payForm.amount || ''} onChange={(event) => setPayForm({ ...payForm, amount: Number(event.target.value) })} className="w-[120px] rounded-[6px] border border-line bg-white px-2 py-1.5 text-[10px]" />
                </label>
                <button type="button" aria-label="Simpan pembayaran manual" onClick={() => {
                  const result = addPayment(booking.code, { kind: payForm.kind, method: payForm.method, amount: payForm.amount, proofName: 'pembayaran-manual.pdf', proofType: 'application/pdf', proofSize: 100000 });
                  flash(result.ok ? 'Pembayaran dicatat, menunggu verifikasi.' : result.error || 'Gagal mencatat pembayaran.', !result.ok);
                }} className="inline-flex h-8 items-center gap-1 rounded-[6px] bg-brand-700 px-2.5 text-[10px] font-bold text-white">
                  <Icon name="wallet" size={11} /> Simpan
                </button>
              </div>
            )}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line-soft bg-surface/60 px-5 py-3 text-[11px]">
              <span className="text-muted">Deposit jaminan diterima: <strong className="text-ink">{formatIDR(depositPaid)}</strong> dari kewajiban {formatIDR(booking.contract.deposit)}</span>
              {depositPaid < booking.contract.deposit && (
                <button type="button" onClick={() => {
                  const result = addPayment(booking.code, { kind: 'Deposit', method: 'Transfer Bank', amount: booking.contract.deposit, proofName: 'deposit-manual.pdf', proofType: 'application/pdf', proofSize: 120000 });
                  flash(result.ok ? 'Deposit dicatat dan menunggu verifikasi.' : result.error || 'Gagal mencatat deposit.', !result.ok);
                }} className="inline-flex h-7 items-center gap-1 rounded-[6px] border border-line bg-white px-2.5 text-[10px] font-bold text-brand-700 hover:border-brand-700">
                  <Icon name="check" size={11} /> Catat deposit
                </button>
              )}
            </div>
            {booking.payments.some((payment) => payment.status === 'Menunggu Verifikasi') && (
              <div className="border-t border-line-soft bg-[#fff8e1] px-5 py-2.5 text-[11px] text-[#8a5a00]">
                Periksa nominal, metode, dan bukti sebelum menyatakan valid. Penolakan wajib menyertakan alasan.
              </div>
            )}
          </section>

          {/* Contract / handover */}
          <section className="card-surface overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line-soft px-5 py-3.5">
              <div>
                <h2 className="text-[14px] font-extrabold text-ink">Kontrak &amp; serah terima</h2>
                <p className="text-[10px] text-muted">Status dokumen: {booking.contract.status}</p>
              </div>
              {canPrint && (
                <Link href={`/admin/handover/print?code=${encodeURIComponent(booking.code)}`} className="inline-flex items-center gap-1.5 text-[11px] font-bold text-brand-700 hover:underline">
                  <Icon name="printer" size={13} /> Cetak
                </Link>
              )}
            </div>

            <div className="border-b border-line-soft bg-surface/50 px-5 py-3">
              <p className="text-[9px] font-bold uppercase tracking-[.1em] text-muted">Checklist kesiapan serah terima</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <Readiness ok={checks.renterApproved} label="Verifikasi penyewa" />
                <Readiness ok={checks.dpPaid} label="DP valid" />
                <Readiness ok={checks.fullyPaid} label="Sewa lunas" />
                <Readiness ok={checks.odoFilled} label="Odometer & BBM" />
                <Readiness ok={checks.checklistFilled} label="Checklist kondisi" />
                <Readiness ok={checks.photosAttached} label="Foto dokumentasi" />
              </div>
            </div>

            {!draft ? null : booking.contract.status === 'Draft' ? (
              <div className="px-5 py-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[12px] font-bold text-ink">Form serah terima unit</p>
                  <Link href="/admin/renters" className="text-[11px] font-bold text-brand-700 hover:underline">Buka verifikasi penyewa →</Link>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <label className="block">
                    <span className="mb-1 block text-[10px] font-bold uppercase tracking-[.08em] text-muted">Odometer awal (km)</span>
                    <input type="number" min={0} value={draft.odoStart ?? ''} onChange={(event) => setDraft({ ...draft, odoStart: event.target.value === '' ? undefined : Number(event.target.value) })} className="w-full rounded-[7px] border border-line px-2.5 py-2 text-[12px] focus:border-brand-700 focus:outline-none" />
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-[10px] font-bold uppercase tracking-[.08em] text-muted">BBM awal (%)</span>
                    <input type="number" min={0} max={100} value={draft.fuelStart ?? ''} onChange={(event) => setDraft({ ...draft, fuelStart: event.target.value === '' ? undefined : Number(event.target.value) })} className="w-full rounded-[7px] border border-line px-2.5 py-2 text-[12px] focus:border-brand-700 focus:outline-none" />
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-[10px] font-bold uppercase tracking-[.08em] text-muted">Deposit (Rp)</span>
                    <input type="number" min={0} value={draft.deposit} onChange={(event) => setDraft({ ...draft, deposit: Number(event.target.value) })} className="w-full rounded-[7px] border border-line px-2.5 py-2 text-[12px] focus:border-brand-700 focus:outline-none" />
                  </label>
                </div>

                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <ChecklistEditor title="Checklist kondisi awal" items={draft.checklistStart} onChange={(index, condition, note) => setChecklist('checklistStart', index, condition, note)} />
                  <div>
                    <p className="mb-1.5 text-[10px] font-bold uppercase tracking-[.08em] text-muted">Foto dokumentasi awal</p>
                    <PhotoList photos={draft.photosStart} onRemove={(index) => setDraft({ ...draft, photosStart: draft.photosStart.filter((_, position) => position !== index) })} />
                    <label className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] border border-dashed border-line px-3 py-2 text-[11px] font-semibold text-brand-700 hover:border-brand-700">
                      <Icon name="camera" size={14} /> Tambah foto
                      <input type="file" accept="image/*" multiple className="sr-only" onChange={(event) => addPhotos('photosStart', event.target.files)} />
                    </label>
                    {photoError && <p className="mt-1 text-[10px] text-danger">{photoError}</p>}
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <button type="button" disabled={isOwner} onClick={runHandover} className="inline-flex h-9 items-center gap-1.5 rounded-[8px] bg-brand-700 px-3.5 text-[12px] font-bold text-white hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-40">
                    <Icon name="key" size={14} /> Simpan &amp; Serahkan Unit
                  </button>
                  <button type="button" disabled={isOwner} onClick={() => { saveContract(booking.code, draft); flash('Draft kontrak disimpan.'); }} className="inline-flex h-9 items-center gap-1.5 rounded-[8px] border border-line px-3.5 text-[12px] font-semibold text-ink hover:border-brand-700 hover:text-brand-700 disabled:cursor-not-allowed disabled:opacity-40">
                    Simpan draft
                  </button>
                  {!checks.ready && <span className="text-[10px] text-[#b26a00]">Lengkapi semua syarat sebelum serah terima.</span>}
                </div>
              </div>
            ) : booking.contract.status === 'Serah Terima Selesai' ? (
              <div className="px-5 py-4">
                <InfoNote tone="info">Unit sudah diserahkan {formatDateTime(booking.contract.checkedOutAt || '')}. Isi data pengembalian saat unit kembali.</InfoNote>
                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <Field label="Odometer awal" value={`${booking.contract.odoStart?.toLocaleString('id-ID')} km`} />
                  <Field label="BBM awal" value={`${booking.contract.fuelStart}%`} />
                  <Field label="Deposit" value={formatIDR(booking.contract.deposit)} />
                  <Field label="Foto awal" value={`${booking.contract.photosStart.length} berkas`} />
                </div>

                <div className="mt-4 border-t border-line-soft pt-4">
                  <p className="text-[12px] font-bold text-ink">Form pengembalian unit</p>
                  <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    <label className="block">
                      <span className="mb-1 block text-[10px] font-bold uppercase tracking-[.08em] text-muted">Odometer akhir (km)</span>
                      <input type="number" min={0} value={draft.odoEnd ?? ''} onChange={(event) => setDraft({ ...draft, odoEnd: event.target.value === '' ? undefined : Number(event.target.value) })} className="w-full rounded-[7px] border border-line px-2.5 py-2 text-[12px] focus:border-brand-700 focus:outline-none" />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-[10px] font-bold uppercase tracking-[.08em] text-muted">BBM akhir (%)</span>
                      <input type="number" min={0} max={100} value={draft.fuelEnd ?? ''} onChange={(event) => setDraft({ ...draft, fuelEnd: event.target.value === '' ? undefined : Number(event.target.value) })} className="w-full rounded-[7px] border border-line px-2.5 py-2 text-[12px] focus:border-brand-700 focus:outline-none" />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-[10px] font-bold uppercase tracking-[.08em] text-muted">Deposit dikembalikan (Rp)</span>
                      <input type="number" min={0} value={draft.deposit} onChange={(event) => setDraft({ ...draft, deposit: Number(event.target.value) })} className="w-full rounded-[7px] border border-line px-2.5 py-2 text-[12px] focus:border-brand-700 focus:outline-none" />
                    </label>
                  </div>

                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <ChecklistEditor title="Checklist kondisi akhir" items={draft.checklistEnd} onChange={(index, condition, note) => setChecklist('checklistEnd', index, condition, note)} />
                    <div>
                      <p className="mb-1.5 text-[10px] font-bold uppercase tracking-[.08em] text-muted">Foto pengembalian</p>
                      <PhotoList photos={draft.photosEnd} onRemove={(index) => setDraft({ ...draft, photosEnd: draft.photosEnd.filter((_, position) => position !== index) })} />
                      <label className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] border border-dashed border-line px-3 py-2 text-[11px] font-semibold text-brand-700 hover:border-brand-700">
                        <Icon name="camera" size={14} /> Tambah foto
                        <input type="file" accept="image/*" multiple className="sr-only" onChange={(event) => addPhotos('photosEnd', event.target.files)} />
                      </label>
                    </div>
                  </div>

                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <label className="block">
                      <span className="mb-1 block text-[10px] font-bold uppercase tracking-[.08em] text-muted">Catatan kerusakan</span>
                      <textarea value={draft.damageNote || ''} onChange={(event) => setDraft({ ...draft, damageNote: event.target.value })} placeholder="Kosongkan jika tidak ada kerusakan" className="min-h-[64px] w-full rounded-[7px] border border-line px-2.5 py-2 text-[12px] focus:border-brand-700 focus:outline-none" />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-[10px] font-bold uppercase tracking-[.08em] text-muted">Catatan pengembalian</span>
                      <textarea value={draft.returnNote || ''} onChange={(event) => setDraft({ ...draft, returnNote: event.target.value })} placeholder="Kondisi unit, selisih BBM, keterlambatan…" className="min-h-[64px] w-full rounded-[7px] border border-line px-2.5 py-2 text-[12px] focus:border-brand-700 focus:outline-none" />
                    </label>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <button type="button" disabled={isOwner} onClick={runReturn} className="inline-flex h-9 items-center gap-1.5 rounded-[8px] bg-[#2e7d32] px-3.5 text-[12px] font-bold text-white hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-40">
                      <Icon name="check-circle" size={14} /> Selesaikan Pengembalian
                    </button>
                    <label className="inline-flex items-center gap-1.5 text-[11px] text-muted">
                      <input type="checkbox" checked={needsMaintenance} onChange={(event) => setNeedsMaintenance(event.target.checked)} className="h-3.5 w-3.5 accent-[#1565c0]" />
                      Unit perlu maintenance setelah kembali
                    </label>
                  </div>
                </div>
              </div>
            ) : (
              <div className="px-5 py-4">
                <InfoNote tone="success">Pengembalian selesai {formatDateTime(booking.contract.returnedAt || '')}. Odometer akhir {booking.contract.odoEnd?.toLocaleString('id-ID')} km · BBM {booking.contract.fuelEnd}%.</InfoNote>
                {booking.contract.returnNote && <p className="mt-2 text-[12px] text-muted">{booking.contract.returnNote}</p>}
                {booking.contract.damageNote && <p className="mt-1 text-[12px] text-[#c62828]">Kerusakan: {booking.contract.damageNote}</p>}
                <Link href={`/admin/handover/print?code=${encodeURIComponent(booking.code)}`} className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-bold text-brand-700 hover:underline">
                  <Icon name="printer" size={13} /> Cetak berita acara lengkap
                </Link>
              </div>
            )}
          </section>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <section className="card-surface p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[14px] font-extrabold text-ink">Penyewa</h2>
              <VerificationBadge status={renter?.verificationStatus || 'Menunggu'} />
            </div>
            <div className="mt-3 space-y-1.5 text-[12px]">
              <p className="text-[14px] font-bold text-ink">{renter?.name || booking.customerName}</p>
              <p className="text-muted">{booking.phone}</p>
              <p className="text-muted">{booking.email}</p>
              <p className="leading-relaxed text-muted">{renter?.address || '—'}</p>
            </div>
            <div className="mt-3 rounded-[8px] border border-line-soft bg-surface p-3 text-[11px]">
              <div className="flex justify-between gap-2"><span className="text-muted">KTP</span><span className="font-mono text-ink">{renter?.ktpNumber || '—'}</span></div>
              <div className="mt-1 flex justify-between gap-2"><span className="text-muted">SIM</span><span className="font-mono text-ink">{renter?.simNumber || '—'}</span></div>
              <div className="mt-1 flex justify-between gap-2"><span className="text-muted">Dokumen</span><span className="truncate font-semibold text-brand-700">{renter?.docName || '—'}</span></div>
              <div className="mt-1 flex justify-between gap-2"><span className="text-muted">Ukuran</span><span className="text-ink">{renter?.docSize ? `${(renter.docSize / 1024).toFixed(0)} KB` : '—'}</span></div>
            </div>
            <p className="mt-2 flex items-start gap-1 text-[10px] leading-relaxed text-muted"><Icon name="lock" size={11} className="mt-0.5 shrink-0" /> Berkas identitas hanya untuk admin berwenang. Demo menyimpan metadata saja.</p>
            {renter && renter.verificationStatus !== 'Disetujui' && (
              <div className="mt-3 border-t border-line-soft pt-3">
                <textarea value={renterNote} onChange={(event) => setRenterNote(event.target.value)} placeholder="Catatan verifikasi untuk penyewa (wajib jika perlu perbaikan / ditolak)" className="min-h-[54px] w-full rounded-[7px] border border-line px-2.5 py-2 text-[11px] focus:border-brand-700 focus:outline-none" />
                <div className="mt-2 grid grid-cols-3 gap-1.5">
                  {(['Disetujui', 'Perlu Perbaikan', 'Ditolak'] as VerificationStatus[]).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => { reviewRenter(renter.id, status, renterNote || undefined); flash(`Verifikasi penyewa: ${status}.`); }}
                      className={`rounded-[6px] px-1.5 py-1.5 text-[10px] font-bold ${
                        status === 'Disetujui' ? 'bg-[#e8f5e9] text-[#2e7d32]' : status === 'Perlu Perbaikan' ? 'bg-[#fff3e0] text-[#e65100]' : 'bg-[#fdecea] text-[#c62828]'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {renter?.verificationNote && <p className="mt-2 text-[10px] leading-relaxed text-muted">Catatan: {renter.verificationNote}</p>}
          </section>

          <section className="card-surface p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[14px] font-extrabold text-ink">Unit</h2>
              {car && <CarStatusBadge status={car.status} />}
            </div>
            {car ? (
              <>
                <p className="mt-2 text-[14px] font-bold text-ink">{car.name}</p>
                <p className="text-[11px] text-muted">{car.plate} · {car.year} · {car.color}</p>
                <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
                  <div><p className="text-muted">Odometer</p><p className="font-semibold text-ink">{car.odometer.toLocaleString('id-ID')} km</p></div>
                  <div><p className="text-muted">BBM</p><p className="font-semibold text-ink">{car.fuel}%</p></div>
                </div>
                <div className="mt-3">
                  <p className="mb-1 text-[9px] font-bold uppercase tracking-[.1em] text-muted">Ubah status unit</p>
                  <select
                    value={car.status}
                    onChange={(event) => { updateCarStatus(car.id, event.target.value as typeof car.status); flash('Status unit diperbarui.'); }}
                    className="w-full rounded-[7px] border border-line px-2.5 py-2 text-[11px] focus:border-brand-700 focus:outline-none"
                  >
                    {(['Tersedia', 'Dibooking', 'Disewa', 'Maintenance'] as const).map((status) => <option key={status}>{status}</option>)}
                  </select>
                </div>
                <Link href="/admin/fleet" className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-brand-700 hover:underline">Lihat jadwal armada <Icon name="arrow-right" size={12} /></Link>
              </>
            ) : (
              <p className="mt-2 text-[12px] text-muted">Unit tidak ditemukan.</p>
            )}
          </section>

          <section className="card-surface p-5">
            <h2 className="text-[14px] font-extrabold text-ink">Format pesan WhatsApp</h2>
            <p className="mt-0.5 text-[10px] text-muted">Ringkasan siap diteruskan ke grup operasional/driver.</p>
            <pre className="mt-2 max-h-[190px] overflow-auto whitespace-pre-wrap rounded-[8px] bg-surface p-2.5 font-sans text-[10px] leading-relaxed text-muted">{bookingSummaryText(booking, car, renter?.verificationStatus)}</pre>
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(bookingSummaryText(booking, car, renter?.verificationStatus));
                    setCopied(true);
                    window.setTimeout(() => setCopied(false), 2000);
                  } catch {
                    flash('Browser menolak akses clipboard. Salin teks secara manual.', true);
                  }
                }}
                className="inline-flex h-8 items-center justify-center gap-1 rounded-[6px] border border-line bg-white text-[10px] font-bold text-ink hover:border-brand-700"
              >
                <Icon name={copied ? 'check' : 'copy'} size={11} /> {copied ? 'Tersalin' : 'Salin teks'}
              </button>
              <a href={waLink(bookingSummaryText(booking, car, renter?.verificationStatus))} target="_blank" rel="noreferrer" className="inline-flex h-8 items-center justify-center gap-1 rounded-[6px] bg-wa text-[10px] font-bold text-white">
                <Icon name="whatsapp" size={11} /> Buka WA
              </a>
            </div>
          </section>

          <section className="card-surface p-5">
            <h2 className="text-[14px] font-extrabold text-ink">Ubah status booking</h2>
            <p className="mt-0.5 text-[10px] text-muted">Gunakan serah terima untuk status Berjalan. Pembatalan membebaskan unit.</p>
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              {(['Menunggu Pembayaran', 'Dikonfirmasi', 'Berjalan', 'Selesai', 'Dibatalkan'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  disabled={booking.status === status || isOwner}
                  onClick={() => {
                    if (status === 'Dibatalkan' && !window.confirm('Batalkan booking ini? Unit akan dibebaskan.')) return;
                    updateBookingStatus(booking.code, status);
                    flash(`Status booking menjadi ${status}.`);
                  }}
                  className={`rounded-[6px] border px-2 py-1.5 text-[10px] font-semibold transition ${
                    booking.status === status ? 'border-brand-700 bg-sky text-brand-700' : 'border-line text-ink hover:border-brand-700/40'
                  } disabled:cursor-default`}
                >
                  {status}
                </button>
              ))}
            </div>
          </section>

          <section className="card-surface p-5">
            <h2 className="text-[14px] font-extrabold text-ink">Jejak audit transaksi</h2>
            <ul className="mt-3 space-y-2.5">
              {relatedAudits.length === 0 && <li className="text-[11px] text-muted">Belum ada aktivitas tercatat.</li>}
              {relatedAudits.map((entry) => (
                <li key={entry.id} className="border-l-2 border-line pl-2.5">
                  <p className="text-[11px] font-semibold text-ink">{entry.action}</p>
                  <p className="text-[10px] leading-relaxed text-muted">{entry.detail}</p>
                  <p className="text-[9px] text-muted">{formatDateTime(entry.at)} · {entry.actor}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </AdminShell>
  );
}

function InfoTile({ label, value, note }: { label: string; value: React.ReactNode; note?: string }) {
  return (
    <div className="card-surface px-4 py-3">
      <p className="text-[9px] font-bold uppercase tracking-[.1em] text-muted">{label}</p>
      <div className="mt-1.5">{value}</div>
      {note && <p className="mt-1 text-[10px] text-muted">{note}</p>}
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[9px] font-bold uppercase tracking-[.1em] text-muted">{label}</p>
      <p className="mt-0.5 text-[12px] font-semibold leading-relaxed text-ink">{value}</p>
    </div>
  );
}

function CostLine({ label, value, bold = false, accent = '' }: { label: string; value: string; bold?: boolean; accent?: string }) {
  return (
    <div className="flex w-full max-w-[360px] items-baseline justify-between gap-3">
      <span className="text-muted">{label}</span>
      <span className={`${bold ? 'text-[14px] font-extrabold' : 'font-semibold'} ${accent || 'text-ink'}`}>{value}</span>
    </div>
  );
}

function Readiness({ ok, label }: { ok: boolean; label: string }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-[50%] px-2 py-0.5 text-[10px] font-semibold ${ok ? 'bg-[#e8f5e9] text-[#2e7d32]' : 'bg-[#fff8e1] text-[#b26a00]'}`}>
      <Icon name={ok ? 'check' : 'alert'} size={11} /> {label}
    </span>
  );
}

function ChecklistEditor({ title, items, onChange }: { title: string; items: Contract['checklistStart']; onChange: (index: number, condition: 'Baik' | 'Perlu Catatan', note?: string) => void }) {
  return (
    <div>
      <p className="mb-1.5 text-[10px] font-bold uppercase tracking-[.08em] text-muted">{title}</p>
      <ul className="space-y-1.5">
        {items.map((item, index) => (
          <li key={item.label} className="rounded-[7px] border border-line-soft px-2.5 py-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-ink">{item.label}</span>
              <div className="flex gap-1">
                {(['Baik', 'Perlu Catatan'] as const).map((condition) => (
                  <button
                    key={condition}
                    type="button"
                    onClick={() => onChange(index, condition, condition === 'Baik' ? undefined : item.note)}
                    className={`rounded px-1.5 py-0.5 text-[9px] font-bold ${item.condition === condition ? (condition === 'Baik' ? 'bg-[#e8f5e9] text-[#2e7d32]' : 'bg-[#fff3e0] text-[#e65100]') : 'bg-surface text-muted'}`}
                  >
                    {condition === 'Baik' ? 'Baik' : 'Catatan'}
                  </button>
                ))}
              </div>
            </div>
            {item.condition === 'Perlu Catatan' && (
              <input value={item.note || ''} onChange={(event) => onChange(index, 'Perlu Catatan', event.target.value)} placeholder="Catatan kondisi…" className="mt-1 w-full rounded border border-line px-2 py-1 text-[10px] focus:border-brand-700 focus:outline-none" />
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

function PhotoList({ photos, onRemove }: { photos: string[]; onRemove: (index: number) => void }) {
  if (photos.length === 0) {
    return <p className="rounded-[7px] border border-dashed border-line bg-surface px-3 py-2.5 text-[10px] text-muted">Belum ada foto.</p>;
  }
  return (
    <ul className="flex flex-wrap gap-1.5">
      {photos.map((photo, index) => (
        <li key={`${photo}-${index}`} className="inline-flex max-w-full items-center gap-1 rounded-[6px] bg-[#e8f5e9] px-2 py-1 text-[10px] font-semibold text-[#2e7d32]">
          <Icon name="camera" size={11} /> <span className="max-w-[140px] truncate">{photo}</span>
          <button type="button" onClick={() => onRemove(index)} aria-label={`Hapus ${photo}`} className="text-[#2e7d32]/60 hover:text-danger"><Icon name="x" size={10} /></button>
        </li>
      ))}
    </ul>
  );
}

function PaymentRow({ payment, onVerify }: { payment: Payment; onVerify: (valid: boolean, reason?: string) => void }) {
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState('');

  return (
    <li className="px-5 py-3.5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-[12px] font-bold text-ink">{payment.kind} · {formatIDR(payment.amount)}</p>
          <p className="text-[10px] text-muted">{payment.method} · {formatDateTime(payment.createdAt)}</p>
          <p className="text-[10px] text-muted">Bukti: {payment.proofName || '—'} {payment.proofSize ? `(${(payment.proofSize / 1024).toFixed(0)} KB)` : ''}</p>
          {payment.rejectionReason && <p className="mt-1 text-[10px] font-semibold text-danger">Alasan penolakan: {payment.rejectionReason}</p>}
        </div>
        <PaymentStatusBadge status={payment.status} />
      </div>

      {payment.status === 'Menunggu Verifikasi' && (
        <div className="mt-2.5">
          {rejecting ? (
            <div className="rounded-[8px] border border-[#f5c6cb] bg-[#fdecea] p-2.5">
              <textarea value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Tulis alasan penolakan (wajib) — mis. nominal tidak sesuai / bukti buram" className="min-h-[50px] w-full rounded-[6px] border border-[#f5c6cb] px-2 py-1.5 text-[11px] focus:border-danger focus:outline-none" />
              <div className="mt-1.5 flex gap-1.5">
                <button type="button" onClick={() => { if (!reason.trim()) return; onVerify(false, reason.trim()); setRejecting(false); }} className="rounded-[6px] bg-[#c62828] px-2.5 py-1.5 text-[10px] font-bold text-white">Tolak pembayaran</button>
                <button type="button" onClick={() => setRejecting(false)} className="rounded-[6px] border border-line bg-white px-2.5 py-1.5 text-[10px] font-semibold text-ink">Batal</button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              <button type="button" onClick={() => onVerify(true)} className="inline-flex items-center gap-1 rounded-[6px] bg-[#2e7d32] px-2.5 py-1.5 text-[10px] font-bold text-white"><Icon name="check" size={11} /> Valid</button>
              <button type="button" onClick={() => setRejecting(true)} className="inline-flex items-center gap-1 rounded-[6px] border border-[#f5c6cb] bg-white px-2.5 py-1.5 text-[10px] font-bold text-[#c62828]"><Icon name="x" size={11} /> Tidak valid</button>
            </div>
          )}
        </div>
      )}
    </li>
  );
}
