'use client';

import { useState } from 'react';
import Link from 'next/link';
import { PublicShell } from '@/components/PublicShell';
import { PageBanner } from '@/components/Ui';
import { Icon } from '@/components/Icon';

const groups = [
  {
    title: 'Syarat Lepas Kunci',
    icon: 'key' as const,
    items: [
      { q: 'Apa syarat untuk sewa lepas kunci?', a: 'Penyewa wajib berusia minimal 21 tahun, memiliki SIM A aktif, dan menyerahkan foto KTP serta SIM untuk verifikasi. Admin akan memeriksa keaslian dokumen sebelum kontrak diterbitkan.' },
      { q: 'Apakah bisa menyewa tanpa kartu kredit?', a: 'Bisa. Kami menerima transfer bank, QRIS, dan e-wallet. Untuk lepas kunci, kami meminta deposit jaminan yang dikembalikan setelah unit diperiksa.' },
      { q: 'Berapa lama proses verifikasi dokumen?', a: 'Rata-rata 1×24 jam pada hari kerja. Jika dokumen kurang jelas, status akan menjadi "Perlu Perbaikan" dan Anda bisa mengunggah ulang.' },
      { q: 'Apakah unit boleh dibawa keluar kota?', a: 'Boleh, dengan pemberitahuan rute saat booking. Beberapa unit memiliki batas wilayah; admin akan mengonfirmasi sebelum pembayaran DP.' },
    ],
  },
  {
    title: 'DP & Metode Pembayaran',
    icon: 'wallet' as const,
    items: [
      { q: 'Berapa besar DP yang harus dibayar?', a: 'DP standar adalah 30% dari total biaya sewa setelah diskon. Sisa tagihan dilunasi sebelum serah terima atau sesuai kesepakatan pada invoice.' },
      { q: 'Metode pembayaran apa saja yang tersedia?', a: 'Transfer bank manual, QRIS, dan pembayaran digital. Untuk transfer manual, unggah bukti dengan format JPG, PNG, atau PDF maksimal 2 MB.' },
      { q: 'Berapa lama verifikasi bukti pembayaran?', a: 'Admin memverifikasi pada jam operasional, umumnya di bawah 2 jam. Status akan berubah menjadi Valid atau Tidak Valid beserta alasannya.' },
      { q: 'Apakah DP bisa dikembalikan?', a: 'DP dapat dialihkan ke tanggal lain maksimal 2×24 jam sebelum jadwal. Pembatalan mendadak mengikuti ketentuan kontrak yang tercantum pada invoice.' },
    ],
  },
  {
    title: 'Jadwal & Rute',
    icon: 'route' as const,
    items: [
      { q: 'Bagaimana cara memastikan unit tersedia?', a: 'Gunakan filter tanggal pada halaman armada atau form cek ketersediaan. Sistem akan menandai unit yang sudah dibooking pada rentang tanggal tersebut.' },
      { q: 'Apakah bisa memilih jam penjemputan?', a: 'Bisa. Tentukan tanggal dan jam mulai serta selesai. Perhitungan durasi mengikuti selisih waktu aktual, minimal satu hari.' },
      { q: 'Apakah driver bisa mengantar ke luar kota?', a: 'Ya. Pilih jenis sewa "Dengan Driver" dan tuliskan tujuan. Biaya driver dihitung per hari dan tercantum terpisah pada ringkasan biaya.' },
      { q: 'Apakah ada layanan antar-jemput unit?', a: 'Tersedia untuk area Jabodetabek dengan biaya sesuai jarak. Tuliskan lokasi jemput pada form booking untuk konfirmasi admin.' },
    ],
  },
  {
    title: 'Pengembalian & Denda',
    icon: 'refresh' as const,
    items: [
      { q: 'Bagaimana prosedur pengembalian unit?', a: 'Unit dikembalikan sesuai jadwal. Admin mencatat odometer akhir, level BBM, dan checklist kondisi. Foto pengembalian disimpan terpisah dari foto awal.' },
      { q: 'Apa yang terjadi jika terlambat mengembalikan?', a: 'Keterlambatan dikenakan biaya tambahan per jam sesuai kontrak. Jika melewati batas tertentu, berlaku tarif harian penuh.' },
      { q: 'Bagaimana jika BBM kurang dari level awal?', a: 'Selisih BBM dihitung berdasarkan harga bahan bakar saat pengembalian dan dicatat pada berita acara. Biaya dapat dipotong dari deposit.' },
      { q: 'Bagaimana jika ada kerusakan?', a: 'Kerusakan dinilai bersama saat pengembalian. Estimasi biaya perbaikan dicatat, deposit dapat digunakan, dan unit dipindahkan ke status Maintenance.' },
    ],
  },
];


