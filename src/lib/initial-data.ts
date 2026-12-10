import type { AppState, DeliveryPacket, PromptNote, Task } from "@/types/task";
import {
  getCurrentMonthKey,
  getCurrentWeekKey,
  getOffsetWeekKey,
} from "@/lib/cycle-reset";
import { createFullGkiDeliveryPackets } from "@/lib/gki-delivery-data";

export const STORAGE_KEY = "gki_tegal_task_note_tracker_v1";

export const DEFAULT_DELIVERY_SOP =
  "1. Masukkan surat sesuai nama & kode penerima ke dalam masing-masing plastik (perhatikan catatan khusus seperti 'Pisah plastik' atau 'Dapat 1 renungan'), lalu centang 'Sudah Dipacking'.\n2. Klik 'Urutkan Terdekat (dari GKI Tegal)' atau 'Urutkan dari Lokasi Saya (GPS)' sebelum berangkat agar rute paling efisien.\n3. Ikuti kartu 'Petunjuk Tujuan Terdekat Berikutnya' di bagian atas, klik 'Buka Navigasi Google Maps' untuk petunjuk arah, lalu klik 'Sudah Diantar & Lanjut Berikutnya' setelah diserahkan.";

export function createInitialDeliveryPackets(): DeliveryPacket[] {
  return createFullGkiDeliveryPackets();
}

export function createInitialTasks(): Task[] {
  const now = new Date().toISOString();

  return [
    {
      id: "task_mingguan_1",
      title: "Administrasi & Dokumen Mingguan (2 Dokumen Utama)",
      cycle: "mingguan",
      dueLabel: "Setiap Jumat, 15:00 WIB",
      picContact: "Sekretaris Majelis Jemaat / Staf Tata Usaha",
      sopNotes:
        "Selalu cek folder arsip minggu lalu sebagai acuan format agar tidak perlu membuat dari nol.\n\nTips Anti-Lupa:\n- Pastikan tanggal ibadah Minggu, nama pelayan firman, dan jadwal kegiatan sudah sesuai pembaruan grup koordinasi.\n- Cek ulang format penomoran surat / warta sebelum dicetak.",
      checklist: [
        {
          id: "chk_m1_1",
          text: "Siapkan draf Dokumen 1 (Sesuaikan format minggu berjalan)",
          completed: false,
        },
        {
          id: "chk_m1_2",
          text: "Siapkan draf Dokumen 2 (Cek ulang data/jadwal terbaru)",
          completed: false,
        },
        {
          id: "chk_m1_3",
          text: "Verifikasi ejaan, tanggal, dan nama-nama yang tercantum",
          completed: false,
        },
        {
          id: "chk_m1_4",
          text: "Cetak / kirim file final ke pihak terkait",
          completed: false,
        },
      ],
      quickLinks: [
        {
          id: "lnk_m1_1",
          label: "Folder Arsip Dokumen Mingguan (Google Drive)",
          url: "https://drive.google.com",
        },
      ],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "task_bulanan_1",
      title: "Rekapitulasi & Laporan Bulanan",
      cycle: "bulanan",
      dueLabel: "Jatuh tempo: Tanggal 28 setiap bulan",
      picContact: "Bendahara & Sekretaris Majelis Jemaat",
      sopNotes:
        "Karena dikerjakan sebulan sekali, pastikan cek catatan bulan sebelumnya untuk mengingat bagian mana saja yang biasanya diminta revisi.\n\nChecklist Pengingat:\n- Pastikan seluruh lampiran dari minggu ke-1 hingga minggu terakhir bulan berjalan sudah masuk.\n- Simpan salinan PDF final di folder arsip bulanan sebelum diserahkan.",
      checklist: [
        {
          id: "chk_b1_1",
          text: "Kumpulkan seluruh arsip dokumen mingguan selama 1 bulan terakhir",
          completed: false,
        },
        {
          id: "chk_b1_2",
          text: "Rekap data ke dalam format laporan bulanan",
          completed: false,
        },
        {
          id: "chk_b1_3",
          text: "Konfirmasi kelengkapan data sebelum diserahkan",
          completed: false,
        },
      ],
      quickLinks: [
        {
          id: "lnk_b1_1",
          label: "Template Laporan Bulanan",
          url: "https://docs.google.com",
        },
      ],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "task_tahunan_1",
      title: "Penyusunan & Pencetakan Buku Tahunan",
      cycle: "tahunan",
      dueLabel: "Target rampung: Akhir Tahun Pelayanan",
      picContact: "Tim Penyusun Buku, Majelis Jemaat & Percetakan",
      sopNotes:
        "Jangan kerjakan sekaligus. Cicil per bab atau per bagian setiap ada waktu luang di luar tugas mingguan.\n\nCatatan Produksi:\n- Catat tanggal terima materi dari setiap komisi/bidang agar mudah di-follow up.\n- Simpan versi file layout (v1, v2, final) terpisah sebelum dikirim ke percetakan.",
      checklist: [
        {
          id: "chk_t1_1",
          text: "Tahap 1: Pengumpulan materi dan data dari masing-masing komisi/bidang",
          completed: false,
        },
        {
          id: "chk_t1_2",
          text: "Tahap 2: Penyusunan kerangka dan layout awal dokumen buku",
          completed: false,
        },
        {
          id: "chk_t1_3",
          text: "Tahap 3: Proofreading dan koreksi draf bersama tim/majelis",
          completed: false,
        },
        {
          id: "chk_t1_4",
          text: "Tahap 4: Finalisasi desain cover, daftar isi, dan siap cetak",
          completed: false,
        },
      ],
      quickLinks: [
        {
          id: "lnk_t1_1",
          label: "Folder Materi Buku Tahunan",
          url: "https://drive.google.com",
        },
      ],
      createdAt: now,
      updatedAt: now,
    },
  ];
}

