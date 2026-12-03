-- Seed dummy untuk skema docs/schema.sql.
-- Jalankan setelah schema.sql: psql -f docs/seed.sql
-- PERINGATAN: password di bawah hanya placeholder demo, bukan hash produksi.

begin;

-- Checklist awal/akhir standar (5 item, kondisi Baik).
create function pg_temp.good_checklist() returns jsonb
language sql immutable as $$
  select jsonb_agg(
           jsonb_build_object('label', label, 'condition', 'Baik', 'note', '')
           order by ord
         )
  from unnest(array['Bodi & Cat', 'Interior & AC', 'Ban & Roda', 'Perlengkapan', 'Surat & Dokumen'])
       with ordinality as t(label, ord)
$$;

insert into users (id, name, email, password_hash, role) values
  ('u1', 'Admin Operasional', 'admin@rentcar.test', 'demo:admin123', 'admin'),
  ('u2', 'Owner RentCar', 'owner@rentcar.test', 'demo:owner123', 'owner'),
  ('u3', 'Rudi Hartono', 'customer@rentcar.test', 'demo:customer123', 'customer');

insert into cars (id, name, category, year, seats, transmission, color, price_per_day, status, plate, odometer, fuel, art) values
  (1,  'Toyota Avanza',          'MPV',      2022, 7,  'Automatic', 'Putih',    350000,  'Tersedia',    'B 1024 RCR', 48210, 82, 1),
  (2,  'Toyota Innova Reborn',   'MPV',      2023, 7,  'Automatic', 'Silver',   600000,  'Tersedia',    'B 1188 RCR', 31750, 76, 2),
  (3,  'Honda Brio',             'City Car', 2022, 5,  'Automatic', 'Merah',    275000,  'Tersedia',    'B 2091 RCR', 39980, 90, 3),
  (4,  'Daihatsu Xenia',         'MPV',      2021, 7,  'Automatic', 'Silver',   325000,  'Tersedia',    'B 1877 RCR', 66020, 64, 4),
  (5,  'Mitsubishi Pajero Sport','SUV',      2023, 7,  'Automatic', 'Hitam',    950000,  'Maintenance', 'B 1665 RCR', 27440, 58, 5),
  (6,  'Toyota Fortuner',        'SUV',      2022, 5,  'Automatic', 'Putih',    900000,  'Tersedia',    'B 1442 RCR', 52110, 88, 6),
  (7,  'Toyota Hiace Commuter',  'Minibus',  2022, 15, 'Manual',    'Putih',    1200000, 'Tersedia',    'B 7112 RCR', 88540, 71, 7),
  (8,  'Suzuki Ertiga',          'MPV',      2023, 5,  'Manual',    'Abu-abu',  325000,  'Tersedia',    'B 1308 RCR', 22180, 74, 8),
  (9,  'Honda Civic',            'Sedan',    2022, 5,  'Manual',    'Putih',    750000,  'Disewa',      'B 1010 RCR', 34120, 45, 9),
  (10, 'Nissan Livina',          'MPV',      2021, 5,  'Manual',    'Silver',   310000,  'Dibooking',   'B 1201 RCR', 71260, 67, 10);

