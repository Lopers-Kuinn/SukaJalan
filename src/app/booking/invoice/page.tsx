import { Suspense } from 'react';
import { InvoiceClient } from './InvoiceClient';

export const metadata = { title: 'Invoice Booking · Suka Jalan RentCar' };

export default function InvoicePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-surface" />}>
      <InvoiceClient />
    </Suspense>
  );
}
