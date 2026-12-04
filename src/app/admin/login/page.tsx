'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useStore } from '@/lib/store';
import { Icon } from '@/components/Icon';

const demoAccounts = [
  { role: 'Admin', email: 'admin@sukajalan.test', password: 'admin123', note: 'Operasional: verifikasi, kontrak, armada' },
  { role: 'Owner', email: 'owner@sukajalan.test', password: 'owner123', note: 'Pemantauan: rekap, komisi, korporat, audit' },
  { role: 'Penyewa', email: 'customer@sukajalan.test', password: 'customer123', note: 'Portal penyewa: dokumen, booking, invoice' },
];

export default function AdminLoginPage() {
  const router = useRouter();
  const { state, hydrated, login } = useStore();
  const [email, setEmail] = useState('admin@sukajalan.test');
  const [password, setPassword] = useState('admin123');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');

  const current = state.session;

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setError('');
    const result = login(email, password);
    if (!result.ok || !result.session) {
      setError(result.error || 'Gagal masuk.');
      return;
    }
    router.push(result.session.role === 'customer' ? '/akun' : '/admin');
  }

  function fill(account: (typeof demoAccounts)[number]) {
    setEmail(account.email);
    setPassword(account.password);
    setError('');
  }

  return (
    <div className="min-h-screen bg-surface lg:grid lg:grid-cols-[1.02fr_.98fr]">
      <aside className="gradient-hero relative hidden overflow-hidden p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -right-24 -top-24 h-[380px] w-[380px] rounded-[50%] border border-white/10" />
        <div className="pointer-events-none absolute -bottom-28 -left-16 h-[320px] w-[320px] rounded-[50%] bg-white/[.05]" />
        <div className="relative">
          <Link href="/" className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-[11px] bg-white/15"><Icon name="key" size={23} /></span>
            <span>
              <span className="block text-[19px] font-extrabold">Suka Jalan</span>
              <span className="block text-[9px] font-bold uppercase tracking-[.2em] text-white/60">Rental &amp; Transport Operations</span>
            </span>
          </Link>

          <h1 className="mt-12 max-w-[440px] text-[34px] font-extrabold leading-[1.15]">Satu dashboard untuk seluruh operasional rental.</h1>
          <p className="mt-3 max-w-[420px] text-[14px] leading-relaxed text-white/75">
            Verifikasi penyewa, pembayaran, jadwal armada, kontrak serah terima, hingga invoice korporat — tercatat rapi dengan audit log.
          </p>

          <ul className="mt-8 space-y-3">
            {[
              ['id-card', 'Verifikasi KTP/SIM dengan catatan penolakan'],
              ['wallet', 'Validasi DP & pelunasan + bukti transfer'],
              ['car', 'Kalender armada dan status unit otomatis'],
              ['history', 'Jejak audit setiap perubahan data'],
            ].map(([icon, text]) => (
              <li key={text} className="flex items-center gap-3 text-[13px] text-white/85">
                <span className="grid h-8 w-8 place-items-center rounded-[8px] bg-white/10"><Icon name={icon as 'id-card'} size={16} /></span>
                {text}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative rounded-[12px] border border-white/15 bg-white/10 p-4 backdrop-blur">
          <p className="text-[10px] font-bold uppercase tracking-[.14em] text-[#90caf9]">Demo statis</p>
          <p className="mt-1 text-[12px] leading-relaxed text-white/80">
            Semua data disimpan di localStorage browser. Tidak ada server, API, atau data pelanggan nyata.
          </p>
        </div>
      </aside>

      <main className="flex min-h-screen items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-[420px]">
          <div className="mb-5 flex items-center justify-between lg:hidden">
            <Link href="/" className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-[10px] bg-gradient-to-br from-brand-900 to-brand-700 text-white"><Icon name="key" size={18} /></span>
              <span className="text-[16px] font-extrabold text-brand-900">Suka Jalan</span>
            </Link>
            <Link href="/" className="text-[12px] font-semibold text-brand-700">← Situs</Link>
          </div>

          {hydrated && current ? (
            <div className="card-surface p-6 text-center">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-[50%] bg-[#e8f5e9] text-[#2e7d32]"><Icon name="check-circle" size={24} /></span>
              <h1 className="mt-3 text-[20px] font-extrabold text-ink">Sudah masuk</h1>
              <p className="mt-1 text-[13px] text-muted">Anda masuk sebagai {current.name} ({current.role}).</p>
              <Link href={current.role === 'customer' ? '/akun' : '/admin'} className="mt-5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-[8px] bg-brand-700 text-[13px] font-bold text-white">
                Buka {current.role === 'customer' ? 'portal penyewa' : 'dashboard'} <Icon name="arrow-right" size={15} />
              </Link>
            </div>
          ) : (
            <div className="card-surface p-6 sm:p-7">
              <p className="label-caps">Masuk dashboard</p>
              <h1 className="mt-1 text-[24px] font-extrabold text-ink">Selamat datang kembali</h1>
              <p className="mt-1 text-[13px] text-muted">Gunakan akun demo admin, owner, atau penyewa di bawah.</p>

              <form onSubmit={submit} className="mt-5 space-y-3.5" noValidate>
                <label className="block">
                  <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[.1em] text-muted">Email</span>
                  <div className="relative">
                    <Icon name="mail" size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
                    <input
                      type="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      autoComplete="username"
                      className="w-full rounded-[8px] border border-line py-[11px] pl-9 pr-3 text-[14px] focus:border-brand-700 focus:outline-none focus:ring-[3px] focus:ring-brand-700/15"
                    />
                  </div>
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[.1em] text-muted">Kata sandi</span>
                  <div className="relative">
                    <Icon name="lock" size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
                    <input
                      type={show ? 'text' : 'password'}
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      autoComplete="current-password"
                      className="w-full rounded-[8px] border border-line py-[11px] pl-9 pr-10 text-[14px] focus:border-brand-700 focus:outline-none focus:ring-[3px] focus:ring-brand-700/15"
                    />
                    <button type="button" onClick={() => setShow(!show)} className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded text-muted hover:text-brand-700" aria-label={show ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}>
                      <Icon name="eye" size={15} />
                    </button>
                  </div>
                </label>

                {error && <p className="flex items-start gap-1.5 rounded-[8px] bg-danger-soft px-3 py-2 text-[12px] text-[#a3221a]"><Icon name="alert" size={14} className="mt-0.5 shrink-0" /> {error}</p>}

                <button type="submit" className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-[8px] bg-brand-700 text-[14px] font-bold text-white transition hover:bg-brand-800">
                  <Icon name="lock" size={16} /> Masuk
                </button>
              </form>

              <div className="my-5 flex items-center gap-2 text-[10px] uppercase tracking-[.12em] text-muted">
                <span className="h-px flex-1 bg-line" /> Akun demo <span className="h-px flex-1 bg-line" />
              </div>

              <div className="space-y-2">
                {demoAccounts.map((account) => (
                  <button
                    key={account.email}
                    type="button"
                    onClick={() => fill(account)}
                    className="flex w-full items-center gap-2.5 rounded-[9px] border border-line px-3 py-2.5 text-left transition hover:border-brand-700/40 hover:bg-sky/40"
                  >
                    <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-[7px] ${account.role === 'Owner' ? 'bg-[#f3e5f5] text-[#6a1b9a]' : account.role === 'Penyewa' ? 'bg-[#e8f5e9] text-[#2e7d32]' : 'bg-sky text-brand-700'}`}>
                      <Icon name={account.role === 'Owner' ? 'shield' : account.role === 'Penyewa' ? 'id-card' : 'user'} size={15} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <span className="text-[12px] font-bold text-ink">{account.role}</span>
                        <span className="font-mono text-[9px] text-muted">{account.email}</span>
                      </span>
                      <span className="block truncate text-[10px] text-muted">{account.note}</span>
                    </span>
                  </button>
                ))}
              </div>

              <p className="mt-4 text-center text-[10px] leading-relaxed text-muted">
                Gunakan tombol akun demo untuk mengisi kredensial otomatis.
              </p>
              <p className="mt-2 text-center text-[11px] text-muted">
                Penyewa baru? <Link href="/akun" className="font-bold text-brand-700 hover:underline">Daftar di portal penyewa</Link>
              </p>
            </div>
          )}

          <div className="mt-4 flex items-center justify-between text-[11px] text-muted">
            <Link href="/" className="hover:text-brand-700">← Kembali ke situs</Link>
            <Link href="/booking/lacak" className="hover:text-brand-700">Cek status booking</Link>
          </div>
        </div>
      </main>
    </div>
  );
}
