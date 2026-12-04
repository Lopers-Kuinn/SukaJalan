import type { Booking, Renter } from './types';

/** Pembayaran sewa (DP + pelunasan). Deposit jaminan dicatat terpisah. */
export function paidTotal(booking: Booking): number {
  return booking.payments
    .filter((payment) => payment.status === 'Valid' && payment.kind !== 'Deposit')
    .reduce((sum, payment) => sum + payment.amount, 0);
}

export function depositTotal(booking: Booking): number {
  return booking.payments
    .filter((payment) => payment.status === 'Valid' && payment.kind === 'Deposit')
    .reduce((sum, payment) => sum + payment.amount, 0);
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
  fullyPaid: boolean;
  odoFilled: boolean;
  checklistFilled: boolean;
  photosAttached: boolean;
  ready: boolean;
};

export function handoverReadiness(booking: Booking, renter?: Renter): ReadinessChecks {
  const renterApproved = renter?.verificationStatus === 'Disetujui';
  const paid = paidTotal(booking);
  const dpPaid = paid >= booking.dpAmount;
  const fullyPaid = paid >= booking.total;
  const odoFilled = booking.contract.odoStart !== undefined && booking.contract.fuelStart !== undefined;
  const checklistFilled = booking.contract.checklistStart.every((item) => Boolean(item.condition));
  const photosAttached = booking.contract.photosStart.length > 0;
  return {
    renterApproved,
    dpPaid,
    fullyPaid,
    odoFilled,
    checklistFilled,
    photosAttached,
    ready: renterApproved && fullyPaid && odoFilled && checklistFilled && photosAttached,
  };
}

export function handoverBlockers(booking: Booking, renter?: Renter): string[] {
  const checks = handoverReadiness(booking, renter);
  const blockers: string[] = [];
  if (!checks.renterApproved) blockers.push('Verifikasi KTP/SIM penyewa belum disetujui.');
  if (!checks.fullyPaid) blockers.push('Sewa belum lunas — pelunasan diperlukan sebelum serah terima.');
  if (!checks.odoFilled) blockers.push('Odometer dan level BBM awal belum diisi.');
  if (!checks.checklistFilled) blockers.push('Checklist kondisi awal belum lengkap.');
  if (!checks.photosAttached) blockers.push('Foto dokumentasi awal belum dilampirkan.');
  return blockers;
}