'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useStore } from '@/lib/store';
import { addDaysISO, formatDate, formatIDR, formatShortIDR, todayISO } from '@/lib/format';
import { daysPastDue, invoiceOutstanding, invoiceStatus } from '@/lib/pricing';
import { AdminShell } from '@/components/AdminShell';
import { EmptyState, InfoNote, inputClass } from '@/components/Ui';
import { Icon } from '@/components/Icon';
import type { Corporate, CorporateInvoice } from '@/lib/types';

type Filter = 'Semua' | 'Belum Lunas' | 'Overdue' | 'Lunas';
type Tab = 'perusahaan' | 'invoice' | 'booking';

const statusStyle = {
  Lunas: 'bg-[#e8f5e9] text-[#2e7d32] border-[#c8e6c9]',
  'Belum Lunas': 'bg-[#fff8e1] text-[#b26a00] border-[#ffe0b2]',
  Overdue: 'bg-[#fdecea] text-[#c62828] border-[#ffcdd2]',
} as const;

const emptyCompany = { company: '', pic: '', picTitle: '', phone: '', email: '', address: '', termDays: 14 };

export default function AdminCorporatePage() {
  const { state, hydrated, markInvoicePaid, addCorporate, updateCorporate, addCorporateRate, addCorporateDoc, addCorporateInvoice, recordInvoicePayment, addCorporateBooking } = useStore();
  const [tab, setTab] = useState<Tab>('invoice');
  const [filter, setFilter] = useState<Filter>('Semua');
  const [query, setQuery] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [companyForm, setCompanyForm] = useState(emptyCompany);
  const isOwner = state.session?.role === 'owner';

  const rows = useMemo(() => {
    const list: { corporate: Corporate; invoice: CorporateInvoice; status: 'Lunas' | 'Belum Lunas' | 'Overdue'; dpd: number; outstanding: number }[] = [];
    for (const corporate of state.corporates) {
      for (const invoice of corporate.invoices) {
        list.push({
          corporate,
          invoice,
          status: invoiceStatus(invoice),
          dpd: daysPastDue(invoice.due, invoice.paidAt),
          outstanding: invoiceOutstanding(invoice),
        });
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
    const unpaid = all.filter((invoice) => invoiceOutstanding(invoice) > 0);
    const overdue = unpaid.filter((invoice) => invoiceStatus(invoice) === 'Overdue');
    return {
      exposure: unpaid.reduce((sum, invoice) => sum + invoiceOutstanding(invoice), 0),
      overdueAmount: overdue.reduce((sum, invoice) => sum + invoiceOutstanding(invoice), 0),
      overdueCount: overdue.length,
      paidTotal: all.reduce((sum, invoice) => sum + (invoice.paidAmount ?? (invoice.paidAt ? invoice.amount : 0)), 0),
      customers: state.corporates.length,
    };
  }, [state.corporates]);

  function flash(message: string, isError = false) {
    setNotice(isError ? '' : message);
    setError(isError ? message : '');
    window.setTimeout(() => { setNotice(''); setError(''); }, 4500);
  }

  if (!hydrated) {
    return <AdminShell title="Korporat & Invoice"><div className="h-64 animate-pulse rounded-[14px] bg-white" /></AdminShell>;
  }

  return (
    <AdminShell
      title="Korporat & Invoice"
      subtitle="Kelola perusahaan, PIC, tarif khusus, dokumen kerja sama, corporate booking, invoice, dan DPD."
      eyebrow={isOwner ? 'Owner keuangan (pemantauan)' : 'Dashboard operasional'}
      actions={
        !isOwner ? (
          <button type="button" onClick={() => setShowAdd((value) => !value)} className="inline-flex h-9 items-center gap-1.5 rounded-[8px] bg-brand-700 px-3 text-[12px] font-bold text-white hover:bg-brand-800">
            <Icon name="plus" size={14} /> Tambah perusahaan
          </button>
        ) : (
          <span className="inline-flex h-9 items-center gap-1.5 rounded-[8px] border border-line bg-white px-3 text-[11px] font-semibold text-muted">
            <Icon name="lock" size={13} /> Mode pemantauan
          </span>
        )
      }
    >
      {(notice || error) && <div className="mb-4"><InfoNote tone={error ? 'danger' : 'success'}>{error || notice}</InfoNote></div>}

      <div className="mb-4 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Metric label="Piutang berjalan" value={formatShortIDR(totals.exposure)} note={`${state.corporates.reduce((sum, c) => sum + c.invoices.filter((i) => invoiceOutstanding(i) > 0).length, 0)} invoice belum lunas`} icon="document" tint="#e3f2fd" color="#1565c0" />
        <Metric label="Overdue" value={String(totals.overdueCount)} note={formatShortIDR(totals.overdueAmount)} icon="alert" tint="#fdecea" color="#c62828" />
        <Metric label="Sudah dibayar" value={formatShortIDR(totals.paidTotal)} note="Akumulasi pembayaran invoice" icon="check-circle" tint="#e8f5e9" color="#2e7d32" />
        <Metric label="Pelanggan korporat" value={String(totals.customers)} note="Dengan tarif & PIC" icon="building" tint="#f3e5f5" color="#6a1b9a" />
      </div>

      {showAdd && !isOwner && (
        <section className="card-surface mb-4 p-4 lg:p-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-[14px] font-extrabold text-ink">Perusahaan baru</h2>
              <p className="text-[11px] text-muted">Data DU-01/DU-02 pada dokumen UAT dapat dipakai sebagai contoh.</p>
            </div>
            <button type="button" onClick={() => setShowAdd(false)} className="text-muted hover:text-ink" aria-label="Tutup form"><Icon name="x" size={17} /></button>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <FieldInput label="Nama perusahaan" value={companyForm.company} onChange={(value) => setCompanyForm({ ...companyForm, company: value })} placeholder="PT Borneo Sejahtera Mandiri" />
            <FieldInput label="Nama PIC" value={companyForm.pic} onChange={(value) => setCompanyForm({ ...companyForm, pic: value })} placeholder="Andi Pratama" />
            <FieldInput label="Jabatan PIC" value={companyForm.picTitle} onChange={(value) => setCompanyForm({ ...companyForm, picTitle: value })} placeholder="Staf Operasional" />
            <FieldInput label="No. HP PIC" value={companyForm.phone} onChange={(value) => setCompanyForm({ ...companyForm, phone: value })} placeholder="0812-9876-5432" />
            <FieldInput label="Email PIC" value={companyForm.email} onChange={(value) => setCompanyForm({ ...companyForm, email: value })} placeholder="andi.pic@example.test" />
            <FieldInput label="Alamat" value={companyForm.address} onChange={(value) => setCompanyForm({ ...companyForm, address: value })} placeholder="Jl. Ahmad Yani No. 10, Samarinda" />
            <label className="block">
              <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[.08em] text-muted">Jatuh tempo (hari)</span>
              <input type="number" min={1} max={90} value={companyForm.termDays} onChange={(event) => setCompanyForm({ ...companyForm, termDays: Number(event.target.value) })} className={inputClass} />
            </label>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => {
              const result = addCorporate(companyForm);
              if (!result.ok) { flash(result.error || 'Gagal menyimpan perusahaan.', true); return; }
              setCompanyForm(emptyCompany);
              setShowAdd(false);
              setTab('perusahaan');
              flash('Perusahaan dan PIC tersimpan.');
            }} className="inline-flex h-9 items-center gap-1.5 rounded-[8px] bg-brand-700 px-3.5 text-[12px] font-bold text-white hover:bg-brand-800">
              <Icon name="check" size={14} /> Simpan perusahaan
            </button>
            <button type="button" onClick={() => { setCompanyForm(emptyCompany); setShowAdd(false); }} className="inline-flex h-9 items-center rounded-[8px] border border-line px-3.5 text-[12px] font-semibold text-ink">Batal</button>
          </div>
        </section>
      )}

      <div className="mb-4 flex flex-wrap items-center gap-2">
        {([['invoice', 'Invoice & Piutang'], ['perusahaan', 'Perusahaan, Tarif & Dokumen'], ['booking', 'Corporate Booking']] as [Tab, string][]).map(([value, label]) => (
          <button key={value} type="button" onClick={() => setTab(value)} className={`inline-flex h-9 items-center gap-1.5 rounded-[8px] px-3.5 text-[12px] font-bold transition ${tab === value ? 'bg-brand-700 text-white' : 'border border-line bg-white text-ink hover:border-brand-700/40'}`}>
            {label}
          </button>
        ))}
      </div>

      {tab === 'perusahaan' && (
        <div className="grid gap-4 xl:grid-cols-2">
          {state.corporates.map((corporate) => (
            <CompanyPanel
              key={corporate.id}
              corporate={corporate}
              readOnly={Boolean(isOwner)}
              onUpdate={(input) => { const result = updateCorporate(corporate.id, input); flash(result.ok ? 'Data perusahaan diperbarui.' : result.error || 'Gagal menyimpan.', !result.ok); return result.ok; }}
              onAddRate={(input) => { const result = addCorporateRate(corporate.id, input); flash(result.ok ? 'Corporate rate tersimpan.' : result.error || 'Gagal menyimpan tarif.', !result.ok); return result.ok; }}
              onAddDoc={(input) => { const result = addCorporateDoc(corporate.id, input); flash(result.ok ? 'Dokumen tersimpan.' : result.error || 'Gagal mengunggah dokumen.', !result.ok); return result.ok; }}
              onAddInvoice={(input) => { const result = addCorporateInvoice(corporate.id, input); flash(result.ok ? 'Invoice korporat dibuat.' : result.error || 'Gagal membuat invoice.', !result.ok); return result.ok; }}
            />
          ))}
        </div>
      )}

      {tab === 'invoice' && (
        <>
          <div className="card-surface overflow-hidden">
            <div className="flex flex-col gap-2.5 border-b border-line-soft p-4 sm:flex-row sm:items-center">
              <div className="hide-scrollbar flex gap-1.5 overflow-x-auto">
                {(['Semua', 'Overdue', 'Belum Lunas', 'Lunas'] as Filter[]).map((item) => {
                  const count = item === 'Semua'
                    ? state.corporates.reduce((sum, c) => sum + c.invoices.length, 0)
                    : state.corporates.reduce((sum, c) => sum + c.invoices.filter((i) => invoiceStatus(i) === item).length, 0);
                  return (
                    <button key={item} type="button" onClick={() => setFilter(item)} className={`inline-flex shrink-0 items-center gap-1.5 rounded-[50%] px-2.5 py-1.5 text-[11px] font-bold transition ${filter === item ? 'bg-brand-700 text-white' : 'border border-line bg-white text-ink hover:border-brand-700/40'}`}>
                      {item} <span className={`rounded-[50%] px-1.5 text-[9px] ${filter === item ? 'bg-white/20' : 'bg-surface text-muted'}`}>{count}</span>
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
                {rows.map(({ corporate, invoice, status, dpd, outstanding }) => (
                  <InvoiceRow
                    key={invoice.id}
                    corporate={corporate}
                    invoice={invoice}
                    status={status}
                    dpd={dpd}
                    outstanding={outstanding}
                    readOnly={Boolean(isOwner)}
                    onPay={(amount, note) => { const result = recordInvoicePayment(corporate.id, invoice.id, amount, note); flash(result.ok ? 'Pembayaran invoice dicatat.' : result.error || 'Gagal mencatat pembayaran.', !result.ok); return result.ok; }}
                    onMarkPaid={() => { markInvoicePaid(corporate.id, invoice.id); flash(`Invoice ${invoice.number} ditandai lunas.`); }}
                  />
                ))}
              </ul>
            )}
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <InfoNote tone="info">
              Status Overdue dihitung otomatis dari tanggal jatuh tempo terhadap hari ini ({formatDate(todayISO())}). DPD = jumlah hari melewati jatuh tempo.
            </InfoNote>
            <InfoNote tone="warning">
              Demo statis: invoice, dokumen, dan pembayaran tersimpan di localStorage browser. Tidak ada integrasi e-Faktur, pajak, atau payment gateway.
            </InfoNote>
          </div>
        </>
      )}

      {tab === 'booking' && (
        <CorporateBookingPanel
          corporates={state.corporates}
          cars={state.cars}
          readOnly={Boolean(isOwner)}
          onCreate={(corporateId, input) => { const result = addCorporateBooking(corporateId, input); flash(result.ok ? `Corporate booking ${result.code} dibuat.` : result.error || 'Gagal membuat booking.', !result.ok); return result; }}
        />
      )}
    </AdminShell>
  );
}

function CompanyPanel({
  corporate,
  readOnly,
  onUpdate,
  onAddRate,
  onAddDoc,
  onAddInvoice,
}: {
  corporate: Corporate;
  readOnly: boolean;
  onUpdate: (input: { company: string; pic: string; picTitle: string; phone: string; email: string; address: string; termDays: number }) => boolean;
  onAddRate: (input: { service: string; route: string; price: number }) => boolean;
  onAddDoc: (input: { name: string; size: number; type: string; kind: 'Perjanjian Kerja Sama' | 'Dokumen Jaminan' }) => boolean;
  onAddInvoice: (input: { amount: number; issued: string; due: string; note: string; bookingRef?: string }) => boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ company: corporate.company, pic: corporate.pic, picTitle: corporate.picTitle, phone: corporate.phone, email: corporate.email, address: corporate.address, termDays: corporate.termDays });
  const [rate, setRate] = useState({ service: 'Airport Transfer', route: '', price: 0 });
  const [showRate, setShowRate] = useState(false);
  const [docKind, setDocKind] = useState<'Perjanjian Kerja Sama' | 'Dokumen Jaminan'>('Perjanjian Kerja Sama');
  const [showInvoice, setShowInvoice] = useState(false);
  const [invoiceForm, setInvoiceForm] = useState({ amount: 0, issued: todayISO(), due: addDaysISO(todayISO(), corporate.termDays), note: '', bookingRef: '' });

  return (
    <section className="card-surface overflow-hidden">
      <div className="flex items-start justify-between gap-2 border-b border-line-soft px-4 py-3.5">
        <div className="min-w-0">
          <p className="truncate text-[13px] font-bold text-ink">{corporate.company}</p>
          <p className="text-[10px] text-muted">{corporate.picTitle} {corporate.pic} · {corporate.phone}</p>
        </div>
        {!readOnly && (
          <button type="button" onClick={() => setEditing((value) => !value)} className="inline-flex h-7 shrink-0 items-center gap-1 rounded-[6px] border border-line px-2 text-[10px] font-bold text-brand-700 hover:border-brand-700">
            <Icon name="settings" size={11} /> Ubah
          </button>
        )}
      </div>

      <div className="px-4 py-3.5">
        {editing ? (
          <div className="grid gap-2.5 sm:grid-cols-2">
            <FieldInput label="Perusahaan" value={form.company} onChange={(value) => setForm({ ...form, company: value })} />
            <FieldInput label="PIC" value={form.pic} onChange={(value) => setForm({ ...form, pic: value })} />
            <FieldInput label="Jabatan" value={form.picTitle} onChange={(value) => setForm({ ...form, picTitle: value })} />
            <FieldInput label="Telepon" value={form.phone} onChange={(value) => setForm({ ...form, phone: value })} />
            <FieldInput label="Email" value={form.email} onChange={(value) => setForm({ ...form, email: value })} />
            <FieldInput label="Alamat" value={form.address} onChange={(value) => setForm({ ...form, address: value })} />
            <label className="block">
              <span className="mb-1 block text-[9px] font-bold uppercase tracking-[.08em] text-muted">Jatuh tempo (hari)</span>
              <input type="number" min={1} max={90} value={form.termDays} onChange={(event) => setForm({ ...form, termDays: Number(event.target.value) })} className="w-full rounded-[7px] border border-line px-2.5 py-1.5 text-[11px] focus:border-brand-700 focus:outline-none" />
            </label>
            <div className="flex items-end gap-1.5">
              <button type="button" onClick={() => { if (onUpdate(form)) setEditing(false); }} className="inline-flex h-8 items-center rounded-[7px] bg-brand-700 px-3 text-[11px] font-bold text-white">Simpan</button>
              <button type="button" onClick={() => setEditing(false)} className="inline-flex h-8 items-center rounded-[7px] border border-line px-3 text-[11px] font-semibold text-ink">Batal</button>
            </div>
          </div>
        ) : (
          <>
            <p className="text-[11px] leading-relaxed text-muted">{corporate.address}</p>
            <p className="mt-0.5 text-[11px] text-muted">{corporate.email} · jatuh tempo {corporate.termDays} hari</p>
          </>
        )}

        <div className="mt-3 rounded-[8px] border border-line-soft bg-surface/70 p-2.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[9px] font-bold uppercase tracking-[.1em] text-muted">Corporate rate</p>
            {!readOnly && <button type="button" onClick={() => setShowRate((value) => !value)} className="text-[10px] font-bold text-brand-700 hover:underline">+ Tambah tarif</button>}
          </div>
          <ul className="mt-1.5 space-y-1">
            {corporate.rates.length === 0 && <li className="text-[10px] text-muted">Belum ada tarif khusus.</li>}
            {corporate.rates.map((item) => (
              <li key={item.id} className="flex items-start justify-between gap-2 text-[10px]">
                <span className="min-w-0 text-muted"><strong className="font-semibold text-ink">{item.service}</strong> · {item.route}</span>
                <span className="shrink-0 font-bold text-ink">{formatIDR(item.price)}</span>
              </li>
            ))}
          </ul>
          {showRate && !readOnly && (
            <div className="mt-2 grid gap-1.5 sm:grid-cols-4">
              <input value={rate.service} onChange={(event) => setRate({ ...rate, service: event.target.value })} placeholder="Layanan" className="rounded-[6px] border border-line px-2 py-1.5 text-[10px] focus:border-brand-700 focus:outline-none" />
              <input value={rate.route} onChange={(event) => setRate({ ...rate, route: event.target.value })} placeholder="Rute" className="rounded-[6px] border border-line px-2 py-1.5 text-[10px] focus:border-brand-700 focus:outline-none sm:col-span-2" />
              <div className="flex gap-1">
                <input type="number" min={0} value={rate.price || ''} onChange={(event) => setRate({ ...rate, price: Number(event.target.value) })} placeholder="Tarif" className="min-w-0 flex-1 rounded-[6px] border border-line px-2 py-1.5 text-[10px] focus:border-brand-700 focus:outline-none" />
                <button type="button" onClick={() => { if (onAddRate(rate)) { setRate({ service: 'Airport Transfer', route: '', price: 0 }); setShowRate(false); } }} className="rounded-[6px] bg-brand-700 px-2 text-[10px] font-bold text-white">OK</button>
              </div>
            </div>
          )}
        </div>

        <div className="mt-2.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[9px] font-bold uppercase tracking-[.1em] text-muted">Dokumen kerja sama & jaminan</p>
            {!readOnly && (
              <select value={docKind} onChange={(event) => setDocKind(event.target.value as typeof docKind)} className="rounded-[6px] border border-line px-1.5 py-1 text-[9px] text-ink focus:border-brand-700 focus:outline-none">
                <option>Perjanjian Kerja Sama</option>
                <option>Dokumen Jaminan</option>
              </select>
            )}
          </div>
          <ul className="mt-1.5 space-y-1">
            {corporate.docs.length === 0 && <li className="text-[10px] text-muted">Belum ada dokumen.</li>}
            {corporate.docs.map((doc) => (
              <li key={doc.id} className="flex items-center gap-1.5 text-[10px] text-muted">
                <Icon name="document" size={11} className="shrink-0 text-brand-700" />
                <span className="min-w-0 flex-1 truncate">{doc.name}</span>
                <span className="shrink-0">{(doc.size / 1024).toFixed(0)} KB</span>
                <span className="hidden shrink-0 sm:inline">{doc.kind}</span>
              </li>
            ))}
          </ul>
          {!readOnly && (
            <label className="mt-1.5 inline-flex cursor-pointer items-center gap-1 rounded-[6px] border border-dashed border-line px-2 py-1 text-[10px] font-semibold text-brand-700 hover:border-brand-700">
              <Icon name="upload" size={11} /> Unggah dokumen
              <input type="file" accept=".pdf,.jpg,.jpeg,.png" className="sr-only" onChange={(event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                if (onAddDoc({ name: file.name, size: file.size, type: file.type, kind: docKind })) event.target.value = '';
              }} />
            </label>
          )}
        </div>

        {!readOnly && (
          <div className="mt-3 border-t border-line-soft pt-2.5">
            <button type="button" onClick={() => setShowInvoice((value) => !value)} className="inline-flex items-center gap-1 text-[10px] font-bold text-brand-700 hover:underline">
              <Icon name="plus" size={11} /> Buat invoice korporat
            </button>
            {showInvoice && (
              <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-0.5 block text-[9px] font-bold uppercase tracking-[.08em] text-muted">Nominal</span>
                  <input type="number" min={0} value={invoiceForm.amount || ''} onChange={(event) => setInvoiceForm({ ...invoiceForm, amount: Number(event.target.value) })} className="w-full rounded-[6px] border border-line px-2 py-1.5 text-[10px] focus:border-brand-700 focus:outline-none" />
                </label>
                <label className="block">
                  <span className="mb-0.5 block text-[9px] font-bold uppercase tracking-[.08em] text-muted">Keterangan layanan</span>
                  <input value={invoiceForm.note} onChange={(event) => setInvoiceForm({ ...invoiceForm, note: event.target.value })} placeholder="Airport Transfer SMD–BPP" className="w-full rounded-[6px] border border-line px-2 py-1.5 text-[10px] focus:border-brand-700 focus:outline-none" />
                </label>
                <label className="block">
                  <span className="mb-0.5 block text-[9px] font-bold uppercase tracking-[.08em] text-muted">Tanggal terbit</span>
                  <input type="date" value={invoiceForm.issued} onChange={(event) => setInvoiceForm({ ...invoiceForm, issued: event.target.value })} className="w-full rounded-[6px] border border-line px-2 py-1.5 text-[10px] focus:border-brand-700 focus:outline-none" />
                </label>
                <label className="block">
                  <span className="mb-0.5 block text-[9px] font-bold uppercase tracking-[.08em] text-muted">Jatuh tempo</span>
                  <input type="date" value={invoiceForm.due} min={invoiceForm.issued} onChange={(event) => setInvoiceForm({ ...invoiceForm, due: event.target.value })} className="w-full rounded-[6px] border border-line px-2 py-1.5 text-[10px] focus:border-brand-700 focus:outline-none" />
                </label>
                <label className="block sm:col-span-2">
                  <span className="mb-0.5 block text-[9px] font-bold uppercase tracking-[.08em] text-muted">Referensi booking (opsional)</span>
                  <input value={invoiceForm.bookingRef} onChange={(event) => setInvoiceForm({ ...invoiceForm, bookingRef: event.target.value })} placeholder="SJL-2026-001" className="w-full rounded-[6px] border border-line px-2 py-1.5 text-[10px] focus:border-brand-700 focus:outline-none" />
                </label>
                <button type="button" onClick={() => {
                  if (onAddInvoice(invoiceForm)) {
                    setInvoiceForm({ amount: 0, issued: todayISO(), due: addDaysISO(todayISO(), corporate.termDays), note: '', bookingRef: '' });
                    setShowInvoice(false);
                  }
                }} className="inline-flex h-7 items-center justify-center gap-1 rounded-[6px] bg-brand-700 px-2 text-[10px] font-bold text-white sm:col-span-2">
                  <Icon name="check" size={11} /> Simpan invoice
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

function InvoiceRow({
  corporate,
  invoice,
  status,
  dpd,
  outstanding,
  readOnly,
  onPay,
  onMarkPaid,
}: {
  corporate: Corporate;
  invoice: CorporateInvoice;
  status: 'Lunas' | 'Belum Lunas' | 'Overdue';
  dpd: number;
  outstanding: number;
  readOnly: boolean;
  onPay: (amount: number, note?: string) => boolean;
  onMarkPaid: () => void;
}) {
  const [paying, setPaying] = useState(false);
  const [amount, setAmount] = useState(outstanding);
  const [note, setNote] = useState('');

  return (
    <li className="px-4 py-4 lg:px-5">
      <div className="flex flex-wrap items-start gap-3">
        <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-[8px] ${status === 'Overdue' ? 'bg-[#fdecea] text-[#c62828]' : status === 'Lunas' ? 'bg-[#e8f5e9] text-[#2e7d32]' : 'bg-[#fff8e1] text-[#b26a00]'}`}>
          <Icon name={status === 'Lunas' ? 'check-circle' : status === 'Overdue' ? 'alert' : 'document'} size={17} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-mono text-[11px] font-bold text-brand-700">{invoice.number}</p>
            <span className={`inline-flex rounded-[50%] border px-2 py-0.5 text-[9px] font-bold ${statusStyle[status]}`}>{status}</span>
            {status === 'Overdue' && <span className="text-[9px] font-bold text-[#c62828]">DPD {dpd} hari</span>}
          </div>
          <p className="mt-1 text-[12px] font-bold text-ink">{corporate.company}</p>
          <p className="text-[11px] text-muted">{invoice.note}</p>
          <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-muted">
            <span>Terbit {formatDate(invoice.issued)}</span>
            <span>Jatuh tempo <strong className={status === 'Overdue' ? 'font-semibold text-[#c62828]' : 'font-semibold text-ink'}>{formatDate(invoice.due)}</strong></span>
            {invoice.bookingRef && <span>Booking {invoice.bookingRef}</span>}
            <span>PIC {corporate.pic} · {corporate.phone}</span>
          </div>
        </div>
        <div className="w-full shrink-0 text-right sm:w-auto">
          <p className="text-[14px] font-extrabold text-ink">{formatIDR(invoice.amount)}</p>
          {outstanding > 0 && <p className="text-[10px] text-muted">Sisa {formatIDR(outstanding)}</p>}
          {invoice.paidAt && <p className="text-[10px] text-[#2e7d32]">Lunas {formatDate(invoice.paidAt)}</p>}
        </div>
      </div>

      {!readOnly && outstanding > 0 && (
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-dashed border-line-soft pt-2.5">
          <button type="button" onClick={() => setPaying((value) => !value)} className="inline-flex h-8 items-center gap-1 rounded-[7px] bg-brand-700 px-3 text-[10px] font-bold text-white hover:bg-brand-800">
            <Icon name="check" size={12} /> Catat pembayaran
          </button>
          <button type="button" onClick={onMarkPaid} className="inline-flex h-8 items-center gap-1 rounded-[7px] border border-line bg-white px-3 text-[10px] font-bold text-ink hover:border-brand-700">
            Tandai lunas penuh
          </button>
          {paying && (
            <div className="flex w-full flex-wrap items-center gap-1.5 sm:w-auto">
              <input type="number" min={1} max={outstanding} value={amount} onChange={(event) => setAmount(Number(event.target.value))} className="w-[120px] rounded-[6px] border border-line px-2 py-1.5 text-[10px] focus:border-brand-700 focus:outline-none" />
              <input value={note} onChange={(event) => setNote(event.target.value)} placeholder="Catatan (opsional)" className="min-w-0 flex-1 rounded-[6px] border border-line px-2 py-1.5 text-[10px] focus:border-brand-700 focus:outline-none sm:w-[180px]" />
              <button type="button" onClick={() => { if (onPay(amount, note)) { setPaying(false); setNote(''); } }} className="rounded-[6px] bg-[#2e7d32] px-2.5 py-1.5 text-[10px] font-bold text-white">Simpan</button>
            </div>
          )}
        </div>
      )}
    </li>
  );
}

function CorporateBookingPanel({
  corporates,
  cars,
  readOnly,
  onCreate,
}: {
  corporates: Corporate[];
  cars: { id: number; name: string; status: string; pricePerDay: number }[];
  readOnly: boolean;
  onCreate: (corporateId: string, input: { rateId: string; carId: number; startDate: string; endDate: string; startTime: string; endTime: string; pickup: string; destination: string; notes?: string }) => { ok: boolean; code?: string; error?: string };
}) {
  const [corporateId, setCorporateId] = useState(corporates[0]?.id || '');
  const corporate = corporates.find((item) => item.id === corporateId);
  const [rateId, setRateId] = useState(corporate?.rates[0]?.id || '');
  const [carId, setCarId] = useState(cars[0]?.id || 0);
  const [form, setForm] = useState({
    startDate: addDaysISO(todayISO(), 7),
    endDate: addDaysISO(todayISO(), 8),
    startTime: '08:00',
    endTime: '17:00',
    pickup: 'Kantor Suka Jalan — Samarinda',
    destination: corporate?.rates[0]?.route || '',
    notes: '',
  });
  const [lastCode, setLastCode] = useState('');
  const rate = corporate?.rates.find((item) => item.id === rateId);

  return (
    <section className="card-surface p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-[14px] font-extrabold text-ink">Corporate booking</h2>
          <p className="text-[11px] text-muted">Buat pemesanan atas nama perusahaan dengan tarif khusus yang tersimpan. Booking langsung masuk ke jadwal armada.</p>
        </div>
        {lastCode && <Link href={`/admin/bookings/detail?code=${encodeURIComponent(lastCode)}`} className="inline-flex h-8 items-center gap-1 rounded-[7px] bg-[#e8f5e9] px-2.5 text-[10px] font-bold text-[#2e7d32]">Buka {lastCode} <Icon name="arrow-right" size={11} /></Link>}
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <label className="block">
          <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[.08em] text-muted">Perusahaan</span>
          <select value={corporateId} onChange={(event) => { setCorporateId(event.target.value); const next = corporates.find((item) => item.id === event.target.value); setRateId(next?.rates[0]?.id || ''); }} className={inputClass}>
            {corporates.map((item) => <option key={item.id} value={item.id}>{item.company}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[.08em] text-muted">Tarif khusus</span>
          <select value={rateId} onChange={(event) => { setRateId(event.target.value); const next = corporate?.rates.find((item) => item.id === event.target.value); if (next) setForm((prev) => ({ ...prev, destination: next.route })); }} className={inputClass}>
            {corporate?.rates.length === 0 && <option value="">Belum ada tarif</option>}
            {corporate?.rates.map((item) => <option key={item.id} value={item.id}>{item.service} — {formatIDR(item.price)}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[.08em] text-muted">Unit</span>
          <select value={carId} onChange={(event) => setCarId(Number(event.target.value))} className={inputClass}>
            {cars.map((car) => <option key={car.id} value={car.id}>{car.name} — {car.status}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[.08em] text-muted">Tanggal mulai</span>
          <input type="date" value={form.startDate} min={todayISO()} onChange={(event) => setForm({ ...form, startDate: event.target.value })} className={inputClass} />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[.08em] text-muted">Tanggal selesai</span>
          <input type="date" value={form.endDate} min={form.startDate} onChange={(event) => setForm({ ...form, endDate: event.target.value })} className={inputClass} />
        </label>
        <div className="grid grid-cols-2 gap-2">
          <label className="block">
            <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[.08em] text-muted">Jam mulai</span>
            <input type="time" value={form.startTime} onChange={(event) => setForm({ ...form, startTime: event.target.value })} className={inputClass} />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[.08em] text-muted">Jam selesai</span>
            <input type="time" value={form.endTime} onChange={(event) => setForm({ ...form, endTime: event.target.value })} className={inputClass} />
          </label>
        </div>
        <FieldInput label="Penjemputan" value={form.pickup} onChange={(value) => setForm({ ...form, pickup: value })} />
        <FieldInput label="Tujuan / rute" value={form.destination} onChange={(value) => setForm({ ...form, destination: value })} />
        <FieldInput label="Catatan" value={form.notes} onChange={(value) => setForm({ ...form, notes: value })} />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={readOnly || !rate}
          onClick={() => {
            if (!corporate || !rate) return;
            const result = onCreate(corporate.id, { rateId: rate.id, carId, ...form });
            if (result.ok && result.code) setLastCode(result.code);
          }}
          className="inline-flex h-9 items-center gap-1.5 rounded-[8px] bg-brand-700 px-3.5 text-[12px] font-bold text-white hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Icon name="plus" size={14} /> Buat corporate booking
        </button>
        {rate && <span className="text-[11px] text-muted">Tarif {formatIDR(rate.price)} · DP 30% = {formatIDR(Math.round(rate.price * 0.3))}</span>}
        {readOnly && <span className="text-[11px] text-[#b26a00]">Owner hanya dapat memantau.</span>}
      </div>
    </section>
  );
}

function Metric({ label, value, note, icon, tint, color }: { label: string; value: string; note: string; icon: 'document' | 'alert' | 'check-circle' | 'building'; tint: string; color: string }) {
  return (
    <div className="card-surface p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[9px] font-bold uppercase tracking-[.1em] text-muted">{label}</p>
          <p className="mt-1 truncate text-[17px] font-extrabold leading-tight text-ink">{value}</p>
          <p className="mt-0.5 text-[10px] text-muted">{note}</p>
        </div>
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[8px]" style={{ background: tint, color }}><Icon name={icon} size={16} /></span>
      </div>
    </div>
  );
}

function FieldInput({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (value: string) => void; placeholder?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[.08em] text-muted">{label}</span>
      <input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className={inputClass} />
    </label>
  );
}
