'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useStore } from '@/lib/store';
import { formatDate } from '@/lib/format';
import { AdminShell } from '@/components/AdminShell';
import { EmptyState, InfoNote, VerificationBadge } from '@/components/Ui';
import { Icon } from '@/components/Icon';
import type { Renter, VerificationStatus } from '@/lib/types';

type Filter = 'Semua' | VerificationStatus;

export default function AdminRentersPage() {
  const { state, reviewRenter } = useStore();
  const readOnly = state.session?.role === 'owner';
  const [filter, setFilter] = useState<Filter>('Semua');
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const filtered = useMemo(() => {
    return state.renters
      .filter((renter) => (filter === 'Semua' ? true : renter.verificationStatus === filter))
      .filter((renter) => {
        if (!query.trim()) return true;
        const haystack = `${renter.name} ${renter.email} ${renter.phone} ${renter.ktpNumber} ${renter.simNumber}`.toLowerCase();
        return haystack.includes(query.trim().toLowerCase());
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [state.renters, filter, query]);

  const counts = useMemo(() => ({
    all: state.renters.length,
    menunggu: state.renters.filter((renter) => renter.verificationStatus === 'Menunggu').length,
    perbaikan: state.renters.filter((renter) => renter.verificationStatus === 'Perlu Perbaikan').length,
    disetujui: state.renters.filter((renter) => renter.verificationStatus === 'Disetujui').length,
    ditolak: state.renters.filter((renter) => renter.verificationStatus === 'Ditolak').length,
  }), [state.renters]);

  function bookingsFor(renter: Renter) {
    return state.bookings.filter((booking) => booking.renterId === renter.id);
  }

  function flash(message: string, isError = false) {
    setNotice(isError ? '' : message);
    setError(isError ? message : '');
    setTimeout(() => { setNotice(''); setError(''); }, 4000);
  }

  function submit(renter: Renter, status: VerificationStatus) {
    if (status !== 'Disetujui' && !note.trim()) {
      flash('Catatan wajib diisi untuk status Perlu Perbaikan atau Ditolak.', true);
      return;
    }
    reviewRenter(renter.id, status, note.trim() || undefined);
    setNote('');
    setOpenId(null);
    flash(`Verifikasi ${renter.name} diubah menjadi ${status}.`);
  }

  function open(renter: Renter) {
    if (openId === renter.id) {
      setOpenId(null);
      setNote('');
      return;
    }
    setOpenId(renter.id);
    setNote(renter.verificationNote || '');
    setError('');
  }

  return (
    <AdminShell
      title="Verifikasi Penyewa"
      subtitle="Periksa kecocokan identitas, KTP, dan SIM. Berkas identitas hanya dapat diakses admin berwenang."
      actions={
        <Link href="/admin/payments" className="inline-flex h-9 items-center gap-1.5 rounded-[8px] border border-line bg-white px-3 text-[12px] font-semibold text-ink hover:border-brand-700 hover:text-brand-700">
          <Icon name="wallet" size={14} /> Antrean pembayaran
        </Link>
      }
    >
      {(notice || error) && <div className="mb-4"><InfoNote tone={error ? 'danger' : 'success'}>{error || notice}</InfoNote></div>}

      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        <Stat label="Total penyewa" value={counts.all} tone="neutral" />
        <Stat label="Menunggu" value={counts.menunggu} tone="warn" />
        <Stat label="Perlu perbaikan" value={counts.perbaikan} tone="orange" />
        <Stat label="Disetujui" value={counts.disetujui} tone="ok" />
        <Stat label="Ditolak" value={counts.ditolak} tone="danger" />
      </div>

      <div className="card-surface overflow-hidden">
        <div className="flex flex-col gap-2.5 border-b border-line-soft p-4 sm:flex-row sm:items-center">
          <div className="hide-scrollbar flex gap-1.5 overflow-x-auto">
            {(['Semua', 'Menunggu', 'Perlu Perbaikan', 'Disetujui', 'Ditolak'] as Filter[]).map((item) => {
              const count = item === 'Semua' ? counts.all : state.renters.filter((renter) => renter.verificationStatus === item).length;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setFilter(item)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-[50%] px-2.5 py-1.5 text-[11px] font-bold transition ${filter === item ? 'bg-brand-700 text-white' : 'border border-line bg-white text-ink hover:border-brand-700/40'}`}
                >
                  {item} <span className={`rounded-[50%] px-1.5 text-[9px] ${filter === item ? 'bg-white/20' : 'bg-surface text-muted'}`}>{count}</span>
                </button>
              );
            })}
          </div>
          <label className="relative block sm:ml-auto sm:w-[250px]">
            <Icon name="search" size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari nama, email, KTP…" className="w-full rounded-[8px] border border-line py-2 pl-8 pr-3 text-[12px] focus:border-brand-700 focus:outline-none focus:ring-[3px] focus:ring-brand-700/15" />
          </label>
        </div>

        {filtered.length === 0 ? (
          <div className="p-4"><EmptyState title="Tidak ada penyewa" text="Tidak ada data yang cocok dengan filter atau kata kunci." /></div>
        ) : (
          <ul className="divide-y divide-line-soft">
            {filtered.map((renter) => {
              const related = bookingsFor(renter);
              const expanded = openId === renter.id;
              return (
                <li key={renter.id}>
                  <div className="flex flex-wrap items-start gap-3 px-4 py-4 lg:px-5">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[50%] bg-brand-700 text-[12px] font-bold text-white">
                      {renter.name.split(' ').map((part) => part[0]).slice(0, 2).join('')}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-[13px] font-bold text-ink">{renter.name}</p>
                        <VerificationBadge status={renter.verificationStatus} />
                      </div>
                      <p className="text-[11px] text-muted">{renter.email} · {renter.phone}</p>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-muted">{renter.address}</p>
                      <div className="mt-2 grid gap-1.5 text-[10px] sm:grid-cols-2">
                        <span className="rounded-[6px] bg-surface px-2 py-1 text-muted">KTP <strong className="ml-1 font-mono text-ink">{renter.ktpNumber}</strong></span>
                        <span className="rounded-[6px] bg-surface px-2 py-1 text-muted">SIM <strong className="ml-1 font-mono text-ink">{renter.simNumber}</strong></span>
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-[10px]">
                        <span className="inline-flex items-center gap-1 rounded-[6px] border border-line-soft px-2 py-1 text-ink">
                          <Icon name="document" size={12} className="text-muted" /> {renter.docName || 'Belum ada dokumen'}
                          {renter.docSize && <span className="text-muted">({(renter.docSize / 1024).toFixed(0)} KB)</span>}
                        </span>
                        <span className="text-muted">Terdaftar {formatDate(renter.createdAt)}</span>
                        <span className="text-muted">· {related.length} booking</span>
                      </div>
                      {renter.verificationNote && (
                        <p className="mt-2 rounded-[7px] border border-line-soft bg-[#fffdf5] px-2.5 py-1.5 text-[10px] leading-relaxed text-[#8a5a00]">
                          Catatan admin: {renter.verificationNote}
                        </p>
                      )}
                    </div>
                    <div className="flex w-full shrink-0 flex-wrap gap-1.5 sm:w-auto sm:flex-col sm:items-end">
                      {related[0] && (
                        <Link href={`/admin/bookings/detail?code=${encodeURIComponent(related[0].code)}`} className="inline-flex h-8 items-center justify-center gap-1 rounded-[7px] border border-line bg-white px-3 text-[10px] font-semibold text-ink hover:border-brand-700 hover:text-brand-700">
                          {related[0].code} <Icon name="arrow-right" size={11} />
                        </Link>
                      )}
                      <button type="button" onClick={() => open(renter)} className="inline-flex h-8 items-center justify-center gap-1 rounded-[7px] bg-brand-700 px-3 text-[10px] font-bold text-white hover:bg-brand-800">
                        <Icon name="id-card" size={12} /> {expanded ? 'Tutup' : readOnly ? 'Lihat' : 'Verifikasi'}
                      </button>
                    </div>
                  </div>

                  {expanded && (
                    <div className="border-t border-line-soft bg-surface/60 px-4 py-4 lg:px-5">
                      <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-[.1em] text-muted">Keputusan verifikasi</p>
                          {readOnly && <p className="mt-1 text-[10px] text-muted">Owner hanya dapat melihat keputusan verifikasi.</p>}
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            <button type="button" disabled={readOnly} onClick={() => submit(renter, 'Disetujui')} className={`inline-flex h-8 items-center gap-1 rounded-[7px] bg-[#2e7d32] px-3 text-[11px] font-bold text-white hover:brightness-95 ${readOnly ? 'cursor-not-allowed opacity-40' : ''}`}>
                              <Icon name="check" size={12} /> Setujui
                            </button>
                            <button type="button" disabled={readOnly} onClick={() => submit(renter, 'Perlu Perbaikan')} className={`inline-flex h-8 items-center gap-1 rounded-[7px] bg-[#ef6c00] px-3 text-[11px] font-bold text-white hover:brightness-95 ${readOnly ? 'cursor-not-allowed opacity-40' : ''}`}>
                              <Icon name="alert" size={12} /> Perlu perbaikan
                            </button>
                            <button type="button" disabled={readOnly} onClick={() => submit(renter, 'Ditolak')} className={`inline-flex h-8 items-center gap-1 rounded-[7px] bg-[#c62828] px-3 text-[11px] font-bold text-white hover:brightness-95 ${readOnly ? 'cursor-not-allowed opacity-40' : ''}`}>
                              <Icon name="x" size={12} /> Tolak
                            </button>
                          </div>
                          <label className="mt-3 block">
                            <span className="mb-1 block text-[10px] font-bold uppercase tracking-[.08em] text-muted">Catatan untuk penyewa</span>
                            <textarea value={note} disabled={readOnly} onChange={(event) => setNote(event.target.value)} placeholder="Contoh: foto SIM terpotong, mohon unggah ulang seluruh halaman." className="min-h-[64px] w-full rounded-[7px] border border-line bg-white px-2.5 py-2 text-[12px] focus:border-brand-700 focus:outline-none disabled:bg-surface disabled:text-muted" />
                          </label>
                          <p className="mt-1 text-[10px] text-muted">Catatan wajib untuk Perlu Perbaikan dan Ditolak. Penyewa melihat catatan ini pada halaman booking.</p>
                        </div>
                        <div className="rounded-[9px] border border-line-soft bg-white p-3">
                          <div className="flex items-center gap-1.5 text-[10px] font-bold text-ink"><Icon name="lock" size={12} className="text-brand-700" /> Akses berkas terbatas</div>
                          <p className="mt-1 text-[10px] leading-relaxed text-muted">Demo statis menyimpan nama, tipe, dan ukuran berkas saja. Tidak ada foto identitas nyata yang disimpan di browser.</p>
                          <div className="mt-2 border-t border-line-soft pt-2 text-[10px] text-muted">
                            <p>Dokumen: <span className="font-semibold text-ink">{renter.docName || '—'}</span></p>
                            <p>Tipe: <span className="font-semibold text-ink">{renter.docType || '—'}</span></p>
                            {related.map((booking) => (
                              <Link key={booking.code} href={`/admin/bookings/detail?code=${encodeURIComponent(booking.code)}`} className="mt-1 block font-mono text-[10px] font-bold text-brand-700 hover:underline">
                                {booking.code} · {booking.status}
                              </Link>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </AdminShell>
  );
}

function Stat({ label, value, tone }: { label: string; value: number; tone: 'neutral' | 'warn' | 'orange' | 'ok' | 'danger' }) {
  const tones = {
    neutral: 'text-ink',
    warn: 'text-[#b26a00]',
    orange: 'text-[#e65100]',
    ok: 'text-[#2e7d32]',
    danger: 'text-[#c62828]',
  };
  return (
    <div className="card-surface px-4 py-3">
      <p className="text-[9px] font-bold uppercase tracking-[.1em] text-muted">{label}</p>
      <p className={`mt-0.5 text-[20px] font-extrabold leading-none ${tones[tone]}`}>{value}</p>
    </div>
  );
}
