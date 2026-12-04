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

  const fieldClass =
    'h-[43px] w-full rounded-[10px] border border-[#dee2e6] bg-white px-[12px] text-[14px] text-[#212529] focus:border-brand-700 focus:outline-none focus:ring-[3px] focus:ring-brand-700/15';

  return (
    <form
      onSubmit={submit}
      className="relative z-20 mx-auto -mt-[59px] mb-[73px] w-full max-w-[1296px] rounded-[20px] bg-white px-6 pb-[32px] pt-6 sh-lift md:-mt-[60px] md:mb-[-34px] lg:-mt-[70px] lg:mb-0"
      aria-label="Cek ketersediaan mobil"
    >
      <div className="mb-[16px] flex items-center gap-[10px] text-[20px] font-bold leading-[1.3] text-brand-900 md:mb-[20px] lg:mb-[16px]">
        <Icon name="search" size={19} className="text-brand-700" /> Cek Ketersediaan Mobil
      </div>

      <div className="grid grid-cols-1 gap-x-[16px] gap-y-[10px] md:grid-cols-2 md:gap-y-[30px] lg:gap-y-0 lg:grid-cols-[300fr_89fr_300fr_89fr_195fr_195fr] lg:items-end">
        <label className="block">
          <span className="mb-[6px] block text-[13px] font-semibold leading-[1.3] text-ink md:mb-[10px] lg:mb-[8px]">Tanggal Mulai</span>
          <input
            type="date"
            value={form.mulai}
            onChange={(e) => setForm({ ...form, mulai: e.target.value })}
            className={fieldClass}
            required
            aria-label="Tanggal mulai"
          />
        </label>

        <label className="block">
          <span className="mb-[6px] block text-[13px] font-semibold leading-[1.3] text-ink md:mb-[10px] lg:mb-[8px]">Jam</span>
          <input
            type="time"
            value={form.jam_mulai}
            onChange={(e) => setForm({ ...form, jam_mulai: e.target.value })}
            className={`${fieldClass} px-[8px]`}
            aria-label="Jam mulai"
          />
        </label>

        <label className="block">
          <span className="mb-[6px] block text-[13px] font-semibold leading-[1.3] text-ink md:mb-[10px] lg:mb-[8px]">Tanggal Selesai</span>
          <input
            type="date"
            value={form.selesai}
            onChange={(e) => setForm({ ...form, selesai: e.target.value })}
            className={fieldClass}
            required
            aria-label="Tanggal selesai"
          />
        </label>

        <label className="block">
          <span className="mb-[6px] block text-[13px] font-semibold leading-[1.3] text-ink md:mb-[10px] lg:mb-[8px]">Jam</span>
          <input
            type="time"
            value={form.jam_selesai}
            onChange={(e) => setForm({ ...form, jam_selesai: e.target.value })}
            className={`${fieldClass} px-[8px]`}
            aria-label="Jam selesai"
          />
        </label>

        <label className="block">
          <span className="mb-[6px] block text-[13px] font-semibold leading-[1.3] text-ink md:mb-[10px] lg:mb-[8px]">Jenis Sewa</span>
          <select
            value={form.jenis}
            onChange={(e) => setForm({ ...form, jenis: e.target.value })}
            className={`${fieldClass} px-[8px]`}
            aria-label="Jenis sewa"
          >
            <option>Lepas Kunci</option>
            <option>Dengan Driver</option>
          </select>
        </label>

        <button
          type="submit"
          className="mt-[8px] inline-flex h-12 w-full items-center justify-center gap-[8px] rounded-[10px] bg-gradient-to-br from-[#fb8c00] to-[#ef6c00] px-4 text-[16px] font-bold text-white sh-orange transition hover:brightness-[1.05] md:mt-[5px] lg:mt-0"
        >
          <Icon name="search" size={17} /> Cari
        </button>
      </div>

      {error && <p className="mt-2 text-[12px] font-medium text-danger">{error}</p>}
    </form>
  );
}
