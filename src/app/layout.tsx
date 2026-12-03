import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import { AppProvider } from '@/lib/store';

const inter = localFont({
  src: './fonts/InterVariable.woff2',
  variable: '--font-inter',
  display: 'swap',
  weight: '100 900',
  fallback: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
});

export const metadata: Metadata = {
  title: 'Sewa Mobil Online — Sewa Mobil Mudah, Cepat, & Terpercaya · StarRentCar',
  description:
    'Platform rental mobil dan layanan transportasi StarRentCar: armada lengkap, harga transparan, booking online, verifikasi penyewa, pembayaran DP, dan operasional armada dalam satu dashboard.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={inter.variable}>
      <body className="min-h-screen antialiased">
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
