'use client';

import Link from 'next/link';
import { useStore } from '@/lib/store';
import { HomeSearch } from '@/components/HomeSearch';
import { VehicleCard } from '@/components/VehicleCard';
import { PublicShell } from '@/components/PublicShell';
import { Icon } from '@/components/Icon';
import { SectionHeading, Stars } from '@/components/Ui';
import { categoryMeta } from '@/lib/seed';

const features = [
  { icon: 'shield', title: 'Armada Terawat', text: 'Semua mobil rutin diservis dan dibersihkan sebelum setiap rental.' },
  { icon: 'wallet', title: 'Harga Transparan', text: 'Tidak ada biaya tersembunyi. Semua rincian biaya ditampilkan di awal.' },
  { icon: 'headset', title: 'Support 24/7', text: 'Tim kami siap melayani Anda kapan saja, termasuk bantuan darurat di jalan.' },
  { icon: 'calendar', title: 'Booking Online', text: 'Sistem booking otomatis 24 jam, konfirmasi instan via WhatsApp & email.' },
] as const;

const stats = [
  ['50+', 'Unit Armada'],
  ['1200+', 'Pelanggan'],
  ['5', 'Kota Layanan'],
  ['8', 'Tahun Pengalaman'],
];

const featuredAvailable = [8, 7, 6];

