import { Suspense } from 'react';
import { SuccessClient } from './SuccessClient';

export const metadata = { title: 'Booking Berhasil · Suka Jalan RentCar' };

export default function SuccessPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-surface" />}>
      <SuccessClient />
    </Suspense>
  );
}
