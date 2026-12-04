import React from 'react';
import { Icon } from './Icon';
import type { BookingStatus, CarStatus, PaymentStatus, VerificationStatus } from '@/lib/types';

export function PageBanner({
  eyebrow,
  title,
  subtitle,
  children,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="gradient-banner relative overflow-hidden text-white">
      <div className="container-site pb-[50px] pt-[60px] text-center">
        <div className="mx-auto max-w-[980px]">
          {eyebrow && (
            <p className="mb-2 flex items-center justify-center gap-2 text-[13px] font-bold uppercase tracking-[.18em] text-[#bbdefb]">
              <span className="h-px w-6 bg-[#64b5f6]" /> {eyebrow}
            </p>
          )}
          <h1 className="mb-2 text-[36px] font-extrabold leading-[1.2] text-white">{title}</h1>
          {subtitle && <p className="m-0 text-[15px] leading-[1.55] text-white/90">{subtitle}</p>}
          {children}
        </div>
      </div>
    </section>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = 'center',
  light = false,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: 'center' | 'left';
  light?: boolean;
}) {
  return (
    <div className={align === 'center' ? 'w-full text-center' : 'max-w-[680px]'}>
      {eyebrow && (
        light ? (
          <p className="mb-3 text-[12px] font-bold uppercase tracking-[.16em] text-[#90caf9]">{eyebrow}</p>
        ) : (
          <span className="mb-0 inline-block rounded-[20px] bg-sky px-[14px] py-[6px] text-[12px] font-semibold uppercase leading-[17px] tracking-[.5px] text-brand-700">
            {eyebrow}
          </span>
        )
      )}
      <h2
        className={`mt-[13px] text-[28px] font-extrabold leading-[1.18] lg:text-[34px] ${
          light ? 'text-white' : 'text-brand-900'
        }`}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          className={`mt-2 text-[16px] leading-[1.5] ${light ? 'text-white/75' : 'text-muted'} ${
            align === 'center' ? 'mx-auto max-w-[600px]' : ''
          }`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}

const carStatusStyle: Record<CarStatus, string> = {
  Tersedia: 'bg-[#43a047] text-white border-[#43a047]',
  Dibooking: 'bg-[#fff8e1] text-[#ef6c00] border-[#ffe0b2]',
  Disewa: 'bg-[#e3f2fd] text-[#1565c0] border-[#bbdefb]',
  Maintenance: 'bg-[#fdecea] text-[#c62828] border-[#ffcdd2]',
};

export function CarStatusBadge({ status, className = '' }: { status: CarStatus; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-[50%] border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[.08em] ${carStatusStyle[status]} ${className}`}>
      <span className="h-1.5 w-1.5 rounded-[50%] bg-current" /> {status}
    </span>
  );
}

const bookingStatusStyle: Record<BookingStatus, string> = {
  'Menunggu Pembayaran': 'bg-[#fff8e1] text-[#b26a00] border-[#ffe0b2]',
  Dikonfirmasi: 'bg-[#e3f2fd] text-[#1565c0] border-[#bbdefb]',
  Berjalan: 'bg-[#e8f5e9] text-[#2e7d32] border-[#c8e6c9]',
  Selesai: 'bg-[#eceff1] text-[#455a64] border-[#cfd8dc]',
  Dibatalkan: 'bg-[#fdecea] text-[#c62828] border-[#ffcdd2]',
};

export function BookingStatusBadge({ status, className = '' }: { status: BookingStatus; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-[50%] border px-2.5 py-1 text-[11px] font-bold ${bookingStatusStyle[status]} ${className}`}>
      <span className="h-1.5 w-1.5 rounded-[50%] bg-current" /> {status}
    </span>
  );
}

const payStatusStyle: Record<PaymentStatus, string> = {
  'Menunggu Verifikasi': 'bg-[#fff8e1] text-[#b26a00] border-[#ffe0b2]',
  Valid: 'bg-[#e8f5e9] text-[#2e7d32] border-[#c8e6c9]',
  'Tidak Valid': 'bg-[#fdecea] text-[#c62828] border-[#ffcdd2]',
};

export function PaymentStatusBadge({ status, className = '' }: { status: PaymentStatus; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-[50%] border px-2.5 py-1 text-[11px] font-semibold ${payStatusStyle[status]} ${className}`}>
      <span className="h-1.5 w-1.5 rounded-[50%] bg-current" /> {status}
    </span>
  );
}

const verifyStyle: Record<VerificationStatus, string> = {
  Menunggu: 'bg-[#fff8e1] text-[#b26a00] border-[#ffe0b2]',
  'Perlu Perbaikan': 'bg-[#fff3e0] text-[#e65100] border-[#ffe0b2]',
  Disetujui: 'bg-[#e8f5e9] text-[#2e7d32] border-[#c8e6c9]',
  Ditolak: 'bg-[#fdecea] text-[#c62828] border-[#ffcdd2]',
};

export function VerificationBadge({ status, className = '' }: { status: VerificationStatus; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-[50%] border px-2.5 py-1 text-[11px] font-semibold ${verifyStyle[status]} ${className}`}>
      <span className="h-1.5 w-1.5 rounded-[50%] bg-current" /> {status}
    </span>
  );
}

