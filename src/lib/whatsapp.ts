import type { Booking, Car } from './types';
import { formatDate, formatIDR } from './format';

export const WA_NUMBER = '6281234567890';
export const WA_BASE = `https://wa.me/${WA_NUMBER}`;

export function waLink(text?: string): string {
  return text ? `${WA_BASE}?text=${encodeURIComponent(text)}` : WA_BASE;
}

export function bookingSummaryText(booking: Booking, car?: Car): string {
  const lines = [
    `Halo Admin Suka Jalan RentCar, saya ingin konfirmasi booking berikut:`,
    ``,
    `Kode booking: ${booking.code}`,
    `Nama: ${booking.customerName}`,
    `Unit: ${car ? `${car.name} (${car.plate})` : `Unit #${booking.carId}`}`,
    `Jadwal: ${formatDate(booking.startDate)} ${booking.startTime} s/d ${formatDate(booking.endDate)} ${booking.endTime}`,
    `Jenis sewa: ${booking.rentalType}`,
    `Penjemputan: ${booking.pickup}`,
    `Tujuan: ${booking.destination || '-'}`,
    `Durasi: ${booking.days} hari`,
    `Total: ${formatIDR(booking.total)}`,
    `DP (30%): ${formatIDR(booking.dpAmount)}`,
    `Sisa: ${formatIDR(booking.total - booking.dpAmount)}`,
    booking.promoCode ? `Promo: ${booking.promoCode} (-${formatIDR(booking.discount)})` : '',
    ``,
    `Mohon dibantu verifikasi pembayaran dan jadwal serah terima. Terima kasih.`,
  ];
  return lines.filter((line, index) => line !== '' || index === 1).join('\n');
}