insert into renters (id, name, email, phone, address, ktp_number, sim_number, doc_name, doc_size, doc_type, verification_status, verification_note, created_at) values
  ('r1', 'Rudi Hartono',   'rudi.hartono@example.test',  '0812-3456-7801', 'Jl. Tebet Barat IV No. 18, Jakarta Selatan',        '3174••••••••0001', 'SIM A •••• 2101', 'ktp-sim-rudi.pdf',         842000, 'application/pdf', 'Disetujui',       'Dokumen jelas dan sesuai data pemesan.',                        '2026-11-28 09:20:00+07'),
  ('r2', 'Sinta Maharani', 'sinta.m@example.test',        '0813-2211-8890', 'Jl. Kemang Selatan No. 7, Jakarta Selatan',         '3174••••••••0002', 'SIM A •••• 3388', 'identitas-sinta.jpg',      1210000, 'image/jpeg',    'Disetujui',       'Terverifikasi oleh admin operasional.',                         '2026-11-24 14:05:00+07'),
  ('r3', 'Budi Santoso',   'budi.santoso@example.test',  '0857-8890-1122', 'Jl. Kelapa Gading Boulevard No. 21, Jakarta Utara', '3172••••••••0003', 'SIM A •••• 4410', 'ktp-budi.png',              640000, 'image/png',     'Menunggu',        null,                                                            '2026-12-01 11:10:00+07'),
  ('r4', 'Maya Putri',     'maya.putri@example.test',    '0821-3344-7788', 'Jl. Bintaro Utama 3A No. 12, Tangerang Selatan',    '3674••••••••0004', 'SIM A •••• 5572', 'sim-maya-terpotong.jpg',   1560000, 'image/jpeg',    'Perlu Perbaikan', 'Foto SIM terpotong. Mohon unggah ulang seluruh halaman SIM.',  '2026-12-02 08:40:00+07'),
  ('r5', 'Andi Wijaya',    'andi.wijaya@example.test',   '0818-7766-5544', 'Jl. Cempaka Putih Tengah No. 5, Jakarta Pusat',     '3171••••••••0005', 'SIM A •••• 6621', 'ktp-andi.pdf',              420000, 'application/pdf', 'Ditolak',         'Nama pada KTP tidak sesuai dengan nama pemesan.',              '2026-11-30 16:25:00+07'),
  ('r6', 'Dewi Lestari',   'dewi.lestari@example.test',  '0896-1122-3344', 'Jl. Pahlawan No. 44, Depok',                        '3276••••••••0006', 'SIM A •••• 7099', 'ktp-sim-dewi.jpg',          980000, 'image/jpeg',    'Disetujui',       'Dokumen lengkap.',                                              '2026-11-18 10:00:00+07');

insert into promos (id, title, code, headline, description, type, value, min_spend, expires, accent, tint) values
  ('pr1', 'Weekend Spesial',            'WEEKEND',  '10% OFF',          'Diskon akhir pekan untuk semua unit MPV dan City Car.',              'percent', 10,     0,       '31 Des 2026', '#fb8c00', '#fff3e0'),
  ('pr2', 'Promo Nataru 2026',          'NATARU',   'Rp 200.000 OFF',   'Potongan langsung Rp 200.000 untuk periode Natal & Tahun Baru.',     'fixed',   200000, 1000000, '5 Jan 2027',  '#198754', '#e8f5e9'),
  ('pr3', 'Corporate Discount',         'CORP20',   '20% OFF',          'Khusus pelanggan corporate dengan minimal transaksi Rp 5 juta.',     'percent', 20,     5000000, '31 Des 2026', '#1565c0', '#e3f2fd'),
  ('pr4', 'Long Rental 7+ Hari',        'LONG7',    '15% OFF',          'Diskon 15% untuk sewa 7 hari atau lebih, unit pilihan.',             'percent', 15,     0,       '30 Jun 2027', '#6f42c1', '#f3eafb'),
  ('pr5', 'Diskon 10% Pelanggan Baru',  'NEWUSER10','10% OFF',          'Untuk customer yang baru pertama kali menyewa di RentCar.',          'percent', 10,     0,       '31 Des 2026', '#d63384', '#fdeaf3');

insert into corporates (id, company, pic, phone, email, address, special_rate) values
  ('c1', 'PT Nusantara Sinergi',     'Hendra Kusuma',    '021-5566-7788', 'finance@nusantara-sinergi.example.test', 'Menara Sentraya Lt. 18, Jl. Iskandarsyah Raya No. 1, Jakarta Selatan', 10),
  ('c2', 'CV Karya Abadi',           'Lestari Wulandari','022-4455-1122', 'admin@karyaabadi.example.test',          'Jl. Soekarno Hatta No. 210, Bandung',                                 7),
  ('c3', 'PT Trans Logistik Prima',  'Bayu Anggara',     '031-8899-0011', 'ap@translogistik.example.test',          'Jl. Raya Darmo No. 88, Surabaya',                                     12);

