'use client';

import { useMemo, useState } from 'react';
import { useStore } from '@/lib/store';
import { formatDate, formatIDR, todayISO } from '@/lib/format';
import { daysPastDue, invoiceStatus } from '@/lib/pricing';
import { AdminShell } from '@/components/AdminShell';
import { EmptyState, InfoNote } from '@/components/Ui';
import { Icon } from '@/components/Icon';
import type { Corporate, CorporateInvoice } from '@/lib/types';

type Filter = 'Semua' | 'Belum Lunas' | 'Overdue' | 'Lunas';

const statusStyle = {
  Lunas: 'bg-[#e8f5e9] text-[#2e7d32] border-[#c8e6c9]',
  'Belum Lunas': 'bg-[#fff8e1] text-[#b26a00] border-[#ffe0b2]',
  Overdue: 'bg-[#fdecea] text-[#c62828] border-[#ffcdd2]',
} as const;

export default function AdminCorporatePage() {
  const { state, markInvoicePaid } = useStore();
  const [filter, setFilter] = useState<Filter>('Semua');
  const [query, setQuery] = useState('');
  const [notice, setNotice] = useState('');
  const isOwner = state.session?.role === 'owner';

  const rows = useMemo(() => {
    const list: { corporate: Corporate; invoice: CorporateInvoice; status: 'Lunas' | 'Belum Lunas' | 'Overdue'; dpd: number }[] = [];
    for (const corporate of state.corporates) {
      for (const invoice of corporate.invoices) {
        list.push({ corporate, invoice, status: invoiceStatus(invoice), dpd: daysPastDue(invoice.due, invoice.paidAt) });
      }
    }
    return list
      .filter((row) => (filter === 'Semua' ? true : row.status === filter))
      .filter((row) => {
        if (!query.trim()) return true;
        const haystack = `${row.corporate.company} ${row.corporate.pic} ${row.invoice.number} ${row.invoice.note}`.toLowerCase();
        return haystack.includes(query.trim().toLowerCase());
      })
      .sort((a, b) => {
        const rank = { Overdue: 0, 'Belum Lunas': 1, Lunas: 2 };
        if (rank[a.status] !== rank[b.status]) return rank[a.status] - rank[b.status];
        return a.invoice.due.localeCompare(b.invoice.due);
      });
  }, [state.corporates, filter, query]);

  const totals = useMemo(() => {
    const all = state.corporates.flatMap((corporate) => corporate.invoices);
    const unpaid = all.filter((invoice) => !invoice.paidAt);
    const overdue = unpaid.filter((invoice) => invoiceStatus(invoice) === 'Overdue');
    return {
      exposure: unpaid.reduce((sum, invoice) => sum + invoice.amount, 0),
      overdueAmount: overdue.reduce((sum, invoice) => sum + invoice.amount, 0),
      overdueCount: overdue.length,
      paidThisYear: all.filter((invoice) => invoice.paidAt).reduce((sum, invoice) => sum + invoice.amount, 0),
      customers: state.corporates.length,
    };
  }, [state.corporates]);

  const perCorporate = useMemo(() => {
    return state.corporates.map((corporate) => {
      const unpaid = corporate.invoices.filter((invoice) => !invoice.paidAt);
      return {
        corporate,
        outstanding: unpaid.reduce((sum, invoice) => sum + invoice.amount, 0),
        overdue: unpaid.filter((invoice) => invoiceStatus(invoice) === 'Overdue').length,
        invoices: corporate.invoices.length,
      };
    });
  }, [state.corporates]);

  function flash(message: string) {
    setNotice(message);
    setTimeout(() => setNotice(''), 3500);
  }

  function markPaid(corporate: Corporate, invoice: CorporateInvoice) {
    if (!window.confirm(`Tandai invoice ${invoice.number} (${formatIDR(invoice.amount)}) sebagai lunas?`)) return;
    markInvoicePaid(corporate.id, invoice.id);
    flash(`Invoice ${invoice.number} ditandai lunas.`);
  }

  return (
    <AdminShell
      title="Korporat & Invoice"
      subtitle="Kelola pelanggan korporat, tarif khusus, piutang invoice, jatuh tempo, dan status pembayaran."
      eyebrow={isOwner ? 'Owner keuangan' : 'Dashboard operasional'}
    >
      {notice && <div className="mb-4"><InfoNote tone="success">{notice}</InfoNote></div>}

      <div className="mb-4 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Metric label="Piutang berjalan" value={formatIDR(totals.exposure)} note={`${state.corporates.reduce((sum, c) => sum + c.invoices.filter((i) => !i.paidAt).length, 0)} invoice belum lunas`} icon="document" tint="#e3f2fd" color="#1565c0" />
        <Metric label="Overdue" value={String(totals.overdueCount)} note={formatIDR(totals.overdueAmount)} icon="alert" tint="#fdecea" color="#c62828" />
        <Metric label="Sudah lunas" value={formatIDR(totals.paidThisYear)} note="Akumulasi invoice terbayar" icon="check-circle" tint="#e8f5e9" color="#2e7d32" />
        <Metric label="Pelanggan korporat" value={String(totals.customers)} note="Dengan tarif khusus" icon="building" tint="#f3e5f5" color="#6a1b9a" />
      </div>

      <div className="mb-4 grid gap-4 lg:grid-cols-3">
        {perCorporate.map(({ corporate, outstanding, overdue, invoices }) => (
          <article key={corporate.id} className="card-surface p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-[13px] font-bold text-ink">{corporate.company}</p>
                <p className="text-[10px] text-muted">PIC {corporate.pic}</p>
              </div>
              <span className="shrink-0 rounded-full bg-sky px-2 py-0.5 text-[9px] font-bold text-brand-700">−{corporate.specialRate}%</span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 text-[10px]">
              <div className="rounded-[7px] bg-surface px-2.5 py-2">
                <p className="text-muted">Outstanding</p>
                <p className="mt-0.5 text-[12px] font-extrabold text-ink">{formatIDR(outstanding)}</p>
              </div>
              <div className="rounded-[7px] bg-surface px-2.5 py-2">
                <p className="text-muted">Invoice</p>
                <p className="mt-0.5 text-[12px] font-extrabold text-ink">{invoices} <span className={overdue > 0 ? 'text-[#c62828]' : 'text-[#2e7d32]'}>({overdue} overdue)</span></p>
              </div>
            </div>
            <p className="mt-2 truncate text-[10px] text-muted">{corporate.email} · {corporate.phone}</p>
          </article>
        ))}
      </div>

      <div className="card-surface overflow-hidden">
        <div className="flex flex-col gap-2.5 border-b border-line-soft p-4 sm:flex-row sm:items-center">
          <div className="hide-scrollbar flex gap-1.5 overflow-x-auto">
            {(['Semua', 'Overdue', 'Belum Lunas', 'Lunas'] as Filter[]).map((item) => {
              const count = item === 'Semua'
                ? state.corporates.reduce((sum, c) => sum + c.invoices.length, 0)
                : state.corporates.reduce((sum, c) => sum + c.invoices.filter((i) => invoiceStatus(i) === item).length, 0);
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setFilter(item)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] font-bold transition ${filter === item ? 'bg-brand-700 text-white' : 'border border-line bg-white text-ink hover:border-brand-700/40'}`}
                >
                  {item} <span className={`rounded-full px-1.5 text-[9px] ${filter === item ? 'bg-white/20' : 'bg-surface text-muted'}`}>{count}</span>
                </button>
              );
            })}
          </div>
          <label className="relative block sm:ml-auto sm:w-[250px]">
            <Icon name="search" size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari perusahaan / invoice" className="w-full rounded-[8px] border border-line py-2 pl-8 pr-3 text-[12px] focus:border-brand-700 focus:outline-none focus:ring-[3px] focus:ring-brand-700/15" />
          </label>
        </div>

        {rows.length === 0 ? (
          <div className="p-4"><EmptyState title="Tidak ada invoice" text="Tidak ada invoice korporat yang cocok dengan filter saat ini." /></div>
        ) : (
          <ul className="divide-y divide-line-soft">
            {rows.map(({ corporate, invoice, status, dpd }) => (
              <li key={invoice.id} className="flex flex-wrap items-start gap-3 px-4 py-4 lg:px-5">
                <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-[8px] ${status === 'Overdue' ? 'bg-[#fdecea] text-[#c62828]' : status === 'Lunas' ? 'bg-[#e8f5e9] text-[#2e7d32]' : 'bg-[#fff8e1] text-[#b26a00]'}`}>
                  <Icon name={status === 'Lunas' ? 'check-circle' : status === 'Overdue' ? 'alert' : 'document'} size={17} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-mono text-[11px] font-bold text-brand-700">{invoice.number}</p>
                    <span className={`inline-flex rounded-full border px-2 py-0.5 text-[9px] font-bold ${statusStyle[status]}`}>{status}</span>
                    {status === 'Overdue' && <span className="text-[9px] font-bold text-[#c62828]">DPD {dpd} hari</span>}
                  </div>
                  <p className="mt-1 text-[12px] font-bold text-ink">{corporate.company}</p>
                  <p className="text-[11px] text-muted">{invoice.note}</p>
                  <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-muted">
                    <span>Terbit {formatDate(invoice.issued)}</span>
                    <span>Jatuh tempo <strong className={status === 'Overdue' ? 'font-semibold text-[#c62828]' : 'font-semibold text-ink'}>{formatDate(invoice.due)}</strong></span>
                    {invoice.paidAt && <span>Lunas {formatDate(invoice.paidAt)}</span>}
                    <span>PIC {corporate.pic} · {corporate.phone}</span>
                  </div>
                </div>
                <div className="flex w-full shrink-0 items-center justify-between gap-2 sm:w-auto sm:flex-col sm:items-end">
                  <p className="text-[14px] font-extrabold text-ink">{formatIDR(invoice.amount)}</p>
                  {!invoice.paidAt ? (
                    <button type="button" onClick={() => markPaid(corporate, invoice)} className="inline-flex h-8 items-center gap-1 rounded-[7px] bg-brand-700 px-3 text-[10px] font-bold text-white hover:bg-brand-800">
                      <Icon name="check" size={12} /> Tandai lunas
                    </button>
                  ) : (
                    <span className="inline-flex h-8 items-center gap-1 rounded-[7px] bg-[#e8f5e9] px-3 text-[10px] font-bold text-[#2e7d32]">
                      <Icon name="check" size={12} /> Lunas
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <InfoNote tone="info">
          Invoice korporat memakai tarif khusus per perusahaan dan jatuh tempo 14–30 hari. Status Overdue dihitung otomatis dari tanggal jatuh tempo terhadap hari ini ({formatDate(todayISO())}).
        </InfoNote>
        <InfoNote tone="warning">
          Demo statis: invoice dan status pembayaran tersimpan di localStorage. Tidak ada integrasi e-Faktur, pajak, atau payment gateway.
        </InfoNote>
      </div>
    </AdminShell>
  );
}

function Metric({ label, value, note, icon, tint, color }: { label: string; value: string; note: string; icon: 'document' | 'alert' | 'check-circle' | 'building'; tint: string; color: string }) {
  return (
    <div className="card-surface p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[9px] font-bold uppercase tracking-[.1em] text-muted">{label}</p>
          <p className="mt-1 truncate text-[18px] font-extrabold leading-tight text-ink">{value}</p>
          <p className="mt-0.5 text-[10px] text-muted">{note}</p>
        </div>
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[8px]" style={{ background: tint, color }}><Icon name={icon} size={16} /></span>
      </div>
    </div>
  );
}
