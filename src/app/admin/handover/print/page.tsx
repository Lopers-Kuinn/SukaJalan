import { Suspense } from 'react';
import { HandoverPrintClient } from './HandoverPrintClient';

export const metadata = { title: 'Berita Acara Serah Terima · Suka Jalan RentCar' };

export default function HandoverPrintPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-surface" />}>
      <HandoverPrintClient />
    </Suspense>
  );
}