insert into corporate_invoices (id, corporate_id, number, amount, issued, due, paid_at, note) values
  ('ci1', 'c1', 'INV-C-2026-011',  7500000, '2026-11-01', '2026-11-20', null,         'Sewa 5 unit MPV — kegiatan gathering regional'),
  ('ci2', 'c1', 'INV-C-2026-014',  4200000, '2026-12-01', '2026-12-20', null,         'Sewa 2 unit Fortuner — kunjungan klien'),
  ('ci3', 'c2', 'INV-C-2026-012',  4200000, '2026-12-01', '2026-12-15', null,         'Sewa Hiace — acara keluarga besar'),
  ('ci4', 'c3', 'INV-C-2026-009', 12000000, '2026-10-10', '2026-11-10', '2026-11-08', 'Kontrak bulanan 4 unit operasional');

insert into bookings (id, code, car_id, renter_id, corporate_id, customer_name, phone, email, start_date, end_date, start_time, end_time, rental_type, pickup, destination, notes, days, daily_rate, driver_fee, subtotal, promo_code, discount, total, dp_amount, commission_rate, commission_amount, status, created_at) values
  ('b1', 'SRC-2026-001', 6,  'r1', null, 'Rudi Hartono',   '0812-3456-7801', 'rudi.hartono@example.test',  '2026-12-05', '2026-12-07', '09:00', '17:00', 'Dengan Driver', 'Kantor RentCar — Kebon Sirih', 'Bandung City Tour',            'Minta driver yang sudah berpengalaman rute Bandung.', 2, 900000,  300000, 2100000, 'WEEKEND',   210000, 1890000, 567000,  10, 189000, 'Dikonfirmasi',        '2026-12-01 09:12:00+07'),
  ('b2', 'SRC-2026-002', 9,  'r2', null, 'Sinta Maharani', '0813-2211-8890', 'sinta.m@example.test',       '2026-11-28', '2026-12-04', '08:00', '20:00', 'Lepas Kunci',   'Kantor RentCar — Kebon Sirih', 'Jakarta — Semarang — Solo',    'Perjalanan dinas, kembali ke Jakarta.',                6, 750000,  0,      4500000, null,        0,      4500000, 1350000, 10, 450000, 'Berjalan',            '2026-11-24 15:00:00+07'),
  ('b3', 'SRC-2026-003', 7,  'r3', null, 'Budi Santoso',   '0857-8890-1122', 'budi.santoso@example.test',  '2026-12-10', '2026-12-12', '06:00', '22:00', 'Dengan Driver', 'Jl. Kelapa Gading Boulevard No. 21', 'Yogyakarta — Solo',      'Rombongan keluarga 12 orang.',                         2, 1200000, 300000, 2700000, null,        0,      2700000, 810000,  10, 270000, 'Menunggu Pembayaran', '2026-12-01 11:20:00+07'),
  ('b4', 'SRC-2026-004', 10, 'r4', null, 'Maya Putri',     '0821-3344-7788', 'maya.putri@example.test',    '2026-12-04', '2026-12-06', '10:00', '18:00', 'Lepas Kunci',   'Kantor RentCar — Kebon Sirih', 'Bintaro — Bogor',              '',                                                     2, 310000,  0,      620000,  'NEWUSER10', 62000,  558000,  167400,  10, 55800,  'Dikonfirmasi',        '2026-12-02 09:00:00+07'),
  ('b5', 'SRC-2026-005', 5,  'r5', null, 'Andi Wijaya',    '0818-7766-5544', 'andi.wijaya@example.test',   '2026-12-15', '2026-12-18', '07:00', '20:00', 'Lepas Kunci',   'Kantor RentCar — Kebon Sirih', 'Jakarta — Sukabumi',           '',                                                     3, 950000,  0,      2850000, null,        0,      2850000, 855000,  10, 285000, 'Menunggu Pembayaran', '2026-12-03 07:45:00+07'),
  ('b6', 'SRC-2026-006', 3,  'r6', null, 'Dewi Lestari',   '0896-1122-3344', 'dewi.lestari@example.test',  '2026-11-20', '2026-11-22', '09:00', '17:00', 'Lepas Kunci',   'Kantor RentCar — Kebon Sirih', 'Jakarta — Bandung',            '',                                                     2, 275000,  0,      550000,  null,        0,      550000,  165000,  10, 55000,  'Selesai',             '2026-11-18 10:10:00+07');

