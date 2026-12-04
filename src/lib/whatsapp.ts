import type { Booking, Car } from './types';
import { formatDate, formatIDR } from './format';

export const WA_NUMBER = '6281250001234';
export const WA_BASE = `https://wa.me/${WA_NUMBER}`;

export function waLink(text?: string): string {
  return text ? `${WA_BASE}?text=${encodeURIComponent(text)}` : WA_BASE;
}

/** Ringkasan operasional siap salin ke grup WhatsApp admin/driver. */
export function bookingSummaryText(booking: Booking, car?: Car, verification?: string): string {
  const rentPaid = booking.payments
    .filter((payment) => payment.status === 'Valid' && payment.kind !== 'Deposit')
    .reduce((sum, payment) => sum + payment.amount, 0);
  const deposit = booking.payments
    .filter((payment) => payment.status === 'Valid' && payment.kind === 'Deposit')
    .reduce((sum, payment) => sum + payment.amount, 0);
  const outstanding = Math.max(0, booking.total - rentPaid);
  const pending = booking.payments.filter((payment) => payment.status === 'Menunggu Verifikasi');
  const payStatus = outstanding === 0
    ? 'LUNAS'
    : rentPaid >= booking.dpAmount
      ? `DP TERBAYAR — sisa ${formatIDR(outstanding)}`
      : 'BELUM BAYAR';
  const lines = [
    `*KONFIRMASI BOOKING — ${booking.code}*`,
    ``,
    `Layanan: ${booking.service || booking.rentalType}`,
    `Unit: ${car ? `${car.name} (${car.plate})` : `Unit #${booking.carId}`}`,
    `Jadwal: ${formatDate(booking.startDate)} ${booking.startTime} s/d ${formatDate(booking.endDate)} ${booking.endTime} (${booking.days} hari)`,
    `Penjemputan: ${booking.pickup}`,
    `Tujuan: ${booking.destination || '-'}`,
    `Penyewa: ${booking.customerName}`,
    `Kontak: ${booking.phone} · ${booking.email}`,
    verification ? `Verifikasi KTP/SIM: ${verification}` : '',
    ``,
    `Total sewa: ${formatIDR(booking.total)}`,
    `DP (30%): ${formatIDR(booking.dpAmount)}`,
    `Terbayar: ${formatIDR(rentPaid)}`,
    `Sisa: ${formatIDR(outstanding)}`,
    deposit ? `Deposit (terpisah): ${formatIDR(deposit)}` : '',
    booking.promoCode ? `Promo: ${booking.promoCode} (-${formatIDR(booking.discount)})` : '',
    `Status pembayaran: ${payStatus}`,
    pending.length > 0 ? `Menunggu verifikasi: ${formatIDR(pending.reduce((sum, payment) => sum + payment.amount, 0))}` : '',
    booking.notes ? `Catatan: ${booking.notes}` : '',
    ``,
    `Mohon dibantu cek jadwal unit dan serah terima. Terima kasih.`,
  ];
  return lines.filter((line) => line !== '').join('\n');
}
