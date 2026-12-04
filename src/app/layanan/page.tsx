import Link from 'next/link';
import { PublicShell } from '@/components/PublicShell';
import { PageBanner } from '@/components/Ui';
import { Icon } from '@/components/Icon';
import { services } from '@/lib/seed';
import { waLink } from '@/lib/whatsapp';

export const metadata = {
  title: 'Layanan & Rute Transportasi · Suka Jalan',
  description:
    'Layanan rental kendaraan, airport transfer, travel reguler, corporate transport, wedding car, dan sewa bus CV. Suka Jalan Indonesia di Samarinda.',
};

const iconMap = ['key', 'steering', 'route', 'bus', 'building', 'spark', 'users'] as const;

const routes = [
  { from: 'Samarinda', to: 'Balikpapan', price: 'Rp 250.000', note: 'Travel reguler, jadwal harian' },
  { from: 'Samarinda', to: 'Bontang', price: 'Rp 300.000', note: 'Travel reguler, 4 jam' },
  { from: 'Bandara APT Pranoto (SAMS)', to: 'Samarinda kota', price: 'Rp 350.000', note: 'Airport transfer' },
  { from: 'Samarinda', to: 'Bandara SAMS / BPP', price: 'Rp 600.000', note: 'Corporate rate DU-03' },
  { from: 'Samarinda', to: 'Sangatta', price: 'Rp 1.650.000', note: 'MPV + driver, PP' },
  { from: 'Balikpapan', to: 'Samarinda', price: 'Rp 450.000', note: 'Antar-jemput bandara' },
];

export default function LayananPage() {
  return (
    <PublicShell active="/layanan">
      <PageBanner
        eyebrow="Layanan & rute"
        title="Layanan Transportasi Suka Jalan"
        subtitle="Rental kendaraan dan layanan perjalanan untuk pelanggan umum, korporat, dan instansi di Kalimantan Timur."
      />

      <section className="py-9 lg:py-12">
        <div className="container-site">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service, index) => (
              <article key={service.name} className="card-surface flex flex-col p-5">
                <span className="grid h-10 w-10 place-items-center rounded-[10px] bg-sky text-brand-700">
                  <Icon name={iconMap[index] || 'car'} size={20} />
                </span>
                <h2 className="mt-3 text-[15px] font-extrabold text-ink">{service.name}</h2>
                <p className="mt-1 flex-1 text-[12px] leading-relaxed text-muted">{service.desc}</p>
                <div className="mt-3 flex items-center justify-between gap-2 border-t border-line-soft pt-3">
                  <span className="text-[12px] font-bold text-brand-700">{service.price}</span>
                  <Link href="/booking" className="inline-flex h-8 items-center gap-1 rounded-[7px] bg-brand-700 px-3 text-[11px] font-bold text-white hover:bg-brand-800">
                    Pesan <Icon name="arrow-right" size={12} />
                  </Link>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-8 grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,.6fr)]">
            <section className="card-surface overflow-hidden">
              <div className="border-b border-line-soft px-5 py-3.5">
                <h2 className="text-[15px] font-extrabold text-ink">Rute & tarif indikatif</h2>
                <p className="text-[11px] text-muted">Tarif dapat berbeda untuk corporate rate, hari libur, dan kebutuhan rombongan.</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[520px] text-left text-[12px]">
                  <thead>
                    <tr className="border-b border-line bg-surface text-[10px] uppercase tracking-[.08em] text-muted">
                      <th className="px-5 py-2 font-bold">Dari</th>
                      <th className="px-3 py-2 font-bold">Tujuan</th>
                      <th className="px-3 py-2 font-bold">Layanan</th>
                      <th className="px-5 py-2 text-right font-bold">Mulai</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line-soft">
                    {routes.map((route) => (
                      <tr key={route.from + route.to}>
                        <td className="px-5 py-2.5 font-semibold text-ink">{route.from}</td>
                        <td className="px-3 py-2.5 text-muted">{route.to}</td>
                        <td className="px-3 py-2.5 text-muted">{route.note}</td>
                        <td className="px-5 py-2.5 text-right font-bold text-brand-700">{route.price}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <aside className="card-surface flex flex-col justify-between gap-4 p-5">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[.14em] text-muted">Rencana perjalanan</p>
                <h2 className="mt-1 text-[17px] font-extrabold text-ink">Butuh rute khusus?</h2>
                <p className="mt-1 text-[12px] leading-relaxed text-muted">Kirim detail jadwal, jumlah penumpang, dan titik jemput. Admin akan mengirim quotation sebelum pembayaran DP.</p>
              </div>
              <div className="space-y-2">
                <Link href="/booking" className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-[8px] bg-brand-700 text-[13px] font-bold text-white hover:bg-brand-800">
                  <Icon name="calendar" size={15} /> Buat booking
                </Link>
                <a href={waLink('Halo Admin Suka Jalan, saya ingin menanyakan rute dan tarif layanan transportasi.')} target="_blank" rel="noreferrer" className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-[8px] bg-wa text-[13px] font-bold text-white">
                  <Icon name="whatsapp" size={15} /> Tanya via WhatsApp
                </a>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}