export default function HomePage() {
  const { state } = useStore();
  const featured = [10, 9, 8, 7, 6, 5].flatMap((id) => state.cars.filter((car) => car.id === id));
  const counts = categoryMeta
    .map((category) => ({
      ...category,
      count: state.cars.filter((car) => car.category === category.name).length,
    }))
    .filter((category) => category.count > 0);

  return (
    <PublicShell>
      <section className="gradient-hero relative overflow-hidden pb-[120px] pt-[70px] max-[1023px]:pb-[100px] max-[1023px]:pt-[50px]">
        <div className="pointer-events-none absolute -left-20 top-1/3 h-72 w-72 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute right-[30%] top-0 h-64 w-64 rounded-full bg-white/[.03] blur-2xl" />
        <div className="container-site relative">
          <div className="max-w-[746px]">
            <div className="mb-4 inline-flex flex-wrap items-center gap-2 rounded-[6px] bg-warning px-3 py-2 text-[12px] tracking-[.5px] text-[#212529]">
              <Icon name="star" size={12} filled /> RATING 4.9/5 DARI 1200+ PELANGGAN
            </div>

            <h1 className="text-[48px] font-extrabold leading-[1.15] tracking-[-.5px] text-white max-[1023px]:text-[36px] max-[575px]:text-[28px]">
              Sewa Mobil Mudah, Cepat, &amp; Terpercaya
            </h1>
            <p className="mb-[30px] mt-[18px] text-[18px] leading-[1.6] text-white/90 max-[575px]:text-[15px]">
              Armada lengkap, harga kompetitif, pelayanan 24 jam. Booking sekarang dan nikmati perjalanan Anda!
            </p>

            <div className="flex flex-wrap items-center gap-2">
              <Link href="/cars" className="inline-flex h-12 items-center gap-2 rounded-[8px] bg-warning px-4 text-[20px] font-bold text-black transition hover:brightness-95">
                <Icon name="car" size={18} /> Lihat Armada
              </Link>
              <a href="https://wa.me/6281234567890" target="_blank" rel="noreferrer" className="inline-flex h-12 items-center gap-2 rounded-[8px] bg-[#f8f9fa] px-4 text-[20px] font-bold text-black transition hover:bg-white">
                <Icon name="whatsapp" size={18} className="text-success" /> Chat Admin
              </a>
            </div>

            <div className="mt-[30px] flex flex-wrap gap-[30px] max-[1023px]:gap-[18px]">
              {stats.map(([value, label]) => (
                <div key={label} className="border-r border-white/20 pr-[30px] text-center last:border-r-0 max-[1023px]:pr-[18px]">
                  <div className="text-[32px] font-extrabold leading-none text-gold max-[1023px]:text-[26px]">{value}</div>
                  <div className="mt-1 text-[12px] uppercase tracking-[1px] text-white/85">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="container-site">
        <HomeSearch />
      </div>

      <section className="py-[70px] max-[1023px]:py-[50px]">
        <div className="container-site">
          <SectionHeading
            eyebrow="Mengapa Pilih Kami?"
            title="Layanan Profesional untuk Kebutuhan Anda"
            subtitle="Kami hadir sebagai solusi rental mobil dengan pelayanan terbaik dan harga yang bersahabat."
          />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <div key={feature.title} className="rounded-[14px] border border-[#e3e8f0] bg-white px-5 py-7 text-center shadow-card transition duration-200 hover:-translate-y-1 hover:shadow-lift">
                <span className="mx-auto grid h-[72px] w-[72px] place-items-center rounded-full bg-gradient-to-br from-sky to-[#bbdefb] text-brand-700">
                  <Icon name={feature.icon} size={30} />
                </span>
                <h3 className="mb-2 mt-4 text-[17px] font-bold text-ink">{feature.title}</h3>
                <p className="text-[14px] leading-[1.6] text-muted">{feature.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white py-[70px] max-[1023px]:py-[50px]">
        <div className="container-site">
          <SectionHeading
            eyebrow="Kategori"
            title="Pilih Sesuai Kebutuhan"
            subtitle="Dari mobil kecil hemat BBM hingga SUV untuk perjalanan keluarga."
          />
          <div className="mt-10 flex flex-wrap justify-center gap-3.5">
            {counts.map((category) => (
              <Link
                key={category.name}
                href={`/cars?kategori=${encodeURIComponent(category.name)}`}
                className="inline-flex items-center gap-2 rounded-[50px] border-2 border-[#e3e8f0] bg-white px-6 py-2.5 text-[16px] font-semibold text-ink transition hover:border-brand-700 hover:bg-brand-700 hover:text-white"
              >
                <Icon name="car" size={15} /> {category.name}
                <span className="ml-1 rounded-[50px] bg-[#6c757d] px-2 py-0.5 text-[12px] font-bold text-white">{category.count}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-[70px] max-[1023px]:py-[50px]">
        <div className="container-site">
          <SectionHeading
            eyebrow="Armada Kami"
            title="Pilihan Mobil Terpopuler"
            subtitle="Armada terawat, siap antar Anda ke manapun dengan nyaman dan aman."
          />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((car) => (
              <VehicleCard key={car.id} car={car} showAvailable={featuredAvailable.includes(car.id)} />
            ))}
          </div>
          <div className="mt-6 text-center">
            <Link href="/cars" className="inline-flex h-12 items-center gap-2 rounded-[8px] bg-brand-700 px-5 text-[20px] text-white shadow-soft transition hover:bg-brand-800">
              Lihat Semua Armada <Icon name="arrow-right" size={18} />
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-[linear-gradient(180deg,#fff,#f0f4f8)] py-[70px] max-[1023px]:py-[50px]">
        <div className="container-site">
          <SectionHeading
            eyebrow="Testimoni"
            title="Apa Kata Pelanggan Kami?"
            subtitle="Kepuasan pelanggan adalah prioritas utama kami."
          />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {state.reviews.map((review, index) => (
              <div key={review.id} className="relative h-full rounded-[14px] border border-[#e3e8f0] bg-white p-6 shadow-card">
                <span aria-hidden="true" className="pointer-events-none absolute right-5 top-2 font-serif text-[80px] leading-none text-sky">&ldquo;</span>
                <Stars value={index === 2 || index === 5 ? 4 : 5} />
                <p className="relative z-10 mb-4 mt-3 text-[14px] leading-[1.7] text-ink">&ldquo;{review.quote}&rdquo;</p>
                <div className="flex items-center gap-3 border-t border-[#e3e8f0] pt-3.5">
                  <img
                    src={`/uploads/avatar/${review.initials.toLowerCase()}.png`}
                    alt={review.name}
                    width={46}
                    height={46}
                    loading="lazy"
                    className="h-[46px] w-[46px] rounded-full object-cover"
                  />
                  <span>
                    <span className="block text-[14px] font-bold text-ink">{review.name}</span>
                    <span className="block text-[13px] text-muted">{review.role}</span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-site my-10">
        <div className="gradient-cta relative overflow-hidden rounded-[20px] px-[50px] py-[50px] text-center shadow-lift max-[1023px]:px-5 max-[1023px]:py-9">
          <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -bottom-24 -left-10 h-60 w-60 rounded-full bg-white/[.04]" />
          <h3 className="relative z-10 text-[30px] font-extrabold text-white max-[1023px]:text-[24px]">Siap untuk Memesan Mobil Impian Anda?</h3>
          <p className="relative z-10 mb-6 mt-3 text-[16px] text-white/90">Booking sekarang juga, dapatkan harga terbaik dan pelayanan prima 24 jam.</p>
          <Link href="/cars" className="relative z-10 mx-1.5 inline-flex h-12 items-center gap-2.5 rounded-[10px] bg-white px-7 text-[16px] font-bold text-brand-900 transition hover:bg-gold">
            <Icon name="calendar" size={17} /> Booking Sekarang
          </Link>
          <a href="https://wa.me/6281234567890" target="_blank" rel="noreferrer" className="relative z-10 mx-1.5 inline-flex h-12 items-center gap-2.5 rounded-[10px] bg-wa px-7 text-[16px] font-bold text-white transition hover:bg-[#128c7e]">
            <Icon name="whatsapp" size={18} /> Chat WhatsApp
          </a>
        </div>
      </section>
    </PublicShell>
  );
}
