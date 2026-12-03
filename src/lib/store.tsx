'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { createSeedState } from './seed';
import { calculateQuote, rangesOverlap, type Quote } from './pricing';
import { uid } from './format';
import type {
  AppState,
  AuditEntry,
  Booking,
  BookingStatus,
  Car,
  CarStatus,
  Contract,
  Payment,
  PaymentKind,
  PaymentMethod,
  Renter,
  Role,
  Session,
  VerificationStatus,
} from './types';

const STORAGE_KEY = 'rentcar-operations-v1';

export interface CreateBookingInput {
  carId: number;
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
  resetDemo: () => void;
  getCar: (id: number) => Car | undefined;
  getRenter: (id: string) => Renter | undefined;
  getBooking: (code: string) => Booking | undefined;
  quoteFor: (booking: Pick<Booking, 'carId' | 'startDate' | 'endDate' | 'startTime' | 'endTime' | 'rentalType' | 'promoCode'>) => Quote | null;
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

    const quote = calculateQuote({
      dailyRate: car.pricePerDay,
      start: input.startDate,
      end: input.endDate,
      startTime: input.startTime,
      endTime: input.endTime,
      rentalType: input.rentalType,
      promoCode: input.promoCode,
      promos: state.promos,
    });
    if (quote.days <= 0) return { ok: false as const, error: 'Tanggal selesai harus setelah tanggal mulai.' };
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
      const match = booking.code.match(/SRC-(\d{4})-(\d+)/);
      return match ? Math.max(max, Number(match[2])) : max;
    }, 0);
    const code = `SRC-${new Date().getFullYear()}-${String(maxNumber + 1).padStart(3, '0')}`;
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
        audits: audit(prev, { actor: input.customerName, action: 'Booking dibuat', entity: code, detail: `Booking ${car.name} untuk ${input.startDate} s/d ${input.endDate}.` }),
      };
    });

    return { ok: true as const, code };
  }, [state.cars, state.bookings, state.renters, state.promos]);

  const addPayment = useCallback((code: string, input: { kind: PaymentKind; method: PaymentMethod; amount: number; proofName?: string; proofType?: string; proofSize?: number }) => {
    const booking = state.bookings.find((item) => item.code === code);
    if (!booking) return { ok: false as const, error: 'Booking tidak ditemukan.' };
    if (input.amount <= 0) return { ok: false as const, error: 'Nominal pembayaran harus lebih dari nol.' };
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
    const paid = booking.payments.filter((payment) => payment.status === 'Valid').reduce((sum, payment) => sum + payment.amount, 0);
    if (paid < booking.dpAmount) return { ok: false as const, error: 'Pembayaran DP yang valid belum mencukupi syarat serah terima.' };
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
          ? { ...corporate, invoices: corporate.invoices.map((invoice) => (invoice.id === invoiceId ? { ...invoice, paidAt: new Date().toISOString().slice(0, 10) } : invoice)) }
          : corporate,
      ),
      audits: audit(prev, { actor: prev.session?.name || 'Admin Operasional', action: 'Invoice corporate lunas', entity: invoiceId, detail: `Invoice ${invoiceId} ditandai lunas.` }),
    }));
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
    resetDemo,
    getCar,
    getRenter,
    getBooking,
    quoteFor,
  }), [state, hydrated, login, logout, createBooking, addPayment, verifyPayment, reviewRenter, updateBookingStatus, updateCarStatus, saveContract, completeHandover, completeReturn, markInvoicePaid, resetDemo, getCar, getRenter, getBooking, quoteFor]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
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
