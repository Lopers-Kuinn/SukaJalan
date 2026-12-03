import React from 'react';
import type { Car } from '@/lib/types';

const palettes = [
  { sky: '#dbeafe', ground: '#bfd7f2', body: '#e8eef6', accent: '#90a4b8' },
  { sky: '#e0f2fe', ground: '#b9dcf5', body: '#f3f7fb', accent: '#7c93a8' },
  { sky: '#fde8e8', ground: '#f5c9c2', body: '#f7f2ee', accent: '#a1887f' },
  { sky: '#e8f5e9', ground: '#c3e1c6', body: '#eef5ee', accent: '#7d9b80' },
  { sky: '#ede7f6', ground: '#cfc1e8', body: '#f4f1f8', accent: '#8c7aa8' },
];

function CarSilhouette({ type, body, accent }: { type: Car['category']; body: string; accent: string }) {
  if (type === 'Minibus') {
    return (
      <g>
        <path d="M118 178h364c14 0 24 8 27 21l11 42H92l7-40c2-14 8-23 19-23Z" fill={body} />
        <path d="M130 188h96v52h-96zM238 188h104v52H238zM354 188h106v30c0 13-3 22-9 22H354z" fill="#2f4d6e" opacity=".8" />
        <path d="M118 178h364c14 0 24 8 27 21l3 12H110l3-10c2-14 8-23 19-23Z" fill={accent} opacity=".35" />
        <rect x="92" y="234" width="428" height="16" rx="8" fill={accent} opacity=".35" />
        <circle cx="164" cy="245" r="27" fill="#243342" />
        <circle cx="164" cy="245" r="12" fill="#9fb2c4" />
        <circle cx="448" cy="245" r="27" fill="#243342" />
        <circle cx="448" cy="245" r="12" fill="#9fb2c4" />
      </g>
    );
  }
  const isSuv = type === 'SUV';
  const roofY = isSuv ? 156 : 166;
  const cabinTop = isSuv ? 150 : 162;
  return (
    <g>
      <path
        d={`M96 236c4-18 14-28 32-31l58-9c24-28 52-42 88-43h46c30 0 55 14 73 43l52 9c20 4 29 14 31 31l2 20c1 11-6 18-17 18H111c-12 0-18-7-17-19l2-19Z`}
        fill={body}
      />
      <path
        d={`M195 194l18-25c15-20 34-30 58-31h39c22 0 41 10 55 31l15 25H195Z`}
        fill="#2f4d6e"
        opacity=".82"
      />
      <path d={`M203 189h109v-41c0-6-3-9-9-9h-30c-20 0-38 8-52 24l-18 26Z`} fill="#bcd7ee" opacity=".55" />
      <path d={`M326 189h93l-14-25c-10-14-27-21-47-21h-23c-6 0-9 3-9 9v37Z`} fill="#bcd7ee" opacity=".38" />
      <path d="M96 236h434l4 33H92l4-33Z" fill={accent} opacity=".2" />
      <path d="M92 266h442" stroke={accent} strokeWidth="2" opacity=".45" />
      <rect x="104" y="244" width="54" height="15" rx="7" fill="#ffe9a8" />
      <rect x="467" y="241" width="45" height="14" rx="7" fill="#ff8a65" />
      <circle cx="202" cy="272" r="34" fill="#243342" />
      <circle cx="202" cy="272" r="17" fill="#a7bacb" />
      <circle cx="202" cy="272" r="7" fill="#5c7488" />
      <circle cx="430" cy="272" r="34" fill="#243342" />
      <circle cx="430" cy="272" r="17" fill="#a7bacb" />
      <circle cx="430" cy="272" r="7" fill="#5c7488" />
      <path d="M134 206h48M472 204h24" stroke={accent} strokeWidth="3" strokeLinecap="round" opacity=".7" />
      <path d={isSuv ? 'M142 168h34M462 168h30' : 'M150 176h28M462 176h26'} stroke={accent} strokeWidth="5" strokeLinecap="round" opacity=".5" />
      <rect x="320" y="177" width="10" height="4" rx="2" fill={accent} opacity=".6" />
      <rect x="344" y="177" width="10" height="4" rx="2" fill={accent} opacity=".6" />
      <rect x="368" y="177" width="10" height="4" rx="2" fill={accent} opacity=".6" />
      <circle cx="121" cy="589" r="0" fill="transparent" />
    </g>
  );
}