export function createInitialPromptNotes(): PromptNote[] {
  const now = new Date();
  const isoNow = now.toISOString();
  const thisWeek = getCurrentWeekKey(now);
  const lastWeek = getOffsetWeekKey(-1, now);

  return [
    {
      id: "prm_1",
      title: "Poster Ibadah Minggu & Warta Jemaat",
      weekKey: thisWeek,
      weekTheme: "Ibadah Minggu Berjalan",
      promptText:
        "Warm minimalist church worship background, soft golden morning light streaming through stained glass onto warm cream linen texture, subtle olive branch silhouette at the bottom corners, calm and welcoming atmosphere, clean center space for typography, high resolution, editorial illustration style",
      negativePrompt: "random text, letters, watermark, dark gloomy colors, blurry",
      styleTag: "4:5 (IG) • Ilustrasi Hangat",
      generated: false,
      createdAt: isoNow,
      updatedAt: isoNow,
    },
    {
      id: "prm_2",
      title: "Background Slide Ayat & Pengumuman",
      weekKey: lastWeek,
      weekTheme: "Minggu Lalu",
      promptText:
        "Serene watercolor landscape of peaceful sunrise over gentle hills, soft sage green and warm amber palette, minimalist composition with ample negative space in the center for readable Bible verse text, gentle paper grain texture, ultra clean",
      negativePrompt: "text, watermark, people, cluttered details",
      styleTag: "16:9 (Slide) • Watercolor",
      generated: true,
      createdAt: isoNow,
      updatedAt: isoNow,
    },
  ];
}

export function createInitialAppState(): AppState {
  const tasks = createInitialTasks();
  return {
    tasks,
    activeFocusTaskId: tasks[0]?.id ?? null,
    scratchpadText: "",
    scratchpadItems: [
      {
        id: "scr_1",
        text: "Tanyakan jadwal rapat Majelis bulan ini untuk dimasukkan ke dokumen mingguan",
        createdAt: new Date().toISOString(),
      },
    ],
    deliveryPackets: createInitialDeliveryPackets(),
    deliverySopNote: DEFAULT_DELIVERY_SOP,
    promptNotes: createInitialPromptNotes(),
    lastWeeklyResetKey: getCurrentWeekKey(),
    lastMonthlyResetKey: getCurrentMonthKey(),
  };
}
