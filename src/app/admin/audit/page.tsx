'use client';

import { useMemo, useState } from 'react';
import { useStore } from '@/lib/store';
import { formatDateTime } from '@/lib/format';
import { AdminShell } from '@/components/AdminShell';
import { EmptyState, InfoNote } from '@/components/Ui';
import { Icon } from '@/components/Icon';

export default function AdminAuditPage() {
  const { state } = useStore();
  const [query, setQuery] = useState('');
  const [action, setAction] = useState('Semua');
  const [actor, setActor] = useState('Semua');

  const actions = useMemo(() => Array.from(new Set(state.audits.map((entry) => entry.action))).sort(), [state.audits]);
  const actors = useMemo(() => Array.from(new Set(state.audits.map((entry) => entry.actor))).sort(), [state.audits]);

  const rows = useMemo(() => {
    return state.audits
      .filter((entry) => (action === 'Semua' ? true : entry.action === action))
      .filter((entry) => (actor === 'Semua' ? true : entry.actor === actor))
      .filter((entry) => {
        if (!query.trim()) return true;
        const haystack = `${entry.action} ${entry.entity} ${entry.detail} ${entry.actor}`.toLowerCase();
        return haystack.includes(query.trim().toLowerCase());
      });
  }, [state.audits, action, actor, query]);

  const grouped = useMemo(() => {
    const map = new Map<string, typeof rows>();
    for (const entry of rows) {
      const key = entry.at.slice(0, 10);
      const list = map.get(key) || [];
      list.push(entry);
      map.set(key, list);
    }
    return Array.from(map.entries());
  }, [rows]);

  function exportCsv() {
    const header = ['Waktu', 'Aktor', 'Aksi', 'Entitas', 'Detail'];
    const lines = rows.map((entry) => [entry.at, entry.actor, entry.action, entry.entity, entry.detail]);
    const csv = [header, ...lines]
      .map((line) => line.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'audit-log-sukajalan.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <AdminShell
      title="Audit Log"
      subtitle="Jejak perubahan data operasional: booking, pembayaran, verifikasi penyewa, serah terima, dan invoice korporat."
      actions={
        <button type="button" onClick={exportCsv} className="inline-flex h-9 items-center gap-1.5 rounded-[8px] border border-line bg-white px-3 text-[12px] font-semibold text-ink hover:border-brand-700 hover:text-brand-700">
          <Icon name="download" size={14} /> Ekspor CSV
        </button>
      }
    >
      <div className="mb-4 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Mini label="Total entri" value={state.audits.length} />
        <Mini label="Aksi berbeda" value={actions.length} />
        <Mini label="Aktor tercatat" value={actors.length} />
        <Mini label="Ditampilkan" value={rows.length} />
      </div>

      <div className="card-surface overflow-hidden">
        <div className="grid gap-2.5 border-b border-line-soft p-4 sm:grid-cols-2 xl:grid-cols-[1.4fr_.9fr_.9fr]">
          <label className="relative block">
            <Icon name="search" size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari aksi, entitas, detail…" className="w-full rounded-[8px] border border-line py-2 pl-9 pr-3 text-[12px] focus:border-brand-700 focus:outline-none focus:ring-[3px] focus:ring-brand-700/15" />
          </label>
          <select value={action} onChange={(event) => setAction(event.target.value)} className="rounded-[8px] border border-line px-2.5 py-2 text-[12px] focus:border-brand-700 focus:outline-none">
            <option value="Semua">Semua aksi</option>
            {actions.map((item) => <option key={item}>{item}</option>)}
          </select>
          <select value={actor} onChange={(event) => setActor(event.target.value)} className="rounded-[8px] border border-line px-2.5 py-2 text-[12px] focus:border-brand-700 focus:outline-none">
            <option value="Semua">Semua aktor</option>
            {actors.map((item) => <option key={item}>{item}</option>)}
          </select>
        </div>

        <div className="flex items-center justify-between gap-2 px-4 py-2.5 text-[11px] text-muted">
          <span>{rows.length} entri audit</span>
          {(query || action !== 'Semua' || actor !== 'Semua') && (
            <button type="button" onClick={() => { setQuery(''); setAction('Semua'); setActor('Semua'); }} className="font-semibold text-brand-700 hover:underline">Reset filter</button>
          )}
        </div>

        {rows.length === 0 ? (
          <div className="p-4"><EmptyState title="Tidak ada entri" text="Tidak ada aktivitas yang cocok dengan filter atau kata kunci." /></div>
        ) : (
          <div className="space-y-5 px-4 pb-5 lg:px-5">
            {grouped.map(([date, entries]) => (
              <section key={date}>
                <p className="sticky top-[60px] z-10 mb-2 inline-flex rounded-[50%] border border-line bg-white px-2.5 py-1 text-[10px] font-bold text-muted">
                  {formatDateTime(`${date}T00:00:00`).split(',')[0]}
                </p>
                <ol className="space-y-0">
                  {entries.map((entry, index) => (
                    <li key={entry.id} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <span className="mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-[50%] bg-surface text-brand-700">
                          <Icon name={entry.action.includes('tolak') || entry.action.includes('tidak') ? 'x' : entry.action.includes('bayar') ? 'wallet' : entry.action.includes('penyewa') ? 'id-card' : entry.action.includes('terima') ? 'key' : entry.action.includes('invoice') ? 'document' : 'history'} size={13} />
                        </span>
                        {index < entries.length - 1 && <span className="my-0.5 w-px flex-1 bg-line" />}
                      </div>
                      <div className="min-w-0 flex-1 pb-3.5">
                        <div className="flex flex-wrap items-baseline gap-x-2">
                          <p className="text-[12px] font-bold text-ink">{entry.action}</p>
                          <span className="font-mono text-[10px] font-semibold text-brand-700">{entry.entity}</span>
                          <span className="text-[9px] text-muted">{formatDateTime(entry.at).split(', ')[1]}</span>
                        </div>
                        <p className="text-[11px] leading-relaxed text-muted">{entry.detail}</p>
                        <p className="mt-0.5 text-[9px] text-muted">oleh {entry.actor}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            ))}
          </div>
        )}
      </div>

      <div className="mt-4">
        <InfoNote tone="info">
          Audit log menyimpan maksimal 200 entri terbaru di localStorage. Setiap tindakan admin/owner dari dashboard menambahkan entri baru secara otomatis.
        </InfoNote>
      </div>
    </AdminShell>
  );
}

function Mini({ label, value }: { label: string; value: number }) {
  return (
    <div className="card-surface px-4 py-3">
      <p className="text-[9px] font-bold uppercase tracking-[.1em] text-muted">{label}</p>
      <p className="mt-0.5 text-[20px] font-extrabold leading-none text-ink">{value}</p>
    </div>
  );
}
