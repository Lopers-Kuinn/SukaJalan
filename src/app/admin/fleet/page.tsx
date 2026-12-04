'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useStore } from '@/lib/store';
import { formatDate, formatIDR } from '@/lib/format';
import { AdminShell } from '@/components/AdminShell';
import { CarStatusBadge, InfoNote } from '@/components/Ui';
import { Icon } from '@/components/Icon';
import type { Booking, BookingStatus, Car } from '@/lib/types';

const MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const WEEKDAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

const bookingTone: Record<BookingStatus, string> = {
  'Menunggu Pembayaran': 'bg-[#fff3cd] text-[#8a5a00] border-[#ffe08a]',
  Dikonfirmasi: 'bg-[#dbeafe] text-[#0b4f9c] border-[#9ec5fe]',
  Berjalan: 'bg-[#d7f0d9] text-[#246b28] border-[#a5d6a7]',
  Selesai: 'bg-[#eceff1] text-[#455a64] border-[#cfd8dc]',
  Dibatalkan: 'bg-[#fdecea] text-[#c62828] border-[#ffcdd2]',
};

function pad(value: number) {
  return String(value).padStart(2, '0');
}

export default function AdminFleetPage() {
  const { state, updateCarStatus } = useStore();
  const readOnly = state.session?.role === 'owner';
  const [offset, setOffset] = useState(0);
  const [query, setQuery] = useState('');
  const [notice, setNotice] = useState('');

  const base = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth() + offset, 1);
  }, [offset]);

  const year = base.getFullYear();
  const month = base.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const days = Array.from({ length: daysInMonth }, (_, index) => index + 1);
  const today = new Date();
  const todayISO = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;

  const isoFor = (day: number) => `${year}-${pad(month + 1)}-${pad(day)}`;

  const cars = useMemo(() => {
    return state.cars.filter((car) => {
      if (!query.trim()) return true;
      return `${car.name} ${car.plate} ${car.category}`.toLowerCase().includes(query.trim().toLowerCase());
    });
  }, [state.cars, query]);

  const activeBookings = useMemo(
    () => state.bookings.filter((booking) => booking.status !== 'Dibatalkan'),
    [state.bookings],
  );

  const bookingFor = (carId: number, iso: string): Booking | undefined => {
    return activeBookings.find((booking) => booking.carId === carId && booking.startDate <= iso && booking.endDate >= iso);
  };

  const counts = useMemo(() => ({
    tersedia: state.cars.filter((car) => car.status === 'Tersedia').length,
    disewa: state.cars.filter((car) => car.status === 'Disewa').length,
    dibooking: state.cars.filter((car) => car.status === 'Dibooking').length,
    maintenance: state.cars.filter((car) => car.status === 'Maintenance').length,
  }), [state.cars]);

  const monthBookings = useMemo(() => {
    const start = `${year}-${pad(month + 1)}-01`;
    const end = `${year}-${pad(month + 1)}-${pad(daysInMonth)}`;
    return activeBookings.filter((booking) => booking.startDate <= end && booking.endDate >= start);
  }, [activeBookings, year, month, daysInMonth]);

  function nextCarBooking(car: Car) {
    return activeBookings
      .filter((booking) => booking.carId === car.id && booking.endDate >= todayISO && booking.status !== 'Selesai')
      .sort((a, b) => a.startDate.localeCompare(b.startDate))[0];
  }

  function flash(message: string) {
    setNotice(message);
    setTimeout(() => setNotice(''), 3000);
  }

  return (
    <AdminShell
      title="Armada & Jadwal"
      subtitle="Kalender okupansi unit, status operasional, dan jadwal booking aktif. Klik sel untuk membuka detail transaksi."
      actions={
        <Link href="/admin/bookings" className="inline-flex h-9 items-center gap-1.5 rounded-[8px] border border-line bg-white px-3 text-[12px] font-semibold text-ink hover:border-brand-700 hover:text-brand-700">
          <Icon name="list" size={14} /> Transaksi
        </Link>
      }
    >
      {notice && <div className="mb-4"><InfoNote tone="success">{notice}</InfoNote></div>}

      <div className="mb-4 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <MiniStat label="Tersedia" value={counts.tersedia} tone="ok" icon="check-circle" />
        <MiniStat label="Dibooking" value={counts.dibooking} tone="warn" icon="calendar" />
        <MiniStat label="Sedang disewa" value={counts.disewa} tone="info" icon="key" />
        <MiniStat label="Maintenance" value={counts.maintenance} tone="danger" icon="settings" />
      </div>

      <section className="card-surface overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line-soft px-4 py-3">
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setOffset(offset - 1)} className="grid h-8 w-8 place-items-center rounded-[7px] border border-line text-ink hover:border-brand-700 hover:text-brand-700" aria-label="Bulan sebelumnya">
              <Icon name="arrow-left" size={14} />
            </button>
            <div className="min-w-[150px] text-center">
              <p className="text-[14px] font-extrabold text-ink">{MONTHS[month]} {year}</p>
              <p className="text-[9px] uppercase tracking-[.1em] text-muted">{monthBookings.length} booking aktif</p>
            </div>
            <button type="button" onClick={() => setOffset(offset + 1)} className="grid h-8 w-8 place-items-center rounded-[7px] border border-line text-ink hover:border-brand-700 hover:text-brand-700" aria-label="Bulan berikutnya">
              <Icon name="arrow-right" size={14} />
            </button>
            {offset !== 0 && (
              <button type="button" onClick={() => setOffset(0)} className="ml-1 rounded-[7px] border border-line px-2.5 py-1.5 text-[10px] font-bold text-brand-700 hover:border-brand-700">Hari ini</button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="hidden flex-wrap items-center gap-2 text-[9px] text-muted md:flex">
              {(['Menunggu Pembayaran', 'Dikonfirmasi', 'Berjalan', 'Selesai'] as BookingStatus[]).map((status) => (
                <span key={status} className="inline-flex items-center gap-1">
                  <span className={`h-2 w-2 rounded-sm border ${bookingTone[status]}`} /> {status}
                </span>
              ))}
            </div>
            <label className="relative block">
              <Icon name="search" size={13} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-muted" />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari unit / plat" className="w-[170px] rounded-[7px] border border-line py-1.5 pl-7 pr-2 text-[11px] focus:border-brand-700 focus:outline-none" />
            </label>
          </div>
        </div>

        <div className="overflow-x-auto">
          <div className="min-w-[980px]">
            <div className="grid border-b border-line-soft bg-surface/70" style={{ gridTemplateColumns: `220px repeat(${daysInMonth}, minmax(34px, 1fr))` }}>
              <div className="sticky left-0 z-10 border-r border-line-soft bg-surface px-3 py-2 text-[9px] font-bold uppercase tracking-[.1em] text-muted">Unit</div>
              {days.map((day) => {
                const date = new Date(year, month, day);
                const weekend = date.getDay() === 0 || date.getDay() === 6;
                const isToday = isoFor(day) === todayISO;
                return (
                  <div key={day} className={`border-r border-line-soft px-0.5 py-1 text-center ${weekend ? 'bg-[#f0f4fa]' : ''}`}>
                    <p className={`text-[8px] font-semibold uppercase ${weekend ? 'text-muted' : 'text-muted'}`}>{WEEKDAYS[(date.getDay() + 6) % 7]}</p>
                    <p className={`mt-0.5 grid h-5 w-5 place-items-center rounded-[50%] text-[10px] font-bold ${isToday ? 'bg-brand-700 text-white' : 'text-ink'}`}>{day}</p>
                  </div>
                );
              })}
            </div>

            {cars.map((car) => {
              const next = nextCarBooking(car);
              return (
                <div key={car.id} className="grid border-b border-line-soft last:border-b-0" style={{ gridTemplateColumns: `220px repeat(${daysInMonth}, minmax(34px, 1fr))` }}>
                  <div className="sticky left-0 z-10 border-r border-line-soft bg-white px-3 py-2">
                    <div className="flex items-center justify-between gap-1">
                      <p className="truncate text-[11px] font-bold text-ink">{car.name}</p>
                      <CarStatusBadge status={car.status} className="!px-1.5 !py-0.5 !text-[8px]" />
                    </div>
                    <p className="text-[9px] text-muted">{car.plate} · {car.category}</p>
                    {next && <p className="mt-0.5 truncate text-[9px] text-brand-700">{next.code} · {formatDate(next.startDate)}</p>}
                  </div>
                  {days.map((day) => {
                    const iso = isoFor(day);
                    const booking = bookingFor(car.id, iso);
                    const isToday = iso === todayISO;
                    if (!booking) {
                      return <div key={day} className={`border-r border-line-soft ${isToday ? 'bg-sky/30' : car.status === 'Maintenance' ? 'bg-[#fdf3f3]' : ''}`} />;
                    }
                    const start = booking.startDate === iso;
                    return (
                      <Link
                        key={day}
                        href={`/admin/bookings/detail?code=${encodeURIComponent(booking.code)}`}
                        title={`${booking.code} · ${booking.customerName} · ${formatDate(booking.startDate)} → ${formatDate(booking.endDate)}`}
                        className={`m-[1px] flex h-[30px] items-center justify-center overflow-hidden rounded-[3px] border text-[8px] font-bold transition hover:brightness-95 ${bookingTone[booking.status]}`}
                      >
                        {start ? booking.code.replace('SJL-', '') : ''}
                      </Link>
                    );
                  })}
                </div>
              );
            })}

            {cars.length === 0 && (
              <div className="px-4 py-10 text-center text-[12px] text-muted">Tidak ada unit yang cocok dengan pencarian.</div>
            )}
          </div>
        </div>
      </section>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.35fr_.65fr]">
        <section className="card-surface overflow-hidden">
          <div className="border-b border-line-soft px-5 py-3.5">
            <h2 className="text-[14px] font-extrabold text-ink">Status unit</h2>
            <p className="text-[10px] text-muted">Perubahan status tercatat pada audit log dan memengaruhi ketersediaan katalog.</p>
          </div>
          <ul className="divide-y divide-line-soft">
            {state.cars.map((car) => {
              const next = nextCarBooking(car);
              return (
                <li key={car.id} className="flex flex-wrap items-center gap-3 px-5 py-3">
                  <span className="grid h-9 w-10 shrink-0 place-items-center rounded-[7px] bg-surface text-brand-700"><Icon name="car" size={17} /></span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12px] font-bold text-ink">{car.name}</p>
                    <p className="text-[10px] text-muted">{car.plate} · {car.odometer.toLocaleString('id-ID')} km · BBM {car.fuel}%</p>
                  </div>
                  <div className="w-[122px] shrink-0">
                    <select
                      value={car.status}
                      disabled={readOnly}
                      onChange={(event) => { updateCarStatus(car.id, event.target.value as Car['status']); flash(`Status ${car.name} diperbarui.`); }}
                      className="w-full rounded-[7px] border border-line px-2 py-1.5 text-[11px] focus:border-brand-700 focus:outline-none disabled:bg-surface disabled:text-muted"
                    >
                      {(['Tersedia', 'Dibooking', 'Disewa', 'Maintenance'] as const).map((status) => <option key={status}>{status}</option>)}
                    </select>
                  </div>
                  <div className="w-[104px] shrink-0 text-right">
                    <p className="text-[12px] font-bold text-ink">{formatIDR(car.pricePerDay)}</p>
                    <p className="text-[9px] text-muted">per hari</p>
                  </div>
                  {next ? (
                    <Link href={`/admin/bookings/detail?code=${encodeURIComponent(next.code)}`} className="shrink-0 text-[10px] font-bold text-brand-700 hover:underline">{next.code}</Link>
                  ) : (
                    <span className="shrink-0 text-[10px] text-muted">—</span>
                  )}
                </li>
              );
            })}
          </ul>
        </section>

        <section className="space-y-4">
          <div className="card-surface p-5">
            <p className="label-caps">Konflik jadwal</p>
            <p className="mt-1 text-[12px] leading-relaxed text-muted">
              Sistem menolak booking baru jika tanggal bertabrakan dengan transaksi aktif pada unit yang sama. Booking berstatus Dibatalkan atau Selesai tidak menghalangi jadwal.
            </p>
          </div>
          <div className="card-surface p-5">
            <p className="label-caps">Okupansi bulan ini</p>
            <div className="mt-3 space-y-2.5">
              {[
                ['Tersedia', counts.tersedia, '#43a047'],
                ['Dibooking', counts.dibooking, '#fb8c00'],
                ['Disewa', counts.disewa, '#1565c0'],
                ['Maintenance', counts.maintenance, '#c62828'],
              ].map(([label, value, color]) => {
                const percent = Math.round((Number(value) / Math.max(1, state.cars.length)) * 100);
                return (
                  <div key={String(label)}>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-muted">{label}</span>
                      <span className="font-bold text-ink">{value} unit · {percent}%</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-[50%] bg-surface">
                      <span className="block h-full rounded-[50%]" style={{ width: `${percent}%`, background: String(color) }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <InfoNote tone="info">Kalender menampilkan semua booking aktif. Klik blok berwarna untuk membuka detail transaksi dan memproses serah terima.</InfoNote>
        </section>
      </div>
    </AdminShell>
  );
}

function MiniStat({ label, value, tone, icon }: { label: string; value: number; tone: 'ok' | 'warn' | 'info' | 'danger'; icon: 'check-circle' | 'calendar' | 'key' | 'settings' }) {
  const tones = {
    ok: 'bg-[#e8f5e9] text-[#2e7d32]',
    warn: 'bg-[#fff8e1] text-[#b26a00]',
    info: 'bg-[#e3f2fd] text-[#1565c0]',
    danger: 'bg-[#fdecea] text-[#c62828]',
  };
  return (
    <div className="card-surface flex items-center justify-between gap-2 px-4 py-3">
      <div>
        <p className="text-[9px] font-bold uppercase tracking-[.1em] text-muted">{label}</p>
        <p className="mt-0.5 text-[20px] font-extrabold leading-none text-ink">{value}</p>
      </div>
      <span className={`grid h-8 w-8 place-items-center rounded-[8px] ${tones[tone]}`}><Icon name={icon} size={16} /></span>
    </div>
  );
}
