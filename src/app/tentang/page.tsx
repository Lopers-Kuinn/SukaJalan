import { PublicShell } from '@/components/PublicShell';
import { PageBanner } from '@/components/Ui';
import { Icon } from '@/components/Icon';

const stats = [
  { value: '50+', label: 'UNIT ARMADA' },
  { value: '1200+', label: 'PELANGGAN' },
  { value: '8+', label: 'TAHUN' },
];

const values = [
  { title: 'Visi', icon: 'spark', text: 'Menjadi perusahaan rental mobil terpercaya dengan layanan terbaik dan jangkauan terluas di Indonesia.' },
  { title: 'Misi', icon: 'route', text: 'Memberikan pengalaman rental mobil yang aman, nyaman, dan terjangkau dengan pelayanan 24 jam.' },
  { title: 'Nilai Kami', icon: 'shield', text: 'Kejujuran, profesionalisme, dan kepuasan pelanggan adalah prinsip yang kami pegang teguh.' },
] as const;

export const metadata = { title: 'Tentang Kami · StarRentCar' };

export default function AboutPage() {
  return (
    <PublicShell>
      <PageBanner title="Tentang Kami" />

      <div className="py-5">
        <div className="container-site">
          <div className="grid items-center gap-4 lg:grid-cols-2">
            <div>
              <h2 className="text-[25px] font-extrabold text-brand-900 md:text-[28px] lg:text-[32px]">Siapa Kami?</h2>
              <p className="mt-2 text-[16px] leading-[1.8] text-ink">
                Kami adalah perusahaan rental mobil yang telah berpengalaman melayani ribuan pelanggan dengan armada modern
                dan driver profesional. Komitmen kami: pelayanan terbaik, harga transparan, dan keamanan terjamin.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                {stats.map((stat) => (
                  <div key={stat.label}>
                    <div className="text-[28px] font-extrabold leading-tight text-brand-900">{stat.value}</div>
                    <small className="text-[14px] text-[#212529bf]">{stat.label}</small>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <img
                src="/uploads/mobil/mobil_toyota-fortuner.jpg"
                alt="Armada StarRentCar"
                width={800}
                height={600}
                className="w-full rounded-[20px] object-cover shadow-lift"
                style={{ aspectRatio: '4 / 3' }}
              />
            </div>
          </div>

          <hr className="my-5 border-line-soft" />

          <div className="grid gap-3 md:grid-cols-3">
            {values.map((value) => (
              <div
                key={value.title}
                className="h-full rounded-[14px] border border-[#e3e8f0] bg-white px-5 py-7 text-center shadow-card transition duration-200 hover:-translate-y-1 hover:shadow-lift"
              >
                <span className="mx-auto mb-4 grid h-[72px] w-[72px] place-items-center rounded-full bg-gradient-to-br from-[#e3f2fd] to-[#bbdefb] text-brand-700">
                  <Icon name={value.icon} size={30} />
                </span>
                <h4 className="mb-2 text-[17px] font-bold text-ink">{value.title}</h4>
                <p className="m-0 text-[14px] leading-[1.6] text-muted">{value.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PublicShell>
  );
}
