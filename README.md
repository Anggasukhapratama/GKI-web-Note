# Task & Note Tracker — Amanah Kerja & Panduan SOP

Aplikasi web berbasis dashboard minimalis dengan nuansa Islami modern untuk membantu mengelola siklus tugas administrasi (**Mingguan**, **Bulanan**, **Tahunan**) dan **Pengantaran Surat Jemaat** lengkap dengan panduan SOP anti-lupa.

## Fitur Utama

- **Mode Fokus (Active Focus Card)**: Menampilkan 1 tugas prioritas di bagian atas layar lengkap dengan checklist interaktif, progres (%), catatan SOP, kontak PIC, dan tautan cepat.
- **Tab Kategorisasi Siklus + Auto-Reset**:
  - **Mingguan**: Checklist otomatis ter-reset setiap hari **Senin** (catatan SOP tetap tersimpan).
  - **Bulanan**: Checklist otomatis ter-reset setiap **tanggal 1** dengan label pengingat jatuh tempo.
  - **Tahunan**: Tampilan khusus berbasis **Milestone** untuk proyek besar seperti penyusunan buku.
- **Tab Antar Surat (Pengantaran Surat Jemaat)**:
  - Pengelompokan **1 Plastik = 1 Alamat** yang dapat berisi 1 atau banyak surat/penerima.
  - Urutkan otomatis berdasarkan **alamat terdekat (km)** atau geser manual (`↑` / `↓`).
  - Status 2 tahap (**Sudah Dipacking** → **Sudah Diantar**) + catatan penerimaan + tombol **Buka Rute Google Maps**.
- **Panel Slide-Over Detail & SOP**: Edit checklist, catatan SOP pribadi, kontak PIC, dan tautan cepat tanpa menutup halaman utama.
- **Catatan Kilat (Quick Scratchpad)**: Catat instruksi mendadak dan ubah menjadi tugas resmi dengan 1 klik.
- **Desain Islami & Responsif**: Header Basmalah, tanggal Masehi + Hijriah otomatis, kartu **Pengingat Iman & Doa Bekerja Harian**, dan tampilan responsif untuk laptop maupun HP.
- **Cadangkan & Pulihkan (JSON)**: Ekspor dan impor data lokal (`localStorage`) kapan saja.

## Tech Stack

- **Next.js 15 (App Router)** + **TypeScript**
- **Tailwind CSS v4**
- **Lucide Icons**
- **LocalStorage** (MVP siap pakai tanpa login)

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Buka `http://localhost:3000` di browser.
