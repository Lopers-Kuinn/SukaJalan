-- Skema PostgreSQL untuk Suka Jalan RentCar (demo).
-- Demo statis memakai localStorage; skema ini menjadi acuan jika dipindah ke backend.
-- Jalankan di database kosong: psql -f docs/schema.sql lalu psql -f docs/seed.sql

begin;

create table users (
  id            text primary key,
  name          text not null,
  email         text not null unique,
  password_hash text not null,
  role          text not null check (role in ('admin', 'owner', 'customer')),
  created_at    timestamptz not null default now()
);

create table cars (
  id            integer primary key,
  name          text not null,
  category      text not null check (category in ('City Car', 'MPV', 'Minibus', 'SUV', 'Sedan')),
  year          smallint not null check (year between 1980 and 2100),
  seats         smallint not null check (seats > 0),
  transmission  text not null check (transmission in ('Manual', 'Automatic')),
  color         text not null,
  price_per_day numeric(12,2) not null check (price_per_day >= 0),
  status        text not null check (status in ('Tersedia', 'Dibooking', 'Disewa', 'Maintenance')),
  plate         text not null unique,
  odometer      integer not null default 0 check (odometer >= 0),
  fuel          smallint not null default 0 check (fuel between 0 and 100),
  art           smallint not null default 1
);

create table renters (
  id                  text primary key,
  name                text not null,
  email               text not null,
  phone               text not null,
  address             text not null default '',
  ktp_number          text not null,
  sim_number          text not null,
  doc_name            text,
  doc_size            integer check (doc_size is null or doc_size >= 0),
  doc_type            text,
  verification_status text not null default 'Menunggu'
                        check (verification_status in ('Menunggu', 'Perlu Perbaikan', 'Disetujui', 'Ditolak')),
  verification_note   text,
  created_at          timestamptz not null default now()
);

create table promos (
  id          text primary key,
  title       text not null,
  code        text not null unique,
  headline    text not null,
  description text not null default '',
  type        text not null check (type in ('percent', 'fixed')),
  value       numeric(12,2) not null check (value >= 0),
  min_spend   numeric(12,2) not null default 0 check (min_spend >= 0),
  expires     text not null,
  accent      text not null default '#1565c0',
  tint        text not null default '#e3f2fd'
);

create table corporates (
  id           text primary key,
  company      text not null,
  pic          text not null,
  phone        text not null,
  email        text not null,
  address      text not null default '',
  special_rate numeric(5,2) not null default 0 check (special_rate between 0 and 100)
);

create table corporate_invoices (
  id           text primary key,
  corporate_id text not null references corporates(id) on delete cascade,
  number       text not null unique,
  amount       numeric(12,2) not null check (amount >= 0),
  issued       date not null,
  due          date not null,
  paid_at      date,
  note         text not null default '',
  constraint invoice_due_after_issued check (due >= issued)
);

create table bookings (
  id                text primary key,
  code              text not null unique,
  car_id            integer not null references cars(id),
  renter_id         text not null references renters(id),
  corporate_id      text references corporates(id) on delete set null,
  customer_name     text not null,
  phone             text not null,
  email             text not null,
  start_date        date not null,
  end_date          date not null,
  start_time        time not null,
  end_time          time not null,
  rental_type       text not null check (rental_type in ('Lepas Kunci', 'Dengan Driver')),
  pickup            text not null default '',
  destination       text not null default '',
  notes             text,
  days              integer not null check (days > 0),
  daily_rate        numeric(12,2) not null check (daily_rate >= 0),
  driver_fee        numeric(12,2) not null default 0 check (driver_fee >= 0),
  subtotal          numeric(12,2) not null check (subtotal >= 0),
  promo_code        text references promos(code) on delete set null,
  discount          numeric(12,2) not null default 0 check (discount >= 0),
  total             numeric(12,2) not null check (total >= 0),
  dp_amount         numeric(12,2) not null check (dp_amount >= 0),
  commission_rate   numeric(5,2) not null default 10 check (commission_rate between 0 and 100),
  commission_amount numeric(12,2) not null default 0 check (commission_amount >= 0),
  status            text not null default 'Menunggu Pembayaran'
                      check (status in ('Menunggu Pembayaran', 'Dikonfirmasi', 'Berjalan', 'Selesai', 'Dibatalkan')),
  created_at        timestamptz not null default now(),
  constraint booking_date_order check (end_date >= start_date)
);

