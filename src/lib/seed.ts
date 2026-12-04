import type { AppState, AuditEntry, Booking, Car, ChecklistItem, Contract, Corporate, Promo, Renter, Review } from './types';

/** Tanggal relatif supaya data uji selalu relevan saat demo dijalankan. */
const iso = (offsetDays: number): string => {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

const stamp = (offsetDays: number): string => {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date.toISOString();
};

/**
 * Armada CV. Suka Jalan Indonesia — Samarinda.
 * Harga, status, dan kategori mengikuti katalog publik yang diukur dari situs referensi.
 */
const cars: Car[] = [
  { id: 1, name: 'Toyota Avanza', category: 'MPV', year: 2022, seats: 7, transmission: 'Automatic', color: 'Putih', pricePerDay: 350000, status: 'Tersedia', plate: 'KT 1024 SJ', odometer: 48210, fuel: 82, art: 1 },
  { id: 2, name: 'Toyota Innova Reborn', category: 'MPV', year: 2023, seats: 7, transmission: 'Automatic', color: 'Silver', pricePerDay: 600000, status: 'Dibooking', plate: 'KT 1188 SJ', odometer: 31750, fuel: 76, art: 2 },
  { id: 3, name: 'Honda Brio', category: 'City Car', year: 2022, seats: 5, transmission: 'Automatic', color: 'Merah', pricePerDay: 275000, status: 'Tersedia', plate: 'KT 2091 SJ', odometer: 39980, fuel: 90, art: 3 },
  { id: 4, name: 'Daihatsu Xenia', category: 'MPV', year: 2021, seats: 7, transmission: 'Automatic', color: 'Silver', pricePerDay: 325000, status: 'Tersedia', plate: 'KT 1877 SJ', odometer: 66020, fuel: 64, art: 4 },
  { id: 5, name: 'Mitsubishi Pajero Sport', category: 'SUV', year: 2023, seats: 7, transmission: 'Automatic', color: 'Hitam', pricePerDay: 950000, status: 'Maintenance', plate: 'KT 1665 SJ', odometer: 27440, fuel: 58, art: 5 },
  { id: 6, name: 'Toyota Fortuner', category: 'SUV', year: 2022, seats: 5, transmission: 'Automatic', color: 'Putih', pricePerDay: 900000, status: 'Dibooking', plate: 'KT 1442 SJ', odometer: 52110, fuel: 88, art: 6 },
  { id: 7, name: 'Toyota Hiace Commuter', category: 'Minibus', year: 2022, seats: 15, transmission: 'Manual', color: 'Putih', pricePerDay: 1200000, status: 'Tersedia', plate: 'KT 7112 SJ', odometer: 88540, fuel: 71, art: 7 },
  { id: 8, name: 'Suzuki Ertiga', category: 'MPV', year: 2023, seats: 5, transmission: 'Manual', color: 'Abu-abu', pricePerDay: 325000, status: 'Tersedia', plate: 'KT 1308 SJ', odometer: 22180, fuel: 74, art: 8 },
  { id: 9, name: 'Honda Civic', category: 'Sedan', year: 2022, seats: 5, transmission: 'Manual', color: 'Putih', pricePerDay: 750000, status: 'Disewa', plate: 'KT 1010 SJ', odometer: 34120, fuel: 45, art: 9 },
  { id: 10, name: 'Nissan Livina', category: 'MPV', year: 2021, seats: 5, transmission: 'Manual', color: 'Silver', pricePerDay: 310000, status: 'Dibooking', plate: 'KT 1201 SJ', odometer: 71260, fuel: 67, art: 10 },
];

const checklistLabels = ['Bodi & Cat', 'Interior & AC', 'Ban & Roda', 'Perlengkapan', 'Surat & Dokumen'];
const goodChecklist = (): ChecklistItem[] => checklistLabels.map((label) => ({ label, condition: 'Baik', note: '' }));

const baseContract = (overrides: Partial<Contract> = {}): Contract => ({
  status: 'Draft',
  odoStart: undefined,
  odoEnd: undefined,
  fuelStart: undefined,
  fuelEnd: undefined,
  checklistStart: goodChecklist(),
  checklistEnd: goodChecklist(),
  photosStart: [],
  photosEnd: [],
  damageNote: '',
  deposit: 500000,
  ...overrides,
});

/**
 * Data penyewa fiktif untuk UAT EPD 2:
 * - Penyewa A (Rudi Hartono) disetujui, unit tersedia.
 * - Penyewa B (Sinta Maharani) disetujui, punya rental aktif.
 * - Tiga pengajuan tambahan mewakili Menunggu, Perlu Perbaikan, dan Ditolak.
 */
const renters: Renter[] = [
  { id: 'r1', name: 'Rudi Hartono', email: 'rudi.hartono@example.test', phone: '0812-3456-7801', address: 'Jl. Diponegoro No. 22, Samarinda, Kalimantan Timur', ktpNumber: '6472••••••••0001', simNumber: 'SIM A •••• 2101', docName: 'ktp-sim-rudi.pdf', docSize: 842000, docType: 'application/pdf', verificationStatus: 'Disetujui', verificationNote: 'Dokumen jelas dan sesuai data pemesan.', createdAt: stamp(-9) },
  { id: 'r2', name: 'Sinta Maharani', email: 'sinta.m@example.test', phone: '0813-2211-8890', address: 'Jl. Gajah Mada No. 7, Samarinda, Kalimantan Timur', ktpNumber: '6472••••••••0002', simNumber: 'SIM A •••• 3388', docName: 'identitas-sinta.jpg', docSize: 1210000, docType: 'image/jpeg', verificationStatus: 'Disetujui', verificationNote: 'Terverifikasi oleh admin operasional.', createdAt: stamp(-13) },
  { id: 'r3', name: 'Budi Santoso', email: 'budi.santoso@example.test', phone: '0857-8890-1122', address: 'Jl. Mulawarman No. 21, Samarinda, Kalimantan Timur', ktpNumber: '6472••••••••0003', simNumber: 'SIM A •••• 4410', docName: 'ktp-budi.png', docSize: 640000, docType: 'image/png', verificationStatus: 'Menunggu', createdAt: stamp(-6) },
  { id: 'r4', name: 'Maya Putri', email: 'maya.putri@example.test', phone: '0821-3344-7788', address: 'Jl. Pahlawan No. 12, Balikpapan, Kalimantan Timur', ktpNumber: '6471••••••••0004', simNumber: 'SIM A •••• 5572', docName: 'sim-maya-terpotong.jpg', docSize: 1560000, docType: 'image/jpeg', verificationStatus: 'Perlu Perbaikan', verificationNote: 'Foto SIM terpotong. Mohon unggah ulang seluruh halaman SIM.', createdAt: stamp(-5) },
  { id: 'r5', name: 'Andi Wijaya', email: 'andi.wijaya@example.test', phone: '0818-7766-5544', address: 'Jl. Cempaka No. 5, Samarinda, Kalimantan Timur', ktpNumber: '6472••••••••0005', simNumber: 'SIM A •••• 6621', docName: 'ktp-andi.pdf', docSize: 420000, docType: 'application/pdf', verificationStatus: 'Ditolak', verificationNote: 'Nama pada KTP tidak sesuai dengan nama pemesan.', createdAt: stamp(-7) },
  { id: 'r6', name: 'Dewi Lestari', email: 'dewi.lestari@example.test', phone: '0896-1122-3344', address: 'Jl. KH Ahmad Dahlan No. 44, Samarinda, Kalimantan Timur', ktpNumber: '6472••••••••0006', simNumber: 'SIM A •••• 7099', docName: 'ktp-sim-dewi.jpg', docSize: 980000, docType: 'image/jpeg', verificationStatus: 'Disetujui', verificationNote: 'Dokumen lengkap.', createdAt: stamp(-20) },
];

const bookings: Booking[] = [
  {
    id: 'b1', code: 'SJL-2026-001', carId: 6, renterId: 'r1', customerName: 'Rudi Hartono', phone: '0812-3456-7801', email: 'rudi.hartono@example.test',
    startDate: iso(2), endDate: iso(4), startTime: '09:00', endTime: '17:00', rentalType: 'Dengan Driver', service: 'Rental Dengan Driver', pickup: 'Kantor Suka Jalan — Samarinda', destination: 'Samarinda — Balikpapan — Bontang',
    notes: 'Minta driver yang sudah berpengalaman rute Balikpapan–Bontang.', days: 2, dailyRate: 900000, driverFee: 300000, subtotal: 2100000, promoCode: 'WEEKEND', discount: 210000, total: 1890000, dpAmount: 567000, commissionRate: 10, commissionAmount: 189000, status: 'Dikonfirmasi', createdAt: stamp(-3),
    payments: [{ id: 'p1', kind: 'DP', method: 'Transfer Bank', amount: 567000, status: 'Valid', proofName: 'bukti-dp-rudi.jpg', proofType: 'image/jpeg', proofSize: 510000, createdAt: stamp(-3), verifiedAt: stamp(-3) }],
    contract: baseContract({ deposit: 500000 }),
  },
  {
    id: 'b2', code: 'SJL-2026-002', carId: 9, renterId: 'r2', customerName: 'Sinta Maharani', phone: '0813-2211-8890', email: 'sinta.m@example.test',
    startDate: iso(-6), endDate: iso(0), startTime: '08:00', endTime: '20:00', rentalType: 'Lepas Kunci', service: 'Rental Lepas Kunci', pickup: 'Kantor Suka Jalan — Samarinda', destination: 'Samarinda — Balikpapan — Tenggarong',
    notes: 'Perjalanan dinas, kembali ke Samarinda.', days: 6, dailyRate: 750000, driverFee: 0, subtotal: 4500000, promoCode: undefined, discount: 0, total: 4500000, dpAmount: 1350000, commissionRate: 10, commissionAmount: 450000, status: 'Berjalan', createdAt: stamp(-12),
    payments: [
      { id: 'p2', kind: 'DP', method: 'Transfer Bank', amount: 1350000, status: 'Valid', proofName: 'transfer-dp-sinta.jpg', proofType: 'image/jpeg', proofSize: 432000, createdAt: stamp(-12), verifiedAt: stamp(-12) },
      { id: 'p3', kind: 'Pelunasan', method: 'QRIS', amount: 3150000, status: 'Valid', proofName: 'qris-pelunasan.txt', proofType: 'text/plain', proofSize: 1200, createdAt: stamp(-9), verifiedAt: stamp(-9) },
      { id: 'p3b', kind: 'Deposit', method: 'Transfer Bank', amount: 1000000, status: 'Valid', proofName: 'deposit-sinta.jpg', proofType: 'image/jpeg', proofSize: 388000, createdAt: stamp(-9), verifiedAt: stamp(-9) },
    ],
    contract: baseContract({ status: 'Serah Terima Selesai', odoStart: 33820, fuelStart: 88, photosStart: ['depan-awal.jpg', 'interior-awal.jpg', 'odometer-awal.jpg'], deposit: 1000000, checkedOutAt: stamp(-6) }),
  },
  {
    id: 'b3', code: 'SJL-2026-003', carId: 7, renterId: 'r3', customerName: 'Budi Santoso', phone: '0857-8890-1122', email: 'budi.santoso@example.test',
    startDate: iso(6), endDate: iso(8), startTime: '06:00', endTime: '22:00', rentalType: 'Dengan Driver', service: 'Corporate Transport', pickup: 'Jl. Mulawarman No. 21, Samarinda', destination: 'Samarinda — Sangatta — Samarinda',
    notes: 'Rombongan keluarga 12 orang.', days: 2, dailyRate: 1200000, driverFee: 300000, subtotal: 2700000, promoCode: undefined, discount: 0, total: 2700000, dpAmount: 810000, commissionRate: 10, commissionAmount: 270000, status: 'Menunggu Pembayaran', createdAt: stamp(-3),
    payments: [{ id: 'p4', kind: 'DP', method: 'QRIS', amount: 810000, status: 'Menunggu Verifikasi', proofName: 'qris-budi.png', proofType: 'image/png', proofSize: 87000, createdAt: stamp(-1) }],
    contract: baseContract({ deposit: 750000 }),
  },
  {
    id: 'b4', code: 'SJL-2026-004', carId: 10, renterId: 'r4', customerName: 'Maya Putri', phone: '0821-3344-7788', email: 'maya.putri@example.test',
    startDate: iso(1), endDate: iso(3), startTime: '10:00', endTime: '18:00', rentalType: 'Lepas Kunci', service: 'Rental Lepas Kunci', pickup: 'Kantor Suka Jalan — Samarinda', destination: 'Samarinda — Bontang',
    notes: '', days: 2, dailyRate: 310000, driverFee: 0, subtotal: 620000, promoCode: 'NEWUSER10', discount: 62000, total: 558000, dpAmount: 167400, commissionRate: 10, commissionAmount: 55800, status: 'Dikonfirmasi', createdAt: stamp(-2),
    payments: [{ id: 'p5', kind: 'DP', method: 'Transfer Bank', amount: 167400, status: 'Valid', proofName: 'bukti-transfer-maya.jpg', proofType: 'image/jpeg', proofSize: 345000, createdAt: stamp(-2), verifiedAt: stamp(-2) }],
    contract: baseContract({ deposit: 500000 }),
  },
  {
    id: 'b5', code: 'SJL-2026-005', carId: 2, renterId: 'r5', customerName: 'Andi Wijaya', phone: '0818-7766-5544', email: 'andi.wijaya@example.test',
    startDate: iso(11), endDate: iso(14), startTime: '07:00', endTime: '20:00', rentalType: 'Lepas Kunci', service: 'Rental Lepas Kunci', pickup: 'Kantor Suka Jalan — Samarinda', destination: 'Samarinda — Balikpapan',
    notes: '', days: 3, dailyRate: 600000, driverFee: 0, subtotal: 1800000, promoCode: undefined, discount: 0, total: 1800000, dpAmount: 540000, commissionRate: 10, commissionAmount: 180000, status: 'Menunggu Pembayaran', createdAt: stamp(-1),
    payments: [], contract: baseContract({ deposit: 500000 }),
  },
  {
    id: 'b6', code: 'SJL-2026-006', carId: 3, renterId: 'r6', customerName: 'Dewi Lestari', phone: '0896-1122-3344', email: 'dewi.lestari@example.test',
    startDate: iso(-14), endDate: iso(-12), startTime: '09:00', endTime: '17:00', rentalType: 'Lepas Kunci', service: 'Rental Lepas Kunci', pickup: 'Kantor Suka Jalan — Samarinda', destination: 'Samarinda — Balikpapan',
    notes: '', days: 2, dailyRate: 275000, driverFee: 0, subtotal: 550000, promoCode: undefined, discount: 0, total: 550000, dpAmount: 165000, commissionRate: 10, commissionAmount: 55000, status: 'Selesai', createdAt: stamp(-16),
    payments: [
      { id: 'p6', kind: 'DP', method: 'Transfer Bank', amount: 165000, status: 'Valid', proofName: 'dp-dewi.jpg', proofType: 'image/jpeg', proofSize: 260000, createdAt: stamp(-16), verifiedAt: stamp(-16) },
      { id: 'p7', kind: 'Pelunasan', method: 'Transfer Bank', amount: 385000, status: 'Valid', proofName: 'pelunasan-dewi.jpg', proofType: 'image/jpeg', proofSize: 240000, createdAt: stamp(-13), verifiedAt: stamp(-13) },
    ],
    contract: baseContract({ status: 'Pengembalian Selesai', odoStart: 39240, odoEnd: 39980, fuelStart: 90, fuelEnd: 64, photosStart: ['brio-depan.jpg', 'brio-interior.jpg'], photosEnd: ['brio-depan-kembali.jpg', 'brio-odo-kembali.jpg'], deposit: 500000, checkedOutAt: stamp(-14), returnedAt: stamp(-12), returnNote: 'Bersih, tidak ada kerusakan. Selisih BBM 26% ditagihkan Rp 65.000.' }),
  },
];

const promos: Promo[] = [
  { id: 'pr1', title: 'Weekend Spesial', code: 'WEEKEND', headline: 'Rp 10 OFF', description: 'Diskon akhir pekan', type: 'percent', value: 10, minSpend: 0, expires: '31 Des 2026', accent: '#fb8c00', tint: '#fff3e0' },
  { id: 'pr2', title: 'Promo Nataru 2026', code: 'NATARU', headline: 'Rp 200.000 OFF', description: 'Potongan langsung Rp 200.000 periode Natal & Tahun Baru', type: 'fixed', value: 200000, minSpend: 1000000, expires: '5 Jan 2027', accent: '#198754', tint: '#e8f5e9' },
  { id: 'pr3', title: 'Corporate Discount', code: 'CORP20', headline: 'Rp 20 OFF', description: 'Khusus customer corporate min transaksi 5jt', type: 'percent', value: 20, minSpend: 5000000, expires: '31 Des 2026', accent: '#1565c0', tint: '#e3f2fd' },
  { id: 'pr4', title: 'Long Rental 7+ Hari', code: 'LONG7', headline: 'Rp 15 OFF', description: 'Diskon 15% untuk sewa 7 hari atau lebih', type: 'percent', value: 15, minSpend: 0, expires: '30 Jun 2027', accent: '#6f42c1', tint: '#f3eafb' },
  { id: 'pr5', title: 'Diskon 10% Pelanggan Baru', code: 'NEWUSER10', headline: 'Rp 10 OFF', description: 'Untuk customer yg baru pertama kali sewa', type: 'percent', value: 10, minSpend: 0, expires: '31 Des 2026', accent: '#d63384', tint: '#fdeaf3' },
];

const reviews: Review[] = [
  { id: 'rv1', quote: 'Pelayanannya cepat, mobilnya bersih dan nyaman. Saya sudah 3 kali sewa dan selalu puas!', name: 'Budi Santoso', role: 'Pengusaha', initials: 'BS', color: '#1565c0' },
  { id: 'rv2', quote: 'Proses booking online mudah banget. Driver ramah, mobil terawat. Recommended!', name: 'Siti Rahayu', role: 'Manager HRD', initials: 'SR', color: '#2e7d32' },
  { id: 'rv3', quote: 'Harga kompetitif, armada lengkap. Next time pasti sewa lagi untuk acara keluarga.', name: 'Andi Wijaya', role: 'Wiraswasta', initials: 'AW', color: '#ef6c00' },
  { id: 'rv4', quote: 'Bisa booking lewat WhatsApp, cepet banget responnya. Mobilnya wangi dan AC dingin.', name: 'Maya Putri', role: 'Marketing', initials: 'MP', color: '#ad1457' },
  { id: 'rv5', quote: 'Ideal untuk trip ke luar kota. Drivernya paham jalan, tarif transparan, tidak ada biaya tersembunyi.', name: 'Rizky Pratama', role: 'Dosen', initials: 'RP', color: '#6a1b9a' },
  { id: 'rv6', quote: 'Sewa weekend selalu ke sini. Sistemnya profesional, dokumen kontrak lengkap.', name: 'Dewi Lestari', role: 'Karyawan Swasta', initials: 'DL', color: '#00838f' },
];

/**
 * Data korporat mengikuti UAT EPD 3:
 * DU-01 PT Borneo Sejahtera Mandiri, DU-02 Andi Pratama, DU-03 tarif Airport Transfer SMD–BPP Rp600.000,
 * DU-08 invoice belum jatuh tempo (+14 hari), DU-09 invoice lewat jatuh tempo (-5 hari, DPD 5).
 */
const corporates: Corporate[] = [
  {
    id: 'c1',
    company: 'PT Borneo Sejahtera Mandiri',
    pic: 'Andi Pratama',
    picTitle: 'Staf Operasional',
    phone: '0812-9876-5432',
    email: 'andi.pic@example.test',
    address: 'Jl. Ahmad Yani No. 10, Samarinda, Kalimantan Timur',
    specialRate: 0,
    termDays: 14,
    rates: [
      { id: 'cr1', service: 'Airport Transfer', route: 'SMD — BPP (Bandara SAMS — Balikpapan)', price: 600000 },
      { id: 'cr2', service: 'Travel Reguler', route: 'Samarinda — Bontang', price: 1500000 },
      { id: 'cr3', service: 'Corporate Transport', route: 'Samarinda — Balikpapan PP (MPV + driver)', price: 2100000 },
    ],
    docs: [
      { id: 'cd1', name: 'perjanjian_kerjasama_uji.pdf', size: 1420000, type: 'application/pdf', kind: 'Perjanjian Kerja Sama', uploadedAt: stamp(-40) },
      { id: 'cd2', name: 'dokumen_jaminan_uji.pdf', size: 980000, type: 'application/pdf', kind: 'Dokumen Jaminan', uploadedAt: stamp(-40) },
    ],
    invoices: [
      { id: 'ci1', number: 'INV-C-2026-001', amount: 600000, issued: iso(0), due: iso(14), note: 'Airport Transfer SMD–BPP, 1 unit, 2 penumpang', bookingRef: 'SJL-2026-001' },
      { id: 'ci2', number: 'INV-C-2026-002', amount: 600000, issued: iso(-20), due: iso(-5), note: 'Airport Transfer SMD–BPP, 2 trip', bookingRef: 'SJL-2026-004' },
      { id: 'ci3', number: 'INV-C-2026-003', amount: 7500000, issued: iso(-30), due: iso(-16), paidAt: iso(-18), paidAmount: 7500000, note: 'Sewa 5 unit MPV — gathering regional', bookingRef: 'SJL-2026-002' },
    ],
  },
  {
    id: 'c2',
    company: 'CV Mahakam Karya Abadi',
    pic: 'Lestari Wulandari',
    picTitle: 'Admin Keuangan',
    phone: '0541-445511',
    email: 'admin@mahakamkarya.example.test',
    address: 'Jl. Soekarno Hatta No. 210, Samarinda, Kalimantan Timur',
    specialRate: 0,
    termDays: 30,
    rates: [
      { id: 'cr4', service: 'Travel Reguler', route: 'Samarinda — Bontang', price: 1400000 },
      { id: 'cr5', service: 'Sewa Bus / Hiace', route: 'Hiace charter harian (15 kursi)', price: 1200000 },
    ],
    docs: [
      { id: 'cd3', name: 'perjanjian_mahakam_2026.pdf', size: 1650000, type: 'application/pdf', kind: 'Perjanjian Kerja Sama', uploadedAt: stamp(-55) },
    ],
    invoices: [
      { id: 'ci4', number: 'INV-C-2026-004', amount: 4200000, issued: iso(-4), due: iso(10), note: 'Hiace charter — acara keluarga besar', bookingRef: 'SJL-2026-003' },
    ],
  },
  {
    id: 'c3',
    company: 'PT Trans Logistik Nusantara',
    pic: 'Bayu Anggara',
    picTitle: 'AP Manager',
    phone: '0542-889900',
    email: 'ap@translogistik.example.test',
    address: 'Jl. Raya Darmo No. 88, Balikpapan, Kalimantan Timur',
    specialRate: 0,
    termDays: 21,
    rates: [
      { id: 'cr6', service: 'Corporate Transport', route: 'Charter bulanan 4 unit operasional', price: 12000000 },
    ],
    docs: [
      { id: 'cd4', name: 'kontrak_bulanan_translog.pdf', size: 2100000, type: 'application/pdf', kind: 'Perjanjian Kerja Sama', uploadedAt: stamp(-70) },
    ],
    invoices: [
      { id: 'ci5', number: 'INV-C-2026-005', amount: 12000000, issued: iso(-24), due: iso(-3), paidAmount: 6000000, payments: [{ id: 'ip1', amount: 6000000, at: iso(-8), note: 'Pembayaran sebagian via transfer' }], note: 'Kontrak bulanan 4 unit operasional', bookingRef: 'SJL-2026-002' },
    ],
  },
];

const audits: AuditEntry[] = [
  { id: 'a1', at: stamp(0), actor: 'Sistem', action: 'Booking dibuat', entity: 'SJL-2026-005', detail: 'Booking baru untuk Toyota Innova Reborn dari Andi Wijaya.' },
  { id: 'a2', at: stamp(-1), actor: 'Budi Santoso', action: 'Bukti pembayaran diunggah', entity: 'SJL-2026-003', detail: 'DP Rp 810.000 via QRIS menunggu verifikasi admin.' },
  { id: 'a3', at: stamp(-2), actor: 'Admin Operasional', action: 'Pembayaran diverifikasi', entity: 'SJL-2026-004', detail: 'DP Rp 167.400 dinyatakan valid.' },
  { id: 'a4', at: stamp(-5), actor: 'Admin Operasional', action: 'Verifikasi penyewa', entity: 'Maya Putri', detail: 'Dokumen perlu perbaikan: foto SIM terpotong.' },
  { id: 'a5', at: stamp(-3), actor: 'Admin Operasional', action: 'Pembayaran diverifikasi', entity: 'SJL-2026-001', detail: 'DP Rp 567.000 dinyatakan valid.' },
  { id: 'a6', at: stamp(-3), actor: 'Sistem', action: 'Booking dibuat', entity: 'SJL-2026-001', detail: 'Booking Toyota Fortuner dengan driver untuk Rudi Hartono.' },
  { id: 'a7', at: stamp(-6), actor: 'Admin Operasional', action: 'Serah terima selesai', entity: 'SJL-2026-002', detail: 'Unit Honda Civic diserahkan. Odometer 33.820 km, BBM 88%.' },
  { id: 'a8', at: stamp(-12), actor: 'Admin Operasional', action: 'Pengembalian selesai', entity: 'SJL-2026-006', detail: 'Unit Honda Brio kembali, odometer 39.980 km, BBM 64%.' },
];

const users = [
  { id: 'u1', name: 'Admin Operasional', email: 'admin@sukajalan.test', password: 'admin123', role: 'admin' as const },
  { id: 'u2', name: 'Owner Suka Jalan', email: 'owner@sukajalan.test', password: 'owner123', role: 'owner' as const },
  { id: 'u3', name: 'Rudi Hartono', email: 'customer@sukajalan.test', password: 'customer123', role: 'customer' as const },
];

/** Katalog layanan yang dijual (EPD 1 + EPD 3). */
export const services = [
  { name: 'Rental Lepas Kunci', icon: 'key', desc: 'Kendaraan tanpa driver dengan verifikasi KTP/SIM.', price: 'Mulai Rp 275.000/hari' },
  { name: 'Rental Dengan Driver', icon: 'steering', desc: 'Kendaraan + driver berpengalaman rute Kalimantan.', price: 'Mulai Rp 425.000/hari' },
  { name: 'Airport Transfer', icon: 'plane', desc: 'Antar-jemput Bandara APT Pranoto (SAMS) dan BPP.', price: 'Mulai Rp 600.000' },
  { name: 'Travel Reguler', icon: 'route', desc: 'Samarinda — Bontang — Balikpapan, jadwal harian.', price: 'Mulai Rp 250.000/kursi' },
  { name: 'Corporate Transport', icon: 'building', desc: 'Paket bulanan, tarif khusus, dan invoice korporat.', price: 'Sesuai kontrak' },
  { name: 'Wedding Car', icon: 'spark', desc: 'Unit premium dan dekorasi untuk acara pernikahan.', price: 'Mulai Rp 1.500.000' },
  { name: 'Sewa Bus / Hiace', icon: 'bus', desc: 'Kapasitas besar untuk rombongan dan kegiatan kantor.', price: 'Mulai Rp 1.200.000/hari' },
] as const;

export function createSeedState(): AppState {
  return JSON.parse(JSON.stringify({ cars, bookings, renters, corporates, promos, reviews, audits, users, session: null })) as AppState;
}

export const categoryMeta = [
  { name: 'City Car', icon: 'car', tint: '#e3f2fd' },
  { name: 'MPV', icon: 'users', tint: '#e8f5e9' },
  { name: 'Minibus', icon: 'bus', tint: '#fff3e0' },
  { name: 'Pick Up', icon: 'route', tint: '#fce4ec' },
  { name: 'Premium', icon: 'spark', tint: '#fff8e1' },
  { name: 'SUV', icon: 'mountain', tint: '#f3e5f5' },
  { name: 'Sedan', icon: 'sedan', tint: '#e0f7fa' },
] as const;
