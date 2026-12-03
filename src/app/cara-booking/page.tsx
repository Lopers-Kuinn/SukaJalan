import Link from 'next/link';
import { PublicShell } from '@/components/PublicShell';
import { PageBanner } from '@/components/Ui';
import { Icon } from '@/components/Icon';

const steps = [
  { title: 'Pilih Tanggal & Lokasi', text: 'Tentukan tanggal pickup & dropoff serta lokasi penjemputan Anda.', icon: 'calendar' },
  { title: 'Pilih Mobil', text: 'Pilih mobil yang tersedia sesuai kebutuhan & budget Anda.', icon: 'car' },
  { title: 'Isi Data Diri', text: 'Lengkapi data pemesan dan upload foto KTP/SIM.', icon: 'id-card' },
  { title: 'Bayar DP/Lunas', text: 'Lakukan pembayaran via transfer, Tripay, QRIS, atau e-wallet.', icon: 'wallet' },
  { title: 'Konfirmasi via WhatsApp', text: 'Admin akan konfirmasi booking & pembayaran Anda.', icon: 'whatsapp' },
  { title: 'Ambil Mobil', text: 'Datang ke lokasi pickup, serahkan KTP/SIM, dan nikmati perjalanan!', icon: 'key' },
] as const;

export const metadata = { title: 'Cara Booking · StarRentCar' };

export default function CaraBookingPage() {
  return (
    <PublicShell>
      <PageBanner title="Cara Booking Mobil" subtitle="Mudah, cepat, dan transparan — hanya 6 langkah" />

      <div className="py-5">
        <div className="container-site">
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {steps.map((step, index) => (
              <div
                key={step.title}
                className="h-full rounded-[14px] border border-[#e3e8f0] bg-white px-5 py-7 shadow-card transition duration-200 hover:-translate-y-1 hover:shadow-lift"
              >
                <div className="mb-2 flex items-center gap-3">
                  <span className="grid h-[52px] w-[52px] shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#e3f2fd] to-[#bbdefb] text-[22px] text-brand-700">
                    <Icon name={step.icon} size={22} />
                  </span>
                  <div>
                    <div className="text-[13px] font-bold text-orange">LANGKAH {index + 1}</div>
                    <h4 className="m-0 text-[17px] font-bold leading-tight text-ink">{step.title}</h4>
                  </div>
                </div>
                <p className="m-0 text-[14px] leading-[1.6] text-muted">{step.text}</p>
              </div>
            ))}
          </div>

          <div className="gradient-cta relative mt-5 overflow-hidden rounded-[20px] p-[50px] text-center max-[1023px]:px-5 max-[1023px]:py-9">
            <div className="pointer-events-none absolute -right-[10%] -top-1/2 h-[300px] w-[300px] rounded-full bg-white/[.08]" />
            <h3 className="relative z-10 mb-3 text-[30px] font-extrabold text-white max-[1023px]:text-[24px]">Siap Mulai Booking?</h3>
            <p className="relative z-10 mb-6 text-[16px] text-white/90">Tim kami siap membantu Anda 24 jam</p>
            <Link href="/cars" className="relative z-10 mx-1.5 inline-flex items-center gap-2.5 rounded-[10px] bg-white px-7 py-3 text-[16px] font-bold text-brand-900 transition hover:-translate-y-0.5 hover:bg-gold">
              <Icon name="search" size={16} /> Cari Mobil Sekarang
            </Link>
            <a
              href="https://wa.me/6281234567890"
              target="_blank"
              rel="noreferrer"
              className="relative z-10 mx-1.5 inline-flex items-center gap-2.5 rounded-[10px] bg-wa px-7 py-3 text-[16px] font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#128c7e]"
            >
              <Icon name="whatsapp" size={18} /> Tanya Admin
            </a>
          </div>
        </div>
      </div>
    </PublicShell>
  );
}
