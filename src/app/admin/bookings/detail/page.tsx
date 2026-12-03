import { Suspense } from 'react';
import { BookingDetailClient } from './BookingDetailClient';

export const metadata = { title: 'Detail Transaksi · Suka Jalan RentCar' };

export default function BookingDetailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-surface" />}>
      <BookingDetailClient />
    </Suspense>
  );
}
