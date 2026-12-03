'use client';

import Link from 'next/link';
import { useStore } from '@/lib/store';
import { PublicShell } from '@/components/PublicShell';
import { PageBanner } from '@/components/Ui';
import { Icon } from '@/components/Icon';

export default function PromoPage() {
  const { state } = useStore();

  return (
    <PublicShell>
      <PageBanner title="Promo Spesial" subtitle="Hemat lebih banyak dengan voucher & diskon terbaru kami" />

      <section className="py-5">
        <div className="container-site">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {state.promos.map((promo) => (
              <div
                key={promo.id}
                className="relative h-full overflow-hidden rounded-[14px] bg-white p-4 shadow-card"
                style={{ border: '2px dashed #1565c0' }}
              >
                <div className="absolute -right-2.5 -top-2.5 rounded-[20px_0_0_20px] bg-orange px-4 py-1.5 pl-6 text-[12px] font-bold text-white">
                  PROMO
                </div>

                <div className="mb-3">
                  <h3 className="mb-1 text-[24px] font-extrabold leading-tight text-brand-900">{promo.title}</h3>
                  <code className="inline-block rounded-[6px] bg-[#fff3e0] px-2.5 py-1 text-[17px] font-bold text-[#ef6c00]">
                    {promo.code}
                  </code>
                </div>

                <div className="mb-2">
                  <span className="inline-block rounded-[6px] bg-[#198754] p-2 text-[16px] font-bold text-white">{promo.headline}</span>
                </div>

                <p className="mb-2 text-[14px] leading-[1.5] text-[#212529bf]">{promo.description}</p>

                <Link
                  href="/cars"
                  className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-[6px] bg-[#0d6efd] px-3 py-1.5 text-[16px] font-normal text-white transition hover:bg-[#0b5ed7]"
                >
                  Gunakan Promo <Icon name="arrow-right" size={14} />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
