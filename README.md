# Suka Jalan RentCar — Rental & Transport Operations

Demo aplikasi operasional rental mobil: situs publik (katalog, promo, booking, pembayaran) plus dashboard admin/owner (verifikasi pembayaran & penyewa, serah terima, armada, invoice korporat, audit log).

Dibangun dengan **Next.js 15 App Router + React 19 + TypeScript strict + Tailwind CSS v4**. Seluruh halaman diekspor sebagai **static site** (`output: 'export'`), tanpa API route/server action.

> Semua data adalah dummy. Nama, nomor telepon, email, dan dokumen tidak merujuk orang atau perusahaan nyata.

---

## Menjalankan

```bash
cd app
npm install
npm run dev          # http://localhost:3000
```

Build produksi (static export ke `app/out`):

```bash
cd app
npm run typecheck    # tsc --noEmit
npm run build        # next build -> app/out
```

Melihat hasil build:

```bash
cd app
python3 -m http.server 4321 --directory out
# buka http://127.0.0.1:4321
```

Catatan: `npm start` tidak dipakai karena output berupa static export. Jalankan lewat static file server seperti contoh di atas (`npx serve out` juga bisa).

---

## Akun demo

| Peran | Email | Password |
| --- | --- | --- |
| Admin operasional | `admin@rentcar.test` | `admin123` |
| Owner | `owner@rentcar.test` | `owner123` |
| Customer | `customer@rentcar.test` | `customer123` |

Login admin/owner: `/admin/login`. Halaman customer memakai data booking yang sudah di-seed; tidak ada autentikasi customer untuk demo ini.

### Kode booking seed

| Kode | Penyewa | Unit | Status | Skenario |
| --- | --- | --- | --- | --- |
| `SRC-2026-001` | Rudi Hartono | Toyota Fortuner | Dikonfirmasi | DP valid, siap serah terima |
| `SRC-2026-002` | Sinta Maharani | Honda Civic | Berjalan | Lunas, sudah serah terima |
| `SRC-2026-003` | Budi Santoso | Toyota Hiace | Menunggu Pembayaran | Bukti QRIS menunggu verifikasi |
| `SRC-2026-004` | Maya Putri | Nissan Livina | Dikonfirmasi | DP valid, SIM perlu perbaikan |
| `SRC-2026-005` | Andi Wijaya | Mitsubishi Pajero Sport | Menunggu Pembayaran | Penyewa ditolak, unit maintenance |
| `SRC-2026-006` | Dewi Lestari | Honda Brio | Selesai | Sudah dikembalikan |

Cari booking di `/booking/lacak`. Invoice: `/booking/invoice?code=SRC-2026-001`.

---

## Alur demo yang bisa dicoba

### Sisi pelanggan
1. **Beranda → cek ketersediaan** (`/`): pilih tanggal, unit, lalu cari. Unit yang bentrok ditandai.
2. **Katalog** (`/cars`): filter kategori/transmisi/kapasitas/harga, cek ketersediaan per tanggal, urutkan.
3. **Booking** (`/booking`): pilih unit + tanggal, isi data penyewa, unggah KTP/SIM (validasi tipe & ukuran), setujui syarat. Sistem menghitung total, DP 30%, sisa pelunasan, komisi, dan memblokir jadwal bentrok.
4. **Pembayaran** (`/booking/sukses?code=…`): DP atau pelunasan via transfer/QRIS, unggah bukti (JPG/PNG/PDF maks 2 MB), lihat riwayat, salin ringkasan WhatsApp, buka invoice.
5. **Lacak** (`/booking/lacak`): status timeline, pembayaran, blocker serah terima, ringkasan kontrak.
6. **Invoice** (`/booking/invoice?code=…`): rincian biaya, status bayar, instruksi transfer/QRIS, siap cetak/PDF.

### Sisi admin/owner
1. **Ringkasan** (`/admin`): metrik pendapatan, komisi, piutang, antrean tindakan, jadwal terdekat, audit terbaru, reset data demo (owner).
2. **Transaksi** (`/admin/bookings`): cari/filter, ekspor CSV, buka detail.
3. **Detail transaksi** (`/admin/bookings/detail?code=…`): verifikasi pembayaran, review penyewa, isi kontrak, serah terima (odometer/BBM/checklist/foto), pengembalian, ubah status booking/unit, audit trail.
4. **Pembayaran** (`/admin/payments`): antrean bukti transfer/QRIS, valid/tolak dengan alasan wajib.
5. **Armada** (`/admin/fleet`): kalender okupansi bulanan, status unit, deteksi bentrok.
6. **Penyewa** (`/admin/renters`): verifikasi KTP/SIM (Menunggu, Perlu Perbaikan, Disetujui, Ditolak).
7. **Korporat** (`/admin/corporate`): pelanggan korporat, tarif khusus, invoice, jatuh tempo, DPD, tandai lunas.
8. **Audit log** (`/admin/audit`): pencarian, filter aktor/aksi, ekspor CSV.
9. **Berita acara** (`/admin/handover/print?code=…`): dokumen serah terima siap cetak/PDF, hanya untuk admin/owner.

