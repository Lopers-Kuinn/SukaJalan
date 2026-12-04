'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { createSeedState } from './seed';
import { calculateQuote, rangesOverlap, rentalHours, MIN_RENTAL_HOURS, type Quote } from './pricing';
import { uid } from './format';
import type {
  AppState,
  AuditEntry,
  Booking,
  BookingStatus,
  Car,
  CarStatus,
  Contract,
  CorporateDoc,
  CorporateInvoice,
  CorporateRate,
  Payment,
  PaymentKind,
  PaymentMethod,
  Renter,
  Role,
  ServiceType,
  Session,
  VerificationStatus,
} from './types';

const STORAGE_KEY = 'sukajalan-operations-v2';

export interface CreateBookingInput {
  carId: number;
  service?: ServiceType;
  corporateId?: string;
  dailyRateOverride?: number;
  customerName: string;
  phone: string;
  email: string;
  address: string;
  ktpNumber: string;
  simNumber: string;
  docName?: string;
  docSize?: number;
  docType?: string;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  rentalType: 'Lepas Kunci' | 'Dengan Driver';
  pickup: string;
  destination: string;
  notes?: string;
  promoCode?: string;
}

interface StoreContextValue {
  state: AppState;
  hydrated: boolean;
  login: (email: string, password: string) => { ok: boolean; session?: Session; error?: string };
  logout: () => void;
  createBooking: (input: CreateBookingInput) => { ok: boolean; code?: string; error?: string };
  addPayment: (code: string, input: { kind: PaymentKind; method: PaymentMethod; amount: number; proofName?: string; proofType?: string; proofSize?: number }) => { ok: boolean; error?: string };
  verifyPayment: (code: string, paymentId: string, valid: boolean, reason?: string) => void;
  reviewRenter: (renterId: string, status: VerificationStatus, note?: string) => void;
  updateBookingStatus: (code: string, status: BookingStatus) => void;
  updateCarStatus: (carId: number, status: CarStatus) => void;
  saveContract: (code: string, contract: Contract) => void;
  completeHandover: (code: string, contract?: Contract) => { ok: boolean; error?: string };
  completeReturn: (code: string, contract: Contract, needsMaintenance: boolean) => { ok: boolean; error?: string };
  markInvoicePaid: (corporateId: string, invoiceId: string) => void;
  addCorporate: (input: { company: string; pic: string; picTitle: string; phone: string; email: string; address: string; termDays: number }) => { ok: boolean; error?: string; id?: string };
  updateCorporate: (corporateId: string, input: { company: string; pic: string; picTitle: string; phone: string; email: string; address: string; termDays: number }) => { ok: boolean; error?: string };
  addCorporateRate: (corporateId: string, input: { service: string; route: string; price: number }) => { ok: boolean; error?: string };
  addCorporateDoc: (corporateId: string, input: { name: string; size: number; type: string; kind: CorporateDoc['kind'] }) => { ok: boolean; error?: string };
  addCorporateInvoice: (corporateId: string, input: { number?: string; amount: number; issued: string; due: string; note: string; bookingRef?: string }) => { ok: boolean; error?: string };
  recordInvoicePayment: (corporateId: string, invoiceId: string, amount: number, note?: string) => { ok: boolean; error?: string };
  addCorporateBooking: (corporateId: string, input: { rateId: string; carId: number; startDate: string; endDate: string; startTime: string; endTime: string; pickup: string; destination: string; notes?: string }) => { ok: boolean; code?: string; error?: string };
  updateQuotation: (code: string, input: { dailyRate: number; driverFee: number; discount: number; note?: string }) => { ok: boolean; error?: string };
  registerCustomer: (input: { name: string; email: string; phone: string; password: string; address: string; ktpNumber: string; simNumber: string }) => { ok: boolean; error?: string };
  uploadRenterDoc: (renterId: string, input: { name: string; size: number; type: string }) => { ok: boolean; error?: string };
  resetDemo: () => void;
  getCar: (id: number) => Car | undefined;
  getRenter: (id: string) => Renter | undefined;
  getBooking: (code: string) => Booking | undefined;
  quoteFor: (booking: Pick<Booking, 'carId' | 'startDate' | 'endDate' | 'startTime' | 'endTime' | 'rentalType' | 'promoCode'>) => Quote | null;
}

const MAX_PROOF_SIZE = 2 * 1024 * 1024;
const PROOF_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];

/** Pembayaran sewa saja — deposit dicatat terpisah dan tidak mengurangi sisa tagihan. */
export function rentPaid(booking: Pick<Booking, 'payments'>): number {
  return booking.payments.filter((payment) => payment.status === 'Valid' && payment.kind !== 'Deposit').reduce((sum, payment) => sum + payment.amount, 0);
}

const StoreContext = createContext<StoreContextValue | null>(null);

function loadState(): AppState {
  const seed = createSeedState();
  if (typeof window === 'undefined') return seed;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return seed;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      ...seed,
      ...parsed,
      cars: parsed.cars?.length ? parsed.cars : seed.cars,
      bookings: parsed.bookings?.length ? parsed.bookings : seed.bookings,
      renters: parsed.renters?.length ? parsed.renters : seed.renters,
      corporates: parsed.corporates?.length ? parsed.corporates : seed.corporates,
      promos: parsed.promos?.length ? parsed.promos : seed.promos,
      reviews: parsed.reviews?.length ? parsed.reviews : seed.reviews,
      audits: parsed.audits?.length ? parsed.audits : seed.audits,
      users: parsed.users?.length ? parsed.users : seed.users,
      session: parsed.session ?? null,
    };
  } catch {
    return seed;
  }
}

