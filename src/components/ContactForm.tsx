'use client';

import { useState } from 'react';
import { Icon } from './Icon';
import { fieldLabel, inputClass } from './FormBits';

export function ContactForm() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', topic: 'Rental harian', message: '' });
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setError('');
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setError('Nama, email, dan pesan wajib diisi.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError('Format email belum benar.');
      return;
    }
    setSent(true);
  }

  if (sent) {
    return (
      <div className="card-surface flex h-full flex-col items-center justify-center p-8 text-center">
        <span className="grid h-14 w-14 place-items-center rounded-[50%] bg-[#e8f5e9] text-[#2e7d32]">
          <Icon name="check-circle" size={28} />
        </span>
        <h2 className="mt-4 text-[21px] font-extrabold text-ink">Pesan tercatat</h2>
        <p className="mt-2 max-w-[360px] text-[14px] leading-relaxed text-muted">
          Terima kasih, {form.name.split(' ')[0]}. Tim operasional akan menghubungi Anda melalui email atau WhatsApp pada jam kerja.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <a href="https://wa.me/6281250001234" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-[8px] bg-wa px-4 py-2.5 text-[13px] font-bold text-white">
            <Icon name="whatsapp" size={16} /> Chat sekarang
          </a>
          <button type="button" onClick={() => { setSent(false); setForm({ name: '', email: '', phone: '', topic: 'Rental harian', message: '' }); }} className="rounded-[8px] border border-line px-4 py-2.5 text-[13px] font-semibold text-ink hover:border-brand-700 hover:text-brand-700">
            Kirim pesan lain
          </button>
        </div>
        <p className="mt-5 text-[11px] text-muted">Demo statis: pesan tidak dikirim ke server.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="card-surface p-6" noValidate>
      <p className="label-caps">Formulir kontak</p>
      <h2 className="mt-1 text-[21px] font-extrabold text-ink">Kirim pesan ke tim kami</h2>
      <p className="mt-1 text-[13px] text-muted">Isi data di bawah, kami balas maksimal 1×24 jam pada hari kerja.</p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className={fieldLabel}>Nama lengkap</span>
          <input className={inputClass} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Nama Anda" />
        </label>
        <label className="block">
          <span className={fieldLabel}>Nomor WhatsApp</span>
          <input className={inputClass} value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} placeholder="08xx-xxxx-xxxx" inputMode="tel" />
        </label>
        <label className="block">
          <span className={fieldLabel}>Email</span>
          <input className={inputClass} type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="nama@email.test" />
        </label>
        <label className="block">
          <span className={fieldLabel}>Topik</span>
          <select className={inputClass} value={form.topic} onChange={(event) => setForm({ ...form, topic: event.target.value })}>
            <option>Rental harian</option>
            <option>Rental + driver</option>
            <option>Corporate / kontrak</option>
            <option>Travel reguler</option>
            <option>Kendala booking</option>
          </select>
        </label>
      </div>

      <label className="mt-4 block">
        <span className={fieldLabel}>Pesan</span>
        <textarea className={`${inputClass} min-h-[120px] resize-y`} value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} placeholder="Ceritakan kebutuhan perjalanan, tanggal, dan jumlah penumpang…" />
      </label>

      {error && (
        <p className="mt-3 flex items-center gap-1.5 text-[12px] font-medium text-danger">
          <Icon name="alert" size={14} /> {error}
        </p>
      )}

      <button type="submit" className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-[8px] bg-brand-700 text-[14px] font-bold text-white transition hover:bg-brand-800">
        <Icon name="mail" size={17} /> Kirim Pesan
      </button>
      <p className="mt-2 text-center text-[11px] text-muted">Demo statis: formulir tidak mengirim data ke server.</p>
    </form>
  );
}
