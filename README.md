# Suka Jalan — Sistem Rental & Transportasi

Aplikasi web (Next.js App Router + TypeScript + Tailwind CSS v4) untuk CV. Suka Jalan Indonesia.
Tampilan publik mengikuti struktur situs rental kendaraan referensi; isi, data, dan aturan bisnis
disesuaikan dengan dokumen proposal dan UAT EPD 1–EPD 4 di folder `Document`.

## Menjalankan

```bash
cd app
npm install
npm run build      # menghasilkan folder out/ (static export)
npx serve out      # atau: python3 -m http.server 3000 --directory out
```

Buka `http://localhost:3000`.

## Akun demo

| Peran | Email | Kata sandi | Akses |
| --- | --- | --- | --- |
| Admin | `admin@sukajalan.test` | `admin123` | Operasional: verifikasi, pembayaran, kontrak, armada, korporat |
| Owner | `owner@sukajalan.test` | `owner123` | Pemantauan/rekap (aksi ubah data dibatasi) |
| Penyewa | `customer@sukajalan.test` | `customer123` | Portal penyewa: KTP/SIM, booking, invoice |

Login: `/admin/login` (admin/owner/penyewa) atau portal penyewa `/akun`.

## Halaman

- Publik: `/`, `/cars`, `/layanan`, `/promo-aktif`, `/tentang`, `/cara-booking`, `/faq`, `/kontak`
- Booking: `/booking`, `/booking/sukses`, `/booking/lacak`, `/booking/invoice`
- Penyewa: `/akun`
- Admin/Owner: `/admin`, `/admin/bookings`, `/admin/payments`, `/admin/fleet`, `/admin/renters`,
  `/admin/corporate`, `/admin/audit`, `/admin/handover/print`

## Data uji mengikuti dokumen UAT

Data disimpan di `localStorage` browser (kunci `sukajalan-operations-v2`). Reset lewat tombol
**Reset data demo** di dashboard admin.

| Kode | Data |
| --- | --- |
| DU-01 | PT Borneo Sejahtera Mandiri, Jl. Ahmad Yani No. 10, Samarinda |
| DU-02 | Andi Pratama, Staf Operasional, 0812-9876-5432 |
| DU-03 | Corporate rate Airport Transfer SMD–BPP Rp 600.000 |
| DU-04 | `perjanjian_kerjasama_uji.pdf`, `dokumen_jaminan_uji.pdf` |
| DU-05 | Corporate booking Samarinda → Bandara SAMS |
| DU-08 | Invoice terbit hari ini, jatuh tempo +14 hari, Rp 600.000 (Belum Lunas) |
| DU-09 | Invoice terbit −20 hari, jatuh tempo −5 hari, Rp 600.000 (Overdue, DPD 5) |
| DU-10 | Pelunasan Rp 600.000 (parsial Rp 300.000 juga didukung) |
| DU-11 | Akses admin tanpa login ditolak; berkas hanya untuk admin berwenang |
| DU-12 | Uji responsif laptop dan ponsel |

Contoh booking: `SJL-2026-001` (DP valid), `SJL-2026-003` (menunggu verifikasi DP),
`SJL-2026-006` (selesai dengan berita acara pengembalian).

## Aturan bisnis yang diterapkan

- Durasi sewa minimal 24 jam; booking yang bertabrakan dengan jadwal aktif ditolak.
- DP 30% mengunci jadwal; pelunasan penuh wajib sebelum serah terima.
- Deposit jaminan dicatat terpisah dari pembayaran sewa.
- Verifikasi KTP/SIM: Menunggu, Perlu Perbaikan, Disetujui, Ditolak (dengan catatan).
- Corporate rate disimpan per layanan/rute dan tidak mengubah nilai booking lama.
- Invoice: tanggal jatuh tempo tidak boleh lebih awal dari tanggal terbit; mendukung
  pembayaran parsial; status Lunas / Belum Lunas / Overdue dan DPD dihitung otomatis.
- Owner hanya memantau; aksi verifikasi/ubah data dibatasi untuk admin.
- Generator teks WhatsApp memuat kode, layanan/unit, jadwal, kontak, dan status pembayaran.

## Batasan demo statis

Static export tidak memiliki server. Unggah berkas hanya menyimpan nama, tipe, dan ukuran
(bukan isi berkas); tidak ada payment gateway, e-Faktur, GPS, atau verifikasi identitas otomatis.
Semua data fiktif dan tidak menggunakan data pribadi nyata.