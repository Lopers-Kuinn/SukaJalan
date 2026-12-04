import { Suspense } from 'react';
import { BookingClient } from './BookingClient';

export const metadata = { title: 'Booking Mobil · Suka Jalan' };

export default function BookingPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-surface" />}>
      <BookingClient />
    </Suspense>
  );
}
