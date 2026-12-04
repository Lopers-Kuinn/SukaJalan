import type { Promo } from './types';

export const DRIVER_RATE_PER_DAY = 150000;
export const MIN_RENTAL_HOURS = 24;
export const DEPOSIT_RATE = 0.3;
export const DEFAULT_COMMISSION_RATE = 10;

export function parseDate(value: string): Date | null {
  if (!value) return null;
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function rentalHours(start: string, end: string, startTime = '00:00', endTime = '00:00'): number {
  const a = parseDate(start);
  const b = parseDate(end);
  if (!a || !b) return 0;
  const [sh, sm] = startTime.split(':').map(Number);
  const [eh, em] = endTime.split(':').map(Number);
  a.setHours(sh || 0, sm || 0, 0, 0);
  b.setHours(eh || 0, em || 0, 0, 0);
  return Math.max(0, b.getTime() - a.getTime()) / 3600000;
}

export function rentalDays(start: string, end: string, startTime = '00:00', endTime = '00:00'): number {
  const a = parseDate(start);
  const b = parseDate(end);
  if (!a || !b) return 0;
  const [sh, sm] = startTime.split(':').map(Number);
  const [eh, em] = endTime.split(':').map(Number);
  a.setHours(sh || 0, sm || 0, 0, 0);
  b.setHours(eh || 0, em || 0, 0, 0);
  const ms = b.getTime() - a.getTime();
  if (ms <= 0) return 0;
  return Math.max(1, Math.ceil(ms / 86400000));
}

export interface QuoteInput {
  dailyRate: number;
  start: string;
  end: string;
  startTime: string;
  endTime: string;
  rentalType: string;
  promoCode?: string;
  promos: Promo[];
  commissionRate?: number;
}

export interface Quote {
  days: number;
  dailyRate: number;
  driverFee: number;
  subtotal: number;
  promo?: Promo;
  discount: number;
  total: number;
  dp: number;
  remaining: number;
  commissionRate: number;
  commission: number;
  promoError?: string;
}

export function calculateQuote(input: QuoteInput): Quote {
  const days = rentalDays(input.start, input.end, input.startTime, input.endTime);
  const subtotalBase = input.dailyRate * days;
  const driverFee = input.rentalType === 'Dengan Driver' ? DRIVER_RATE_PER_DAY * days : 0;
  const subtotal = subtotalBase + driverFee;
  const code = (input.promoCode || '').trim().toUpperCase();
  const promo = code ? input.promos.find((item) => item.code === code) : undefined;
  let discount = 0;
  let promoError: string | undefined;

  if (code && !promo) promoError = 'Kode promo tidak ditemukan.';
  if (promo) {
    if (subtotal < promo.minSpend) {
      promoError = `Minimal transaksi ${formatShortIDR(promo.minSpend)} untuk promo ini.`;
    } else {
      discount = promo.type === 'percent' ? Math.round((subtotal * promo.value) / 100) : promo.value;
    }
  }

  const total = Math.max(0, subtotal - discount);
  const dp = Math.round(total * DEPOSIT_RATE);
  const commissionRate = input.commissionRate ?? DEFAULT_COMMISSION_RATE;

  return {
    days,
    dailyRate: input.dailyRate,
    driverFee,
    subtotal,
    promo,
    discount,
    total,
    dp,
    remaining: total - dp,
    commissionRate,
    commission: Math.round((total * commissionRate) / 100),
    promoError,
  };
}

function formatShortIDR(value: number): string {
  return 'Rp ' + new Intl.NumberFormat('id-ID').format(value);
}

export function rangesOverlap(aStart: string, aEnd: string, bStart: string, bEnd: string): boolean {
  return aStart <= bEnd && bStart <= aEnd;
}

export function daysPastDue(due: string, paidAt?: string): number {
  if (paidAt) return 0;
  const dueDate = parseDate(due);
  if (!dueDate) return 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.floor((today.getTime() - dueDate.getTime()) / 86400000);
  return Math.max(0, diff);
}

export function invoiceStatus(invoice: {
  due: string;
  paidAt?: string;
  paidAmount?: number;
  amount: number;
}): 'Lunas' | 'Belum Lunas' | 'Overdue' {
  if (invoice.paidAt || (invoice.paidAmount ?? 0) >= invoice.amount) return 'Lunas';
  return daysPastDue(invoice.due) > 0 ? 'Overdue' : 'Belum Lunas';
}

export function invoiceOutstanding(invoice: { amount: number; paidAmount?: number; paidAt?: string }): number {
  if (invoice.paidAt) return 0;
  return Math.max(0, invoice.amount - (invoice.paidAmount ?? 0));
}