Aturan serah terima: penyewa **Disetujui**, pembayaran valid minimal sebesar DP, odometer & BBM awal terisi, checklist lengkap, minimal 1 foto awal. Kontrak final terkunci sampai syarat terpenuhi.

### Aturan harga
- DP 30% dari total; pelunasan = total − pembayaran valid.
- Biaya driver Rp 150.000/hari untuk tipe "Dengan Driver".
- Komisi default 10% dari total.
- Promo: `WEEKEND` 10%, `NATARU` Rp 200.000 (min Rp 1 jt), `CORP20` 20% (min Rp 5 jt), `LONG7` 15%, `NEWUSER10` 10%.

---

## Batasan static export

Karena `next build` menghasilkan file statis murni (tanpa server):

- **Tidak ada backend/API.** Semua perubahan state disimpan di `localStorage` browser dengan key `rentcar-operations-v1`, di-seed deterministik dari `src/lib/seed.ts`.
- **Tidak ada sinkronisasi antar browser/perangkat.** Data hilang bila storage dibersihkan; owner bisa memakai **Reset data demo** di `/admin`.
- **Upload hanya metadata.** Nama, tipe, dan ukuran berkas disimpan; isi berkas tidak diunggah/disimpan. Validasi tipe & ukuran dilakukan di client.
- **Login demo memakai kredensial plaintext** di seed dan pengecekan role di client — bukan autentikasi produksi.
- **QRIS/transfer tidak terintegrasi payment gateway.** Verifikasi pembayaran manual oleh admin.
- **Pencarian & filter berjalan di client**, cocok untuk dataset demo.
- SQL schema/seed di `docs/` adalah representasi relasional untuk pengembangan backend berikutnya, bukan database yang berjalan di demo ini.

Untuk produksi, pindahkan `src/lib/store.tsx` ke API/server actions + database, gunakan object storage untuk dokumen, dan auth server-side (mis. Supabase Auth/Clerk) dengan RBAC.

---

## Struktur proyek

```
app/
  next.config.mjs            # output: 'export', trailingSlash, unoptimized images
  src/app/
    page.tsx                 # beranda
    cars/                    # katalog + filter client
    promo-aktif/             # promo
    tentang/                 # profil, visi/misi/nilai
    cara-booking/            # langkah + FAQ
    faq/                     # FAQ per topik (akordeon)
    kontak/                  # kontak, jam operasional, form demo
    booking/                 # form booking, sukses/bayar, lacak, invoice
    admin/                   # login, ringkasan, bookings, payments, fleet,
                             # renters, corporate, audit, handover/print
  src/components/            # PublicShell, SiteHeader/Footer, AdminShell, UI, ikon, art
  src/lib/                   # types, seed, store (localStorage), pricing, format,
                             # readiness, whatsapp
  docs/schema.sql            # skema PostgreSQL (relasional)
  docs/seed.sql              # seed dummy untuk skema tersebut
  out/                       # hasil static export
```

### Model data

`Car`, `Renter`, `Booking`, `Payment`, `Contract`, `Corporate`, `CorporateInvoice`, `Promo`, `Review`, `AuditEntry`, `User` — lihat `src/lib/types.ts` dan `docs/schema.sql`.

---

## Verifikasi

Terakhir dijalankan dari `app/`:

```bash
npm run typecheck   # lulus, tanpa error
npm run build       # 24 halaman statis, sukses, out/ terbentuk
```

Uji alur dengan Playwright (static server di port 4321):

- Drawer mobile 390 px: terbuka, tombol X terlihat, tertutup kembali.
- Konflik jadwal: peringatan tampil dan tombol booking nonaktif.
- Buat booking baru → kode `SRC-2026-007`.
- Unggah pembayaran DP → muncul di antrean admin.
- Admin validasi pembayaran → status booking menjadi Dikonfirmasi; halaman lacak menampilkan pembayaran Valid.
- Admin setujui penyewa → status berubah Disetujui.
- Tandai invoice korporat lunas → berhasil.
- Audit log mencatat booking, pembayaran, verifikasi penyewa, dan invoice.
- Semua halaman utama: HTTP 200, tanpa horizontal scroll pada 1440 px dan 375 px, tanpa error runtime.

---

## Lisensi & konten

Konten teks/struktur halaman publik direkonstruksi dari capture untuk keperluan demo. Merek asli diganti menjadi **Suka Jalan RentCar**; nomor telepon/email/WhatsApp memakai nilai dummy (`.test`, `6281234567890`). Tidak ada aset atau kode dari situs asli.
