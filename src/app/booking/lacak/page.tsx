import { Suspense } from 'react';
import { TrackClient } from './TrackClient';

export const metadata = { title: 'Cek Status Booking · Suka Jalan RentCar' };

export default function TrackPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-surface" />}>
      <TrackClient />
    </Suspense>
  );
}
