export type CarStatus = 'Tersedia' | 'Dibooking' | 'Disewa' | 'Maintenance';
export type Transmission = 'Manual' | 'Automatic';
export type RentalType = 'Lepas Kunci' | 'Dengan Driver';

/** Layanan yang dijual CV. Suka Jalan Indonesia (lihat proposal & UAT). */
export type ServiceType =
  | 'Rental Lepas Kunci'
  | 'Rental Dengan Driver'
  | 'Airport Transfer'
  | 'Travel Reguler'
  | 'Corporate Transport'
  | 'Wedding Car'
  | 'Sewa Bus / Hiace';

export interface Car {
  id: number;
  name: string;
  category: 'City Car' | 'MPV' | 'Minibus' | 'SUV' | 'Sedan';
  year: number;
  seats: number;
  transmission: Transmission;
  color: string;
  pricePerDay: number;
  status: CarStatus;
  plate: string;
  odometer: number;
  fuel: number;
  art: number;
}

export type PaymentStatus = 'Menunggu Verifikasi' | 'Valid' | 'Tidak Valid';
export type PaymentKind = 'DP' | 'Pelunasan' | 'Deposit';
export type PaymentMethod = 'Transfer Bank' | 'QRIS';

export interface Payment {
  id: string;
  kind: PaymentKind;
  method: PaymentMethod;
  amount: number;
  status: PaymentStatus;
  proofName?: string;
  proofType?: string;
  proofSize?: number;
  rejectionReason?: string;
  createdAt: string;
  verifiedAt?: string;
}

export type BookingStatus =
  | 'Menunggu Pembayaran'
  | 'Dikonfirmasi'
  | 'Berjalan'
  | 'Selesai'
  | 'Dibatalkan';

export interface ChecklistItem {
  label: string;
  condition: 'Baik' | 'Perlu Catatan';
  note?: string;
}

export interface Contract {
  status: 'Draft' | 'Serah Terima Selesai' | 'Pengembalian Selesai';
  odoStart?: number;
  odoEnd?: number;
  fuelStart?: number;
  fuelEnd?: number;
  checklistStart: ChecklistItem[];
  checklistEnd: ChecklistItem[];
  photosStart: string[];
  photosEnd: string[];
  damageNote?: string;
  deposit: number;
  checkedOutAt?: string;
  returnedAt?: string;
  returnNote?: string;
}

export interface Booking {
  id: string;
  code: string;
  carId: number;
  renterId: string;
  customerName: string;
  phone: string;
  email: string;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  rentalType: RentalType;
  pickup: string;
  destination: string;
  notes?: string;
  days: number;
  dailyRate: number;
  driverFee: number;
  subtotal: number;
  service: ServiceType;
  promoCode?: string;
  discount: number;
  total: number;
  dpAmount: number;
  commissionRate: number;
  commissionAmount: number;
  status: BookingStatus;
  createdAt: string;
  payments: Payment[];
  contract: Contract;
  corporateId?: string;
  quoteNote?: string;
}

export type VerificationStatus = 'Menunggu' | 'Perlu Perbaikan' | 'Disetujui' | 'Ditolak';

export interface Renter {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  ktpNumber: string;
  simNumber: string;
  docName?: string;
  docSize?: number;
  docType?: string;
  verificationStatus: VerificationStatus;
  verificationNote?: string;
  createdAt: string;
}

export interface Promo {
  id: string;
  title: string;
  code: string;
  headline: string;
  description: string;
  type: 'percent' | 'fixed';
  value: number;
  minSpend: number;
  expires: string;
  accent: string;
  tint: string;
}

export interface Review {
  id: string;
  quote: string;
  name: string;
  role: string;
  initials: string;
  color: string;
}

export interface InvoicePayment {
  id: string;
  amount: number;
  at: string;
  note?: string;
}

export interface CorporateInvoice {
  id: string;
  number: string;
  amount: number;
  issued: string;
  due: string;
  paidAt?: string;
  paidAmount?: number;
  payments?: InvoicePayment[];
  bookingRef?: string;
  note: string;
}

/** Tarif khusus per layanan/rute yang disepakati dengan perusahaan. */
export interface CorporateRate {
  id: string;
  service: string;
  route: string;
  price: number;
}

export interface CorporateDoc {
  id: string;
  name: string;
  size: number;
  type: string;
  kind: 'Perjanjian Kerja Sama' | 'Dokumen Jaminan';
  uploadedAt: string;
}

export interface Corporate {
  id: string;
  company: string;
  pic: string;
  phone: string;
  email: string;
  address: string;
  picTitle: string;
  specialRate: number;
  termDays: number;
  rates: CorporateRate[];
  docs: CorporateDoc[];
  invoices: CorporateInvoice[];
}

export interface AuditEntry {
  id: string;
  at: string;
  actor: string;
  action: string;
  entity: string;
  detail: string;
}

export type Role = 'admin' | 'owner' | 'customer';

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: Role;
}

export interface Session {
  userId: string;
  name: string;
  email: string;
  role: Role;
}

export interface AppState {
  cars: Car[];
  bookings: Booking[];
  renters: Renter[];
  corporates: Corporate[];
  promos: Promo[];
  reviews: Review[];
  audits: AuditEntry[];
  users: User[];
  session: Session | null;
}
