'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useStore } from '@/lib/store';
import { formatDate, formatDateTime, formatIDR } from '@/lib/format';
import { Icon } from '@/components/Icon';
import { EmptyState } from '@/components/Ui';

export function HandoverPrintClient() {
  const params = useSearchParams();
  const code = (params.get('code') || '').toUpperCase();
  const { hydrated, state, getBooking, getCar, getRenter } = useStore();
  const session = state.session;
  const allowed = Boolean(session && ['admin', 'owner'].includes(session.role));
  const booking = getBooking(code);
  const car = booking ? getCar(booking.carId) : undefined;
  const renter = booking ? getRenter(booking.renterId) : undefined;

  if (!hydrated) {
    return <div className="min-h-screen bg-surface p-8"><div className="mx-auto h-64 max-w-[840px] animate-pulse rounded-[12px] bg-white" /></div>;
  }

  if (!allowed) {
    return (
      <div className="grid min-h-screen place-items-center bg-surface p-4">
        <div className="card-surface max-w-[440px] p-7 text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-[50%] bg-sky text-brand-700"><Icon name="lock" size={22} /></span>
          <h1 className="mt-3 text-[20px] font-extrabold text-ink">Akses terbatas</h1>
          <p className="mt-1 text-[12px] text-muted">Dokumen serah terima hanya dapat dibuka admin atau owner.</p>
          <Link href="/admin/login" className="mt-4 inline-flex h-9 items-center justify-center rounded-[8px] bg-brand-700 px-4 text-[12px] font-bold text-white">Masuk dashboard</Link>
        </div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="min-h-screen bg-surface p-6">
        <div className="mx-auto max-w-[640px]">
          <EmptyState
            title={code ? `Booking ${code} tidak ditemukan` : 'Pilih transaksi'}
            text="Buka dokumen dari halaman detail transaksi agar kode booking terbawa."
            action={<Link href="/admin/bookings" className="rounded-[8px] bg-brand-700 px-4 py-2.5 text-[12px] font-bold text-white">Ke daftar transaksi</Link>}
          />
        </div>
      </div>
    );
  }

  const contract = booking.contract;
  const final = contract.status === 'Serah Terima Selesai' || contract.status === 'Pengembalian Selesai';
  const returned = contract.status === 'Pengembalian Selesai';

  return (
    <div className="min-h-screen bg-surface py-6 print:bg-white print:py-0">
      <div className="mx-auto max-w-[900px] px-3 print:max-w-none print:px-0">
        <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-2">
          <Link href={`/admin/bookings/detail?code=${encodeURIComponent(booking.code)}`} className="inline-flex items-center gap-1.5 rounded-[8px] border border-line bg-white px-3.5 py-2 text-[12px] font-semibold text-ink hover:border-brand-700 hover:text-brand-700">
            <Icon name="arrow-left" size={14} /> Kembali ke transaksi
          </Link>
          <div className="flex items-center gap-2">
            {!final && <span className="rounded-[50%] bg-[#fff8e1] px-2.5 py-1 text-[10px] font-bold text-[#b26a00]">Draf — belum final</span>}
            <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded-[8px] bg-brand-700 px-3.5 py-2 text-[12px] font-bold text-white">
              <Icon name="printer" size={14} /> Cetak / PDF
            </button>
          </div>
        </div>

        <article className="print-sheet card-surface relative overflow-hidden px-7 py-7 sm:px-9">
          <h1 className="sr-only">Berita Acara Serah Terima Unit {booking.code}</h1>
          {!final && (
            <span className="pointer-events-none absolute inset-0 flex select-none items-center justify-center text-[70px] font-extrabold uppercase tracking-[.2em] text-black/[.035] print:text-black/5">
              DRAF
            </span>
          )}

          <header className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-brand-900 pb-4">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-[10px] bg-brand-900 text-white"><Icon name="key" size={23} /></span>
              <div>
                <p className="text-[19px] font-extrabold tracking-[-0.02em] text-brand-900">Suka Jalan</p>
                <p className="text-[9px] font-bold uppercase tracking-[.16em] text-muted">Rental &amp; Transportasi</p>
                <p className="mt-0.5 text-[9px] text-muted">Jl. Ahmad Yani No. 10, Samarinda 75111 · 0541-700123</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[13px] font-extrabold uppercase tracking-[.08em] text-ink">Berita Acara</p>
              <p className="text-[12px] font-bold text-brand-700">Serah Terima Unit</p>
              <p className="mt-1 font-mono text-[10px] text-muted">{booking.code}</p>
              <p className="text-[9px] text-muted">Dicetak {formatDateTime(new Date().toISOString())}</p>
            </div>
          </header>

          <section className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[.12em] text-muted">Pihak pertama (Rental)</p>
              <p className="mt-1 text-[12px] font-bold text-ink">CV. Suka Jalan Indonesia</p>
              <p className="text-[10px] leading-relaxed text-muted">Diwakili oleh {session?.name || 'Admin Operasional'} ({session?.role || 'admin'})</p>
              <p className="text-[10px] text-muted">Jl. Ahmad Yani No. 10, Samarinda 75111</p>
            </div>
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[.12em] text-muted">Pihak kedua (Penyewa)</p>
              <p className="mt-1 text-[12px] font-bold text-ink">{renter?.name || booking.customerName}</p>
              <p className="text-[10px] leading-relaxed text-muted">{renter?.address || '—'}</p>
              <p className="mt-0.5 text-[10px] text-muted">{booking.phone} · {booking.email}</p>
              <p className="mt-0.5 text-[10px] text-muted">KTP {renter?.ktpNumber || '—'} · SIM {renter?.simNumber || '—'}</p>
            </div>
          </section>

          <section className="mt-5">
            <p className="border-b border-line pb-1 text-[9px] font-bold uppercase tracking-[.12em] text-muted">A. Data unit &amp; sewa</p>
            <div className="mt-2 grid grid-cols-2 gap-x-5 gap-y-2 text-[11px] sm:grid-cols-4">
              <Cell label="Unit" value={car?.name || '—'} />
              <Cell label="Nomor polisi" value={car?.plate || '—'} />
              <Cell label="Tahun / warna" value={car ? `${car.year} · ${car.color}` : '—'} />
              <Cell label="Layanan" value={booking.service || booking.rentalType} />
              <Cell label="Mulai" value={`${formatDate(booking.startDate)} ${booking.startTime}`} />
              <Cell label="Selesai" value={`${formatDate(booking.endDate)} ${booking.endTime}`} />
              <Cell label="Durasi" value={`${booking.days} hari`} />
              <Cell label="Tujuan" value={booking.destination || '—'} />
              <Cell label="Penjemputan" value={booking.pickup} />
              <Cell label="Total biaya" value={formatIDR(booking.total)} />
              <Cell label="DP (30%)" value={formatIDR(booking.dpAmount)} />
              <Cell label="Deposit (terpisah)" value={formatIDR(contract.deposit)} />
            </div>
            {booking.notes && <p className="mt-2 text-[10px] text-muted">Catatan penyewa: {booking.notes}</p>}
          </section>

          <section className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="rounded-[8px] border border-line-soft p-3">
              <p className="text-[9px] font-bold uppercase tracking-[.12em] text-muted">B. Kondisi awal</p>
              <div className="mt-2 grid grid-cols-2 gap-2 text-[11px]">
                <Cell label="Odometer" value={contract.odoStart !== undefined ? `${contract.odoStart.toLocaleString('id-ID')} km` : '—'} />
                <Cell label="BBM" value={contract.fuelStart !== undefined ? `${contract.fuelStart}%` : '—'} />
                <Cell label="Waktu serah" value={contract.checkedOutAt ? formatDateTime(contract.checkedOutAt) : '—'} />
                <Cell label="Foto" value={`${contract.photosStart.length} berkas`} />
                <Cell label="Selisih odometer" value={contract.odoStart !== undefined && contract.odoEnd !== undefined ? `${Math.max(0, contract.odoEnd - contract.odoStart).toLocaleString('id-ID')} km` : '—'} />
                <Cell label="Selisih BBM" value={contract.fuelStart !== undefined && contract.fuelEnd !== undefined ? `${contract.fuelStart - contract.fuelEnd}%` : '—'} />
              </div>
              <ul className="mt-2 grid grid-cols-1 gap-1 text-[10px] sm:grid-cols-2">
                {contract.checklistStart.map((item) => (
                  <li key={item.label} className="flex items-start justify-between gap-2 border-b border-dashed border-line-soft pb-0.5">
                    <span className="text-muted">{item.label}</span>
                    <span className={`font-semibold ${item.condition === 'Baik' ? 'text-[#2e7d32]' : 'text-[#e65100]'}`}>{item.condition}{item.note ? ` · ${item.note}` : ''}</span>
                  </li>
                ))}
              </ul>
              {contract.photosStart.length > 0 && <p className="mt-1.5 text-[9px] leading-relaxed text-muted">Foto: {contract.photosStart.join(', ')}</p>}
            </div>

            <div className="rounded-[8px] border border-line-soft p-3">
              <p className="text-[9px] font-bold uppercase tracking-[.12em] text-muted">C. Kondisi akhir {returned ? '(pengembalian)' : '(diisi saat kembali)'}</p>
              <div className="mt-2 grid grid-cols-2 gap-2 text-[11px]">
                <Cell label="Odometer" value={contract.odoEnd !== undefined ? `${contract.odoEnd.toLocaleString('id-ID')} km` : '—'} />
                <Cell label="BBM" value={contract.fuelEnd !== undefined ? `${contract.fuelEnd}%` : '—'} />
                <Cell label="Waktu kembali" value={contract.returnedAt ? formatDateTime(contract.returnedAt) : '—'} />
                <Cell label="Foto" value={`${contract.photosEnd.length} berkas`} />
              </div>
              <ul className="mt-2 grid grid-cols-1 gap-1 text-[10px] sm:grid-cols-2">
                {contract.checklistEnd.map((item) => (
                  <li key={item.label} className="flex items-start justify-between gap-2 border-b border-dashed border-line-soft pb-0.5">
                    <span className="text-muted">{item.label}</span>
                    <span className={`font-semibold ${item.condition === 'Baik' ? 'text-[#2e7d32]' : 'text-[#e65100]'}`}>{item.condition}{item.note ? ` · ${item.note}` : ''}</span>
                  </li>
                ))}
              </ul>
              {contract.photosEnd.length > 0 && <p className="mt-1.5 text-[9px] leading-relaxed text-muted">Foto: {contract.photosEnd.join(', ')}</p>}
              {contract.photosStart.length > 0 && (
                <div className="mt-2 border-t border-dashed border-line-soft pt-1.5">
                  <p className="text-[8px] font-bold uppercase tracking-[.08em] text-muted">Dokumentasi terpisah</p>
                  <p className="mt-0.5 text-[9px] leading-relaxed text-muted">Awal: {contract.photosStart.join(', ')}</p>
                  <p className="text-[9px] leading-relaxed text-muted">Kembali: {contract.photosEnd.length > 0 ? contract.photosEnd.join(', ') : 'belum diunggah'}</p>
                </div>
              )}
            </div>
          </section>

          <section className="mt-4">
            <p className="border-b border-line pb-1 text-[9px] font-bold uppercase tracking-[.12em] text-muted">D. Catatan &amp; ketentuan</p>
            <div className="mt-2 space-y-1 text-[10px] leading-relaxed text-muted">
              {contract.damageNote && <p className="font-semibold text-[#c62828]">Kerusakan: {contract.damageNote}</p>}
              {contract.returnNote && <p>Catatan pengembalian: {contract.returnNote}</p>}
              <p>1. Penyewa bertanggung jawab atas kondisi unit selama masa sewa dan wajib mengembalikan tepat waktu.</p>
              <p>2. BBM dikembalikan sesuai kondisi awal; selisih BBM dan denda keterlambatan ditagihkan terpisah.</p>
              <p>3. Deposit dikembalikan setelah pemeriksaan unit, dikurangi biaya kerusakan atau pelanggaran yang sah.</p>
              <p>4. Segala kerusakan, kehilangan, atau pelanggaran lalu lintas menjadi tanggung jawab penyewa sesuai peraturan yang berlaku.</p>
            </div>
          </section>

          <section className="mt-6 grid grid-cols-2 gap-6">
            <div className="text-center">
              <p className="text-[10px] text-muted">Pihak pertama,</p>
              <div className="mt-10 border-t border-line pt-1">
                <p className="text-[11px] font-bold text-ink">{session?.name || 'Admin Operasional'}</p>
                <p className="text-[9px] text-muted">Suka Jalan</p>
              </div>
            </div>
            <div className="text-center">
              <p className="text-[10px] text-muted">Pihak kedua,</p>
              <div className="mt-10 border-t border-line pt-1">
                <p className="text-[11px] font-bold text-ink">{renter?.name || booking.customerName}</p>
                <p className="text-[9px] text-muted">Penyewa</p>
              </div>
            </div>
          </section>

          <footer className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-line-soft pt-2 text-[8px] text-muted">
            <span>Dokumen demo — bukan kontrak resmi. Data dummy.</span>
            <span className="font-mono">{booking.code} · {contract.status}</span>
          </footer>
        </article>

        <p className="no-print mt-2 text-center text-[10px] text-muted">Gunakan dialog cetak browser dan pilih “Save as PDF” untuk mengarsipkan dokumen.</p>
      </div>
    </div>
  );
}

function Cell({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[8px] font-bold uppercase tracking-[.08em] text-muted">{label}</p>
      <p className="text-[10.5px] font-semibold leading-snug text-ink">{value}</p>
    </div>
  );
}