export function Stars({ value = 5, size = 14 }: { value?: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-[3px] text-[#ffc107]" aria-label={`Rating ${value} dari 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Icon key={i} name="star" size={size} filled className={i <= value ? '' : 'text-[#dfe6ee]'} />
      ))}
    </span>
  );
}

export function InfoNote({ children, tone = 'info' }: { children: React.ReactNode; tone?: 'info' | 'warning' | 'danger' | 'success' }) {
  const tones = {
    info: 'bg-info-soft text-[#0b4f9c] border-[#cfe3ff]',
    warning: 'bg-[#fff8e1] text-[#8a5a00] border-[#ffe4a3]',
    danger: 'bg-danger-soft text-[#a3221a] border-[#f8c9c5]',
    success: 'bg-success-soft text-[#246b28] border-[#c8e6c9]',
  } as const;
  const icons = { info: 'info', warning: 'alert', danger: 'alert', success: 'check-circle' } as const;
  return (
    <div className={`flex items-start gap-2.5 rounded-[10px] border px-3.5 py-3 text-[13px] leading-relaxed ${tones[tone]}`}>
      <Icon name={icons[tone]} size={17} className="mt-0.5 shrink-0" />
      <div>{children}</div>
    </div>
  );
}

export function EmptyState({ title, text, action }: { title: string; text: string; action?: React.ReactNode }) {
  return (
    <div className="card-surface flex flex-col items-center justify-center px-6 py-14 text-center">
      <span className="grid h-14 w-14 place-items-center rounded-[50%] bg-sky text-brand-700">
        <Icon name="search" size={26} />
      </span>
      <h3 className="mt-4 text-[19px] font-bold text-ink">{title}</h3>
      <p className="mt-1 max-w-[420px] text-[14px] text-muted">{text}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function FieldLabel({ children, hint }: { children: React.ReactNode; hint?: string }) {
  return (
    <span className="mb-1.5 flex items-center justify-between gap-2">
      <span className="text-[11px] font-bold uppercase tracking-[.1em] text-muted">{children}</span>
      {hint && <span className="text-[11px] text-muted/80">{hint}</span>}
    </span>
  );
}

export const inputClass =
  'w-full rounded-[8px] border border-line bg-white px-3 py-[10px] text-[14px] text-ink placeholder:text-muted-soft transition focus:border-brand-700 focus:outline-none focus:ring-[3px] focus:ring-brand-700/15 disabled:bg-surface disabled:text-muted';

export const btnPrimary =
  'inline-flex items-center justify-center gap-2 rounded-[8px] bg-brand-700 px-4 py-2.5 text-[14px] font-semibold text-white transition hover:bg-brand-800 focus-ring disabled:cursor-not-allowed disabled:opacity-50';
export const btnOrange =
  'inline-flex items-center justify-center gap-2 rounded-[8px] bg-orange px-4 py-2.5 text-[14px] font-bold text-white sh-orange transition hover:bg-orange-strong focus-ring disabled:cursor-not-allowed disabled:opacity-50';
export const btnYellow =
  'inline-flex items-center justify-center gap-2 rounded-[8px] bg-warning px-4 py-2.5 text-[14px] font-bold text-black transition hover:brightness-95 focus-ring';
export const btnGreen =
  'inline-flex items-center justify-center gap-2 rounded-[8px] bg-wa px-4 py-2.5 text-[14px] font-semibold text-white transition hover:brightness-95 focus-ring';
export const btnOutline =
  'inline-flex items-center justify-center gap-2 rounded-[8px] border border-line bg-white px-4 py-2.5 text-[14px] font-semibold text-ink transition hover:border-brand-700 hover:text-brand-700 focus-ring';