insert into payments (id, booking_id, kind, method, amount, status, proof_name, proof_type, proof_size, rejection_reason, created_at, verified_at) values
  ('p1', 'b1', 'DP',        'Transfer Bank', 567000,  'Valid',               'bukti-dp-rudi.jpg',        'image/jpeg', 510000,  null, '2026-12-01 09:30:00+07', '2026-12-01 10:05:00+07'),
  ('p2', 'b2', 'DP',        'Transfer Bank', 1350000, 'Valid',               'transfer-dp-sinta.jpg',    'image/jpeg', 432000,  null, '2026-11-24 15:20:00+07', '2026-11-24 16:00:00+07'),
  ('p3', 'b2', 'Pelunasan', 'QRIS',          3150000, 'Valid',               'qris-pelunasan.txt',       'text/plain', 1200,    null, '2026-11-27 10:00:00+07', '2026-11-27 10:15:00+07'),
  ('p4', 'b3', 'DP',        'QRIS',          810000,  'Menunggu Verifikasi', 'qris-budi.png',            'image/png',  87000,   null, '2026-12-02 19:04:00+07', null),
  ('p5', 'b4', 'DP',        'Transfer Bank', 167400,  'Valid',               'bukti-transfer-maya.jpg',  'image/jpeg', 345000,  null, '2026-12-02 09:20:00+07', '2026-12-02 11:10:00+07'),
  ('p6', 'b6', 'DP',        'Transfer Bank', 165000,  'Valid',               'dp-dewi.jpg',              'image/jpeg', 260000,  null, '2026-11-18 10:40:00+07', '2026-11-18 11:15:00+07'),
  ('p7', 'b6', 'Pelunasan', 'Transfer Bank', 385000,  'Valid',               'pelunasan-dewi.jpg',       'image/jpeg', 240000,  null, '2026-11-21 16:30:00+07', '2026-11-21 17:00:00+07');

insert into contracts (id, booking_id, status, odo_start, odo_end, fuel_start, fuel_end, checklist_start, checklist_end, photos_start, photos_end, damage_note, deposit, checked_out_at, returned_at, return_note) values
  ('ct1', 'b1', 'Draft', null, null, null, null, pg_temp.good_checklist(), pg_temp.good_checklist(), '{}', '{}', null, 500000, null, null, null),
  ('ct2', 'b2', 'Serah Terima Selesai', 33820, null, 88, null, pg_temp.good_checklist(), pg_temp.good_checklist(), array['depan-awal.jpg', 'interior-awal.jpg', 'odometer-awal.jpg'], '{}', null, 1000000, '2026-11-28 08:05:00+07', null, null),
  ('ct3', 'b3', 'Draft', null, null, null, null, pg_temp.good_checklist(), pg_temp.good_checklist(), '{}', '{}', null, 750000, null, null, null),
  ('ct4', 'b4', 'Draft', null, null, null, null, pg_temp.good_checklist(), pg_temp.good_checklist(), '{}', '{}', null, 500000, null, null, null),
  ('ct5', 'b5', 'Draft', null, null, null, null, pg_temp.good_checklist(), pg_temp.good_checklist(), '{}', '{}', null, 1000000, null, null, null),
  ('ct6', 'b6', 'Pengembalian Selesai', 39240, 39980, 90, 64, pg_temp.good_checklist(), pg_temp.good_checklist(), array['brio-depan.jpg', 'brio-interior.jpg'], array['brio-depan-kembali.jpg', 'brio-odo-kembali.jpg'], null, 500000, '2026-11-20 09:05:00+07', '2026-11-22 17:20:00+07', 'Bersih, tidak ada kerusakan. Selisih BBM 26% ditagihkan Rp 65.000.');

