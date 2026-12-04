import Link from 'next/link';
import { PublicShell } from '@/components/PublicShell';
import { PageBanner } from '@/components/Ui';
import { ContactForm } from '@/components/ContactForm';
import { Icon } from '@/components/Icon';

const channels = [
  { icon: 'map-pin', title: 'Kantor operasional', value: 'Jl. Ahmad Yani No. 10\nSamarinda, Kalimantan Timur 75111', href: undefined, note: 'Senin–Sabtu, 08.00–20.00 WIB' },
  { icon: 'phone', title: 'Telepon kantor', value: '0541-700123', href: 'tel:0541-700123', note: 'Untuk booking & informasi umum' },
  { icon: 'whatsapp', title: 'WhatsApp admin', value: '0812-5000-1234', href: 'https://wa.me/6281250001234', note: 'Respon cepat, termasuk di luar jam kerja' },
  { icon: 'mail', title: 'Email', value: 'info@sukajalan.test', href: 'mailto:info@sukajalan.test', note: 'Penawaran corporate & dokumen resmi' },
];

export const metadata = { title: 'Kontak · Suka Jalan' };

export default function KontakPage() {
  return (
    <PublicShell active="/kontak">
      <PageBanner
        eyebrow="Hubungi kami"
        title="Hubungi Kami"
        subtitle="Kami siap membantu kebutuhan rental, transportasi, dan kontrak korporat Anda."
      />

      <section className="py-12 lg:py-14">
        <div className="container-site grid gap-8 lg:grid-cols-[.9fr_1.1fr] lg:gap-12">
          <div>
            <p className="label-caps">Cara menghubungi</p>
            <h2 className="mt-1 text-[26px] font-extrabold text-ink md:text-[30px]">Bicara langsung dengan tim operasional</h2>
            <p className="mt-2 max-w-[560px] text-[14px] leading-relaxed text-muted">
              Pilih kanal yang paling nyaman. Untuk kebutuhan mendesak di hari yang sama, WhatsApp menjadi jalur tercepat.
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {channels.map((channel) => (
                <article key={channel.title} className="card-surface flex gap-3 p-4">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] bg-sky text-brand-700">
                    <Icon name={channel.icon as 'map-pin'} size={19} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-[.1em] text-muted">{channel.title}</p>
                    {channel.href ? (
                      <a
                        href={channel.href}
                        target={channel.href.startsWith('http') ? '_blank' : undefined}
                        rel="noreferrer"
                        className="mt-0.5 block whitespace-pre-line text-[14px] font-bold text-ink hover:text-brand-700"
                      >
                        {channel.value}
                      </a>
                    ) : (
                      <p className="mt-0.5 whitespace-pre-line text-[14px] font-bold text-ink">{channel.value}</p>
                    )}
                    <p className="mt-1 text-[11px] leading-relaxed text-muted">{channel.note}</p>
                  </div>
                </article>
              ))}
            </div>

            <div className="card-surface mt-4 overflow-hidden">
              <div className="relative h-[220px] overflow-hidden bg-[#e8f1f8]">
                <div className="absolute inset-0" style={{ backgroundImage: 'linear-gradient(90deg, #d7e6f2 1px, transparent 1px), linear-gradient(#d7e6f2 1px, transparent 1px)', backgroundSize: '44px 44px' }} />
                <div className="absolute inset-0" style={{ backgroundImage: 'linear-gradient(90deg, #bfd9ea 1px, transparent 1px), linear-gradient(#bfd9ea 1px, transparent 1px)', backgroundSize: '176px 176px' }} />
                <div className="absolute -left-10 top-10 h-24 w-56 rotate-[-8deg] rounded-[50%] bg-[#cfe3d6] opacity-80" />
                <div className="absolute -right-12 bottom-4 h-28 w-64 rotate-[6deg] rounded-[50%] bg-[#cfe3d6] opacity-80" />
                <div className="absolute left-1/2 top-[38%] -translate-x-1/2 -translate-y-1/2">
                  <span className="relative flex h-12 w-12 items-center justify-center">
                    <span className="absolute inset-0 animate-ping rounded-[50%] bg-brand-700/20" />
                    <span className="relative grid h-11 w-11 place-items-center rounded-[50%] bg-brand-700 text-white sh-lift">
                      <Icon name="map-pin" size={22} />
                    </span>
                  </span>
                </div>
                <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-3 rounded-[10px] bg-white/95 px-4 py-3 sh-soft backdrop-blur">
                  <div>
                    <p className="text-[12px] font-bold text-ink">Kantor Suka Jalan</p>
                    <p className="text-[11px] text-muted">Jl. Ahmad Yani No. 10, Samarinda</p>
                  </div>
                  <a href="https://maps.google.com/?q=Jl.+Ahmad+Yani+No.+10+Samarinda" target="_blank" rel="noreferrer" className="inline-flex shrink-0 items-center gap-1.5 rounded-[7px] bg-brand-700 px-3 py-2 text-[11px] font-bold text-white">
                    <Icon name="external" size={13} /> Buka peta
                  </a>
                </div>
              </div>
              <div className="grid grid-cols-3 divide-x divide-line-soft border-t border-line-soft bg-white text-center">
                {[
                  ['Senin–Jumat', '08.00–20.00'],
                  ['Sabtu', '08.00–17.00'],
                  ['Minggu', 'By request'],
                ].map(([day, time]) => (
                  <div key={day} className="px-2 py-3">
                    <p className="text-[10px] font-bold uppercase tracking-[.08em] text-muted">{day}</p>
                    <p className="mt-0.5 text-[12px] font-bold text-ink">{time}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 rounded-[14px] border border-[#bbdefb] bg-[#e3f2fd] p-5">
              <div className="flex items-start gap-3">
                <Icon name="building" size={20} className="mt-0.5 shrink-0 text-brand-700" />
                <div>
                  <p className="text-[14px] font-bold text-brand-900">Kebutuhan corporate?</p>
                  <p className="mt-0.5 text-[12px] leading-relaxed text-brand-900/70">
                    Kami menyiapkan tarif khusus, invoice dengan jatuh tempo, dan PIC operasional untuk perusahaan.
                  </p>
                  <Link href="/promo-aktif" className="mt-2 inline-flex items-center gap-1 text-[12px] font-bold text-brand-700 hover:underline">
                    Lihat program corporate <Icon name="arrow-right" size={13} />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div>
            <ContactForm />
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-line-soft bg-white px-5 py-4">
              <div>
                <p className="text-[13px] font-bold text-ink">Butuh cek status booking?</p>
                <p className="text-[12px] text-muted">Masukkan kode booking tanpa perlu login.</p>
              </div>
              <Link href="/booking/lacak" className="inline-flex items-center gap-1.5 rounded-[8px] border border-brand-700 px-3.5 py-2 text-[12px] font-bold text-brand-700 hover:bg-sky">
                <Icon name="search" size={14} /> Lacak booking
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
