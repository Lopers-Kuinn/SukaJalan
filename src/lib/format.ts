const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const MONTHS_LONG = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

export function formatIDR(value: number): string {
  return 'Rp ' + new Intl.NumberFormat('id-ID').format(Math.max(0, Math.round(value || 0)));
}

export function formatShortIDR(value: number): string {
  if (value >= 1000000000) return `Rp ${(value / 1000000000).toFixed(1).replace('.', ',')} M`;
  if (value >= 1000000) return `Rp ${(value / 1000000).toFixed(1).replace('.0', '').replace('.', ',')} jt`;
  if (value >= 1000) return `Rp ${Math.round(value / 1000)} rb`;
  return formatIDR(value);
}

export function parseISODate(value: string): Date | null {
  if (!value) return null;
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDate(value: string, long = false): string {
  const date = parseISODate(value);
  if (!date) return value || '—';
  const month = long ? MONTHS_LONG[date.getMonth()] : MONTHS[date.getMonth()];
  return `${date.getDate()} ${month} ${date.getFullYear()}`;
}

export function formatDateShort(value: string): string {
  const date = parseISODate(value);
  if (!date) return value || '—';
  return `${date.getDate()} ${MONTHS[date.getMonth()]}`;
}

export function formatDayName(value: string): string {
  const date = parseISODate(value);
  return date ? DAYS[date.getDay()] : '';
}

export function formatDateTime(value: string): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const time = `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  const iso = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  return `${formatDate(iso)} · ${time}`;
}

export function todayISO(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export function addDaysISO(value: string, days: number): string {
  const date = parseISODate(value) || new Date();
  date.setDate(date.getDate() + days);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function monthName(month: number): string {
  return MONTHS_LONG[month] || '';
}

export function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function paymentPaid(booking: { payments: { status: string; amount: number; kind?: string }[] }): number {
  return booking.payments.filter((p) => p.status === 'Valid' && p.kind !== 'Deposit').reduce((sum, p) => sum + p.amount, 0);
}

export function initials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}
