'use client';

import { useEffect } from 'react';
import { useStore } from '@/lib/store';
import { rangesOverlap } from '@/lib/pricing';

const categoryById: Record<string, string> = {
  '1': 'City Car',
  '2': 'MPV',
  '3': 'SUV',
  '4': 'Sedan',
  '5': 'Minibus',
};

function digits(value: string) {
  return Number(value.replace(/[^\d]/g, '')) || 0;
}

export function CarsFilterScript() {
  const { state } = useStore();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = (params.get('q') || '').trim().toLowerCase();
    const category = categoryById[params.get('kategori') || ''] || '';
    const transmission = params.get('transmisi') || '';
    const minSeats = Number(params.get('kapasitas_min') || 0);
    const maxPrice = Number(params.get('harga_max') || 0);
    const sort = params.get('sort') || 'populer';
    const start = params.get('mulai') || '';
    const end = params.get('selesai') || '';

    const grid = document.querySelector<HTMLElement>('.container.py-5 .col-lg-9 .row.g-4');
    if (!grid) return;

    const booked = new Set<number>();
    if (start && end) {
      state.bookings
        .filter((booking) => !['Dibatalkan', 'Selesai'].includes(booking.status))
        .filter((booking) => rangesOverlap(start, end, booking.startDate, booking.endDate))
        .forEach((booking) => booked.add(booking.carId));
    }

    const cards = Array.from(grid.children) as HTMLElement[];
    const rows = cards.map((card, index) => {
      const title = card.querySelector('.car-card-title')?.textContent || '';
      const catText = card.querySelector('.car-card-cat')?.textContent || '';
      const specs = Array.from(card.querySelectorAll('.car-spec')).map((node) => node.textContent || '');
      const seats = digits(specs.find((spec) => spec.includes('orang')) || '');
      const gearbox = specs.find((spec) => /Manual|Automatic/i.test(spec)) || '';
      const price = digits(card.querySelector('.car-price-num')?.textContent || '');
      const year = digits((catText.split('·')[1] || '').trim());
      const cardCategory = (catText.split('·')[0] || '').trim();
      const href = card.querySelector<HTMLAnchorElement>('a[href^="/booking?car="]')?.getAttribute('href') || '';
      const id = Number(href.split('=')[1] || 0);

      let show = true;
      if (q && !`${title} ${cardCategory}`.toLowerCase().includes(q)) show = false;
      if (category && cardCategory !== category) show = false;
      if (transmission && !new RegExp(transmission, 'i').test(gearbox)) show = false;
      if (minSeats && seats < minSeats) show = false;
      if (maxPrice && price > maxPrice) show = false;
      if (booked.has(id)) show = false;

      card.dataset.order = String(index);
      card.dataset.price = String(price);
      card.dataset.year = String(year);
      card.style.display = show ? '' : 'none';
      return { card, show };
    });

    if (sort === 'termurah' || sort === 'termahal' || sort === 'terbaru') {
      const visible = rows.filter((row) => row.show).map((row) => row.card);
      visible.sort((a, b) => {
        if (sort === 'termurah') return Number(a.dataset.price) - Number(b.dataset.price);
        if (sort === 'termahal') return Number(b.dataset.price) - Number(a.dataset.price);
        return Number(b.dataset.year) - Number(a.dataset.year) || Number(a.dataset.order) - Number(b.dataset.order);
      });
      visible.forEach((card) => grid.appendChild(card));
    }

    const visibleCount = rows.filter((row) => row.show).length;
    const countEl = document.querySelector<HTMLElement>('.container.py-5 .text-muted strong');
    if (countEl) countEl.textContent = String(visibleCount);

    // Jelaskan unit yang tersaring keluar karena jadwal, supaya status unit tetap terbaca.
    const noteId = 'cars-availability-note';
    let note = document.getElementById(noteId);
    if (booked.size > 0) {
      const names = state.cars.filter((car) => booked.has(car.id)).map((car) => car.name);
      if (!note) {
        note = document.createElement('p');
        note.id = noteId;
        note.className = 'text-muted small mb-2';
        const anchor = document.querySelector<HTMLElement>('.container.py-5 .col-lg-9');
        anchor?.prepend(note);
      }
      note.textContent = `${booked.size} unit berstatus Dibooking pada tanggal tersebut (${names.join(', ')}) sehingga tidak ditampilkan.`;
    } else if (note) {
      note.remove();
    }

    let empty = document.getElementById('cars-filter-empty');
    if (visibleCount === 0) {
      if (!empty) {
        empty = document.createElement('p');
        empty.id = 'cars-filter-empty';
        empty.className = 'text-center text-muted py-5';
        empty.textContent = 'Tidak ada mobil yang cocok dengan filter Anda.';
        grid.parentElement?.appendChild(empty);
      }
    } else if (empty) {
      empty.remove();
    }
  }, [state.bookings]);

  return null;
}
