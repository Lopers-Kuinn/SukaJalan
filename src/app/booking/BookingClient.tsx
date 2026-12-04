'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { useStore } from '@/lib/store';
import { calculateQuote, rangesOverlap, rentalHours, MIN_RENTAL_HOURS } from '@/lib/pricing';
import { addDaysISO, formatDate, formatIDR, todayISO } from '@/lib/format';
import { PublicShell } from '@/components/PublicShell';
import { InfoNote, PageBanner, inputClass } from '@/components/Ui';
import { Icon } from '@/components/Icon';
import type { Car, ServiceType } from '@/lib/types';

const MAX_DOC_SIZE = 2 * 1024 * 1024;
const ACCEPTED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];

type DocMeta = { name: string; size: number; type: string };

export function BookingClient() {
  const router = useRouter();
  const params = useSearchParams();
  const { state, hydrated, createBooking } = useStore();

  const initialCarId = Number(params.get('car')) || 0;
  const initialPromo = (params.get('promo') || '').toUpperCase();

  const [carId, setCarId] = useState<number>(initialCarId);
  const [promoInput, setPromoInput] = useState(initialPromo);
  const [appliedPromo, setAppliedPromo] = useState(initialPromo);
  const [doc, setDoc] = useState<DocMeta | null>(null);
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    customerName: '',
    phone: '',
    email: '',
    address: '',
    ktpNumber: '',
    simNumber: '',
    startDate: addDaysISO(todayISO(), 2),
    endDate: addDaysISO(todayISO(), 4),
    startTime: '09:00',
    endTime: '17:00',
    rentalType: 'Lepas Kunci' as 'Lepas Kunci' | 'Dengan Driver',
    service: 'Rental Lepas Kunci' as ServiceType,
    pickup: 'Kantor Suka Jalan — Samarinda',
    destination: '',
    notes: '',
  });

  useEffect(() => {
    if (initialCarId) setCarId(initialCarId);
    if (initialPromo) {
      setPromoInput(initialPromo);
      setAppliedPromo(initialPromo);
    }
  }, [initialCarId, initialPromo]);

  const availableCars = useMemo(() => state.cars.filter((car) => car.status !== 'Maintenance'), [state.cars]);
  const car = state.cars.find((item) => item.id === carId) || availableCars[0];

  const quote = useMemo(() => {
    if (!car) return null;
    return calculateQuote({
      dailyRate: car.pricePerDay,
      start: form.startDate,
      end: form.endDate,
      startTime: form.startTime,
      endTime: form.endTime,
      rentalType: form.rentalType,
      promoCode: appliedPromo,
      promos: state.promos,
    });
  }, [car, form.startDate, form.endDate, form.startTime, form.endTime, form.rentalType, appliedPromo, state.promos]);

  const conflict = useMemo(() => {
    if (!car || !form.startDate || !form.endDate) return undefined;
    return state.bookings.find(
      (booking) =>
        booking.carId === car.id &&
        !['Dibatalkan', 'Selesai'].includes(booking.status) &&
        rangesOverlap(form.startDate, form.endDate, booking.startDate, booking.endDate),
    );
  }, [car, form.startDate, form.endDate, state.bookings]);

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function onDocChange(event: React.ChangeEvent<HTMLInputElement>) {
    setError('');
    const file = event.target.files?.[0];
    if (!file) {
      setDoc(null);
      return;
    }
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setDoc(null);
      setError('Format dokumen harus JPG, PNG, atau PDF.');
      event.target.value = '';
      return;
    }
    if (file.size > MAX_DOC_SIZE) {
      setDoc(null);
      setError('Ukuran dokumen maksimal 2 MB.');
      event.target.value = '';
      return;
    }
    setDoc({ name: file.name, size: file.size, type: file.type });
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setError('');
    if (!hydrated) {
      setError('Menyiapkan data, coba lagi sebentar.');
      return;
    }
    if (!car) {
      setError('Pilih unit terlebih dahulu.');
      return;
    }
    if (car.status === 'Maintenance') {
      setError('Unit sedang dalam perawatan.');
      return;
    }
    if (!quote || quote.days <= 0) {
      setError('Tanggal selesai harus setelah tanggal dan jam mulai.');
      return;
    }
    const hours = rentalHours(form.startDate, form.endDate, form.startTime, form.endTime);
    if (hours < MIN_RENTAL_HOURS) {
      setError('Durasi sewa minimal 24 jam. Perpanjang tanggal atau jam selesai.');
      return;
    }
    if (conflict) {
      setError(`Jadwal bertabrakan dengan booking ${conflict.code}. Pilih tanggal atau unit lain.`);
      return;
    }
    if (quote.promoError) {
      setError(quote.promoError);
      return;
    }
    if (form.customerName.trim().length < 3) {
      setError('Nama lengkap minimal 3 karakter.');
      return;
    }
    if (!/^[0-9+\-\s()]{9,18}$/.test(form.phone.trim())) {
      setError('Nomor WhatsApp tidak valid.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Format email belum benar.');
      return;
    }
    if (form.address.trim().length < 10) {
      setError('Alamat lengkap minimal 10 karakter.');
      return;
    }
    if (form.ktpNumber.replace(/\D/g, '').length !== 16) {
      setError('Nomor KTP harus 16 digit angka.');
      return;
    }
    if (form.simNumber.replace(/\D/g, '').length < 12) {
      setError('Nomor SIM minimal 12 digit angka.');
      return;
    }
    if (!doc) {
      setError('Unggah foto KTP/SIM untuk verifikasi penyewa.');
      return;
    }
    if (!agreed) {
      setError('Centang persetujuan syarat sewa dan kebijakan privasi.');
      return;
    }

    setSubmitting(true);
    const result = createBooking({
      carId: car.id,
      customerName: form.customerName.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      address: form.address.trim(),
      ktpNumber: form.ktpNumber.replace(/\s/g, ''),
      simNumber: form.simNumber.replace(/\s/g, ''),
      docName: doc.name,
      docSize: doc.size,
      docType: doc.type,
      startDate: form.startDate,
      endDate: form.endDate,
      startTime: form.startTime,
      endTime: form.endTime,
      rentalType: form.rentalType,
      service: form.service,
      pickup: form.pickup,
      destination: form.destination,
      notes: form.notes,
      promoCode: appliedPromo,
    });
    setSubmitting(false);
    if (!result.ok || !result.code) {
      setError(result.error || 'Booking gagal dibuat.');
      return;
    }
    router.push(`/booking/sukses?code=${encodeURIComponent(result.code)}`);
  }

  return (
    <PublicShell>
      <PageBanner eyebrow="Pemesanan online" title="Booking Mobil" subtitle="Lengkapi data, verifikasi dokumen, dan amankan jadwal Anda." />

      <section className="py-9 lg:py-12">
        <div className="container-site">
          <ol className="mb-6 flex flex-wrap items-center gap-2 text-[12px] font-semibold">
            {['Pilih unit & jadwal', 'Data penyewa & dokumen', 'Pembayaran & verifikasi'].map((label, index) => (
              <li key={label} className="flex items-center gap-2">
                <span className={`grid h-6 w-6 place-items-center rounded-[50%] text-[11px] font-bold ${index === 0 ? 'bg-brand-700 text-white' : 'bg-white text-muted ring-1 ring-line'}`}>{index + 1}</span>
                <span className={index === 0 ? 'text-brand-700' : 'text-muted'}>{label}</span>
                {index < 2 && <Icon name="chevron-right" size={13} className="text-muted-soft" />}
              </li>
            ))}
          </ol>

          <form onSubmit={submit} className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start xl:gap-8" noValidate>
            <div className="min-w-0 space-y-5">
              {/* Step 1 */}
              <section className="card-surface p-5 lg:p-6">
                <div className="mb-4 flex items-start gap-3">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[50%] bg-brand-700 text-[13px] font-extrabold text-white">1</span>
                  <div>
                    <h2 className="text-[17px] font-extrabold text-ink">Pilih unit & jadwal</h2>
                    <p className="text-[12px] text-muted">Ketersediaan dicek otomatis terhadap booking aktif.</p>
                  </div>
                </div>

                <div className="grid gap-2.5 sm:grid-cols-2">
                  {availableCars.map((item) => (
                    <CarOption key={item.id} car={item} selected={car?.id === item.id} onSelect={() => setCarId(item.id)} />
                  ))}
                </div>

                <div className="mt-5 grid grid-cols-1 gap-3 min-[420px]:grid-cols-2">
                  <label className="block">
                    <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[.08em] text-muted">Tanggal mulai</span>
                    <input className={inputClass} type="date" value={form.startDate} min={todayISO()} onChange={(event) => update('startDate', event.target.value)} />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[.08em] text-muted">Jam mulai</span>
                    <input className={inputClass} type="time" value={form.startTime} onChange={(event) => update('startTime', event.target.value)} />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[.08em] text-muted">Tanggal selesai</span>
                    <input className={inputClass} type="date" value={form.endDate} min={form.startDate || todayISO()} onChange={(event) => update('endDate', event.target.value)} />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[.08em] text-muted">Jam selesai</span>
                    <input className={inputClass} type="time" value={form.endTime} onChange={(event) => update('endTime', event.target.value)} />
                  </label>
                </div>

                <div className="mt-4">
                  <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[.08em] text-muted">Jenis sewa</span>
                  <div className="grid grid-cols-1 gap-2.5 min-[420px]:grid-cols-2">
                    {(['Lepas Kunci', 'Dengan Driver'] as const).map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setForm((prev) => ({ ...prev, rentalType: type, service: type === 'Lepas Kunci' ? 'Rental Lepas Kunci' : 'Rental Dengan Driver' }))}
                        className={`flex items-center gap-2.5 rounded-[10px] border px-3.5 py-3 text-left transition ${form.rentalType === type ? 'border-brand-700 bg-sky/70' : 'border-line bg-white hover:border-brand-700/40'}`}
                      >
                        <Icon name={type === 'Lepas Kunci' ? 'key' : 'steering'} size={19} className={form.rentalType === type ? 'text-brand-700' : 'text-muted'} />
                        <span>
                          <span className="block text-[13px] font-bold text-ink">{type}</span>
                          <span className="block text-[11px] text-muted">{type === 'Lepas Kunci' ? 'Tanpa driver, syarat verifikasi' : '+ Rp 150.000/hari'}</span>
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-4">
                  <label className="block">
                    <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[.08em] text-muted">Layanan</span>
                    <select className={inputClass} value={form.service} onChange={(event) => update('service', event.target.value as ServiceType)}>
                      <option>Rental Lepas Kunci</option>
                      <option>Rental Dengan Driver</option>
                      <option>Airport Transfer</option>
                      <option>Travel Reguler</option>
                      <option>Corporate Transport</option>
                      <option>Wedding Car</option>
                      <option>Sewa Bus / Hiace</option>
                    </select>
                    <span className="mt-1 block text-[10px] text-muted">Layanan transportasi lain tetap memakai kendaraan yang dipilih; admin dapat menyesuaikan quotation. <a href="/layanan" className="font-bold text-brand-700 hover:underline">Lihat layanan &amp; rute →</a></span>
                  </label>
                </div>

                {conflict && (
                  <div className="mt-4">
                    <InfoNote tone="warning">
                      Unit ini sudah dibooking pada <strong>{formatDate(conflict.startDate)}</strong> – <strong>{formatDate(conflict.endDate)}</strong> ({conflict.code}). Pilih tanggal atau unit lain.
                    </InfoNote>
                  </div>
                )}
              </section>

              {/* Step 2 */}
              <section className="card-surface p-5 lg:p-6">
                <div className="mb-4 flex items-start gap-3">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[50%] bg-brand-700 text-[13px] font-extrabold text-white">2</span>
                  <div>
                    <h2 className="text-[17px] font-extrabold text-ink">Data penyewa & dokumen</h2>
                    <p className="text-[12px] text-muted">Gunakan data dummy untuk demo. Berkas hanya diakses admin berwenang.</p>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[.08em] text-muted">Nama sesuai KTP</span>
                    <input className={inputClass} value={form.customerName} onChange={(event) => update('customerName', event.target.value)} placeholder="cth. Rudi Hartono" autoComplete="name" />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[.08em] text-muted">Nomor WhatsApp</span>
                    <input className={inputClass} value={form.phone} onChange={(event) => update('phone', event.target.value)} placeholder="0812-3456-7890" inputMode="tel" autoComplete="tel" />
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[.08em] text-muted">Email</span>
                    <input className={inputClass} type="email" value={form.email} onChange={(event) => update('email', event.target.value)} placeholder="nama@email.test" autoComplete="email" />
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[.08em] text-muted">Alamat lengkap</span>
                    <textarea className={`${inputClass} min-h-[74px] resize-y`} value={form.address} onChange={(event) => update('address', event.target.value)} placeholder="Jalan, nomor, kelurahan, kota" autoComplete="street-address" />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[.08em] text-muted">Nomor KTP</span>
                    <input className={inputClass} value={form.ktpNumber} onChange={(event) => update('ktpNumber', event.target.value)} placeholder="16 digit angka" inputMode="numeric" maxLength={20} />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[.08em] text-muted">Nomor SIM A</span>
                    <input className={inputClass} value={form.simNumber} onChange={(event) => update('simNumber', event.target.value)} placeholder="12–16 digit angka" inputMode="numeric" maxLength={20} />
                  </label>
                </div>

                <div className="mt-4">
                  <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[.08em] text-muted">Upload KTP/SIM</span>
                  <label className={`flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-[10px] border-2 border-dashed px-4 py-6 text-center transition ${doc ? 'border-[#43a047] bg-[#f4fbf5]' : 'border-line bg-surface hover:border-brand-700/50 hover:bg-sky/40'}`}>
                    <span className={`grid h-10 w-10 place-items-center rounded-[50%] ${doc ? 'bg-[#e8f5e9] text-[#2e7d32]' : 'bg-white text-brand-700 sh-soft'}`}>
                      <Icon name={doc ? 'check-circle' : 'upload'} size={20} />
                    </span>
                    {doc ? (
                      <>
                        <span className="text-[13px] font-bold text-ink">{doc.name}</span>
                        <span className="text-[11px] text-muted">{(doc.size / 1024).toFixed(0)} KB · {doc.type}</span>
                        <span className="text-[11px] font-semibold text-brand-700">Ganti berkas</span>
                      </>
                    ) : (
                      <>
                        <span className="text-[13px] font-bold text-ink">Klik untuk memilih berkas</span>
                        <span className="text-[11px] text-muted">JPG, PNG, atau PDF · maksimal 2 MB</span>
                      </>
                    )}
                    <input type="file" accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf" className="sr-only" onChange={onDocChange} />
                  </label>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-muted">
                    Demo statis: hanya nama, tipe, dan ukuran berkas yang disimpan di browser. Isi tidak diunggah ke server.
                  </p>
                </div>
              </section>

              {/* Step 3 */}
              <section className="card-surface p-5 lg:p-6">
                <div className="mb-4 flex items-start gap-3">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[50%] bg-brand-700 text-[13px] font-extrabold text-white">3</span>
                  <div>
                    <h2 className="text-[17px] font-extrabold text-ink">Detail perjalanan & konfirmasi</h2>
                    <p className="text-[12px] text-muted">Informasi ini masuk ke kontrak dan ringkasan WhatsApp.</p>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block sm:col-span-2">
                    <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[.08em] text-muted">Lokasi penjemputan</span>
                    <select className={inputClass} value={form.pickup} onChange={(event) => update('pickup', event.target.value)}>
                      <option>Kantor Suka Jalan — Samarinda</option>
                      <option>Bandara APT Pranoto (SAMS)</option>
                      <option>Pelabuhan Samarinda</option>
                      <option>Antar ke alamat penyewa</option>
                    </select>
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[.08em] text-muted">Tujuan / rute</span>
                    <input className={inputClass} value={form.destination} onChange={(event) => update('destination', event.target.value)} placeholder="cth. Samarinda — Balikpapan — Samarinda" />
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[.08em] text-muted">Catatan tambahan (opsional)</span>
                    <textarea className={`${inputClass} min-h-[70px] resize-y`} value={form.notes} onChange={(event) => update('notes', event.target.value)} placeholder="Kebutuhan khusus, jadwal penjemputan, dsb." />
                  </label>
                </div>

                <label className="mt-4 flex items-start gap-2.5 rounded-[10px] border border-line-soft bg-surface p-3.5">
                  <input type="checkbox" checked={agreed} onChange={(event) => setAgreed(event.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-[#1565c0]" />
                  <span className="text-[12px] leading-relaxed text-muted">
                    Saya menyetujui <span className="font-semibold text-ink">syarat sewa</span>, kebijakan privasi, dan menyatakan data yang diisi benar. Saya memahami DP 30% diperlukan untuk mengunci jadwal.
                  </span>
                </label>

                {error && (
                  <div className="mt-3">
                    <InfoNote tone="danger">{error}</InfoNote>
                  </div>
                )}
              </section>
            </div>

            {/* Summary */}
            <aside className="min-w-0 lg:sticky lg:top-[88px]">
              <div className="card-surface overflow-hidden">
                <div className="border-b border-line-soft bg-gradient-to-br from-[#0d47a1] to-[#1565c0] px-5 py-4 text-white">
                  <p className="text-[10px] font-bold uppercase tracking-[.16em] text-[#90caf9]">Ringkasan booking</p>
                  <p className="mt-0.5 text-[16px] font-extrabold">{car?.name || 'Pilih unit'}</p>
                  <p className="text-[11px] text-white/70">{car ? `${car.category} · ${car.seats} orang · ${car.transmission}` : 'Belum ada unit dipilih'}</p>
                </div>

                <div className="px-5 py-4">
                  <div className="space-y-2 text-[12px]">
                    <SummaryLine label="Mulai" value={`${form.startDate ? formatDate(form.startDate) : '—'} · ${form.startTime}`} />
                    <SummaryLine label="Selesai" value={`${form.endDate ? formatDate(form.endDate) : '—'} · ${form.endTime}`} />
                    <SummaryLine label="Durasi" value={`${quote?.days || 0} hari`} />
                    <SummaryLine label="Layanan" value={form.service} />
                  </div>

                  <div className="my-3 border-t border-dashed border-line" />

                  <div className="space-y-2 text-[12px]">
                    <SummaryLine label={`Sewa ${quote?.days || 0} hari`} value={formatIDR((quote?.dailyRate || 0) * (quote?.days || 0))} />
                    {quote && quote.driverFee > 0 && <SummaryLine label="Biaya driver" value={formatIDR(quote.driverFee)} />}
                    {quote && quote.discount > 0 && <SummaryLine label={`Promo ${quote.promo?.code || ''}`} value={`− ${formatIDR(quote.discount)}`} accent="text-[#2e7d32]" />}
                  </div>

                  <div className="mt-3 rounded-[9px] bg-surface p-3">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-[12px] font-semibold text-muted">Total</span>
                      <span className="text-[20px] font-extrabold leading-none text-brand-900">{formatIDR(quote?.total || 0)}</span>
                    </div>
                    <div className="mt-2 flex items-center justify-between text-[11px]">
                      <span className="text-muted">DP 30% (untuk kunci jadwal)</span>
                      <span className="font-bold text-ink">{formatIDR(quote?.dp || 0)}</span>
                    </div>
                    <div className="mt-0.5 flex items-center justify-between text-[11px]">
                      <span className="text-muted">Sisa saat pelunasan</span>
                      <span className="font-semibold text-ink">{formatIDR(quote?.remaining || 0)}</span>
                    </div>
                  </div>

                  <div className="mt-3">
                    <span className="mb-1 block text-[10px] font-bold uppercase tracking-[.1em] text-muted">Kode promo</span>
                    <div className="flex gap-1.5">
                      <input
                        value={promoInput}
                        onChange={(event) => setPromoInput(event.target.value.toUpperCase())}
                        placeholder="cth. WEEKEND"
                        className="min-w-0 flex-1 rounded-[7px] border border-line px-2.5 py-2 text-[12px] uppercase tracking-[.06em] focus:border-brand-700 focus:outline-none"
                      />
                      <button type="button" onClick={() => setAppliedPromo(promoInput.trim())} className="rounded-[7px] border border-brand-700 px-3 text-[11px] font-bold text-brand-700 hover:bg-sky">
                        Pakai
                      </button>
                    </div>
                    {quote?.promoError ? (
                      <p className="mt-1 text-[10px] font-medium text-danger">{quote.promoError}</p>
                    ) : quote?.promo ? (
                      <p className="mt-1 flex items-center gap-1 text-[10px] font-semibold text-[#2e7d32]">
                        <Icon name="check-circle" size={11} /> {quote.promo.title} diterapkan
                      </p>
                    ) : (
                      <Link href="/promo-aktif" className="mt-1 inline-block text-[10px] font-semibold text-brand-700 hover:underline">Lihat semua promo →</Link>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={submitting || Boolean(conflict)}
                    className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-[8px] bg-orange text-[14px] font-extrabold text-white sh-orange transition hover:bg-orange-strong disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {submitting ? 'Memproses…' : 'Buat Booking'} <Icon name="arrow-right" size={16} />
                  </button>
                  <p className="mt-2 text-center text-[10px] leading-relaxed text-muted">
                    Belum ada pembayaran pada tahap ini. Instruksi DP muncul setelah booking dibuat.
                  </p>
                </div>
              </div>

              <div className="mt-3 card-surface flex items-start gap-2.5 p-4">
                <Icon name="shield" size={17} className="mt-0.5 shrink-0 text-[#2e7d32]" />
                <p className="text-[11px] leading-relaxed text-muted">
                  Unit Anda baru dianggap terkunci setelah DP divalidasi admin. Data KTP/SIM hanya dipakai untuk verifikasi kontrak.
                </p>
              </div>
            </aside>
          </form>
        </div>
      </section>
    </PublicShell>
  );
}

function SummaryLine({ label, value, accent = '' }: { label: string; value: string; accent?: string }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <span className="text-muted">{label}</span>
      <span className={`text-right font-semibold ${accent || 'text-ink'}`}>{value}</span>
    </div>
  );
}

function CarOption({ car, selected, onSelect }: { car: Car; selected: boolean; onSelect: () => void }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`flex items-center gap-2.5 rounded-[10px] border px-3 py-2.5 text-left transition ${selected ? 'border-brand-700 bg-sky/70 sh-soft' : 'border-line bg-white hover:border-brand-700/40'}`}
    >
      <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-[8px] ${selected ? 'bg-brand-700 text-white' : 'bg-surface text-brand-700'}`}>
        <Icon name={car.category === 'SUV' ? 'mountain' : car.category === 'Minibus' ? 'bus' : car.category === 'Sedan' ? 'sedan' : 'car'} size={18} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center justify-between gap-2">
          <span className="truncate text-[12px] font-bold text-ink">{car.name}</span>
          {selected && <Icon name="check-circle" size={14} className="shrink-0 text-brand-700" />}
        </span>
        <span className="block truncate text-[10px] text-muted">{car.seats} org · {car.transmission} · {formatIDR(car.pricePerDay)}/hari</span>
      </span>
    </button>
  );
}
