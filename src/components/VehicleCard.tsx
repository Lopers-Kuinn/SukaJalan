import Link from 'next/link';
import type { Car } from '@/lib/types';
import { Icon } from './Icon';
import { formatIDR } from '@/lib/format';

const carImages: Record<number, string> = {
  1: '/uploads/mobil/mobil_toyota-avanza.jpg',
  2: '/uploads/mobil/mobil_toyota-innova.jpg',
  3: '/uploads/mobil/mobil_honda-brio.jpg',
  4: '/uploads/mobil/mobil_daihatsu-xenia.jpg',
  5: '/uploads/mobil/mobil_pajero-sport.jpg',
  6: '/uploads/mobil/mobil_toyota-fortuner.jpg',
  7: '/uploads/mobil/mobil_toyota-hiace.jpg',
  8: '/uploads/mobil/mobil_suzuki-ertiga.jpg',
  9: '/uploads/mobil/mobil_honda-civic.jpg',
  10: '/uploads/mobil/mobil_nissan-livina.jpg',
};

export function VehicleCard({
  car,
  className = '',
  showAvailable = false,
}: {
  car: Car;
  className?: string;
  showAvailable?: boolean;
}) {
  return (
    <div className={`group flex h-full flex-col overflow-hidden rounded-[14px] border border-[#e3e8f0] bg-white shadow-card transition duration-200 hover:-translate-y-1.5 hover:border-brand-600 hover:shadow-lift ${className}`}>
      <div className="relative aspect-[16/10] overflow-hidden bg-sky">
        <Link href={`/booking?car=${car.id}`} aria-label={`Booking ${car.name}`} className="block h-full w-full">
          <img
            src={carImages[car.id] || '/uploads/mobil/mobil_toyota-avanza.jpg'}
            alt={car.name}
            width={600}
            height={375}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.08]"
          />
        </Link>
        {showAvailable && (
          <span className="absolute left-3 top-3 rounded-full bg-[#43a047] px-2.5 py-1 text-[11px] font-bold text-white">
            TERSEDIA
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-[18px]">
        <h3 className="text-[17px] font-bold leading-tight text-ink">{car.name}</h3>
        <p className="mt-1 text-[12px] text-muted">
          {car.category} · {car.year}
        </p>

        <div className="mb-3.5 mt-2.5 flex flex-wrap gap-2.5">
          <span className="inline-flex items-center gap-[5px] rounded-[6px] bg-[#f5f8fc] px-[9px] py-1 text-[12px] text-muted">
            <Icon name="users" size={12} className="text-brand-700" /> {car.seats} orang
          </span>
          <span className="inline-flex items-center gap-[5px] rounded-[6px] bg-[#f5f8fc] px-[9px] py-1 text-[12px] text-muted">
            <Icon name="settings" size={12} className="text-brand-700" /> {car.transmission}
          </span>
          <span className="inline-flex items-center gap-[5px] rounded-[6px] bg-[#f5f8fc] px-[9px] py-1 text-[12px] text-muted">
            <Icon name="spark" size={12} className="text-brand-700" /> {car.color}
          </span>
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-dashed border-[#e3e8f0] pt-3">
          <div>
            <p className="text-[20px] font-extrabold leading-none text-brand-900">{formatIDR(car.pricePerDay)}</p>
            <p className="mt-0.5 text-[12px] text-muted">/ hari</p>
          </div>

          <div className="flex items-center gap-2">
            <Link href={`/cars?car=${car.id}`} aria-label={`Detail ${car.name}`} className="grid h-8 w-8 place-items-center rounded-[6px] border border-info text-info transition hover:bg-info-soft">
              <Icon name="eye" size={14} />
            </Link>
            <Link href={`/booking?car=${car.id}`} className="inline-flex h-8 items-center gap-1 rounded-[8px] bg-brand-700 px-4 text-[13px] font-semibold text-white transition hover:bg-brand-800">
              Booking <Icon name="arrow-right" size={13} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
