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

const statusTone: Record<string, string> = {
  Tersedia: 'bg-[#43a047]',
  Dibooking: 'bg-[#fb8c00]',
  Disewa: 'bg-[#1565c0]',
  Maintenance: 'bg-[#6c757d]',
};

export function VehicleCard({
  car,
  className = '',
  showAvailable = false,
  statusLabel,
}: {
  car: Car;
  className?: string;
  showAvailable?: boolean;
  statusLabel?: string;
}) {
  const badge = statusLabel || 'Tersedia';
  return (
    <div
      className={`group flex h-full flex-col overflow-hidden rounded-[14px] border border-[#eef2f7] bg-white sh-card transition duration-200 hover:-translate-y-1 hover:sh-lift ${className}`}
    >
      <div className="relative aspect-[1.6/1] overflow-hidden bg-sky">
        <Link href={`/booking?car=${car.id}`} aria-label={`Booking ${car.name}`} className="block h-full w-full">
          <img
            src={carImages[car.id] || '/uploads/mobil/mobil_toyota-avanza.jpg'}
            alt={car.name}
            width={600}
            height={375}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
          />
        </Link>
        {showAvailable && (
          <span className={`absolute left-3 top-3 rounded-[20px] px-[10px] py-[5px] text-[11px] font-bold uppercase leading-none text-white ${statusTone[badge] || 'bg-[#43a047]'}`}>
            {badge}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col px-5 pb-[18px] pt-[14px]">
        <p className="m-0 text-[19px] font-bold leading-[1.25] tracking-[-.01em] text-ink">{car.name}</p>
        <p className="mt-[3px] flex items-center gap-[5px] text-[12px] text-muted">
          <Icon name="folder" size={12} className="text-brand-700" />
          {car.category}
          <span className="text-[#b0bec5]">·</span>
          <Icon name="car" size={13} className="text-muted" />
          {car.year}
        </p>

        <div className="mb-[16px] mt-[10px] flex flex-wrap gap-x-[10px] gap-y-[6px]">
          <span className="inline-flex items-center gap-[5px] rounded-[6px] bg-[#f5f8fc] px-[9px] py-[5px] text-[12px] leading-[1.35] text-muted">
            <Icon name="users" size={12} className="text-brand-700" /> {car.seats} orang
          </span>
          <span className="inline-flex items-center gap-[5px] rounded-[6px] bg-[#f5f8fc] px-[9px] py-[5px] text-[12px] leading-[1.35] text-muted">
            <Icon name="settings" size={12} className="text-brand-700" /> {car.transmission}
          </span>
          <span className="inline-flex items-center gap-[5px] rounded-[6px] bg-[#f5f8fc] px-[9px] py-[5px] text-[12px] leading-[1.35] text-muted">
            <Icon name="palette" size={12} className="text-brand-700" /> {car.color}
          </span>
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-dashed border-[#e3e8f0] pt-[13px]">
          <div>
            <p className="whitespace-nowrap text-[20px] font-extrabold leading-[1.05] tracking-[-.01em] text-brand-900">{formatIDR(car.pricePerDay)}</p>
            <p className="mt-[2px] text-[12px] leading-[1.2] text-muted">/ hari</p>
          </div>

          <div className="flex items-center gap-[8px]">
            <Link
              href={`/cars?car=${car.id}`}
              aria-label={`Detail ${car.name}`}
              className="grid h-9 w-[34px] place-items-center rounded-[6px] border border-info text-info transition hover:bg-info-soft"
            >
              <Icon name="eye" size={15} />
            </Link>
            <Link
              href={`/booking?car=${car.id}`}
              className="inline-flex h-9 items-center gap-[5px] rounded-[6px] bg-brand-700 px-[14px] text-[13px] font-semibold text-white transition hover:bg-brand-800"
            >
              Booking <Icon name="arrow-right" size={13} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
