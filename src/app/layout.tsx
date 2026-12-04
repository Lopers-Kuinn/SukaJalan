import type { Metadata } from 'next';
import './globals.css';
import { AppProvider } from '@/lib/store';

export const metadata: Metadata = {
  title: 'Sewa Mobil Online — Sewa Mobil Mudah, Cepat, & Terpercaya · Suka Jalan',
  description:
    'Platform rental mobil dan layanan transportasi Suka Jalan: armada lengkap, harga transparan, booking online, verifikasi penyewa, pembayaran DP, dan operasional armada dalam satu dashboard.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className="min-h-screen antialiased">
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
