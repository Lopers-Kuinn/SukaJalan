'use client';

import { useEffect, useMemo, useState } from 'react';
import { useStore } from '@/lib/store';
import { PublicShell } from '@/components/PublicShell';
import { PageBanner, EmptyState } from '@/components/Ui';
import { VehicleCard } from '@/components/VehicleCard';
import { Icon } from '@/components/Icon';
import { rangesOverlap } from '@/lib/pricing';

const categories = ['Semua', 'City Car', 'MPV', 'Minibus', 'Pick Up', 'Premium', 'SUV', 'Sedan'];
const transmissions = ['Semua', 'Manual', 'Automatic'];
const capacities = [
  { label: 'Semua', value: 0 },
  { label: '4+ orang', value: 4 },
  { label: '5+ orang', value: 5 },
  { label: '7+ orang', value: 7 },
  { label: '9+ orang', value: 9 },
];

const availableBadges = [8, 7, 6, 4, 1];

export function CarsClient() {
  const { state } = useStore();
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('Semua');
  const [transmission, setTransmission] = useState('Semua');
  const [minSeats, setMinSeats] = useState(0);
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState('Populer');
  const [dates, setDates] = useState({ mulai: '', selesai: '' });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const kategori = params.get('kategori') || 'Semua';
    setCategory(categories.includes(kategori) ? kategori : 'Semua');
    setQ(params.get('q') || '');
    const seats = Number(params.get('kapasitas_min') || 0);
    setMinSeats(capacities.some((item) => item.value === seats) ? seats : 0);
    const max = params.get('harga_max') || '';
    setMaxPrice(max);
    setTransmission(transmissions.includes(params.get('transmisi') || '') ? (params.get('transmisi') as string) : 'Semua');
    setDates({ mulai: params.get('mulai') || '', selesai: params.get('selesai') || '' });
  }, []);

  const counts = useMemo(() => {
    return Object.fromEntries(
      categories.map((cat) => [cat, cat === 'Semua' ? state.cars.length : state.cars.filter((car) => car.category === cat).length]),
    );
  }, [state.cars]);

  const bookedIds = useMemo(() => {
    if (!dates.mulai || !dates.selesai) return new Set<number>();
    return new Set(
      state.bookings
        .filter((booking) => !['Dibatalkan', 'Selesai'].includes(booking.status))
        .filter((booking) => rangesOverlap(dates.mulai, dates.selesai, booking.startDate, booking.endDate))
        .map((booking) => booking.carId),
    );
  }, [dates, state.bookings]);

  const cars = useMemo(() => {
    let list = state.cars.filter((car) => {
      if (q && !`${car.name} ${car.category} ${car.color}`.toLowerCase().includes(q.toLowerCase())) return false;
      if (category !== 'Semua' && car.category !== category) return false;
      if (transmission !== 'Semua' && car.transmission !== transmission) return false;
      if (car.seats < minSeats) return false;
      if (maxPrice && car.pricePerDay > Number(maxPrice)) return false;
      return true;
    });
    if (sort === 'Termurah') list = [...list].sort((a, b) => a.pricePerDay - b.pricePerDay);
    if (sort === 'Termahal') list = [...list].sort((a, b) => b.pricePerDay - a.pricePerDay);
    if (sort === 'Terbaru') list = [...list].sort((a, b) => b.year - a.year);
    if (sort === 'Populer') list = [...list].sort((a, b) => b.id - a.id);
    return list;
  }, [state.cars, q, category, transmission, minSeats, maxPrice, sort]);

  function reset() {
    setQ('');
    setCategory('Semua');
    setTransmission('Semua');
    setMinSeats(0);
    setMaxPrice('');
    setSort('Populer');
    setDates({ mulai: '', selesai: '' });
  }

  return (
    <PublicShell>
      <PageBanner title="Daftar Armada" subtitle="Temukan mobil terbaik untuk perjalanan Anda">
        {dates.mulai && dates.selesai && (
          <div className="mx-auto mt-4 inline-flex flex-wrap items-center justify-center gap-2 rounded-[50%] border border-white/15 bg-white/10 px-3.5 py-1.5 text-[12px] text-white/85 backdrop-blur">
            <Icon name="calendar" size={14} /> Ketersediaan {dates.mulai} s/d {dates.selesai}
            <button
              onClick={() => setDates({ mulai: '', selesai: '' })}
              className="ml-1 rounded-[50%] bg-white/15 px-2 py-0.5 text-[11px] font-semibold hover:bg-white/25"
            >
              Hapus
            </button>
          </div>
        )}
      </PageBanner>

      <div className="pb-[105px] pt-[50px] md:pb-[128px] lg:pb-[112px]">
        <div className="container-site">
          <div className="grid gap-6 lg:grid-cols-[306px_minmax(0,1fr)] lg:gap-[27px]">
            <aside>
              <form
                onSubmit={(e) => e.preventDefault()}
                method="get"
                action="/cars"
                className="rounded-[14px] border border-[#eef2f7] bg-white p-5 sh-card lg:sticky lg:top-[86px]"
                aria-label="Filter armada"
              >
                <div className="mb-[14px] flex items-center gap-2 border-b-2 border-sky pb-[10px] text-[17px] font-bold leading-[1.2] text-brand-900">
                  <Icon name="filter" size={16} /> Filter
                </div>

                <div className="mb-[18px]">
                  <label htmlFor="filter-q" className="mb-[6px] block text-[13px] font-semibold leading-[1.3] text-ink">
                    Cari Mobil
                  </label>
                  <input
                    id="filter-q"
                    name="q"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="Toyota, Avanza..."
                    className="h-[31px] w-full rounded-[6px] border border-[#dee2e6] px-2 text-[14px] text-[#212529] focus:border-brand-700 focus:outline-none focus:ring-[3px] focus:ring-brand-700/15"
                  />
                </div>

                <div className="mb-[18px]">
                  <label htmlFor="filter-kategori" className="mb-[6px] block text-[13px] font-semibold leading-[1.3] text-ink">
                    Kategori
                  </label>
                  <select
                    id="filter-kategori"
                    name="kategori"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="h-[31px] w-full rounded-[6px] border border-[#dee2e6] px-2 text-[14px] text-[#212529] focus:border-brand-700 focus:outline-none"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                        {cat !== 'Semua' ? ` (${counts[cat]})` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mb-[18px]">
                  <label htmlFor="filter-transmisi" className="mb-[6px] block text-[13px] font-semibold leading-[1.3] text-ink">
                    Transmisi
                  </label>
                  <select
                    id="filter-transmisi"
                    name="transmisi"
                    value={transmission}
                    onChange={(e) => setTransmission(e.target.value)}
                    className="h-[31px] w-full rounded-[6px] border border-[#dee2e6] px-2 text-[14px] text-[#212529] focus:border-brand-700 focus:outline-none"
                  >
                    {transmissions.map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </div>

                <div className="mb-[18px]">
                  <label htmlFor="filter-kapasitas" className="mb-[6px] block text-[13px] font-semibold leading-[1.3] text-ink">
                    Kapasitas Minimal
                  </label>
                  <select
                    id="filter-kapasitas"
                    name="kapasitas_min"
                    value={minSeats}
                    onChange={(e) => setMinSeats(Number(e.target.value))}
                    className="h-[31px] w-full rounded-[6px] border border-[#dee2e6] px-2 text-[14px] text-[#212529] focus:border-brand-700 focus:outline-none"
                  >
                    {capacities.map((item) => (
                      <option key={item.value} value={item.value}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mb-[18px]">
                  <label htmlFor="filter-harga" className="mb-[6px] block text-[13px] font-semibold leading-[1.3] text-ink">
                    Harga Maksimal (per hari)
                  </label>
                  <input
                    id="filter-harga"
                    name="harga_max"
                    type="number"
                    min={0}
                    step={50000}
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    placeholder="Contoh: 500000"
                    className="h-[31px] w-full rounded-[6px] border border-[#dee2e6] px-2 text-[14px] text-[#212529] focus:border-brand-700 focus:outline-none focus:ring-[3px] focus:ring-brand-700/15"
                  />
                </div>

                <button
                  type="submit"
                  className="flex h-[31px] w-full items-center justify-center gap-[6px] rounded-[6px] bg-[#0d6efd] px-3 text-[14px] font-normal text-white transition hover:bg-[#0b5ed7]"
                >
                  <Icon name="filter" size={13} /> Terapkan
                </button>
                <button
                  type="button"
                  onClick={reset}
                  className="mt-2 flex h-[31px] w-full items-center justify-center rounded-[6px] border border-[#dee2e6] bg-[#f8f9fa] px-3 text-[14px] text-black transition hover:bg-[#e9ecef]"
                >
                  Reset
                </button>
              </form>
            </aside>

            <div className="min-w-0">
              <div className="mb-[18px] flex flex-wrap items-center justify-between gap-3">
                <div className="text-[15px] leading-[1.4] text-[#212529bf]">
                  Menampilkan <strong className="font-bold text-ink">{cars.length}</strong> mobil
                </div>
                <form method="get" action="/cars" className="flex items-center gap-2">
                  <label htmlFor="sort" className="mb-0 text-[14px] text-[#212529bf]">
                    Urutkan:
                  </label>
                  <select
                    id="sort"
                    name="sort"
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                    className="h-[31px] w-auto rounded-[6px] border border-[#dee2e6] px-2 text-[14px] text-[#212529] focus:border-brand-700 focus:outline-none"
                  >
                    <option>Populer</option>
                    <option>Termurah</option>
                    <option>Termahal</option>
                    <option>Terbaru</option>
                  </select>
                </form>
              </div>

              {cars.length === 0 ? (
                <EmptyState
                  title="Tidak ada mobil yang cocok"
                  text="Coba ubah filter kategori, kapasitas, atau harga maksimal Anda."
                  action={
                    <button onClick={reset} className="rounded-[8px] bg-brand-700 px-4 py-2.5 text-[14px] font-semibold text-white">
                      Reset filter
                    </button>
                  }
                />
              ) : (
                <div className="grid gap-x-[27px] gap-y-[28px] sm:grid-cols-2 xl:grid-cols-3">
                  {cars.map((car) => (
                    <VehicleCard
                      key={car.id}
                      car={car}
                      showAvailable={dates.mulai && dates.selesai ? true : availableBadges.includes(car.id)}
                      statusLabel={dates.mulai && dates.selesai ? (bookedIds.has(car.id) ? 'Dibooking' : car.status === 'Maintenance' ? 'Maintenance' : 'Tersedia') : undefined}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </PublicShell>
  );
}