insert into reviews (id, quote, name, role, initials, color) values
  ('rv1', 'Pelayanannya cepat, mobilnya bersih dan nyaman. Saya sudah 3 kali sewa dan selalu puas!', 'Budi Santoso', 'Pengusaha',      'BS', '#1565c0'),
  ('rv2', 'Proses booking online mudah banget. Driver ramah, mobil terawat. Recommended!',           'Siti Rahayu',  'Manager HRD',    'SR', '#2e7d32'),
  ('rv3', 'Harga kompetitif, armada lengkap. Next time pasti sewa lagi untuk acara keluarga.',       'Andi Wijaya',  'Wiraswasta',     'AW', '#ef6c00'),
  ('rv4', 'Bisa booking lewat WhatsApp, cepet banget responnya. Mobilnya wangi dan AC dingin.',      'Maya Putri',   'Marketing',      'MP', '#ad1457'),
  ('rv5', 'Ideal untuk trip ke luar kota. Drivernya paham jalan, tarif transparan, tidak ada biaya tersembunyi.', 'Rizky Pratama', 'Dosen', 'RP', '#6a1b9a'),
  ('rv6', 'Sewa weekend selalu ke sini. Sistemnya profesional, dokumen kontrak lengkap.',            'Dewi Lestari', 'Karyawan Swasta', 'DL', '#00838f');

insert into audit_entries (id, at, actor, action, entity, detail) values
  ('a1', '2026-12-03 07:45:00+07', 'Sistem',             'Booking dibuat',              'SRC-2026-005', 'Booking baru untuk Mitsubishi Pajero Sport dari Andi Wijaya.'),
  ('a2', '2026-12-02 19:04:00+07', 'Budi Santoso',       'Bukti pembayaran diunggah',   'SRC-2026-003', 'DP Rp 810.000 via QRIS menunggu verifikasi admin.'),
  ('a3', '2026-12-02 11:10:00+07', 'Admin Operasional',  'Pembayaran diverifikasi',     'SRC-2026-004', 'DP Rp 167.400 dinyatakan valid.'),
  ('a4', '2026-12-02 08:40:00+07', 'Admin Operasional',  'Verifikasi penyewa',          'Maya Putri',   'Dokumen perlu perbaikan: foto SIM terpotong.'),
  ('a5', '2026-12-01 10:05:00+07', 'Admin Operasional',  'Pembayaran diverifikasi',     'SRC-2026-001', 'DP Rp 567.000 dinyatakan valid.'),
  ('a6', '2026-12-01 09:12:00+07', 'Sistem',             'Booking dibuat',              'SRC-2026-001', 'Booking Toyota Fortuner dengan driver untuk Rudi Hartono.'),
  ('a7', '2026-11-28 08:05:00+07', 'Admin Operasional',  'Serah terima selesai',        'SRC-2026-002', 'Unit Honda Civic diserahkan. Odometer 33.820 km, BBM 88%.'),
  ('a8', '2026-11-22 17:20:00+07', 'Admin Operasional',  'Pengembalian selesai',        'SRC-2026-006', 'Unit Honda Brio kembali, odometer 39.980 km, BBM 64%.');

commit;
