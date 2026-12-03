import type { AppState, AuditEntry, Booking, Car, ChecklistItem, Contract, Corporate, Promo, Renter, Review } from './types';

const cars: Car[] = [
  { id: 1, name: 'Toyota Avanza', category: 'MPV', year: 2022, seats: 7, transmission: 'Automatic', color: 'Putih', pricePerDay: 350000, status: 'Tersedia', plate: 'B 1024 RCR', odometer: 48210, fuel: 82, art: 1 },
  { id: 2, name: 'Toyota Innova Reborn', category: 'MPV', year: 2023, seats: 7, transmission: 'Automatic', color: 'Silver', pricePerDay: 600000, status: 'Tersedia', plate: 'B 1188 RCR', odometer: 31750, fuel: 76, art: 2 },
  { id: 3, name: 'Honda Brio', category: 'City Car', year: 2022, seats: 7, transmission: 'Automatic', color: 'Merah', pricePerDay: 275000, status: 'Tersedia', plate: 'B 2091 RCR', odometer: 39980, fuel: 90, art: 3 },
  { id: 4, name: 'Daihatsu Xenia', category: 'MPV', year: 2021, seats: 7, transmission: 'Automatic', color: 'Silver', pricePerDay: 325000, status: 'Tersedia', plate: 'B 1877 RCR', odometer: 66020, fuel: 64, art: 4 },
  { id: 5, name: 'Mitsubishi Pajero Sport', category: 'SUV', year: 2023, seats: 7, transmission: 'Automatic', color: 'Hitam', pricePerDay: 950000, status: 'Maintenance', plate: 'B 1665 RCR', odometer: 27440, fuel: 58, art: 5 },
  { id: 6, name: 'Toyota Fortuner', category: 'SUV', year: 2022, seats: 5, transmission: 'Automatic', color: 'Putih', pricePerDay: 900000, status: 'Tersedia', plate: 'B 1442 RCR', odometer: 52110, fuel: 88, art: 6 },
  { id: 7, name: 'Toyota Hiace Commuter', category: 'Minibus', year: 2022, seats: 15, transmission: 'Manual', color: 'Putih', pricePerDay: 1200000, status: 'Tersedia', plate: 'B 7112 RCR', odometer: 88540, fuel: 71, art: 7 },
  { id: 8, name: 'Suzuki Ertiga', category: 'MPV', year: 2023, seats: 5, transmission: 'Manual', color: 'Abu-abu', pricePerDay: 325000, status: 'Tersedia', plate: 'B 1308 RCR', odometer: 22180, fuel: 74, art: 8 },
  { id: 9, name: 'Honda Civic', category: 'Sedan', year: 2022, seats: 5, transmission: 'Manual', color: 'Putih', pricePerDay: 750000, status: 'Disewa', plate: 'B 1010 RCR', odometer: 34120, fuel: 45, art: 9 },
  { id: 10, name: 'Nissan Livina', category: 'MPV', year: 2021, seats: 5, transmission: 'Manual', color: 'Silver', pricePerDay: 310000, status: 'Dibooking', plate: 'B 1201 RCR', odometer: 71260, fuel: 67, art: 10 },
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

const renters: Renter[] = [
  { id: 'r1', name: 'Rudi Hartono', email: 'rudi.hartono@example.test', phone: '0812-3456-7801', address: 'Jl. Tebet Barat IV No. 18, Jakarta Selatan', ktpNumber: '3174••••••••0001', simNumber: 'SIM A •••• 2101', docName: 'ktp-sim-rudi.pdf', docSize: 842000, docType: 'application/pdf', verificationStatus: 'Disetujui', verificationNote: 'Dokumen jelas dan sesuai data pemesan.', createdAt: '2026-11-28T09:20:00+07:00' },
  { id: 'r2', name: 'Sinta Maharani', email: 'sinta.m@example.test', phone: '0813-2211-8890', address: 'Jl. Kemang Selatan No. 7, Jakarta Selatan', ktpNumber: '3174••••••••0002', simNumber: 'SIM A •••• 3388', docName: 'identitas-sinta.jpg', docSize: 1210000, docType: 'image/jpeg', verificationStatus: 'Disetujui', verificationNote: 'Terverifikasi oleh admin operasional.', createdAt: '2026-11-24T14:05:00+07:00' },
  { id: 'r3', name: 'Budi Santoso', email: 'budi.santoso@example.test', phone: '0857-8890-1122', address: 'Jl. Kelapa Gading Boulevard No. 21, Jakarta Utara', ktpNumber: '3172••••••••0003', simNumber: 'SIM A •••• 4410', docName: 'ktp-budi.png', docSize: 640000, docType: 'image/png', verificationStatus: 'Menunggu', createdAt: '2026-12-01T11:10:00+07:00' },
  { id: 'r4', name: 'Maya Putri', email: 'maya.putri@example.test', phone: '0821-3344-7788', address: 'Jl. Bintaro Utama 3A No. 12, Tangerang Selatan', ktpNumber: '3674••••••••0004', simNumber: 'SIM A •••• 5572', docName: 'sim-maya-terpotong.jpg', docSize: 1560000, docType: 'image/jpeg', verificationStatus: 'Perlu Perbaikan', verificationNote: 'Foto SIM terpotong. Mohon unggah ulang seluruh halaman SIM.', createdAt: '2026-12-02T08:40:00+07:00' },
  { id: 'r5', name: 'Andi Wijaya', email: 'andi.wijaya@example.test', phone: '0818-7766-5544', address: 'Jl. Cempaka Putih Tengah No. 5, Jakarta Pusat', ktpNumber: '3171••••••••0005', simNumber: 'SIM A •••• 6621', docName: 'ktp-andi.pdf', docSize: 420000, docType: 'application/pdf', verificationStatus: 'Ditolak', verificationNote: 'Nama pada KTP tidak sesuai dengan nama pemesan.', createdAt: '2026-11-30T16:25:00+07:00' },
  { id: 'r6', name: 'Dewi Lestari', email: 'dewi.lestari@example.test', phone: '0896-1122-3344', address: 'Jl. Pahlawan No. 44, Depok', ktpNumber: '3276••••••••0006', simNumber: 'SIM A •••• 7099', docName: 'ktp-sim-dewi.jpg', docSize: 980000, docType: 'image/jpeg', verificationStatus: 'Disetujui', verificationNote: 'Dokumen lengkap.', createdAt: '2026-11-18T10:00:00+07:00' },
];

const bookings: Booking[] = [
  {
    id: 'b1', code: 'SRC-2026-001', carId: 6, renterId: 'r1', customerName: 'Rudi Hartono', phone: '0812-3456-7801', email: 'rudi.hartono@example.test',
    startDate: '2026-12-05', endDate: '2026-12-07', startTime: '09:00', endTime: '17:00', rentalType: 'Dengan Driver', pickup: 'Kantor RentCar — Kebon Sirih', destination: 'Bandung City Tour',
    notes: 'Minta driver yang sudah berpengalaman rute Bandung.', days: 2, dailyRate: 900000, driverFee: 300000, subtotal: 2100000, promoCode: 'WEEKEND', discount: 210000, total: 1890000, dpAmount: 567000, commissionRate: 10, commissionAmount: 189000, status: 'Dikonfirmasi', createdAt: '2026-12-01T09:12:00+07:00',
    payments: [{ id: 'p1', kind: 'DP', method: 'Transfer Bank', amount: 567000, status: 'Valid', proofName: 'bukti-dp-rudi.jpg', proofType: 'image/jpeg', proofSize: 510000, createdAt: '2026-12-01T09:30:00+07:00', verifiedAt: '2026-12-01T10:05:00+07:00' }],
    contract: baseContract({ status: 'Draft', deposit: 500000 }),
  },
  {
    id: 'b2', code: 'SRC-2026-002', carId: 9, renterId: 'r2', customerName: 'Sinta Maharani', phone: '0813-2211-8890', email: 'sinta.m@example.test',
    startDate: '2026-11-28', endDate: '2026-12-04', startTime: '08:00', endTime: '20:00', rentalType: 'Lepas Kunci', pickup: 'Kantor RentCar — Kebon Sirih', destination: 'Jakarta — Semarang — Solo',
    notes: 'Perjalanan dinas, kembali ke Jakarta.', days: 6, dailyRate: 750000, driverFee: 0, subtotal: 4500000, promoCode: undefined, discount: 0, total: 4500000, dpAmount: 1350000, commissionRate: 10, commissionAmount: 450000, status: 'Berjalan', createdAt: '2026-11-24T15:00:00+07:00',
    payments: [
      { id: 'p2', kind: 'DP', method: 'Transfer Bank', amount: 1350000, status: 'Valid', proofName: 'transfer-dp-sinta.jpg', proofType: 'image/jpeg', proofSize: 432000, createdAt: '2026-11-24T15:20:00+07:00', verifiedAt: '2026-11-24T16:00:00+07:00' },
      { id: 'p3', kind: 'Pelunasan', method: 'QRIS', amount: 3150000, status: 'Valid', proofName: 'qris-pelunasan.txt', proofType: 'text/plain', proofSize: 1200, createdAt: '2026-11-27T10:00:00+07:00', verifiedAt: '2026-11-27T10:15:00+07:00' },
    ],
    contract: baseContract({ status: 'Serah Terima Selesai', odoStart: 33820, fuelStart: 88, photosStart: ['depan-awal.jpg', 'interior-awal.jpg', 'odometer-awal.jpg'], deposit: 1000000, checkedOutAt: '2026-11-28T08:05:00+07:00' }),
  },
  {
    id: 'b3', code: 'SRC-2026-003', carId: 7, renterId: 'r3', customerName: 'Budi Santoso', phone: '0857-8890-1122', email: 'budi.santoso@example.test',
    startDate: '2026-12-10', endDate: '2026-12-12', startTime: '06:00', endTime: '22:00', rentalType: 'Dengan Driver', pickup: 'Jl. Kelapa Gading Boulevard No. 21', destination: 'Yogyakarta — Solo',
    notes: 'Rombongan keluarga 12 orang.', days: 2, dailyRate: 1200000, driverFee: 300000, subtotal: 2700000, promoCode: undefined, discount: 0, total: 2700000, dpAmount: 810000, commissionRate: 10, commissionAmount: 270000, status: 'Menunggu Pembayaran', createdAt: '2026-12-01T11:20:00+07:00',
    payments: [{ id: 'p4', kind: 'DP', method: 'QRIS', amount: 810000, status: 'Menunggu Verifikasi', proofName: 'qris-budi.png', proofType: 'image/png', proofSize: 87000, createdAt: '2026-12-02T19:04:00+07:00' }],
    contract: baseContract({ deposit: 750000 }),
  },
  {
    id: 'b4', code: 'SRC-2026-004', carId: 10, renterId: 'r4', customerName: 'Maya Putri', phone: '0821-3344-7788', email: 'maya.putri@example.test',
    startDate: '2026-12-04', endDate: '2026-12-06', startTime: '10:00', endTime: '18:00', rentalType: 'Lepas Kunci', pickup: 'Kantor RentCar — Kebon Sirih', destination: 'Bintaro — Bogor',
    notes: '', days: 2, dailyRate: 310000, driverFee: 0, subtotal: 620000, promoCode: 'NEWUSER10', discount: 62000, total: 558000, dpAmount: 167400, commissionRate: 10, commissionAmount: 55800, status: 'Dikonfirmasi', createdAt: '2026-12-02T09:00:00+07:00',
    payments: [{ id: 'p5', kind: 'DP', method: 'Transfer Bank', amount: 167400, status: 'Valid', proofName: 'bukti-transfer-maya.jpg', proofType: 'image/jpeg', proofSize: 345000, createdAt: '2026-12-02T09:20:00+07:00', verifiedAt: '2026-12-02T11:10:00+07:00' }],
    contract: baseContract({ deposit: 500000 }),
  },
  {
    id: 'b5', code: 'SRC-2026-005', carId: 5, renterId: 'r5', customerName: 'Andi Wijaya', phone: '0818-7766-5544', email: 'andi.wijaya@example.test',
    startDate: '2026-12-15', endDate: '2026-12-18', startTime: '07:00', endTime: '20:00', rentalType: 'Lepas Kunci', pickup: 'Kantor RentCar — Kebon Sirih', destination: 'Jakarta — Sukabumi',
    notes: '', days: 3, dailyRate: 950000, driverFee: 0, subtotal: 2850000, promoCode: undefined, discount: 0, total: 2850000, dpAmount: 855000, commissionRate: 10, commissionAmount: 285000, status: 'Menunggu Pembayaran', createdAt: '2026-12-03T07:45:00+07:00',
    payments: [], contract: baseContract({ deposit: 1000000 }),
  },
  {
    id: 'b6', code: 'SRC-2026-006', carId: 3, renterId: 'r6', customerName: 'Dewi Lestari', phone: '0896-1122-3344', email: 'dewi.lestari@example.test',
    startDate: '2026-11-20', endDate: '2026-11-22', startTime: '09:00', endTime: '17:00', rentalType: 'Lepas Kunci', pickup: 'Kantor RentCar — Kebon Sirih', destination: 'Jakarta — Bandung',
    notes: '', days: 2, dailyRate: 275000, driverFee: 0, subtotal: 550000, promoCode: undefined, discount: 0, total: 550000, dpAmount: 165000, commissionRate: 10, commissionAmount: 55000, status: 'Selesai', createdAt: '2026-11-18T10:10:00+07:00',
    payments: [
      { id: 'p6', kind: 'DP', method: 'Transfer Bank', amount: 165000, status: 'Valid', proofName: 'dp-dewi.jpg', proofType: 'image/jpeg', proofSize: 260000, createdAt: '2026-11-18T10:40:00+07:00', verifiedAt: '2026-11-18T11:15:00+07:00' },
      { id: 'p7', kind: 'Pelunasan', method: 'Transfer Bank', amount: 385000, status: 'Valid', proofName: 'pelunasan-dewi.jpg', proofType: 'image/jpeg', proofSize: 240000, createdAt: '2026-11-21T16:30:00+07:00', verifiedAt: '2026-11-21T17:00:00+07:00' },
    ],
    contract: baseContract({ status: 'Pengembalian Selesai', odoStart: 39240, odoEnd: 39980, fuelStart: 90, fuelEnd: 64, photosStart: ['brio-depan.jpg', 'brio-interior.jpg'], photosEnd: ['brio-depan-kembali.jpg', 'brio-odo-kembali.jpg'], deposit: 500000, checkedOutAt: '2026-11-20T09:05:00+07:00', returnedAt: '2026-11-22T17:20:00+07:00', returnNote: 'Bersih, tidak ada kerusakan. Selisih BBM 26% ditagihkan Rp 65.000.' }),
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

const corporates: Corporate[] = [
  {
    id: 'c1', company: 'PT Nusantara Sinergi', pic: 'Hendra Kusuma', phone: '021-5566-7788', email: 'finance@nusantara-sinergi.example.test', address: 'Menara Sentraya Lt. 18, Jl. Iskandarsyah Raya No. 1, Jakarta Selatan', specialRate: 10,
    invoices: [
      { id: 'ci1', number: 'INV-C-2026-011', amount: 7500000, issued: '2026-11-01', due: '2026-11-20', note: 'Sewa 5 unit MPV — kegiatan gathering regional' },
      { id: 'ci2', number: 'INV-C-2026-014', amount: 4200000, issued: '2026-12-01', due: '2026-12-20', note: 'Sewa 2 unit Fortuner — kunjungan klien' },
    ],
  },
  {
    id: 'c2', company: 'CV Karya Abadi', pic: 'Lestari Wulandari', phone: '022-4455-1122', email: 'admin@karyaabadi.example.test', address: 'Jl. Soekarno Hatta No. 210, Bandung', specialRate: 7,
    invoices: [
      { id: 'ci3', number: 'INV-C-2026-012', amount: 4200000, issued: '2026-12-01', due: '2026-12-15', note: 'Sewa Hiace — acara keluarga besar' },
    ],
  },
  {
    id: 'c3', company: 'PT Trans Logistik Prima', pic: 'Bayu Anggara', phone: '031-8899-0011', email: 'ap@translogistik.example.test', address: 'Jl. Raya Darmo No. 88, Surabaya', specialRate: 12,
    invoices: [
      { id: 'ci4', number: 'INV-C-2026-009', amount: 12000000, issued: '2026-10-10', due: '2026-11-10', paidAt: '2026-11-08', note: 'Kontrak bulanan 4 unit operasional' },
    ],
  },
];

const audits: AuditEntry[] = [
  { id: 'a1', at: '2026-12-03T07:45:00+07:00', actor: 'Sistem', action: 'Booking dibuat', entity: 'SRC-2026-005', detail: 'Booking baru untuk Mitsubishi Pajero Sport dari Andi Wijaya.' },
  { id: 'a2', at: '2026-12-02T19:04:00+07:00', actor: 'Budi Santoso', action: 'Bukti pembayaran diunggah', entity: 'SRC-2026-003', detail: 'DP Rp 810.000 via QRIS menunggu verifikasi admin.' },
  { id: 'a3', at: '2026-12-02T11:10:00+07:00', actor: 'Admin Operasional', action: 'Pembayaran diverifikasi', entity: 'SRC-2026-004', detail: 'DP Rp 167.400 dinyatakan valid.' },
  { id: 'a4', at: '2026-12-02T08:40:00+07:00', actor: 'Admin Operasional', action: 'Verifikasi penyewa', entity: 'Maya Putri', detail: 'Dokumen perlu perbaikan: foto SIM terpotong.' },
  { id: 'a5', at: '2026-12-01T10:05:00+07:00', actor: 'Admin Operasional', action: 'Pembayaran diverifikasi', entity: 'SRC-2026-001', detail: 'DP Rp 567.000 dinyatakan valid.' },
  { id: 'a6', at: '2026-12-01T09:12:00+07:00', actor: 'Sistem', action: 'Booking dibuat', entity: 'SRC-2026-001', detail: 'Booking Toyota Fortuner dengan driver untuk Rudi Hartono.' },
  { id: 'a7', at: '2026-11-28T08:05:00+07:00', actor: 'Admin Operasional', action: 'Serah terima selesai', entity: 'SRC-2026-002', detail: 'Unit Honda Civic diserahkan. Odometer 33.820 km, BBM 88%.' },
  { id: 'a8', at: '2026-11-22T17:20:00+07:00', actor: 'Admin Operasional', action: 'Pengembalian selesai', entity: 'SRC-2026-006', detail: 'Unit Honda Brio kembali, odometer 39.980 km, BBM 64%.' },
];

const users = [
  { id: 'u1', name: 'Admin Operasional', email: 'admin@rentcar.test', password: 'admin123', role: 'admin' as const },
  { id: 'u2', name: 'Owner RentCar', email: 'owner@rentcar.test', password: 'owner123', role: 'owner' as const },
  { id: 'u3', name: 'Rudi Hartono', email: 'customer@rentcar.test', password: 'customer123', role: 'customer' as const },
];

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
