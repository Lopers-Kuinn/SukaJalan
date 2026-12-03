import type { Booking, Renter } from './types';

export function paidTotal(booking: Booking): number {
  return booking.payments.filter((payment) => payment.status === 'Valid').reduce((sum, payment) => sum + payment.amount, 0);
}

export function pendingTotal(booking: Booking): number {
  return booking.payments.filter((payment) => payment.status === 'Menunggu Verifikasi').reduce((sum, payment) => sum + payment.amount, 0);
}

export function outstandingTotal(booking: Booking): number {
  return Math.max(0, booking.total - paidTotal(booking));
}

export type ReadinessChecks = {
  renterApproved: boolean;
  dpPaid: boolean;
  odoFilled: boolean;
  checklistFilled: boolean;
  photosAttached: boolean;
  ready: boolean;
};

export function handoverReadiness(booking: Booking, renter?: Renter): ReadinessChecks {
  const renterApproved = renter?.verificationStatus === 'Disetujui';
  const dpPaid = paidTotal(booking) >= booking.dpAmount;
  const odoFilled = booking.contract.odoStart !== undefined && booking.contract.fuelStart !== undefined;
  const checklistFilled = booking.contract.checklistStart.every((item) => Boolean(item.condition));
  const photosAttached = booking.contract.photosStart.length > 0;
  return {
    renterApproved,
    dpPaid,
    odoFilled,
    checklistFilled,
    photosAttached,
    ready: renterApproved && dpPaid && odoFilled && checklistFilled && photosAttached,
  };
}

export function handoverBlockers(booking: Booking, renter?: Renter): string[] {
  const checks = handoverReadiness(booking, renter);
  const blockers: string[] = [];
  if (!checks.renterApproved) blockers.push('Verifikasi KTP/SIM penyewa belum disetujui.');
  if (!checks.dpPaid) blockers.push('Pembayaran DP valid belum memenuhi nominal DP.');
  if (!checks.odoFilled) blockers.push('Odometer dan level BBM awal belum diisi.');
  if (!checks.checklistFilled) blockers.push('Checklist kondisi awal belum lengkap.');
  if (!checks.photosAttached) blockers.push('Foto dokumentasi awal belum dilampirkan.');
  return blockers;
}