create table payments (
  id               text primary key,
  booking_id       text not null references bookings(id) on delete cascade,
  kind             text not null check (kind in ('DP', 'Pelunasan')),
  method           text not null check (method in ('Transfer Bank', 'QRIS')),
  amount           numeric(12,2) not null check (amount > 0),
  status           text not null default 'Menunggu Verifikasi'
                     check (status in ('Menunggu Verifikasi', 'Valid', 'Tidak Valid')),
  proof_name       text,
  proof_type       text,
  proof_size       integer check (proof_size is null or proof_size >= 0),
  rejection_reason text,
  created_at       timestamptz not null default now(),
  verified_at      timestamptz,
  constraint verified_requires_status check (verified_at is null or status in ('Valid', 'Tidak Valid'))
);

create table contracts (
  id              text primary key,
  booking_id      text not null unique references bookings(id) on delete cascade,
  status          text not null default 'Draft'
                    check (status in ('Draft', 'Serah Terima Selesai', 'Pengembalian Selesai')),
  odo_start       integer check (odo_start is null or odo_start >= 0),
  odo_end         integer check (odo_end is null or odo_end >= 0),
  fuel_start      smallint check (fuel_start is null or fuel_start between 0 and 100),
  fuel_end        smallint check (fuel_end is null or fuel_end between 0 and 100),
  checklist_start jsonb not null default '[]'::jsonb,
  checklist_end   jsonb not null default '[]'::jsonb,
  photos_start    text[] not null default '{}',
  photos_end      text[] not null default '{}',
  damage_note     text,
  deposit         numeric(12,2) not null default 0 check (deposit >= 0),
  checked_out_at  timestamptz,
  returned_at     timestamptz,
  return_note     text,
  constraint return_after_checkout check (returned_at is null or checked_out_at is null or returned_at >= checked_out_at),
  constraint return_status_consistency check (
    (status = 'Draft')
    or (status = 'Serah Terima Selesai' and checked_out_at is not null)
    or (status = 'Pengembalian Selesai' and checked_out_at is not null and returned_at is not null)
  )
);

create table reviews (
  id       text primary key,
  quote    text not null,
  name     text not null,
  role     text not null,
  initials text not null,
  color    text not null default '#1565c0'
);

create table audit_entries (
  id     text primary key,
  at     timestamptz not null default now(),
  actor  text not null,
  action text not null,
  entity text not null,
  detail text not null default ''
);

create index bookings_car_dates_idx on bookings (car_id, start_date, end_date);
create index bookings_renter_idx on bookings (renter_id);
create index payments_booking_idx on payments (booking_id);
create index payments_status_idx on payments (status);
create index invoices_due_idx on corporate_invoices (corporate_id, due);
create index audit_at_idx on audit_entries (at desc);

-- View bantu: ringkasan pembayaran per booking.
create view booking_payment_summary as
select
  b.id as booking_id,
  b.code,
  b.total,
  b.dp_amount,
  coalesce(sum(p.amount) filter (where p.status = 'Valid'), 0) as paid_total,
  coalesce(sum(p.amount) filter (where p.status = 'Menunggu Verifikasi'), 0) as pending_total,
  greatest(b.total - coalesce(sum(p.amount) filter (where p.status = 'Valid'), 0), 0) as outstanding
from bookings b
left join payments p on p.booking_id = b.id
group by b.id, b.code, b.total, b.dp_amount;

commit;