function audit(state: AppState, entry: Omit<AuditEntry, 'id' | 'at'>): AuditEntry[] {
  return [{ id: uid('aud'), at: new Date().toISOString(), ...entry }, ...state.audits].slice(0, 200);
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(() => createSeedState());
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setState(loadState());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage can be unavailable in private windows; the session still works in memory.
    }
  }, [state, hydrated]);

  const login = useCallback((email: string, password: string) => {
    const user = state.users.find((item) => item.email.toLowerCase() === email.trim().toLowerCase() && item.password === password);
    if (!user) return { ok: false, error: 'Email atau kata sandi tidak sesuai. Gunakan akun demo di bawah.' };
    const session: Session = { userId: user.id, name: user.name, email: user.email, role: user.role as Role };
    setState((prev) => ({ ...prev, session }));
    return { ok: true, session };
  }, [state.users]);

  const logout = useCallback(() => {
    setState((prev) => ({ ...prev, session: null }));
  }, []);

  const createBooking = useCallback((input: CreateBookingInput) => {
    const car = state.cars.find((item) => item.id === input.carId);
    if (!car) return { ok: false as const, error: 'Unit tidak ditemukan.' };
    if (car.status === 'Maintenance') return { ok: false as const, error: 'Unit sedang dalam perawatan dan belum dapat dipesan.' };

    const hours = rentalHours(input.startDate, input.endDate, input.startTime, input.endTime);
    if (hours < MIN_RENTAL_HOURS) return { ok: false as const, error: 'Durasi sewa minimal 24 jam. Perpanjang tanggal/jam selesai.' };

    const quote = calculateQuote({
      dailyRate: input.dailyRateOverride ?? car.pricePerDay,
      start: input.startDate,
      end: input.endDate,
      startTime: input.startTime,
      endTime: input.endTime,
      rentalType: input.rentalType,
      promoCode: input.promoCode,
      promos: state.promos,
    });
    if (quote.days <= 0) return { ok: false as const, error: 'Tanggal selesai harus setelah tanggal dan jam mulai.' };
    if (quote.promoError) return { ok: false as const, error: quote.promoError };

    const conflict = state.bookings.some(
      (booking) =>
        booking.carId === input.carId &&
        !['Dibatalkan', 'Selesai'].includes(booking.status) &&
        rangesOverlap(input.startDate, input.endDate, booking.startDate, booking.endDate),
    );
    if (conflict) return { ok: false as const, error: 'Jadwal bertabrakan dengan booking aktif lain untuk unit ini. Pilih tanggal atau unit lain.' };

    const existingRenter = state.renters.find((renter) => renter.email.toLowerCase() === input.email.trim().toLowerCase());
    const renter: Renter = existingRenter
      ? {
          ...existingRenter,
          name: input.customerName,
          phone: input.phone,
          address: input.address,
          ktpNumber: input.ktpNumber,
          simNumber: input.simNumber,
          docName: input.docName || existingRenter.docName,
          docSize: input.docSize || existingRenter.docSize,
          docType: input.docType || existingRenter.docType,
          verificationStatus: input.docName ? 'Menunggu' : existingRenter.verificationStatus,
        }
      : {
          id: uid('ren'),
          name: input.customerName,
          email: input.email,
          phone: input.phone,
          address: input.address,
          ktpNumber: input.ktpNumber,
          simNumber: input.simNumber,
          docName: input.docName,
          docSize: input.docSize,
          docType: input.docType,
          verificationStatus: 'Menunggu',
          createdAt: new Date().toISOString(),
        };

    const maxNumber = state.bookings.reduce((max, booking) => {
      const match = booking.code.match(/SJL-(\d{4})-(\d+)/);
      return match ? Math.max(max, Number(match[2])) : max;
    }, 0);
    const code = `SJL-${new Date().getFullYear()}-${String(maxNumber + 1).padStart(3, '0')}`;
    const now = new Date().toISOString();
    const booking: Booking = {
      id: uid('bkg'),
      code,
      carId: input.carId,
      renterId: renter.id,
      customerName: input.customerName,
      phone: input.phone,
      email: input.email,
      startDate: input.startDate,
      endDate: input.endDate,
      startTime: input.startTime,
      endTime: input.endTime,
      rentalType: input.rentalType,
      service: input.service ?? (input.rentalType === 'Lepas Kunci' ? 'Rental Lepas Kunci' : 'Rental Dengan Driver'),
      pickup: input.pickup,
      destination: input.destination,
      notes: input.notes,
      days: quote.days,
      dailyRate: quote.dailyRate,
      driverFee: quote.driverFee,
      subtotal: quote.subtotal,
      promoCode: quote.promo?.code,
      discount: quote.discount,
      total: quote.total,
      dpAmount: quote.dp,
      commissionRate: quote.commissionRate,
      commissionAmount: quote.commission,
      status: 'Menunggu Pembayaran',
      createdAt: now,
      payments: [],
      ...(input.corporateId ? { corporateId: input.corporateId } : {}),
      contract: {
        status: 'Draft',
        checklistStart: ['Bodi & Cat', 'Interior & AC', 'Ban & Roda', 'Perlengkapan', 'Surat & Dokumen'].map((label) => ({ label, condition: 'Baik' })),
        checklistEnd: ['Bodi & Cat', 'Interior & AC', 'Ban & Roda', 'Perlengkapan', 'Surat & Dokumen'].map((label) => ({ label, condition: 'Baik' })),
        photosStart: [],
        photosEnd: [],
        deposit: car.category === 'SUV' || car.category === 'Minibus' ? 1000000 : 500000,
      },
    };

    setState((prev) => {
      const renters = existingRenter ? prev.renters.map((item) => (item.id === renter.id ? renter : item)) : [renter, ...prev.renters];
      return {
        ...prev,
        renters,
        bookings: [booking, ...prev.bookings],
        cars: prev.cars.map((item) => (item.id === car.id ? { ...item, status: 'Dibooking' } : item)),
        audits: audit(prev, { actor: input.customerName, action: 'Booking dibuat', entity: code, detail: `Booking ${car.name} (${input.service ?? input.rentalType}) untuk ${input.startDate} s/d ${input.endDate}.` }),
      };
    });

    return { ok: true as const, code };
  }, [state.cars, state.bookings, state.renters, state.promos]);

  const addPayment = useCallback((code: string, input: { kind: PaymentKind; method: PaymentMethod; amount: number; proofName?: string; proofType?: string; proofSize?: number }) => {
    const booking = state.bookings.find((item) => item.code === code);
    if (!booking) return { ok: false as const, error: 'Booking tidak ditemukan.' };
    if (input.amount <= 0) return { ok: false as const, error: 'Nominal pembayaran harus lebih dari nol.' };
    if (input.proofName) {
      if (input.proofType && !PROOF_TYPES.includes(input.proofType)) return { ok: false as const, error: 'Format bukti harus JPG, PNG, atau PDF.' };
      if ((input.proofSize ?? 0) > MAX_PROOF_SIZE) return { ok: false as const, error: 'Ukuran bukti maksimal 2 MB.' };
    }
    if (input.kind !== 'Deposit') {
      const already = booking.payments
        .filter((item) => item.status !== 'Tidak Valid' && item.kind !== 'Deposit')
        .reduce((sum, item) => sum + item.amount, 0);
      if (already + input.amount > booking.total) {
        return { ok: false as const, error: 'Nominal melebihi sisa tagihan sewa. Periksa kembali nominal pembayaran.' };
      }
    }
    const payment: Payment = {
      id: uid('pay'),
      kind: input.kind,
      method: input.method,
      amount: input.amount,
      status: 'Menunggu Verifikasi',
      proofName: input.proofName,
      proofType: input.proofType,
      proofSize: input.proofSize,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((item) => (item.code === code ? { ...item, payments: [payment, ...item.payments] } : item)),
      audits: audit(prev, { actor: booking.customerName, action: 'Bukti pembayaran diunggah', entity: code, detail: `${input.kind} sebesar ${input.amount} via ${input.method} menunggu verifikasi.` }),
    }));
    return { ok: true as const };
  }, [state.bookings]);

  const verifyPayment = useCallback((code: string, paymentId: string, valid: boolean, reason?: string) => {
    setState((prev) => {
      const booking = prev.bookings.find((item) => item.code === code);
      if (!booking) return prev;
      const payment = booking.payments.find((item) => item.id === paymentId);
      const payments = booking.payments.map((item) =>
        item.id === paymentId
          ? { ...item, status: valid ? ('Valid' as const) : ('Tidak Valid' as const), rejectionReason: valid ? undefined : reason, verifiedAt: new Date().toISOString() }
          : item,
      );
      const hasValid = payments.some((item) => item.status === 'Valid');
      const status: BookingStatus = valid && hasValid && booking.status === 'Menunggu Pembayaran' ? 'Dikonfirmasi' : booking.status;
      return {
        ...prev,
        bookings: prev.bookings.map((item) => (item.code === code ? { ...item, payments, status } : item)),
        cars: hasValid ? prev.cars.map((car) => (car.id === booking.carId && car.status === 'Tersedia' ? { ...car, status: 'Dibooking' } : car)) : prev.cars,
        audits: audit(prev, {
          actor: valid ? 'Admin Operasional' : 'Admin Operasional',
          action: valid ? 'Pembayaran diverifikasi' : 'Pembayaran ditolak',
          entity: code,
          detail: `${payment?.kind || 'Pembayaran'} ${payment?.amount ? 'Rp ' + payment.amount.toLocaleString('id-ID') : ''} ${valid ? 'dinyatakan valid.' : `tidak valid: ${reason || 'bukti tidak jelas'}.`}`,
        }),
      };
    });
  }, []);

  const reviewRenter = useCallback((renterId: string, status: VerificationStatus, note?: string) => {
    setState((prev) => ({
      ...prev,
      renters: prev.renters.map((renter) => (renter.id === renterId ? { ...renter, verificationStatus: status, verificationNote: note } : renter)),
      audits: audit(prev, { actor: prev.session?.name || 'Admin Operasional', action: 'Verifikasi penyewa', entity: prev.renters.find((item) => item.id === renterId)?.name || renterId, detail: `Status diubah menjadi ${status}${note ? ': ' + note : '.'}` }),
    }));
  }, []);

  const updateBookingStatus = useCallback((code: string, status: BookingStatus) => {
    setState((prev) => {
      const booking = prev.bookings.find((item) => item.code === code);
      if (!booking) return prev;
      const freeCar = status === 'Dibatalkan' || status === 'Selesai';
      return {
        ...prev,
        bookings: prev.bookings.map((item) => (item.code === code ? { ...item, status } : item)),
        cars: freeCar ? prev.cars.map((car) => (car.id === booking.carId && car.status !== 'Maintenance' ? { ...car, status: 'Tersedia' } : car)) : prev.cars,
        audits: audit(prev, { actor: prev.session?.name || 'Admin Operasional', action: 'Status booking berubah', entity: code, detail: `Status menjadi ${status}.` }),
      };
    });
  }, []);

  const updateCarStatus = useCallback((carId: number, status: CarStatus) => {
    setState((prev) => ({
      ...prev,
      cars: prev.cars.map((car) => (car.id === carId ? { ...car, status } : car)),
      audits: audit(prev, { actor: prev.session?.name || 'Admin Operasional', action: 'Status unit berubah', entity: prev.cars.find((car) => car.id === carId)?.name || String(carId), detail: `Status unit menjadi ${status}.` }),
    }));
  }, []);

  const saveContract = useCallback((code: string, contract: Contract) => {
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((booking) => (booking.code === code ? { ...booking, contract } : booking)),
      audits: audit(prev, { actor: prev.session?.name || 'Admin Operasional', action: 'Kontrak diperbarui', entity: code, detail: `Dokumen ${contract.status} disimpan.` }),
    }));
  }, []);

  const completeHandover = useCallback((code: string, draft?: Contract) => {
    const booking = state.bookings.find((item) => item.code === code);
    if (!booking) return { ok: false as const, error: 'Booking tidak ditemukan.' };
    const contract = draft ?? booking.contract;
    const renter = state.renters.find((item) => item.id === booking.renterId);
    if (!renter || renter.verificationStatus !== 'Disetujui') return { ok: false as const, error: 'Verifikasi penyewa belum disetujui.' };
    const paid = rentPaid(booking);
    if (paid < booking.total) {
      return { ok: false as const, error: `Sewa belum lunas. Sisa tagihan Rp ${(booking.total - paid).toLocaleString('id-ID')} harus dibayar sebelum serah terima.` };
    }
    if (contract.odoStart === undefined || contract.fuelStart === undefined) return { ok: false as const, error: 'Odometer dan level BBM awal wajib diisi.' };
    if (contract.checklistStart.some((item) => !item.condition)) return { ok: false as const, error: 'Checklist kondisi awal belum lengkap.' };
    if (contract.photosStart.length === 0) return { ok: false as const, error: 'Minimal satu foto dokumentasi awal wajib dilampirkan.' };

    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((item) => (item.code === code ? { ...item, status: 'Berjalan', contract: { ...contract, status: 'Serah Terima Selesai', checkedOutAt: new Date().toISOString() } } : item)),
      cars: prev.cars.map((car) => (car.id === booking.carId ? { ...car, status: 'Disewa' } : car)),
      audits: audit(prev, { actor: prev.session?.name || 'Admin Operasional', action: 'Serah terima selesai', entity: code, detail: `Unit ${prev.cars.find((car) => car.id === booking.carId)?.name || ''} diserahkan, status unit menjadi Disewa.` }),
    }));
    return { ok: true as const };
  }, [state.bookings, state.renters]);

  const completeReturn = useCallback((code: string, contract: Contract, needsMaintenance: boolean) => {
    setState((prev) => {
      const booking = prev.bookings.find((item) => item.code === code);
      if (!booking) return prev;
      const finalContract: Contract = { ...contract, status: 'Pengembalian Selesai', returnedAt: new Date().toISOString() };
      return {
        ...prev,
        bookings: prev.bookings.map((item) => (item.code === code ? { ...item, status: 'Selesai', contract: finalContract } : item)),
        cars: prev.cars.map((car) => (car.id === booking.carId ? { ...car, status: needsMaintenance ? 'Maintenance' : 'Tersedia', odometer: contract.odoEnd || car.odometer, fuel: contract.fuelEnd || car.fuel } : car)),
        audits: audit(prev, { actor: prev.session?.name || 'Admin Operasional', action: 'Pengembalian selesai', entity: code, detail: `Unit kembali. Status unit menjadi ${needsMaintenance ? 'Maintenance' : 'Tersedia'}.` }),
      };
    });
    return { ok: true as const };
  }, []);

  const markInvoicePaid = useCallback((corporateId: string, invoiceId: string) => {
    setState((prev) => ({
      ...prev,
      corporates: prev.corporates.map((corporate) =>
        corporate.id === corporateId
          ? { ...corporate, invoices: corporate.invoices.map((invoice) => (invoice.id === invoiceId ? { ...invoice, paidAt: new Date().toISOString().slice(0, 10), paidAmount: invoice.amount } : invoice)) }
          : corporate,
      ),
      audits: audit(prev, { actor: prev.session?.name || 'Admin Operasional', action: 'Invoice corporate lunas', entity: invoiceId, detail: `Invoice ${invoiceId} ditandai lunas.` }),
    }));
  }, []);


  const addCorporate = useCallback((input: { company: string; pic: string; picTitle: string; phone: string; email: string; address: string; termDays: number }) => {
    if (input.company.trim().length < 3) return { ok: false as const, error: 'Nama perusahaan minimal 3 karakter.' };
    if (input.pic.trim().length < 3) return { ok: false as const, error: 'Nama PIC minimal 3 karakter.' };
    if (!/^[0-9+\-\s()]{7,18}$/.test(input.phone.trim())) return { ok: false as const, error: 'Nomor telepon PIC tidak valid.' };
    if (input.address.trim().length < 10) return { ok: false as const, error: 'Alamat perusahaan minimal 10 karakter.' };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) return { ok: false as const, error: 'Format email PIC belum benar.' };
    if (!Number.isFinite(input.termDays) || input.termDays < 1 || input.termDays > 90) return { ok: false as const, error: 'Jatuh tempo harus 1–90 hari.' };
    const id = uid('cor');
    setState((prev) => ({
      ...prev,
      corporates: [
        { id, company: input.company.trim(), pic: input.pic.trim(), picTitle: input.picTitle.trim() || 'PIC', phone: input.phone.trim(), email: input.email.trim(), address: input.address.trim(), specialRate: 0, termDays: input.termDays, rates: [], docs: [], invoices: [] },
        ...prev.corporates,
      ],
      audits: audit(prev, { actor: prev.session?.name || 'Admin Operasional', action: 'Perusahaan korporat ditambahkan', entity: input.company.trim(), detail: `PIC ${input.pic.trim()} · jatuh tempo ${input.termDays} hari.` }),
    }));
    return { ok: true as const, id };
  }, []);

  const updateCorporate = useCallback((corporateId: string, input: { company: string; pic: string; picTitle: string; phone: string; email: string; address: string; termDays: number }) => {
    if (input.company.trim().length < 3) return { ok: false as const, error: 'Nama perusahaan minimal 3 karakter.' };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) return { ok: false as const, error: 'Format email PIC belum benar.' };
    if (input.termDays < 1 || input.termDays > 90) return { ok: false as const, error: 'Jatuh tempo harus 1–90 hari.' };
    setState((prev) => ({
      ...prev,
      corporates: prev.corporates.map((corporate) => (corporate.id === corporateId ? { ...corporate, ...input, company: input.company.trim(), pic: input.pic.trim(), email: input.email.trim() } : corporate)),
      audits: audit(prev, { actor: prev.session?.name || 'Admin Operasional', action: 'Data perusahaan diperbarui', entity: input.company.trim(), detail: 'Perubahan data perusahaan/PIC disimpan.' }),
    }));
    return { ok: true as const };
  }, []);

  const addCorporateRate = useCallback((corporateId: string, input: { service: string; route: string; price: number }) => {
    if (!input.service.trim() || !input.route.trim()) return { ok: false as const, error: 'Layanan dan rute wajib diisi.' };
    if (!Number.isFinite(input.price) || input.price <= 0) return { ok: false as const, error: 'Tarif harus lebih dari nol.' };
    const rate: CorporateRate = { id: uid('rate'), service: input.service.trim(), route: input.route.trim(), price: Math.round(input.price) };
    setState((prev) => ({
      ...prev,
      corporates: prev.corporates.map((corporate) => (corporate.id === corporateId ? { ...corporate, rates: [...corporate.rates, rate] } : corporate)),
      audits: audit(prev, { actor: prev.session?.name || 'Admin Operasional', action: 'Corporate rate dicatat', entity: prev.corporates.find((item) => item.id === corporateId)?.company || corporateId, detail: `${rate.service} ${rate.route} — Rp ${rate.price.toLocaleString('id-ID')}.` }),
    }));
    return { ok: true as const };
  }, []);

  const addCorporateDoc = useCallback((corporateId: string, input: { name: string; size: number; type: string; kind: CorporateDoc['kind'] }) => {
    if (!input.name) return { ok: false as const, error: 'Pilih berkas dokumen terlebih dahulu.' };
    if (!PROOF_TYPES.includes(input.type)) return { ok: false as const, error: 'Dokumen harus PDF, JPG, atau PNG.' };
    if (input.size > MAX_PROOF_SIZE) return { ok: false as const, error: 'Ukuran dokumen maksimal 2 MB.' };
    const doc: CorporateDoc = { id: uid('doc'), name: input.name, size: input.size, type: input.type, kind: input.kind, uploadedAt: new Date().toISOString() };
    setState((prev) => ({
      ...prev,
      corporates: prev.corporates.map((corporate) => (corporate.id === corporateId ? { ...corporate, docs: [doc, ...corporate.docs] } : corporate)),
      audits: audit(prev, { actor: prev.session?.name || 'Admin Operasional', action: 'Dokumen korporat diunggah', entity: prev.corporates.find((item) => item.id === corporateId)?.company || corporateId, detail: `${doc.kind}: ${doc.name}.` }),
    }));
    return { ok: true as const };
  }, []);

  const addCorporateInvoice = useCallback((corporateId: string, input: { number?: string; amount: number; issued: string; due: string; note: string; bookingRef?: string }) => {
    if (!input.issued || !input.due) return { ok: false as const, error: 'Tanggal invoice dan jatuh tempo wajib diisi.' };
    if (input.due < input.issued) return { ok: false as const, error: 'Tanggal jatuh tempo tidak boleh lebih awal dari tanggal invoice.' };
    if (!Number.isFinite(input.amount) || input.amount <= 0) return { ok: false as const, error: 'Nominal invoice harus lebih dari nol.' };
    if (!input.note.trim()) return { ok: false as const, error: 'Keterangan layanan wajib diisi.' };
    const year = new Date().getFullYear();
    const maxNumber = state.corporates.flatMap((corporate) => corporate.invoices).reduce((max, invoice) => {
      const match = invoice.number.match(/INV-C-(\d{4})-(\d+)/);
      return match ? Math.max(max, Number(match[2])) : max;
    }, 0);
    const invoice: CorporateInvoice = {
      id: uid('inv'),
      number: input.number?.trim() || `INV-C-${year}-${String(maxNumber + 1).padStart(3, '0')}`,
      amount: Math.round(input.amount),
      issued: input.issued,
      due: input.due,
      note: input.note.trim(),
      bookingRef: input.bookingRef?.trim() || undefined,
    };
    setState((prev) => ({
      ...prev,
      corporates: prev.corporates.map((corporate) => (corporate.id === corporateId ? { ...corporate, invoices: [invoice, ...corporate.invoices] } : corporate)),
      audits: audit(prev, { actor: prev.session?.name || 'Admin Operasional', action: 'Invoice korporat dibuat', entity: invoice.number, detail: `Nominal Rp ${invoice.amount.toLocaleString('id-ID')} · jatuh tempo ${invoice.due}.` }),
    }));
    return { ok: true as const };
  }, [state.corporates]);

  const recordInvoicePayment = useCallback((corporateId: string, invoiceId: string, amount: number, note?: string) => {
    if (!Number.isFinite(amount) || amount <= 0) return { ok: false as const, error: 'Nominal pembayaran harus lebih dari nol.' };
    const corporate = state.corporates.find((item) => item.id === corporateId);
    const invoice = corporate?.invoices.find((item) => item.id === invoiceId);
    if (!corporate || !invoice) return { ok: false as const, error: 'Invoice tidak ditemukan.' };
    const outstanding = Math.max(0, invoice.amount - (invoice.paidAmount ?? 0));
    if (amount > outstanding) return { ok: false as const, error: 'Nominal melebihi sisa tagihan invoice.' };
    const paidAmount = (invoice.paidAmount ?? 0) + Math.round(amount);
    const paidAt = paidAmount >= invoice.amount ? new Date().toISOString().slice(0, 10) : invoice.paidAt;
    const payment = { id: uid('ipay'), amount: Math.round(amount), at: new Date().toISOString().slice(0, 10), note: note?.trim() || undefined };
    setState((prev) => ({
      ...prev,
      corporates: prev.corporates.map((item) => item.id === corporateId ? {
        ...item,
        invoices: item.invoices.map((row) => row.id === invoiceId ? { ...row, paidAmount, paidAt, payments: [...(row.payments ?? []), payment] } : row),
      } : item),
      audits: audit(prev, { actor: prev.session?.name || 'Admin Operasional', action: 'Pembayaran invoice dicatat', entity: invoice.number, detail: `Rp ${Math.round(amount).toLocaleString('id-ID')} dicatat. Sisa Rp ${(outstanding - amount).toLocaleString('id-ID')}.` }),
    }));
    return { ok: true as const };
  }, [state.corporates]);

  const addCorporateBooking = useCallback((corporateId: string, input: { rateId: string; carId: number; startDate: string; endDate: string; startTime: string; endTime: string; pickup: string; destination: string; notes?: string }) => {
    const corporate = state.corporates.find((item) => item.id === corporateId);
    const rate = corporate?.rates.find((item) => item.id === input.rateId);
    const car = state.cars.find((item) => item.id === input.carId);
    if (!corporate || !rate || !car) return { ok: false as const, error: 'Perusahaan, tarif, atau unit tidak ditemukan.' };
    if (car.status === 'Maintenance') return { ok: false as const, error: 'Unit sedang dalam perawatan.' };
    const hours = rentalHours(input.startDate, input.endDate, input.startTime, input.endTime);
    if (hours < MIN_RENTAL_HOURS) return { ok: false as const, error: 'Durasi booking minimal 24 jam.' };
    const conflict = state.bookings.some(
      (booking) => booking.carId === input.carId && !['Dibatalkan', 'Selesai'].includes(booking.status) && rangesOverlap(input.startDate, input.endDate, booking.startDate, booking.endDate),
    );
    if (conflict) return { ok: false as const, error: 'Jadwal bertabrakan dengan booking aktif lain untuk unit ini.' };
    const existing = state.renters.find((renter) => renter.email.toLowerCase() === corporate.email.toLowerCase());
    const renter: Renter = existing ?? {
      id: uid('ren'), name: corporate.pic, email: corporate.email, phone: corporate.phone, address: corporate.address,
      ktpNumber: '6472••••••••0000', simNumber: 'SIM A •••• 0000', docName: corporate.docs[0]?.name, docSize: corporate.docs[0]?.size, docType: corporate.docs[0]?.type,
      verificationStatus: 'Disetujui', verificationNote: 'PIC korporat terverifikasi melalui dokumen kerja sama.', createdAt: new Date().toISOString(),
    };
    const maxNumber = state.bookings.reduce((max, booking) => {
      const match = booking.code.match(/SJL-(\d{4})-(\d+)/);
      return match ? Math.max(max, Number(match[2])) : max;
    }, 0);
    const code = `SJL-${new Date().getFullYear()}-${String(maxNumber + 1).padStart(3, '0')}`;
    const days = Math.max(1, Math.ceil(hours / 24));
    const dpAmount = Math.round(rate.price * 0.3);
    const booking: Booking = {
      id: uid('bkg'), code, carId: input.carId, renterId: renter.id, customerName: corporate.pic, phone: corporate.phone, email: corporate.email,
      startDate: input.startDate, endDate: input.endDate, startTime: input.startTime, endTime: input.endTime,
      rentalType: rate.service.toLowerCase().includes('lepas') ? 'Lepas Kunci' : 'Dengan Driver', service: rate.service as ServiceType,
      pickup: input.pickup, destination: input.destination, notes: input.notes, days, dailyRate: rate.price, driverFee: 0, subtotal: rate.price,
      discount: 0, total: rate.price, dpAmount, commissionRate: 10, commissionAmount: Math.round(rate.price * 0.1), status: 'Menunggu Pembayaran',
      createdAt: new Date().toISOString(), payments: [], corporateId,
      contract: { status: 'Draft', checklistStart: goodCorporateChecklist(), checklistEnd: goodCorporateChecklist(), photosStart: [], photosEnd: [], deposit: car.category === 'SUV' || car.category === 'Minibus' ? 1000000 : 500000 },
    };
    setState((prev) => ({
      ...prev,
      renters: existing ? prev.renters : [renter, ...prev.renters],
      bookings: [booking, ...prev.bookings],
      cars: prev.cars.map((item) => (item.id === car.id ? { ...item, status: 'Dibooking' } : item)),
      audits: audit(prev, { actor: prev.session?.name || 'Admin Operasional', action: 'Corporate booking dibuat', entity: code, detail: `${corporate.company} · ${rate.service} ${rate.route}.` }),
    }));
    return { ok: true as const, code };
  }, [state.corporates, state.cars, state.bookings, state.renters]);

  const updateQuotation = useCallback((code: string, input: { dailyRate: number; driverFee: number; discount: number; note?: string }) => {
    if (input.dailyRate <= 0) return { ok: false as const, error: 'Tarif harian harus lebih dari nol.' };
    if (input.driverFee < 0 || input.discount < 0) return { ok: false as const, error: 'Biaya driver dan diskon tidak boleh negatif.' };
    let error: string | undefined;
    setState((prev) => {
      const booking = prev.bookings.find((item) => item.code === code);
      if (!booking) { error = 'Booking tidak ditemukan.'; return prev; }
      const subtotal = Math.round(input.dailyRate) * booking.days + Math.round(input.driverFee);
      const discount = Math.round(input.discount);
      if (discount > subtotal) { error = 'Diskon melebihi subtotal.'; return prev; }
      const total = subtotal - discount;
      const dpAmount = Math.round(total * 0.3);
      return {
        ...prev,
        bookings: prev.bookings.map((item) => item.code === code ? {
          ...item, dailyRate: Math.round(input.dailyRate), driverFee: Math.round(input.driverFee), subtotal, discount, total, dpAmount,
          commissionAmount: Math.round(total * (item.commissionRate / 100)), quoteNote: input.note?.trim() || undefined,
        } : item),
        audits: audit(prev, { actor: prev.session?.name || 'Admin Operasional', action: 'Quotation diperbarui', entity: code, detail: `Total Rp ${total.toLocaleString('id-ID')}, DP Rp ${dpAmount.toLocaleString('id-ID')}.` }),
      };
    });
    return error ? { ok: false as const, error } : { ok: true as const };
  }, []);

  const registerCustomer = useCallback((input: { name: string; email: string; phone: string; password: string; address: string; ktpNumber: string; simNumber: string }) => {
    if (input.name.trim().length < 3) return { ok: false as const, error: 'Nama lengkap minimal 3 karakter.' };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) return { ok: false as const, error: 'Format email belum benar.' };
    if (input.password.length < 6) return { ok: false as const, error: 'Kata sandi minimal 6 karakter.' };
    if (!/^[0-9+\-\s()]{9,18}$/.test(input.phone.trim())) return { ok: false as const, error: 'Nomor WhatsApp tidak valid.' };
    if (input.address.trim().length < 10) return { ok: false as const, error: 'Alamat lengkap minimal 10 karakter.' };
    if (input.ktpNumber.replace(/\D/g, '').length !== 16) return { ok: false as const, error: 'Nomor KTP harus 16 digit angka.' };
    if (input.simNumber.replace(/\D/g, '').length < 12) return { ok: false as const, error: 'Nomor SIM minimal 12 digit angka.' };
    if (state.users.some((user) => user.email.toLowerCase() === input.email.trim().toLowerCase())) return { ok: false as const, error: 'Email sudah terdaftar.' };
    const userId = uid('usr');
    const renterId = uid('ren');
    const renter: Renter = {
      id: renterId, name: input.name.trim(), email: input.email.trim(), phone: input.phone.trim(), address: input.address.trim(),
      ktpNumber: input.ktpNumber, simNumber: input.simNumber, verificationStatus: 'Menunggu', createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      users: [...prev.users, { id: userId, name: input.name.trim(), email: input.email.trim(), password: input.password, role: 'customer' }],
      renters: [renter, ...prev.renters],
      session: { userId, name: input.name.trim(), email: input.email.trim(), role: 'customer' },
      audits: audit(prev, { actor: input.name.trim(), action: 'Akun penyewa dibuat', entity: input.email.trim(), detail: 'Menunggu unggah dan verifikasi KTP/SIM.' }),
    }));
    return { ok: true as const };
  }, [state.users]);

  const uploadRenterDoc = useCallback((renterId: string, input: { name: string; size: number; type: string }) => {
    if (!input.name) return { ok: false as const, error: 'Pilih berkas KTP/SIM terlebih dahulu.' };
    if (!PROOF_TYPES.includes(input.type)) return { ok: false as const, error: 'Format berkas harus JPG, PNG, atau PDF.' };
    if (input.size > MAX_PROOF_SIZE) return { ok: false as const, error: 'Ukuran berkas maksimal 2 MB.' };
    setState((prev) => ({
      ...prev,
      renters: prev.renters.map((renter) => renter.id === renterId ? { ...renter, docName: input.name, docSize: input.size, docType: input.type, verificationStatus: 'Menunggu', verificationNote: undefined } : renter),
      audits: audit(prev, { actor: prev.session?.name || 'Penyewa', action: 'Dokumen identitas diunggah', entity: prev.renters.find((item) => item.id === renterId)?.name || renterId, detail: `${input.name} menunggu verifikasi admin.` }),
    }));
    return { ok: true as const };
  }, []);

  const resetDemo = useCallback(() => {
    const fresh = createSeedState();
    setState(fresh);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore storage errors.
    }
  }, []);

  const getCar = useCallback((id: number) => state.cars.find((car) => car.id === id), [state.cars]);
  const getRenter = useCallback((id: string) => state.renters.find((renter) => renter.id === id), [state.renters]);
  const getBooking = useCallback((code: string) => state.bookings.find((booking) => booking.code.toLowerCase() === code.trim().toLowerCase()), [state.bookings]);
  const quoteFor = useCallback((booking: Pick<Booking, 'carId' | 'startDate' | 'endDate' | 'startTime' | 'endTime' | 'rentalType' | 'promoCode'>) => {
    const car = state.cars.find((item) => item.id === booking.carId);
    if (!car) return null;
    return calculateQuote({
      dailyRate: car.pricePerDay,
      start: booking.startDate,
      end: booking.endDate,
      startTime: booking.startTime,
      endTime: booking.endTime,
      rentalType: booking.rentalType,
      promoCode: booking.promoCode,
      promos: state.promos,
    });
  }, [state.cars, state.promos]);

  const value = useMemo<StoreContextValue>(() => ({
    state,
    hydrated,
    login,
    logout,
    createBooking,
    addPayment,
    verifyPayment,
    reviewRenter,
    updateBookingStatus,
    updateCarStatus,
    saveContract,
    completeHandover,
    completeReturn,
    markInvoicePaid,
    addCorporate,
    updateCorporate,
    addCorporateRate,
    addCorporateDoc,
    addCorporateInvoice,
    recordInvoicePayment,
    addCorporateBooking,
    updateQuotation,
    registerCustomer,
    uploadRenterDoc,
    resetDemo,
    getCar,
    getRenter,
    getBooking,
    quoteFor,
  }), [state, hydrated, login, logout, createBooking, addPayment, verifyPayment, reviewRenter, updateBookingStatus, updateCarStatus, saveContract, completeHandover, completeReturn, markInvoicePaid, addCorporate, updateCorporate, addCorporateRate, addCorporateDoc, addCorporateInvoice, recordInvoicePayment, addCorporateBooking, updateQuotation, registerCustomer, uploadRenterDoc, resetDemo, getCar, getRenter, getBooking, quoteFor]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

function goodCorporateChecklist() {
  return ['Bodi & Cat', 'Interior & AC', 'Ban & Roda', 'Perlengkapan', 'Surat & Dokumen'].map((label) => ({ label, condition: 'Baik' as const }));
}

export function useStore(): StoreContextValue {
  const context = useContext(StoreContext);
  if (!context) throw new Error('useStore must be used inside AppProvider');
  return context;
}

export function useSessionGuard(roles: Role[] = ['admin', 'owner']) {
  const { state, hydrated } = useStore();
  return {
    hydrated,
    session: state.session,
    allowed: Boolean(state.session && roles.includes(state.session.role)),
  };
}
