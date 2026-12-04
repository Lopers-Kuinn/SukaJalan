'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useStore } from '@/lib/store';
import { formatDate, formatIDR } from '@/lib/format';
import { paidTotal, outstandingTotal } from '@/lib/readiness';
import { PublicShell } from '@/components/PublicShell';
import { PageBanner, BookingStatusBadge, EmptyState, InfoNote, VerificationBadge, inputClass } from '@/components/Ui';
import { Icon } from '@/components/Icon';
import { bookingSummaryText, waLink } from '@/lib/whatsapp';

const ACCEPTED = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
const MAX_SIZE = 2 * 1024 * 1024;

export function AkunClient() {
  const { state, hydrated, login, logout, registerCustomer, uploadRenterDoc, getCar } = useStore();
  const session = state.session;
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [credentials, setCredentials] = useState({ email: 'customer@sukajalan.test', password: 'customer123' });
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', address: '', ktpNumber: '', simNumber: '' });

  const renter = useMemo(() => (session ? state.renters.find((item) => item.email.toLowerCase() === session.email.toLowerCase()) : undefined), [session, state.renters]);
  const bookings = useMemo(
    () => (session ? state.bookings.filter((booking) => booking.email.toLowerCase() === session.email.toLowerCase()).sort((a, b) => b.createdAt.localeCompare(a.createdAt)) : []),
    [session, state.bookings],
  );

  if (!hydrated) {
    return <PublicShell><div className="container-site py-16"><div className="h-64 animate-pulse rounded-[14px] bg-white" /></div></PublicShell>;
  }

  if (!session) {
    return (
      <PublicShell>
        <PageBanner eyebrow="Portal penyewa" title="Akun Penyewa" subtitle="Kelola dokumen verifikasi, pantau booking, dan unduh invoice Anda." />
        <section className="py-9 lg:py-12">
          <div className="container-site grid gap-6 lg:grid-cols-[minmax(0,1fr)_420px] lg:items-start">
            <div className="card-surface p-6">
              <div className="flex gap-2">
                <button type="button" onClick={() => { setMode('login'); setError(''); }} className={`inline-flex h-9 items-center rounded-[8px] px-3.5 text-[12px] font-bold ${mode === 'login' ? 'bg-brand-700 text-white' : 'border border-line text-ink'}`}>Masuk</button>
                <button type="button" onClick={() => { setMode('register'); setError(''); }} className={`inline-flex h-9 items-center rounded-[8px] px-3.5 text-[12px] font-bold ${mode === 'register' ? 'bg-brand-700 text-white' : 'border border-line text-ink'}`}>Daftar baru</button>
              </div>

              {error && <div className="mt-4"><InfoNote tone="danger">{error}</InfoNote></div>}

              {mode === 'login' ? (
                <form onSubmit={(event) => {
                  event.preventDefault();
                  const result = login(credentials.email, credentials.password);
                  if (!result.ok) { setError(result.error || 'Gagal masuk.'); return; }
                  setError('');
                }} className="mt-5 space-y-3" noValidate>
                  <label className="block">
                    <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[.1em] text-muted">Email</span>
                    <input type="email" value={credentials.email} onChange={(event) => setCredentials({ ...credentials, email: event.target.value })} className={inputClass} autoComplete="username" />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[.1em] text-muted">Kata sandi</span>
                    <input type="password" value={credentials.password} onChange={(event) => setCredentials({ ...credentials, password: event.target.value })} className={inputClass} autoComplete="current-password" />
                  </label>
                  <button type="submit" className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-[8px] bg-brand-700 text-[14px] font-bold text-white hover:bg-brand-800"><Icon name="lock" size={16} /> Masuk portal penyewa</button>
                  <p className="text-center text-[11px] text-muted">Demo: customer@sukajalan.test / customer123</p>
                </form>
              ) : (
                <form onSubmit={(event) => {
                  event.preventDefault();
                  const result = registerCustomer(form);
                  if (!result.ok) { setError(result.error || 'Pendaftaran gagal.'); return; }
                  setError('');
                  setNotice('Akun dibuat. Unggah KTP/SIM untuk masuk antrean verifikasi.');
                }} className="mt-5 grid gap-3 sm:grid-cols-2" noValidate>
                  <Field label="Nama sesuai KTP" value={form.name} onChange={(value) => setForm({ ...form, name: value })} />
                  <Field label="Nomor WhatsApp" value={form.phone} onChange={(value) => setForm({ ...form, phone: value })} />
                  <Field label="Email" value={form.email} onChange={(value) => setForm({ ...form, email: value })} />
                  <Field label="Kata sandi" value={form.password} onChange={(value) => setForm({ ...form, password: value })} type="password" />
                  <Field label="Alamat lengkap" value={form.address} onChange={(value) => setForm({ ...form, address: value })} className="sm:col-span-2" />
                  <Field label="Nomor KTP (16 digit)" value={form.ktpNumber} onChange={(value) => setForm({ ...form, ktpNumber: value })} />
                  <Field label="Nomor SIM A" value={form.simNumber} onChange={(value) => setForm({ ...form, simNumber: value })} />
                  <button type="submit" className="inline-flex h-11 items-center justify-center gap-2 rounded-[8px] bg-brand-700 text-[14px] font-bold text-white hover:bg-brand-800 sm:col-span-2"><Icon name="user" size={16} /> Buat akun penyewa</button>
                </form>
              )}
            </div>

            <aside className="space-y-3">
              <div className="card-surface p-5">
                <p className="text-[10px] font-bold uppercase tracking-[.14em] text-muted">Alur penyewa</p>
                <ol className="mt-2 space-y-2.5">
                  {['Daftar akun dan lengkapi profil.', 'Unggah KTP/SIM (JPG, PNG, atau PDF, maks. 2 MB).', 'Admin memeriksa dokumen (Menunggu / Perlu Perbaikan / Disetujui / Ditolak).', 'Ajukan booking, bayar DP 30%, lalu pantau status dan invoice.'].map((text, index) => (
                    <li key={text} className="flex gap-2.5 text-[12px] leading-relaxed text-muted">
                      <span className="grid h-5 w-5 shrink-0 place-items-center rounded-[50%] bg-sky text-[10px] font-bold text-brand-700">{index + 1}</span>
                      {text}
                    </li>
                  ))}
                </ol>
              </div>
              <div className="card-surface p-5">
                <p className="text-[10px] font-bold uppercase tracking-[.14em] text-muted">Butuh bantuan?</p>
                <p className="mt-1 text-[12px] leading-relaxed text-muted">Gunakan akun demo untuk mencoba tanpa mendaftar. Data disimpan lokal di browser Anda.</p>
                <button type="button" onClick={() => { setCredentials({ email: 'customer@sukajalan.test', password: 'customer123' }); setMode('login'); }} className="mt-2 text-[11px] font-bold text-brand-700 hover:underline">Isi akun demo →</button>
              </div>
            </aside>
          </div>
        </section>
      </PublicShell>
    );
  }

  if (session.role !== 'customer') {
    return (
      <PublicShell>
        <PageBanner eyebrow="Portal penyewa" title="Akun Penyewa" subtitle="Akun ini masuk sebagai pengelola." />
        <section className="py-9 lg:py-12">
          <div className="container-site">
            <div className="card-surface p-6">
              <InfoNote tone="info">Anda masuk sebagai {session.name} ({session.role}). Portal ini untuk penyewa.</InfoNote>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link href="/admin" className="inline-flex h-10 items-center gap-1.5 rounded-[8px] bg-brand-700 px-4 text-[13px] font-bold text-white">Buka dashboard <Icon name="arrow-right" size={14} /></Link>
                <button type="button" onClick={logout} className="inline-flex h-10 items-center rounded-[8px] border border-line px-4 text-[13px] font-semibold text-ink">Keluar</button>
              </div>
            </div>
          </div>
        </section>
      </PublicShell>
    );
  }

  return (
    <PublicShell>
      <PageBanner eyebrow="Portal penyewa" title={`Halo, ${session.name.split(' ')[0]}`} subtitle="Dokumen verifikasi, booking aktif, dan tagihan Anda dalam satu tempat." />
      <section className="py-9 lg:py-12">
        <div className="container-site grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
          <div className="space-y-5">
            {notice && <InfoNote tone="success">{notice}</InfoNote>}

            <section className="card-surface p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-[16px] font-extrabold text-ink">Status verifikasi</h2>
                  <p className="text-[11px] text-muted">Berkas identitas hanya dapat dilihat admin berwenang.</p>
                </div>
                <VerificationBadge status={renter?.verificationStatus || 'Menunggu'} />
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <Info label="Nama" value={renter?.name || session.name} />
                <Info label="Email" value={session.email} />
                <Info label="Telepon" value={renter?.phone || '—'} />
                <Info label="Alamat" value={renter?.address || '—'} />
                <Info label="No. KTP" value={renter?.ktpNumber || '—'} />
                <Info label="No. SIM" value={renter?.simNumber || '—'} />
                <Info label="Dokumen" value={renter?.docName || 'Belum diunggah'} />
                <Info label="Ukuran" value={renter?.docSize ? `${(renter.docSize / 1024).toFixed(0)} KB` : '—'} />
              </div>

              {renter?.verificationNote && (
                <div className="mt-3">
                  <InfoNote tone={renter.verificationStatus === 'Ditolak' ? 'danger' : 'warning'}>{renter.verificationNote}</InfoNote>
                </div>
              )}

              {renter && (
                <label className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-[8px] border border-dashed border-line px-3 py-2 text-[11px] font-bold text-brand-700 hover:border-brand-700">
                  <Icon name="upload" size={13} /> {renter.docName ? 'Unggah ulang KTP/SIM' : 'Unggah KTP/SIM'}
                  <input type="file" accept=".jpg,.jpeg,.png,.pdf" className="sr-only" onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (!file) return;
                    if (!ACCEPTED.includes(file.type)) { setError('Format harus JPG, PNG, atau PDF.'); event.target.value = ''; return; }
                    if (file.size > MAX_SIZE) { setError('Ukuran maksimal 2 MB.'); event.target.value = ''; return; }
                    const result = uploadRenterDoc(renter.id, { name: file.name, size: file.size, type: file.type });
                    if (result.ok) { setError(''); setNotice('Dokumen diunggah dan menunggu pemeriksaan admin.'); }
                    else setError(result.error || 'Gagal mengunggah.');
                    event.target.value = '';
                  }} />
                </label>
              )}
              {error && <p className="mt-2 text-[11px] font-semibold text-danger">{error}</p>}
            </section>

            <section className="card-surface overflow-hidden">
              <div className="flex items-center justify-between gap-2 border-b border-line-soft px-5 py-3.5">
                <div>
                  <h2 className="text-[16px] font-extrabold text-ink">Booking saya</h2>
                  <p className="text-[11px] text-muted">{bookings.length} transaksi atas email ini.</p>
                </div>
                <Link href="/booking" className="inline-flex h-8 items-center gap-1 rounded-[7px] bg-brand-700 px-3 text-[11px] font-bold text-white">Booking baru <Icon name="plus" size={12} /></Link>
              </div>
              {bookings.length === 0 ? (
                <div className="p-5"><EmptyState title="Belum ada booking" text="Ajukan booking pertama Anda; kode booking akan muncul di sini." action={<Link href="/cars" className="rounded-[8px] bg-brand-700 px-3.5 py-2 text-[12px] font-bold text-white">Lihat armada</Link>} /></div>
              ) : (
                <ul className="divide-y divide-line-soft">
                  {bookings.map((booking) => {
                    const car = getCar(booking.carId);
                    const outstanding = outstandingTotal(booking);
                    return (
                      <li key={booking.id} className="px-5 py-4">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="font-mono text-[12px] font-bold text-brand-700">{booking.code}</p>
                              <BookingStatusBadge status={booking.status} />
                            </div>
                            <p className="mt-1 text-[13px] font-bold text-ink">{car?.name || 'Unit'} · {booking.service || booking.rentalType}</p>
                            <p className="text-[11px] text-muted">{formatDate(booking.startDate)} {booking.startTime} — {formatDate(booking.endDate)} {booking.endTime}</p>
                            <p className="text-[11px] text-muted">{booking.pickup} → {booking.destination || '—'}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-[14px] font-extrabold text-ink">{formatIDR(booking.total)}</p>
                            <p className="text-[10px] text-muted">Dibayar {formatIDR(paidTotal(booking))} · sisa {formatIDR(outstanding)}</p>
                          </div>
                        </div>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          <Link href={`/booking/invoice?code=${encodeURIComponent(booking.code)}`} className="inline-flex h-7 items-center gap-1 rounded-[6px] border border-line px-2.5 text-[10px] font-bold text-ink hover:border-brand-700">Invoice</Link>
                          <Link href={`/booking/lacak?code=${encodeURIComponent(booking.code)}`} className="inline-flex h-7 items-center gap-1 rounded-[6px] border border-line px-2.5 text-[10px] font-bold text-ink hover:border-brand-700">Lacak status</Link>
                          <a href={waLink(bookingSummaryText(booking, car, renter?.verificationStatus))} target="_blank" rel="noreferrer" className="inline-flex h-7 items-center gap-1 rounded-[6px] bg-[#e7f8ee] px-2.5 text-[10px] font-bold text-[#128c4a]"><Icon name="whatsapp" size={11} /> Pesan WhatsApp</a>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>

          <aside className="space-y-3 lg:sticky lg:top-[88px]">
            <div className="card-surface p-5">
              <p className="text-[10px] font-bold uppercase tracking-[.14em] text-muted">Kewajiban pembayaran</p>
              <div className="mt-2 space-y-2 text-[12px]">
                <Row label="Total tagihan" value={formatIDR(bookings.reduce((sum, booking) => sum + booking.total, 0))} />
                <Row label="Sudah dibayar" value={formatIDR(bookings.reduce((sum, booking) => sum + paidTotal(booking), 0))} />
                <Row label="Sisa" value={formatIDR(bookings.reduce((sum, booking) => sum + outstandingTotal(booking), 0))} bold />
              </div>
              <p className="mt-3 text-[10px] leading-relaxed text-muted">DP 30% mengunci jadwal. Pelunasan diperlukan sebelum serah terima kendaraan.</p>
            </div>
            <div className="card-surface p-5">
              <p className="text-[10px] font-bold uppercase tracking-[.14em] text-muted">Akun</p>
              <p className="mt-1 text-[12px] font-bold text-ink">{session.name}</p>
              <p className="text-[11px] text-muted">{session.email}</p>
              <button type="button" onClick={logout} className="mt-3 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-[7px] border border-line text-[12px] font-semibold text-ink hover:border-brand-700"><Icon name="logout" size={13} /> Keluar</button>
            </div>
          </aside>
        </div>
      </section>
    </PublicShell>
  );
}

function Field({ label, value, onChange, type = 'text', className = '' }: { label: string; value: string; onChange: (value: string) => void; type?: string; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[.08em] text-muted">{label}</span>
      <input type={type} value={value} onChange={(event) => onChange(event.target.value)} className={inputClass} />
    </label>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[8px] bg-surface px-3 py-2">
      <p className="text-[9px] font-bold uppercase tracking-[.1em] text-muted">{label}</p>
      <p className="mt-0.5 break-words text-[12px] font-semibold text-ink">{value}</p>
    </div>
  );
}

function Row({ label, value, bold = false }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-muted">{label}</span>
      <span className={bold ? 'font-extrabold text-ink' : 'font-semibold text-ink'}>{value}</span>
    </div>
  );
}