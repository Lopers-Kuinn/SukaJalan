'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Icon } from './Icon';

export function HomeSearch() {
  const router = useRouter();
  const [form, setForm] = useState({
    mulai: '2026-12-04',
    jam_mulai: '08:00',
    selesai: '2026-12-05',
    jam_selesai: '08:00',
    jenis: 'Lepas Kunci',
  });
  const [error, setError] = useState('');

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!form.mulai || !form.selesai) {
      setError('Tanggal mulai dan tanggal selesai wajib diisi.');
      return;
    }
    if (form.selesai < form.mulai) {
      setError('Tanggal selesai tidak boleh sebelum tanggal mulai.');
      return;
    }
    const params = new URLSearchParams({
      mulai: form.mulai,
      jam_mulai: form.jam_mulai,
      selesai: form.selesai,
      jam_selesai: form.jam_selesai,
      jenis: form.jenis,
    });
    router.push(`/cars?${params.toString()}`);
  }

  return (
    <form onSubmit={submit} className="relative z-20 mx-auto -mt-[70px] w-full max-w-[1296px] rounded-[20px] bg-white p-6 shadow-lift" aria-label="Cek ketersediaan mobil">
      <h5 className="mb-4 flex items-center gap-2.5 text-[20px] font-bold text-brand-900">
        <Icon name="search" size={19} className="text-brand-700" /> Cek Ketersediaan Mobil
      </h5>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-[2fr_.6fr_2fr_.6fr_1.3fr_1.3fr] lg:items-end">
        <label className="block">
          <span className="mb-1.5 block text-[13px] font-semibold text-ink">Tanggal Mulai</span>
          <input
            type="date"
            value={form.mulai}
            onChange={(e) => setForm({ ...form, mulai: e.target.value })}
            className="h-[43px] w-full rounded-[10px] border border-[#e3e8f0] bg-white px-3 text-[14px] text-[#212529] focus:border-brand-700 focus:outline-none focus:ring-[3px] focus:ring-brand-700/15"
            required
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-[13px] font-semibold text-ink">Jam</span>
          <input
            type="time"
            value={form.jam_mulai}
            onChange={(e) => setForm({ ...form, jam_mulai: e.target.value })}
            className="h-[43px] w-full rounded-[10px] border border-[#e3e8f0] bg-white px-2 text-[14px] text-[#212529] focus:border-brand-700 focus:outline-none focus:ring-[3px] focus:ring-brand-700/15"
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-[13px] font-semibold text-ink">Tanggal Selesai</span>
          <input
            type="date"
            value={form.selesai}
            onChange={(e) => setForm({ ...form, selesai: e.target.value })}
            className="h-[43px] w-full rounded-[10px] border border-[#e3e8f0] bg-white px-3 text-[14px] text-[#212529] focus:border-brand-700 focus:outline-none focus:ring-[3px] focus:ring-brand-700/15"
            required
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-[13px] font-semibold text-ink">Jam</span>
          <input
            type="time"
            value={form.jam_selesai}
            onChange={(e) => setForm({ ...form, jam_selesai: e.target.value })}
            className="h-[43px] w-full rounded-[10px] border border-[#e3e8f0] bg-white px-2 text-[14px] text-[#212529] focus:border-brand-700 focus:outline-none focus:ring-[3px] focus:ring-brand-700/15"
          />
        </label>

        <label className="col-span-2 block lg:col-span-1">
          <span className="mb-1.5 block text-[13px] font-semibold text-ink">Jenis Sewa</span>
          <select
            value={form.jenis}
            onChange={(e) => setForm({ ...form, jenis: e.target.value })}
            className="h-[43px] w-full rounded-[10px] border border-[#e3e8f0] bg-white px-2 text-[14px] text-[#212529] focus:border-brand-700 focus:outline-none focus:ring-[3px] focus:ring-brand-700/15"
          >
            <option>Lepas Kunci</option>
            <option>Dengan Driver</option>
          </select>
        </label>

        <button
          type="submit"
          className="col-span-2 inline-flex h-12 w-full items-center justify-center gap-2 rounded-[10px] bg-gradient-to-br from-[#fb8c00] to-[#ef6c00] px-4 text-[16px] font-bold text-white shadow-orange transition hover:-translate-y-0.5 lg:col-span-1"
        >
          <Icon name="search" size={17} /> Cari
        </button>
      </div>

      {error && <p className="mt-2 text-[12px] font-medium text-danger">{error}</p>}
    </form>
  );
}