export function CarArt({
  art = 1,
  category = 'MPV',
  className = '',
  compact = false,
}: {
  art?: number;
  category?: Car['category'];
  className?: string;
  compact?: boolean;
}) {
  const p = palettes[(art - 1) % palettes.length];
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ background: `linear-gradient(155deg, ${p.sky} 0%, ${p.ground} 100%)` }}>
      <div className="absolute inset-0 opacity-60" style={{ backgroundImage: 'radial-gradient(circle at 78% 18%, rgba(255,255,255,.9) 0 12%, transparent 12.5%)' }} />
      <div className="absolute -right-10 -top-14 h-44 w-44 rounded-full bg-white/35" />
      <div className="absolute -left-12 bottom-8 h-32 w-32 rounded-full bg-white/25" />
      <svg viewBox="0 0 600 330" className={`relative w-full ${compact ? 'h-auto' : 'h-full'}`} role="img" aria-label={`Ilustrasi ${category}`}>
        <defs>
          <linearGradient id={`body-${art}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity=".85" />
            <stop offset="1" stopColor={p.body} stopOpacity=".95" />
          </linearGradient>
        </defs>
        <ellipse cx="310" cy="296" rx="240" ry="22" fill="#24425f" opacity=".15" />
        <g transform="translate(8, 8) scale(.96)" style={{ fill: `url(#body-${art})` }}>
          <CarSilhouette type={category} body={`url(#body-${art})`} accent={p.accent} />
        </g>
      </svg>
      {!compact && (
        <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-white/85 px-3 py-1.5 text-[10px] font-semibold tracking-[.16em] text-[#3d5a75] uppercase shadow-soft backdrop-blur">
          <span className="h-1.5 w-1.5 rounded-full bg-[#43a047]" /> Armada terawat · siap jalan
        </div>
      )}
    </div>
  );
}

export function HeroArt({ className = '' }: { className?: string }) {
  return (
    <div className={`relative ${className}`}>
      <div className="absolute -left-4 top-8 z-20 hidden rounded-[14px] bg-white p-3 shadow-lift sm:block">
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-[#e8f5e9] text-[#2e7d32]">
            <IconCheck />
          </span>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[.12em] text-muted">Unit siap jalan</p>
            <p className="text-[15px] font-extrabold text-ink">42 dari 50 unit</p>
          </div>
        </div>
      </div>
      <div className="absolute -right-3 bottom-10 z-20 rounded-[14px] bg-white px-4 py-3 shadow-lift">
        <div className="flex items-center gap-1 text-[#ffb300]">
          {[0, 1, 2, 3, 4].map((i) => (
            <svg key={i} width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 2.5 2.9 6 6.6.9-4.8 4.6 1.2 6.5-5.9-3.2-5.9 3.2 1.2-6.5L2.5 9.4l6.6-.9 2.9-6Z" /></svg>
          ))}
        </div>
        <p className="mt-1 text-[20px] font-extrabold leading-none text-ink">4.9<span className="text-[12px] font-semibold text-muted">/5</span></p>
        <p className="text-[10px] font-semibold uppercase tracking-[.1em] text-muted">1.200+ ulasan</p>
      </div>
      <div className="relative overflow-hidden rounded-[24px] border border-white/20 bg-white/10 shadow-lift backdrop-blur-sm">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_10%,rgba(255,255,255,.35),transparent_45%)]" />
        <CarArt art={2} category="SUV" className="aspect-[1.22/1] w-full" compact />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0b3488]/70 to-transparent" />
        <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[.16em] text-white/65">Favorit minggu ini</p>
            <p className="text-[17px] font-extrabold text-white">Toyota Fortuner</p>
          </div>
          <span className="rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold text-brand-900">Mulai Rp 900rb</span>
        </div>
      </div>
    </div>
  );
}

function IconCheck() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m5 12 4.5 4.5L19 6.5" />
    </svg>
  );
}
