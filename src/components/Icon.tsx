import React from 'react';

export type IconName =
  | 'star' | 'car' | 'users' | 'bus' | 'mountain' | 'sedan' | 'shield' | 'tag' | 'headset'
  | 'calendar' | 'check' | 'check-circle' | 'arrow-right' | 'arrow-left' | 'phone' | 'mail'
  | 'map-pin' | 'menu' | 'x' | 'whatsapp' | 'upload' | 'printer' | 'logout' | 'grid' | 'list'
  | 'wallet' | 'id-card' | 'handshake' | 'building' | 'history' | 'search' | 'filter' | 'clock'
  | 'fuel' | 'gauge' | 'settings' | 'plus' | 'alert' | 'download' | 'qr' | 'bank' | 'copy'
  | 'chevron-down' | 'chevron-right' | 'user' | 'lock' | 'eye' | 'trash' | 'refresh' | 'spark'
  | 'route' | 'key' | 'steering' | 'info' | 'external' | 'camera' | 'document' | 'chart'
  | 'folder' | 'palette' | 'login' | 'tag-off' | 'star-half' | 'target' | 'flag' | 'heart' | 'monitor';

const paths: Record<IconName, React.ReactNode> = {
  star: <path d="m12 3 2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-3-5.3 3 1.1-6L3.4 9.3l6-.8L12 3Z" />,
  car: <><path d="M5 17h14M6.5 17v2M17.5 17v2M3 13l1.6-5A2 2 0 0 1 6.5 6.6h11A2 2 0 0 1 19.4 8L21 13v4H3v-4Z" /><path d="M3 13h18M6.5 15.5h1M16.5 15.5h1" /></>,
  users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
  bus: <><path d="M4 17V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v11M4 12h16M8 17v2M16 17v2M7 8h10" /><circle cx="7" cy="14.5" r="0.6" /><circle cx="17" cy="14.5" r="0.6" /></>,
  mountain: <><path d="m3 20 6.5-12 4 7 2-3.5L21 20H3Z" /><circle cx="17.5" cy="6" r="2" /></>,
  sedan: <><path d="M3 16v-3l2-4h14l2 4v3M3 16h18M5 16v2M19 16v2M7 9.5h10M9 13h6" /><circle cx="7" cy="16" r="1.4" /><circle cx="17" cy="16" r="1.4" /></>,
  shield: <><path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6l-7-3Z" /><path d="m9 11.5 2 2 4-4.5" /></>,
  tag: <><path d="m20 13-7 7L4 11V4h7l9 9Z" /><circle cx="8.5" cy="8.5" r="1.2" /></>,
  headset: <><path d="M4 13a8 8 0 0 1 16 0M4 13v4a2 2 0 0 0 2 2h1v-6H6a2 2 0 0 0-2 2ZM20 13v4a2 2 0 0 1-2 2h-1v-6h1a2 2 0 0 1 2 2ZM14 21h2" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 17.5h.01M12 17.5h.01" /></>,
  check: <path d="m5 12 4.5 4.5L19 6.5" />,
  'check-circle': <><circle cx="12" cy="12" r="9" /><path d="m8 12 2.5 2.5L16 9" /></>,
  'arrow-right': <><path d="M4 12h16M14 6l6 6-6 6" /></>,
  'arrow-left': <><path d="M20 12H4M10 18l-6-6 6-6" /></>,
  phone: <path d="M5 3h3.5l1.5 4-2 1.5a12 12 0 0 0 5.5 5.5L15 12l4 1.5V17a2 2 0 0 1-2.2 2A16 16 0 0 1 3 5.2 2 2 0 0 1 5 3Z" />,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>,
  'map-pin': <><path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Z" /><circle cx="12" cy="10" r="2.5" /></>,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  x: <path d="M6 6l12 12M18 6 6 18" />,
  whatsapp: <><path d="M20 11.5a8 8 0 0 1-11.8 7L4 20l1.4-4.1A8 8 0 1 1 20 11.5Z" /><path d="M8.6 8.4c.3-.7.7-.7 1-.7h.6l.8 1.8-.8 1c.7 1.3 1.6 2.2 2.9 2.9l1-.8 1.8.8v.6c0 .3-.1.8-1 1.1-.8.3-2 .4-3.6-.4a8.4 8.4 0 0 1-3.5-3.5c-.8-1.6-.7-2.7-.4-3.5Z" /></>,
  upload: <><path d="M12 16V4M7 9l5-5 5 5" /><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" /></>,
  printer: <><path d="M7 8V3h10v5M7 17H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-3" /><rect x="7" y="14" width="10" height="7" rx="1" /><path d="M17 11h.01" /></>,
  logout: <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" /></>,
  grid: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
  list: <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />,
  wallet: <><path d="M4 6h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h12" /><path d="M16 12h4M16 12a2 2 0 1 0 0 4h4v-4" /></>,
  'id-card': <><rect x="3" y="5" width="18" height="14" rx="2" /><circle cx="9" cy="11" r="2" /><path d="M6 16c.5-1.5 1.5-2.2 3-2.2s2.5.7 3 2.2M15 10h3M15 14h3" /></>,
  handshake: <><path d="m4 12 4-4 3 3 2-2 3 3 4-4M2 13l4 4 3-1 3 2 3-2 3 1 4-4M11 9l2 2" /></>,
  building: <><rect x="4" y="3" width="16" height="18" rx="1" /><path d="M8 7h2M14 7h2M8 11h2M14 11h2M8 15h2M14 15h2M10 21v-3h4v3" /></>,
  history: <><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5M12 7v5l3 2" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
  filter: <path d="M3 5h18l-7 8v5l-4 2v-7L3 5Z" />,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.5 2" /></>,
  fuel: <><path d="M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M4 11h10M3 21h12" /><path d="m14 8 3 3v6a2 2 0 0 0 4 0V9l-3-3" /></>,
  gauge: <><path d="M4 18a8 8 0 1 1 16 0" /><path d="m12 14 4-4M5 18h14" /><circle cx="12" cy="15" r="1.5" /></>,
  settings: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  alert: <><path d="M12 3 2.5 20h19L12 3Z" /><path d="M12 9v5M12 17h.01" /></>,
  download: <><path d="M12 3v12M7 10l5 5 5-5" /><path d="M4 21h16" /></>,
  qr: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><path d="M14 14h3v3h-3zM20 14v3M14 20h3M20 20h1" /></>,
  bank: <><path d="M3 10 12 3l9 7M4 10h16M5 10v9M9 10v9M15 10v9M19 10v9M3 21h18" /></>,
  copy: <><rect x="9" y="9" width="12" height="12" rx="2" /><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" /></>,
  'chevron-down': <path d="m6 9 6 6 6-6" />,
  'chevron-right': <path d="m9 6 6 6-6 6" />,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6" /></>,
  lock: <><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3M12 15v2" /></>,
  eye: <><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" /><circle cx="12" cy="12" r="2.5" /></>,
  trash: <><path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6" /></>,
  refresh: <><path d="M21 12a9 9 0 1 1-3-6.7M21 3v6h-6" /></>,
  spark: <path d="m12 2 1.8 5.4L19 9.5l-5.2 2.1L12 17l-1.8-5.4L5 9.5l5.2-2.1L12 2ZM19 15l.9 2.6 2.6.9-2.6.9L19 22l-.9-2.6-2.6-.9 2.6-.9L19 15Z" />,
  route: <><circle cx="5" cy="6" r="2" /><circle cx="19" cy="18" r="2" /><path d="M7 6h7a3 3 0 0 1 0 6H9a3 3 0 0 0 0 6h8" /></>,
  key: <><circle cx="8" cy="15" r="4" /><path d="m11 12 9-9M17 6l3 3M14 9l3 3" /></>,
  steering: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="3" /><path d="M3.5 10h17M12 15v6M9.3 13.7 5 18M14.7 13.7 19 18" /></>,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v6M12 7h.01" /></>,
  external: <><path d="M14 4h6v6M20 4 10 14M9 5H5a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-4" /></>,
  camera: <><path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" /><circle cx="12" cy="13" r="3.5" /></>,
  document: <><path d="M6 2h8l5 5v15H6V2Z" /><path d="M14 2v6h6M9 13h7M9 17h7M9 9h2" /></>,
  chart: <><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></>,
  folder: <path d="M3 7a2 2 0 0 1 2-2h4l2 2.4h8a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" />,
  palette: <><path d="M12 3a9 9 0 1 0 0 18c1.7 0 2.4-1.1 2.4-2.1 0-.7-.3-1.2-.7-1.6-.4-.5-.6-.9-.6-1.4 0-1 .8-1.8 1.8-1.8H17a4 4 0 0 0 4-4c0-3.9-4-7.1-9-7.1Z" /><circle cx="7.5" cy="11" r="1" fill="currentColor" stroke="none" /><circle cx="10" cy="7.5" r="1" fill="currentColor" stroke="none" /><circle cx="14.5" cy="7.5" r="1" fill="currentColor" stroke="none" /></>,
  login: <><path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M10 16l4-4-4-4M14 12H4" /></>,
  'tag-off': <><path d="m20 13-7 7L4 11V4h7l9 9Z" /><path d="m9 9 4 4" /></>,
  'star-half': <path d="m12 3 2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-3-5.3 3 1.1-6L3.4 9.3l6-.8L12 3Z" />,
  target: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" /></>,
  flag: <><path d="M5 21V4M5 5h9l-1 3 1 3H5" /><path d="M14 5h5l-1 3 1 3h-5" /></>,
  heart: <path d="M12 20s-7-4.4-7-9.3A4.2 4.2 0 0 1 12 7.7a4.2 4.2 0 0 1 7 3c0 4.9-7 9.3-7 9.3Z" />,
  monitor: <><rect x="3" y="4" width="18" height="12" rx="1.5" /><path d="M9 20h6M12 16v4" /></>,
};

export function Icon({
  name,
  size = 20,
  className = '',
  strokeWidth = 1.8,
  filled = false,
}: {
  name: IconName;
  size?: number;
  className?: string;
  strokeWidth?: number;
  filled?: boolean;
}) {
  const solid = filled || name === 'star' || name === 'whatsapp';
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      fill={solid ? 'currentColor' : 'none'}
      stroke={solid ? 'none' : 'currentColor'}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}