export function FaqClient() {
  const [open, setOpen] = useState<string>('Syarat Lepas Kunci-0');

  return (
    <PublicShell active="/faq">
      <PageBanner eyebrow="Pusat bantuan" title="Pertanyaan yang Sering Diajukan" subtitle="Jawaban cepat seputar syarat, pembayaran, jadwal, dan pengembalian unit." />

      <section className="py-12 lg:py-14">
        <div className="container-site grid gap-8 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-12">
          <aside className="lg:sticky lg:top-[92px] lg:self-start">
            <div className="card-surface p-5">
              <p className="text-[13px] font-bold text-ink">Topik bantuan</p>
              <nav className="mt-3 space-y-1" aria-label="Topik FAQ">
                {groups.map((group, gi) => (
                  <a key={group.title} href={`#topik-${gi}`} className="flex items-center gap-2 rounded-[8px] px-2.5 py-2 text-[13px] text-muted transition hover:bg-surface hover:text-brand-700">
                    <Icon name={group.icon} size={15} /> {group.title}
                  </a>
                ))}
              </nav>
            </div>
            <div className="card-surface mt-4 bg-gradient-to-br from-[#0d47a1] to-[#1565c0] p-5 text-white">
              <Icon name="headset" size={22} className="text-[#90caf9]" />
              <p className="mt-2.5 text-[15px] font-bold">Masih ada pertanyaan?</p>
              <p className="mt-1 text-[12px] leading-relaxed text-white/75">Tim operasional kami siap membantu 24 jam.</p>
              <a href="https://wa.me/6281250001234" target="_blank" rel="noreferrer" className="mt-3 flex h-9 items-center justify-center gap-2 rounded-[8px] bg-wa text-[12px] font-bold text-white">
                <Icon name="whatsapp" size={15} /> Chat Admin
              </a>
            </div>
          </aside>

          <div className="space-y-8">
            {groups.map((group, gi) => (
              <div key={group.title} id={`topik-${gi}`} className="scroll-mt-24">
                <div className="mb-3 flex items-center gap-2.5">
                  <span className="grid h-9 w-9 place-items-center rounded-[9px] bg-sky text-brand-700"><Icon name={group.icon} size={18} /></span>
                  <h2 className="text-[20px] font-extrabold text-ink">{group.title}</h2>
                  <span className="rounded-[50%] bg-surface px-2 py-0.5 text-[11px] font-semibold text-muted">{group.items.length} pertanyaan</span>
                </div>
                <div className="divide-y divide-line-soft overflow-hidden rounded-[14px] border border-line-soft bg-white sh-card">
                  {group.items.map((item, ii) => {
                    const key = `${group.title}-${ii}`;
                    const isOpen = open === key;
                    return (
                      <div key={key}>
                        <button
                          type="button"
                          onClick={() => setOpen(isOpen ? '' : key)}
                          aria-expanded={isOpen}
                          className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition hover:bg-surface/60"
                        >
                          <span className={`text-[14px] font-semibold ${isOpen ? 'text-brand-700' : 'text-ink'}`}>{item.q}</span>
                          <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-[50%] border transition ${isOpen ? 'rotate-180 border-brand-700 bg-brand-700 text-white' : 'border-line text-muted'}`}>
                            <Icon name="chevron-down" size={15} />
                          </span>
                        </button>
                        {isOpen && (
                          <div className="px-5 pb-5">
                            <p className="border-l-2 border-brand-700/25 pl-3.5 text-[13px] leading-relaxed text-muted">{item.a}</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}

            <div className="rounded-[14px] border border-[#bbdefb] bg-[#e3f2fd] p-5 sm:flex sm:items-center sm:justify-between sm:gap-4">
              <div>
                <p className="text-[14px] font-bold text-brand-900">Belum menemukan jawaban?</p>
                <p className="mt-0.5 text-[12px] text-brand-900/70">Kirim pertanyaan lewat formulir kontak atau WhatsApp.</p>
              </div>
              <Link href="/kontak" className="mt-3 inline-flex h-9 shrink-0 items-center gap-1.5 rounded-[8px] bg-brand-700 px-4 text-[12px] font-bold text-white sm:mt-0">
                Hubungi Kami <Icon name="arrow-right" size={14} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
