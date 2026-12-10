import type { DeliveryPacket } from "@/types/task";
import {
  GKI_TEGAL_ORIGIN,
  resolveAddressGeo,
  sortPacketsByNearestRoute,
} from "@/lib/delivery-routing";

interface SeedRecipient {
  code: string;
  name: string;
  renungan?: boolean;
}

/**
 * Daftar kode penerima dengan tulisan MERAH / PUTIH (atau catatan khusus renungan)
 * berdasarkan 12 lembar foto daftar pengantaran GKI Tegal.
 * Pengguna tetap bisa mengubah (toggle 1-klik) status renungan per penerima di aplikasi.
 */
const RENUNGAN_RECIPIENT_CODES = new Set<string>([
  // Lembar 1
  "No. 10 A",
  "No. 21 B",
  "No. 85 B",
  // Lembar 2
  "No. 85 C",
  "No. 4 B",
  "No. 57 D",
  "No. 46 D",
  // Lembar 3
  "No. 158 B",
  "No. 76 C",
  "No. 2 E",
  "No. 84 A",
  // Lembar 4
  "No. 89 B",
  "No. 11 B",
  "No. 69 C",
  "No. 50 B",
  "No. 109 A",
  "No. 98 B",
  // Lembar 5
  "No. 54 C",
  "No. 10 B",
  "No. 135 B",
  "No. 27 C",
  // Lembar 6
  "No. 99 B",
  "No. 95 B",
  "No. 19 C",
  // Lembar 7
  "No. 16 C",
  "No. 91 A",
  "No. 5 D",
  // Lembar 8
  "No. 19 B",
  "No. 75 B",
  "No. 96 A",
  "No. 28 C",
  "No. 107 C",
  "No. 30 A",
  "No. 48 C",
  "No. 56 E",
  // Lembar 9
  "No. 30 B",
  "No. 14 B",
  "No. 10 C",
  "No. 72 A",
  "No. 99 D",
  // Lembar 10
  "No. 132 B",
  "No. 133 B",
  "No. 90 E",
  "No. 20 E",
  "No. 44 E",
  "No. 8 E",
  // Lembar 11
  "No. 46 C",
  "No. 80 E",
  "No. 98 E",
  "No. 111 E",
  "No. 112 E",
  "No. 113 E",
  "No. 114 E",
  // Lembar 12
  "No. 52 C",
  "No. 41 B",
  "No. 108 D",
  "No. 32 E",
  // Lembar 13
  "No. 25 A",
  "No. 37 D",
  "No. 32 A",
  "No. 91 C",
  "No. 43 C",
  // Lembar 14
  "No. 12 B",
  "No. 62 E",
  "No. 122 C",
  // Lembar 15
  "No. 52 E",
  "No. 30 C",
  "No. 30 E",
  // Lembar 16
  "No. 35 A",
  "No. 59 A",
  "No. 18 A",
  "No. 61 B",
]);

interface SeedHousehold {
  address: string;
  areaZone?: string;
  specialNote?: string;
  recipients: SeedRecipient[];
}

/**
 * Daftar lengkap pengantaran surat jemaat GKI Tegal (12 lembar)
 * Dikelompokkan per alamat = 1 plastik, termasuk catatan khusus tulisan tangan.
 */
const GKI_DELIVERY_SEEDS: SeedHousehold[] = [
  // === LEMBAR 1 ===
  {
    address: "Jl. Mliwis No. 52, Randugunting, Tegal",
    recipients: [
      { code: "No. 1 C", name: "Bp. Regori B. Nababan" },
      { code: "No. 2 C", name: "Ibu Priyanti Napitu" },
      { code: "No. 106 D", name: "Sdri. Marta br. Nababan" },
      { code: "No. 107 D", name: "Sdri. Elisabet R. br. Nababan" },
    ],
  },
  {
    address: "Jl. Al Fatah, Puri Sebayu E-7, Tegal",
    recipients: [
      { code: "No. 116 A", name: "Ibu Nianawati" },
      { code: "No. 15 B", name: "Sdr. O. Yudha Prayitno" },
      { code: "No. 38 C", name: "Sdri. Felicia Elvira P." },
    ],
  },
  {
    address: "Griya Ruslani No. 20, Pekauman, Tegal",
    recipients: [
      { code: "No. 66 A", name: "Bp. Jermia Soeharsa" },
      { code: "No. 67 A", name: "Ibu Harjati Gunawan" },
    ],
  },
  {
    address: "Jl. Ruslani HS II, Permata Bahari 3/9, Tegal",
    recipients: [
      { code: "No. 10 A", name: "Bp. Trimoodi Moesi" },
      { code: "No. 55 E", name: "Pdt. Em. Priscilla Agustina" },
      { code: "No. 88 D", name: "Bp. Rikonaldo Kristi" },
      { code: "No. 70 A", name: "Ibu Y. C. Alethea Adi" },
    ],
  },
  {
    address: "Grand Citra Bahari Kav. 29, Tegal",
    recipients: [
      { code: "No. 94 B", name: "Ibu Soelistioningsih S." },
      { code: "No. 125 C", name: "Sdr. Benedict N. Subijanto" },
      { code: "No. 117 C", name: "Sdr. Matthew N. Subijanto" },
    ],
  },
  {
    address: "Citra Bahari C-18, Debong Lor, Tegal",
    recipients: [
      { code: "No. 87 B", name: "Bp. A. Eko Soerjono" },
      { code: "No. 88 B", name: "Ibu Tirza Agustina" },
      { code: "No. 21 B", name: "Ibu Ratna Setiawati" },
      { code: "No. 85 B", name: "Ibu Jessica M. Rosemarry" },
      { code: "No. 149 A", name: "Sdr. Polando P. Margasho" },
    ],
  },
  {
    address: "Citra Bahari C-25, Debong Lor, Tegal",
    recipients: [
      { code: "No. 87 C", name: "Bp. Abas Gunawan" },
      { code: "No. 88 C", name: "Ibu Hariani Wibowo" },
      { code: "No. 145 B", name: "Sdri. Esther C. Gunawan" },
      { code: "No. 98 C", name: "Sdr. Samuel C. Gunawan" },
    ],
  },
  {
    address: "Citra Bahari D-77, Debong Lor, Tegal",
    recipients: [
      { code: "No. 47 A", name: "Pdt. Em. Stepanus S.T." },
      { code: "No. 48 A", name: "Ibu Elizabeth Triyoso" },
    ],
  },

  // === LEMBAR 2 ===
  {
    address: "Jl. AR. Hakim 46, Randugunting, Tegal",
    specialNote: "No. 34 D dilingkari di lembar 12",
    recipients: [
      { code: "No. 35 D", name: "Ibu Sagita Noviastuti S." },
      { code: "No. 104 D", name: "Sdri. S. Della Sandra Adi" },
      { code: "No. 34 D", name: "Bp. Thomas Kisworo" },
    ],
  },
  {
    address: "Jl. AR. Hakim 29, Mangkukusuman, Tegal",
    recipients: [
      { code: "No. 73 B", name: "Ibu Yoeliyanti Tarsono Y." },
      { code: "No. 14 D", name: "Bp. Poh Andreas Suseno" },
    ],
  },
  {
    address: "Jl. Raya Utara 193, Adiwerna",
    recipients: [
      { code: "No. 89 E", name: "Ibu F. D. Noviyanti Poh" },
      { code: "No. 75 E", name: "Sdri. Trifena Grace Monica" },
      { code: "No. 1 E", name: "Sdr. Yonatan Prahalio" },
    ],
  },
  {
    address: "Jl. Gajah Mada 109, Pekauman, Tegal",
    recipients: [
      { code: "No. 85 C", name: "Ibu Magdalena Rita Waty" },
      { code: "No. 86 C", name: "Bp. Michael I. Pramana" },
      { code: "No. 108 A", name: "Bp. Richard A. Pramana" },
      { code: "No. 105 D", name: "Sdr. Andrew Valentino A. P." },
    ],
  },
  {
    address: "Jl. Kauman Tengah 26, Pekauman, Tegal",
    recipients: [{ code: "No. 70 B", name: "Ibu Ginawati Siarif" }],
  },
  {
    address: "Jl. Diponegoro 10, Pekauman, Tegal",
    recipients: [{ code: "No. 9 D", name: "Ibu Lies Komalasari" }],
  },
  {
    address: "Jl. Hos Cokroaminoto 27, Pekauman, Tegal",
    recipients: [
      { code: "No. 4 B", name: "Ibu Erlina Tjondro" },
      { code: "No. 57 D", name: "Sdri. Ester Imelda Willyarto" },
    ],
  },
  {
    address: "Jl. Hos Cokroaminoto 29, Pekauman, Tegal",
    recipients: [
      { code: "No. 150 A", name: "Sdr. Herzel S. Limantoro" },
      { code: "No. 150 B", name: "Sdr. Hans T. Limantoro" },
    ],
  },
  {
    address: "Jl. Sindoro 12, Panggung, Tegal",
    recipients: [
      { code: "No. 39 A", name: "Ibu Hana Lanawati" },
      { code: "No. 28 D", name: "Ibu E. Theodora O." },
      { code: "No. 83 A", name: "Ibu Martha Megawati" },
    ],
  },
  {
    address: "Jl. KH. Nachrawi 3, Mangkukusuman, Tegal",
    recipients: [{ code: "No. 84 B", name: "Ibu Yuliani" }],
  },
  {
    address: "Jl. Kauman Utara 14, Pekauman, Tegal",
    recipients: [
      { code: "No. 46 D", name: "Bp. Daud Suleiman W." },
      { code: "No. 60 D", name: "Ibu N. Liem Tjoen Niang" },
      { code: "No. 139 B", name: "Sdri. Yana S. Wibowo" },
    ],
  },
  {
    address: "Jl. Kartini 50, Mangkukusuman, Tegal",
    recipients: [
      { code: "No. 64 D", name: "Ibu Naoemi Martini S. S." },
      { code: "No. 68 D", name: "Sdri. A. Nesya D. Kusuma" },
      { code: "No. 69 D", name: "Sdr. Hadryan E. Kusuma" },
      { code: "No. 103 D", name: "Sdr. Kennard J. Kusuma" },
    ],
  },
  {
    address: "Jl. Jati No. 4, Mintaragen, Tegal",
    recipients: [
      { code: "No. 107 A", name: "Ibu Megawati Sutjiono" },
      { code: "No. 102 D", name: "Sdri. Angela Candy A. S." },
    ],
  },

  // === LEMBAR 3 ===
  {
    address: "Jl. A. Yani 146, Mintaragen, Tegal",
    recipients: [
      { code: "No. 39 C", name: "Bp. Robertus Sugianto S." },
      { code: "No. 40 C", name: "Ibu Lina Gunawati S." },
    ],
  },
  {
    address: "Jl. A. Yani 184 B, Mintaragen, Tegal",
    recipients: [
      { code: "No. 19 E", name: "Bp. N. Harry Kristiawan" },
      { code: "No. 22 C", name: "Ibu Diana Hanani S." },
      { code: "No. 110 D", name: "Sdr. C. Glenn Kristiawan" },
    ],
  },
  {
    address: "Perum. Tegal Permai, Jl. Arimbi No. 17, Kejambon, Tegal",
    recipients: [
      { code: "No. 158 B", name: "Ibu D. Dorkas Wiwi Winarti" },
      { code: "No. 159 B", name: "Sdr. T. Benedick Wiben" },
    ],
  },
  {
    address: "Jl. A. Yani 169, Mangkukusuman, Tegal",
    recipients: [{ code: "No. 75 C", name: "Ibu Dian Permatasari" }],
  },
  {
    address: "Grand Citra Bahari Kav. 19-20, Tegal",
    recipients: [
      { code: "No. 76 C", name: "Bp. Agus Hartono S." },
      { code: "No. 77 C", name: "Ibu Christine Yuyanti T." },
    ],
  },
  {
    address: "Jl. A. Yani 31, Mintaragen, Tegal",
    recipients: [
      { code: "No. 20 D", name: "Ibu Esther Ningsih" },
      { code: "No. 22 D", name: "Ibu Anne Oktora" },
    ],
  },
  {
    address: "Jl. Musi 25, Mangkukusuman, Tegal",
    recipients: [
      { code: "No. 83 D", name: "Ibu Ratna Maya Sari" },
      { code: "No. 84 D", name: "Sdr. S. Rudi Budijono" },
    ],
  },
  {
    address: "Jl. Cemara No. 78, Mintaragen, Tegal",
    recipients: [{ code: "No. 24 C", name: "Ibu Kartika Aju" }],
  },
  {
    address: "Jl. Zaenal Arifin No. 17, Mangkukusuman, Tegal",
    recipients: [{ code: "No. 92 D", name: "Ibu Priscilla Lili Indriani" }],
  },
  {
    address: "Jl. Kaligung 8, Panggung, Tegal",
    recipients: [
      { code: "No. 23 D", name: "Ibu Sri Ariningsih D." },
      { code: "No. 36 D", name: "Sdr. Wisnu Iwan S." },
    ],
  },
  {
    address: "Jl. D.I. Panjaitan 26, Tegalsari, Tegal",
    recipients: [{ code: "No. 2 E", name: "Ibu Lay Man Ing" }],
  },
  {
    address: "Jl. D.I. Panjaitan 43, Mintaragen, Tegal",
    recipients: [
      { code: "No. 28 B", name: "Bp. Mulyono Wibowo" },
      { code: "No. 26 B", name: "Ibu Widya Christanti" },
      { code: "No. 165 B", name: "Sdri. E. Nathania C. W." },
      { code: "No. 157 B", name: "Ibu Stella Vania Wibowo" },
    ],
  },
  {
    address: "Jl. Gurami 15, Tegalsari, Tegal",
    recipients: [{ code: "No. 85 A", name: "Ibu Lanawati Tafrianto" }],
  },
  {
    address: "Jl. Gurami 20, Tegalsari, Tegal",
    recipients: [
      { code: "No. 82 B", name: "Bp. E. Mario M. Sathriya" },
      { code: "No. 86 B", name: "Ibu G. Tiara Sartika J." },
    ],
  },
  {
    address: "Jl. Udang 5, Tegalsari, Tegal",
    recipients: [{ code: "No. 84 A", name: "Ibu Rohawati T." }],
  },
  {
    address: "Jl. Veteran Gg. Kongkwan No. 19, Tegal",
    recipients: [
      { code: "No. 155 B", name: "Bp. P. Agung S. Poerjanto" },
      { code: "No. 156 B", name: "Ibu Hanna Aprilia" },
    ],
  },
  {
    address: "Jl. Setia Budi 30, Mintaragen, Tegal",
    recipients: [{ code: "No. 153 B", name: "Sdr. Suwandi K. Wijaya" }],
  },

  // === LEMBAR 4 ===
  {
    address: "Jl. Panggung Timur 35, Panggung, Tegal",
    recipients: [
      { code: "No. 23 A", name: "Ibu Neni Handayani" },
      { code: "No. 141 B", name: "Sdri. Lina Agustine A." },
      { code: "No. 163 B", name: "Sdr. Fran's Hinggi Raja" },
    ],
  },
  {
    address: "Jl. Depo No. 34, Panggung Baru, Tegal",
    recipients: [{ code: "No. 89 B", name: "Bp. Jhony Rusli" }],
  },
  {
    address: "Jl. Depo RT.017/RW.007 No. 23, Panggung, Tegal",
    recipients: [{ code: "No. 11 B", name: "Sdr. Venty Budi Ramona" }],
  },
  {
    address: "Nirmala Square R5-4, Mintaragen, Tegal",
    recipients: [
      { code: "No. 29 E", name: "Bp. Haryanto Antan D.P." },
      { code: "No. 82 E", name: "Ibu Josephine Handoko" },
      { code: "No. 168 B", name: "Sdri. Effelin Antan D.P." },
    ],
  },
  {
    address: "Jl. Kalimas 52, Mintaragen, Tegal",
    recipients: [
      { code: "No. 69 C", name: "Bp. Sugito Subagyo" },
      { code: "No. 70 C", name: "Ibu Ina Kusumawati" },
    ],
  },
  {
    address: "Jl. Cimanuk I/15, Mintaragen, Tegal",
    recipients: [{ code: "No. 50 B", name: "Ibu Tatik Setiyati" }],
  },
  {
    address: "Jl. Serayu Gg. Jatimulya II/1, Mintaragen, Tegal",
    recipients: [
      { code: "No. 174 B", name: "Ibu Regina Anggraeni" },
      { code: "No. 175 B", name: "Ibu Selina Anggraeni" },
    ],
  },
  {
    address: "Jl. Serayu No. 67, Mintaragen, Tegal",
    recipients: [
      { code: "No. 23 B", name: "Bp. Sudarto Onggowasito" },
      { code: "No. 160 B", name: "Ibu Kho Lie Hwa" },
    ],
  },
  {
    address: "Jl. Serayu No. 67, Mintaragen, Tegal (Plastik Pisah)",
    specialNote: "Pisah dengan plastik (catatan tulis tangan)",
    recipients: [{ code: "No. 166 B", name: "Ibu Ester Lidya" }],
  },
  {
    address: "Jl. Serayu I/2, Mintaragen, Tegal",
    recipients: [
      { code: "No. 109 A", name: "Ibu Muli Kirana" },
      { code: "No. 171 B", name: "Sdr. Suryanda Tegar W." },
    ],
  },
  {
    address: "Jl. Perintis Kemerdekaan No. 71, Panggung, Tegal",
    recipients: [{ code: "No. 172 B", name: "Bp. Paulus Nenobais" }],
  },
  {
    address: "Nirmala Estate No. 1, Mintaragen, Tegal",
    recipients: [
      { code: "No. 57 B", name: "Bp. Edison F. Hutahaean" },
      { code: "No. 58 B", name: "Ibu Herna M. J. Sagala" },
    ],
  },
  {
    address: "Jaya Samudra G-53, Pesurungan Kidul, Tegal",
    specialNote: "3 keluarga berbeda plastik!",
    recipients: [
      { code: "No. 25 B", name: "Bp. Apoen Thommy" },
      { code: "No. 3 A", name: "Ibu Etti Widjaja" },
    ],
  },
  {
    address: "Jl. Waringin 19/19, Mintaragen, Tegal",
    specialNote: "3 keluarga berbeda plastik!",
    recipients: [
      { code: "No. 50 C", name: "Bp. Andreas S. Widjaja" },
      { code: "No. 51 C", name: "Ibu Martha Yulianti W." },
    ],
  },
  {
    address: "Jl. K.H. Ahmad Dahlan No. 9, Mangkukusuman, Tegal",
    specialNote: "3 keluarga berbeda plastik!",
    recipients: [
      { code: "No. 53 C", name: "Bp. Erry C. Laksana" },
      { code: "No. 89 C", name: "Ibu I. Helina P. Widjaja" },
    ],
  },
  {
    address: "Jl. Sangir II/14, Mintaragen, Tegal",
    specialNote: "Dapat 1 renungan",
    recipients: [
      { code: "No. 98 B", name: "Bp. David Andryanto" },
      { code: "No. 118 A", name: "Ibu Elisa" },
      { code: "No. 164 B", name: "Sdri. Angelika M. Andryanto" },
    ],
  },

  // === LEMBAR 5 ===
  {
    address: "Jl. Pemuda 17, Kersana Ciampel, Brebes",
    recipients: [
      { code: "No. 92 E", name: "Ibu Selviana" },
      { code: "No. 10 E", name: "Ibu Ony Leman H." },
    ],
  },
  {
    address: "Jl. Pala 22B/125, Mejasem Barat",
    recipients: [
      { code: "No. 76 D", name: "Bp. Yosias K. Humba" },
      { code: "No. 154 A", name: "Sdr. Abraham U.T. Kahumba" },
      { code: "No. 162 A", name: "Sdri. Yokhebed Anawulang" },
      { code: "No. 155 A", name: "Sdri. Maria Silvani Dwi Santoso" },
    ],
  },
  {
    address: "Jl. Pala 22/137, Mejasem Barat",
    recipients: [{ code: "No. 59 C", name: "Ibu Renny Handojo" }],
  },
  {
    address: "Jl. Pala 21/67, Mejasem Barat",
    recipients: [
      { code: "No. 54 C", name: "Ibu Ruth Kristianti" },
      { code: "No. 10 B", name: "Sdri. C. C. Tifani Veronica I." },
      { code: "No. 135 B", name: "Sdri. V. Grace Virgin Antonius" },
    ],
  },
  {
    address: "Jl. Pala 21/68, Mejasem Barat",
    recipients: [
      { code: "No. 47 B", name: "Bp. I Ketut Sudirga" },
      { code: "No. 48 B", name: "Ibu Mudjiharti" },
    ],
  },
  {
    address: "Jl. Pala 19/17, Mejasem Barat",
    recipients: [
      { code: "No. 64 B", name: "Bp. H. T. Hendro Samosir" },
      { code: "No. 59 B", name: "Bp. Jul Glori Samosir" },
      { code: "No. 68 C", name: "Ibu Junita M. Sinaga" },
      { code: "No. 165 A", name: "Sdr. Y. Evando Samosir" },
    ],
  },
  {
    address: "Jl. Pala 19/19, Mejasem Barat",
    recipients: [
      { code: "No. 132 A", name: "Bp. Kristianto" },
      { code: "No. 133 A", name: "Ibu Evi Pegiwati" },
      { code: "No. 42 A", name: "Sdr. Nathaniel Erlangga" },
    ],
  },
  {
    address: "Jl. Pala 13/222, Mejasem Barat",
    recipients: [
      { code: "No. 142 A", name: "Bp. Hasan Wahyu" },
      { code: "No. 117 A", name: "Ibu Dahlia Lukito Retno" },
      { code: "No. 143 A", name: "Sdri. E. Hana Novita Hasan" },
      { code: "No. 102 B", name: "Sdri. F. Naomi Adinda Putri" },
    ],
  },
  {
    address: "Jl. Pala 13/226, Mejasem Barat",
    recipients: [
      { code: "No. 13 D", name: "Bp. Budianto Suroso" },
      { code: "No. 145 A", name: "Ibu Hetty Mekar Sari" },
    ],
  },
  {
    address: "Jl. Pala Barat III/22, Mejasem Barat",
    recipients: [
      { code: "No. 27 C", name: "Bp. S. Heri Siswanto" },
      { code: "No. 63 C", name: "Ibu Eva Winarsih" },
      { code: "No. 19 A", name: "Sdri. T. Nathalia Siswanto" },
      { code: "No. 11 A", name: "Ibu Trifena Desy Siswanto" },
      { code: "No. 144 A", name: "Ibu Yohana Monica Amadea" },
    ],
  },
  {
    address: "Jl. Pala Barat I F/34, Mejasem Barat",
    recipients: [
      { code: "No. 71 C", name: "Ibu Jullijanti Saiful" },
      { code: "No. 72 C", name: "Ibu Helena Rustanti" },
    ],
  },

  // === LEMBAR 6 ===
  {
    address: "Jl. Seram I/34, Mintaragen, Tegal",
    recipients: [
      { code: "No. 99 B", name: "Bp. Yongki Suwolo S." },
      { code: "No. 100 B", name: "Ibu Nuryati Mariane" },
      { code: "No. 112 A", name: "Bp. Andrion Christi" },
      { code: "No. 85 D", name: "Bp. Budi Dwi Prantiko" },
    ],
  },
  {
    address: "Jl. Flores 41, Panggung, Tegal",
    specialNote: "Pisah & pakai renungan harian",
    recipients: [{ code: "No. 95 B", name: "Ibu Lie Gwat Se" }],
  },
  {
    address: "Griya Bahari Sentosa, Jl. Mangga III C-2/3A, Dampyak",
    recipients: [
      { code: "No. 94 D", name: "Bp. Yeskial Mata" },
      { code: "No. 98 D", name: "Ibu Artin Widyaningsih" },
      { code: "No. 99 A", name: "Ibu Monnita K. Mata" },
      { code: "No. 19 D", name: "Sdri. Imelda P. Mata" },
      { code: "No. 167 A", name: "Sdri. Fina A. Mata" },
    ],
  },
  {
    address: "Griya Bahari Sentosa, Jl. Apel II E-1/2, Dampyak",
    recipients: [{ code: "No. 19 C", name: "Ibu Susiati Widjaja" }],
  },
  {
    address: "Shangri-La Land SR-7, Dampyak, Tegal",
    recipients: [
      { code: "No. 1 A", name: "Bp. Handoko Gunadi" },
      { code: "No. 2 A", name: "Ibu Intan Elina D. S." },
      { code: "No. 66 C", name: "Sdri. Raditya K. Gunadi" },
    ],
  },
  {
    address: "Shangri-La Land C-36, Dampyak, Tegal",
    recipients: [
      { code: "No. 61 A", name: "Bp. Mongonsu F. Bataha" },
      { code: "No. 55 A", name: "Ibu Wiwin Purnama" },
      { code: "No. 63 A", name: "Ibu Atachia ACJ Bataha" },
    ],
  },
  {
    address: "Shangri-La Land C-24, Dampyak, Tegal",
    recipients: [
      { code: "No. 8 B", name: "Bp. Bagus L. Arnanda" },
      { code: "No. 131 A", name: "Ibu Stephani" },
    ],
  },
  {
    address: "Shangri-La Land D-23, Dampyak, Tegal",
    recipients: [
      { code: "No. 47 C", name: "Bp. N. Ferry Setiawan" },
      { code: "No. 8 A", name: "Sdr. M. Dovizioso Setiawan" },
    ],
  },
  {
    address: "Shangri-La Land D3-9, Dampyak, Tegal",
    recipients: [{ code: "No. 126 B", name: "Bp. Chandra A. Krisamu" }],
  },
  {
    address: "Erlangga Residence B-5, Mejasem Timur",
    recipients: [
      { code: "No. 32 B", name: "Bp. Y. Yuni Handaka B.P." },
      { code: "No. 33 B", name: "Ibu Nor Arindra S. P." },
      { code: "No. 175 A", name: "Sdr. C. Farrel Ernesto" },
    ],
  },
  {
    address: "Green Teksin, Gaharu Blok B-2/31, Tegal",
    recipients: [
      { code: "No. 26 D", name: "Bp. Kurniawan Surjadi" },
      { code: "No. 67 E", name: "Ibu Y. Lina Kurniawati" },
      { code: "No. 144 B", name: "Sdri. Nastasha Anggie Surjadi" },
      { code: "No. 93 A", name: "Sdri. F. E. Vivien Surjadi" },
    ],
  },

  // === LEMBAR 7 ===
  {
    address: "Jl. Pala Barat 1/E-42, Mejasem Barat",
    recipients: [
      { code: "No. 140 A", name: "Bp. Marudut R. A. Siagian" },
      { code: "No. 141 A", name: "Ibu Renta F. Sinaga" },
      { code: "No. 174 A", name: "Sdri. Arini H.P. Siagian" },
    ],
  },
  {
    address: "Jl. Pala Barat I Blok D/44, Mejasem Barat",
    recipients: [
      { code: "No. 16 C", name: "Bp. Souw Siong Liep" },
      { code: "No. 91 A", name: "Ibu Ida Rosida" },
      { code: "No. 10 D", name: "Sdri. Devi Claudia" },
    ],
  },
  {
    address: "Griya Estetika No. 12, Mejasem Barat",
    recipients: [
      { code: "No. 20 A", name: "Bp. Sony Krisanto" },
      { code: "No. 21 A", name: "Ibu Fanny N. Sari" },
      { code: "No. 12 A", name: "Sdr. Jevera Deron Krisanto" },
    ],
  },
  {
    address: "Jl. Pala Barat 1/1097, Mejasem Barat",
    specialNote: "+ Ibu Vonny Rahardja (tambahan tulisan tangan & lembar 10)",
    recipients: [
      { code: "No. 36 A", name: "Bp. David S. Rahardja" },
      { code: "No. 74 E", name: "Ibu G. Leoni Juwita P. G." },
      { code: "No. 13 A", name: "Ibu Vonny Rahardja" },
    ],
  },
  {
    address: "Jl. Pala Barat 1/4, Mejasem Barat",
    recipients: [
      { code: "No. 156 A", name: "Bp. Henry Lubis" },
      { code: "No. 134 A", name: "Ibu A. Eva Novi P. A." },
      { code: "No. 158 A", name: "Sdr. Marcello Ezra A. L." },
      { code: "No. 171 A", name: "Sdr. Mikhael Mora A. L." },
    ],
  },
  {
    address: "Jl. Pala 3/43, Mejasem Barat",
    recipients: [
      { code: "No. 5 D", name: "Bp. Gunawan Kurniawan" },
      { code: "No. 6 D", name: "Ibu Sulianti Lekasono" },
      { code: "No. 43 A", name: "Sdr. Aji Pamula G. P." },
      { code: "No. 11 D", name: "Sdri. Mia Ivana G. P." },
    ],
  },
  {
    address: "Jl. Pala 3/29, Mejasem Barat",
    recipients: [
      { code: "No. 121 A", name: "Bp. I. Simanjuntak" },
      { code: "No. 122 A", name: "Ibu Risma br. Pardede" },
      { code: "No. 98 A", name: "Sdri. Cynthia I. Clara" },
      { code: "No. 26 C", name: "Sdri. Chyndi Augustien" },
      { code: "No. 147 A", name: "Sdr. C. Andre William" },
    ],
  },
  {
    address: "Griya Emerald Mejasem K-14, Mejasem Barat",
    recipients: [
      { code: "No. 138 A", name: "Bp. Tula M. Sihaloho" },
      { code: "No. 139 A", name: "Ibu Romian br. Turnip" },
      { code: "No. 164 A", name: "Sdri. M. R. Stevani Haloho" },
    ],
  },
  {
    address: "Jl. Semanggi Raya 45, Mejasem Barat",
    recipients: [{ code: "No. 92 B", name: "Sdr. Imanuel Septian Tri N." }],
  },
  {
    address: "Jl. Angsana Raya 81, Mejasem Barat",
    recipients: [{ code: "No. 29 B", name: "Ibu Imelda Silaban" }],
  },

  // === LEMBAR 8 ===
  {
    address: "Jl. Pattimura 18, Mejasem Baru II",
    recipients: [
      { code: "No. 161 A", name: "Sdri. Marchia T. Hadi" },
      { code: "No. 99 D", name: "Ibu I. Elsye Ervina Tombokan" },
      { code: "No. 142 B", name: "Sdri. T. Natasha Hadi" },
    ],
  },
  {
    address: "Griya Pamenang Blok J, Pekauman Kulon, Tegal",
    recipients: [
      { code: "No. 19 B", name: "Ibu Tan Yan Tan" },
      { code: "No. 75 B", name: "Ibu Silvia Oni Suyanto" },
      { code: "No. 96 A", name: "Bp. T. Hengki Suyanto" },
    ],
  },
  {
    address: "Jl. KS. Tubun 69, Debong Tengah, Tegal",
    recipients: [
      { code: "No. 28 C", name: "Bp. Hussin Setiawan" },
      { code: "No. 18 C", name: "Ibu Debora Kartika" },
    ],
  },
  {
    address: "Jl. Samadikun No. 20, Debong Kulon, Tegal",
    recipients: [{ code: "No. 107 C", name: "Ibu Yulita Tansah" }],
  },
  {
    address: "Ndalem Samiaji H 1-3, Keturen, Tegal",
    recipients: [
      { code: "No. 25 C", name: "Bp. Andriyanawira F." },
      { code: "No. 147 B", name: "Ibu Asri Dianingtyas" },
    ],
  },
  {
    address: "Ndalem Kinasih D-1, Sumurpanggang, Tegal",
    recipients: [{ code: "No. 106 C", name: "Ibu Titiek Ermawati" }],
  },
  {
    address: "Puri Lestari B-5, Kalinyamat, Tegal",
    recipients: [
      { code: "No. 127 A", name: "Bp. R. K. Nainggolan" },
      { code: "No. 128 A", name: "Ibu E. Popi Eriani G." },
      { code: "No. 109 A", name: "Sdr. T. Rendy H. Nainggolan" },
      { code: "No. 138 B", name: "Sdri. G. Shelly R. Nainggolan" },
      { code: "No. 61 C", name: "Sdr. D. Roberth M. Nainggolan" },
    ],
  },
  {
    address: "Perum. Jaya Permai I Blok C-3, Jl. Abdul Syukur, Margadana, Tegal",
    recipients: [
      { code: "No. 30 A", name: "Bp. Astono Anarso" },
      { code: "No. 31 A", name: "Ibu Yusniar Nainggolan" },
      { code: "No. 105 B", name: "Sdr. J. Kevin Wibowo P." },
      { code: "No. 39 D", name: "Sdr. I. Wahyu Nobel P." },
    ],
  },
  {
    address: "Jl. Kaligangsa Asri Timur No. 45, Tegal",
    recipients: [
      { code: "No. 48 C", name: "Ibu Ludia Paulina" },
      { code: "No. 57 C", name: "Sdr. Yordan D. Nauly" },
      { code: "No. 112 C", name: "Sdr. Daniel A. Nauly" },
      { code: "No. 113 C", name: "Sdri. C. Monica Nauly" },
    ],
  },
  {
    address: "Jl. Malahayu Raya 60, Kaligangsa, Tegal",
    recipients: [{ code: "No. 43 E", name: "Ibu Y. The Sian Gwat" }],
  },
  {
    address: "Jl. Pala Barat I/J No. 15, Mejasem Barat",
    recipients: [{ code: "No. 56 E", name: "Bp. Deddy Hartono" }],
  },
  {
    address: "Jl. Saditan Baru Gg. Anggrek No. 5, Brebes",
    recipients: [{ code: "No. 63 E", name: "Ibu Martha Lily R." }],
  },
  {
    address: "Jl. DI. Panjaitan 6, Brebes",
    recipients: [
      { code: "No. 75 D", name: "Ibu Hanawati" },
      { code: "No. 24 E", name: "Bp. Hermas" },
    ],
  },
  {
    address: "Perum. Holiwood Blok C 6, Bangsri, Brebes",
    recipients: [
      { code: "No. 67 C", name: "Bp. K. David Un Turnip" },
      { code: "No. 126 C", name: "Ibu Mariomas M. Sihaloho" },
    ],
  },

  // === LEMBAR 9 ===
  {
    address: "Perum. Sakha Amartha C-9, Jl. Pala Timur 6, Mejasem",
    recipients: [
      { code: "No. 45 D", name: "Bp. Kristian Arie T. H." },
      { code: "No. 127 B", name: "Ibu Tri Agustina" },
    ],
  },
  {
    address: "Sapphire Residence J-17, Pacul, Talang",
    recipients: [
      { code: "No. 123 B", name: "Ibu Juriah" },
      { code: "No. 124 B", name: "Ibu Sri Purwaningsih" },
      { code: "No. 125 B", name: "Ibu Luisa Marini" },
    ],
  },
  {
    address: "Sapphire Residence B-2, Pacul, Talang",
    recipients: [
      { code: "No. 136 A", name: "Bp. Anwar Simorangkir" },
      { code: "No. 137 A", name: "Ibu Herti Pardede" },
      { code: "No. 170 A", name: "Sdri. Laura H.A. Simorangkir" },
    ],
  },
  {
    address: "Sapphire Residence F-14, Pacul, Talang",
    recipients: [
      { code: "No. 30 B", name: "Bp. H. Damanik" },
      { code: "No. 31 B", name: "Ibu Rosalyna R. Limansah" },
      { code: "No. 166 A", name: "Sdr. Billy J. Damanik" },
    ],
  },
  {
    address: "Sapphire Residence Ruby F-18, Pacul, Talang",
    recipients: [{ code: "No. 95 C", name: "Sdri. Natalia S. Limanto" }],
  },
  {
    address: "Sapphire Residence Ruby H-10, Pacul, Talang",
    recipients: [
      { code: "No. 14 B", name: "Bp. S. Widodo Munadi" },
      { code: "No. 10 C", name: "Ibu P. Andriyani Purwanti" },
    ],
  },
  {
    address: "Mejasem Baru III C-106, Mejasem Barat",
    recipients: [
      { code: "No. 55 D", name: "Bp. Markus Setiono" },
      { code: "No. 46 B", name: "Ibu Y. Astri Suliyanti" },
      { code: "No. 172 A", name: "Sdr. Loviandika B. Octama" },
    ],
  },
  {
    address: "Doran Park Residence D-3, Pacul, Tegal",
    recipients: [{ code: "No. 45 A", name: "Sdri. Agustina Atin N." }],
  },
  {
    address: "Doran Park Residence D-20, Pacul, Tegal",
    recipients: [
      { code: "No. 6 A", name: "Bp. Jhannes Silalahi" },
      { code: "No. 7 A", name: "Ibu Lely Sintia Munthe" },
    ],
  },
  {
    address: "Mutiara Vantavin E-1B, Pacul, Talang",
    recipients: [
      { code: "No. 133 C", name: "Bp. Khrisna Hadinata" },
      { code: "No. 134 C", name: "Ibu Fransisca Aprilia B.P." },
      { code: "No. 173 A", name: "Sdr. Kaisar Cielo K. Hadinata" },
    ],
  },
  {
    address: "Jl. Segara Wana IV/15, Mejasem Asri II",
    recipients: [
      { code: "No. 121 B", name: "Bp. Supriyanto" },
      { code: "No. 122 B", name: "Ibu Ratinah" },
      { code: "No. 12 D", name: "Sdr. Yohanes Elang S." },
      { code: "No. 169 A", name: "Sdr. Yehezkiel Bintang S." },
    ],
  },
  {
    address: "Jl. Segara Wana, Mejasem Asri II",
    specialNote: "Sebelumnya tertulis Ibu Thio Sian Lie → Ibu Tua Theresia Sulistianti",
    recipients: [{ code: "No. 72 A", name: "Ibu Tua Theresia Sulistianti" }],
  },

  // === LEMBAR 10 ===
  {
    address: "Jl. A. Yani 34, Slawi",
    recipients: [
      { code: "No. 37 E", name: "Bp. Maryanto" },
      { code: "No. 95 E", name: "Ibu Sifen C. Dewi" },
    ],
  },
  {
    address: "Jl. Kepodang 8, Slawi Kulon, Slawi",
    recipients: [
      { code: "No. 132 B", name: "Bp. Sardi Sere" },
      { code: "No. 133 B", name: "Ibu Ratna Nugraheni" },
      { code: "No. 51 E", name: "Sdr. Valerio Sere" },
      { code: "No. 79 E", name: "Sdr. Indigo Armando Sere" },
      { code: "No. 65 E", name: "Sdr. Pungkas Y. Saptono" },
    ],
  },
  {
    address: "Jl. Kartini No. 4, Slawi Kulon, Slawi",
    recipients: [{ code: "No. 91 E", name: "Bp. MS Alik" }],
  },
  {
    address: "Griya Safira P.04, Jl. Kartini, Slawi Kulon, Slawi",
    recipients: [{ code: "No. 90 E", name: "Ibu T. Any Astuti" }],
  },
  {
    address: "Griya Prajamukti G-13, Jl. Cut Nyak Dien, Slawi",
    recipients: [
      { code: "No. 37 B", name: "Bp. Budi Prasaja" },
      { code: "No. 44 B", name: "Ibu Dian I. Saputri" },
      { code: "No. 96 E", name: "Sdr. Yo'el W. Adi" },
      { code: "No. 97 E", name: "Ibu Naomi C. Wulandari" },
    ],
  },
  {
    address: "Jl. Prof. Moh. Yamin RT.05/RW.01, Slawi",
    recipients: [
      { code: "No. 53 B", name: "Bp. Tom Fernando N." },
      { code: "No. 68 B", name: "Ibu Shendi Evri Tenthi" },
    ],
  },
  {
    address: "Jl. Raya Jatibarang 42, Jatibarang",
    recipients: [
      { code: "No. 17 E", name: "Bp. Efendi Guntoro" },
      { code: "No. 83 E", name: "Sdr. Alan I. P. Guntoro" },
    ],
  },
  {
    address: "Jl. Raya Margasari 44, Margasari",
    recipients: [
      { code: "No. 20 E", name: "Bp. Budi Handoko" },
      { code: "No. 21 E", name: "Ibu Yohana Dwiyanti" },
    ],
  },
  {
    address: "Jl. Raya Margasari 26, Margasari",
    recipients: [
      { code: "No. 44 E", name: "Bp. Fransiskus Sadikin" },
      { code: "No. 18 E", name: "Ibu Hendrawati Sadikin" },
    ],
  },
  {
    address: "Jl. Raya No. 7, Margasari",
    recipients: [
      { code: "No. 82 C", name: "Bp. Gatot Saputra" },
      { code: "No. 83 C", name: "Ibu Rachel Elly Lie" },
      { code: "No. 57 E", name: "Ibu Morita A. Limantoro" },
    ],
  },
  {
    address: "Jl. Pandawa No. 77, Margasari",
    recipients: [{ code: "No. 45 C", name: "Bp. Kurniawan Antan Jaya" }],
  },
  {
    address: "Jl. Sumbing No. 19, Panggung, Tegal",
    recipients: [{ code: "No. 18 B", name: "Sdri. Ella V. Kamesah" }],
  },
  {
    address: "Jl. Srigunting No. 4, Slawi Kulon, Slawi",
    recipients: [{ code: "No. 8 E", name: "Ibu Joenti" }],
  },

  // === LEMBAR 11 ===
  {
    address: "Jl. Bhakti 19, Bulusari, Bulakamba, Brebes",
    recipients: [
      { code: "No. 96 C", name: "Bp. Monang L. Sihaloho" },
      { code: "No. 97 C", name: "Ibu Nora Estina Sitio" },
    ],
  },
  {
    address: "Jl. Raya Bulakamba 36, Bulusari, Bulakamba, Brebes",
    recipients: [
      { code: "No. 104 C", name: "Bp. Naro Sihaloho" },
      { code: "No. 127 C", name: "Ibu Eka Yanti Napitu" },
      { code: "No. 103 C", name: "Sdr. Demak D. Tamba" },
    ],
  },
  {
    address: "Jl. Raya Bedug, Griya Sejahtera C-5, Pangkah",
    recipients: [{ code: "No. 3 E", name: "Ibu Herlina" }],
  },
  {
    address: "Jl. Raya Selatan Banjaran No. 36, Tembok Luwung, Adiwerna",
    recipients: [{ code: "No. 4 D", name: "Ibu Yunita R. Dewi" }],
  },
  {
    address: "Jl. Imam Bonjol X/18, Kudaile, Slawi",
    recipients: [
      { code: "No. 33 E", name: "Bp. Sigit Nugroho" },
      { code: "No. 34 E", name: "Ibu Timotia Lusiyani" },
    ],
  },
  {
    address: "BTN Griya Pangkah Indah, Jl. Waringin 7 No. 141, Pangkah",
    recipients: [
      { code: "No. 40 B", name: "Bp. T. Frans L. Wijayanto" },
      { code: "No. 101 E", name: "Ibu Shinta Suyanto" },
    ],
  },
  {
    address: "Jl. Raya Slawi Utara 12, Slawi",
    recipients: [{ code: "No. 49 E", name: "Ibu Lusiana" }],
  },
  {
    address: "Griya Pamenang C-7, Procot, Slawi",
    recipients: [
      { code: "No. 46 C", name: "Ibu Trifena Cathalia" },
      { code: "No. 80 E", name: "Sdr. Aloysius Carrel" },
      { code: "No. 98 E", name: "Sdri. Gracia Aretha Evania" },
    ],
  },
  {
    address: "Jl. Wijaya Kusuma IV/20, Kudaile, Slawi",
    specialNote: "No. 52 B dilingkari di lembar 11",
    recipients: [
      { code: "No. 52 B", name: "Bp. Benny S. Cristianto" },
      { code: "No. 62 B", name: "Ibu Rasmi Maryani" },
      { code: "No. 42 E", name: "Sdri. Rahajya E. Tania C." },
      { code: "No. 103 E", name: "Sdri. Yemima C. E. Koro" },
    ],
  },
  {
    address: "Jl. Anggrek 2 No. 12, Pakembaran, Slawi",
    recipients: [
      { code: "No. 113 E", name: "Sdr. Dio A. Rotua Sidauruk" },
      { code: "No. 114 E", name: "Sdri. Elisa Viola Sidauruk" },
      { code: "No. 111 E", name: "Bp. Castro C. M. Sidauruk" },
      { code: "No. 112 E", name: "Ibu Rosmaida Sihaloho" },
    ],
  },
  {
    address: "BTN Tonggara Jl. Melati 1/62, Kedung Banteng, Slawi",
    recipients: [
      { code: "No. 12 E", name: "Sdri. Johanna D. Santoso" },
      { code: "No. 119 B", name: "Ibu Hermina A. Toisuta" },
    ],
  },
  {
    address: "Jl. Mayjend Sutoyo 33, Slawi",
    recipients: [
      { code: "No. 109 E", name: "Sdri. Patricia Florence" },
      { code: "No. 110 E", name: "Sdri. Felicia Angelina" },
      { code: "No. 107 E", name: "Bp. Rudy Suryanto I." },
      { code: "No. 108 E", name: "Ibu Ratnawati" },
    ],
  },
  {
    address: "Jl. Mayjend Sutoyo 22, Slawi",
    recipients: [{ code: "No. 85 E", name: "Ibu Ratna M. Lisetyawan" }],
  },

  // === LEMBAR 12 ===
  {
    address: "Citra Bahari D-69, Debong Lor, Tegal",
    recipients: [{ code: "No. 57 A", name: "Bp. Ronald A. Setyoso" }],
  },
  {
    address: "Citra Bahari D-35, Debong Lor, Tegal",
    recipients: [
      { code: "No. 116 C", name: "Sdr. William C. Santoso" },
      { code: "No. 132 C", name: "Sdri. Elvira K. Santoso" },
      { code: "No. 140 B", name: "Sdri. Fellicia O. Santoso" },
      { code: "No. 134 B", name: "Ibu Ratna K. Santoso" },
    ],
  },
  {
    address: "Taman Sejahtera VI/B-7, Kemandungan, Tegal",
    recipients: [{ code: "No. 5 C", name: "Ibu Octaria" }],
  },
  {
    address: "Taman Sejahtera IV A/22, Kemandungan, Tegal",
    recipients: [{ code: "No. 32 E", name: "Ibu E. Monica Rosdiana" }],
  },
  {
    address: "Villa Garden 2 B-43 No. 16, Debong Lor, Tegal",
    recipients: [{ code: "No. 89 D", name: "Ibu Yurena Kristi" }],
  },
  {
    address: "Villa Garden 2 C-46, Debong Lor, Tegal",
    recipients: [{ code: "No. 108 D", name: "Ibu Ruth Elysia H." }],
  },
  {
    address: "Jl. Kapt. Sudibyo 121, Randugunting, Tegal",
    recipients: [
      { code: "No. 68 A", name: "Bp. Bobby L. Trisnadi" },
      { code: "No. 84 A", name: "Ibu Windriany Wibowo T." },
      { code: "No. 75 A", name: "Ibu T. Nadya E. Trisnadi" },
    ],
  },
  {
    address: "Arum Indah V/Gg. 1 No. 27, Randugunting, Tegal",
    recipients: [
      { code: "No. 58 A", name: "Ibu Endang T. Soresni" },
      { code: "No. 62 A", name: "Ibu Kristina M." },
      { code: "No. 101 D", name: "Sdr. Ezra Gabriel D." },
    ],
  },
  {
    address: "Arum Indah V/Gg. 4 No. 15, Randugunting, Tegal",
    recipients: [
      { code: "No. 52 C", name: "Ibu Waryanti S." },
      { code: "No. 25 D", name: "Ibu F. Hesty H." },
      { code: "No. 56 C", name: "Sdr. A. Irfan Oktafian" },
    ],
  },
  {
    address: "Jl. Dadali 10, Randugunting, Tegal",
    recipients: [{ code: "No. 71 A", name: "Bp. H. Wiwi Gunawan" }],
  },
  {
    address: "Jl. AR. Hakim No. 181, Mangkukusuman, Tegal",
    recipients: [{ code: "No. 50 D", name: "Bp. N. Sugiarto Wijaya" }],
  },
  {
    address: "Jl. AR. Hakim No. 141, Mangkukusuman, Tegal",
    recipients: [
      { code: "No. 74 D", name: "Ibu Getha L. Hadirani" },
      { code: "No. 1 D", name: "Sdr. Tjhin Gervin L. S." },
      { code: "No. 73 D", name: "Bp. Tjhin Hery Susanto" },
    ],
  },
  {
    address: "Jl. Tanjung 4/19, Kejambon, Tegal",
    recipients: [
      { code: "No. 54 D", name: "Ibu Magdalena Dukabessy" },
      { code: "No. 79 A", name: "Ibu R. Soetjiasih (Ny. Dukabessy)" },
    ],
  },
  {
    address: "Jl. AR. Hakim 81, Mangkukusuman, Tegal",
    recipients: [
      { code: "No. 18 D", name: "Bp. Fery Yanto" },
      { code: "No. 15 D", name: "Bp. Tjahyo Budiyanto" },
      { code: "No. 16 D", name: "Ibu Trisiana Nugroho" },
    ],
  },
  {
    address: "Jl. Perkutut 1/23, Randugunting, Tegal",
    recipients: [{ code: "No. 41 B", name: "Ibu M. Monica Sugiarti" }],
  },

  // === LEMBAR 13 ===
  {
    address: "Jl. Ketos 11, Kraton, Tegal",
    recipients: [
      { code: "No. 103 B", name: "Bp. Tjiptono Santoso" },
      { code: "No. 104 B", name: "Ibu Linah Karnawi" },
      { code: "No. 97 A", name: "Sdri. G. Olivia Tantri" },
    ],
  },
  {
    address: "Taman Sejahtera I/D-52, Kemandungan, Tegal",
    recipients: [
      { code: "No. 76 A", name: "Bp. Rudi Pithendro" },
      { code: "No. 35 C", name: "Ibu Wahjuning Liza" },
      { code: "No. 53 A", name: "Sdr. Enrico N. Pithendro" },
      { code: "No. 162 B", name: "Ibu Jacinda N. Pithendro" },
      { code: "No. 111 B", name: "Ibu Lusi Priska Pithendro" },
    ],
  },
  {
    address: "Citra Bahari D-53, Debong Lor, Tegal",
    recipients: [{ code: "No. 25 A", name: "Bp. Markus Herwanto" }],
  },
  {
    address: "Jl. Brigjen. Katamso 8, Tegalsari, Tegal",
    recipients: [
      { code: "No. 94 A", name: "Bp. Kiki Hartono B." },
      { code: "No. 95 A", name: "Ibu Intan Sari" },
      { code: "No. 146 B", name: "Sdr. Kevin Ivander B." },
      { code: "No. 152 B", name: "Sdr. Kiefer Ignazio B." },
    ],
  },
  {
    address: "Jl. Kapt. Tendean 2, Tegalsari, Tegal",
    recipients: [{ code: "No. 37 D", name: "Ibu Christine M. S." }],
  },
  {
    address: "Jl. Kapt. Tendean Gg. Swajaya 6, Tegalsari, Tegal",
    recipients: [{ code: "No. 32 A", name: "Ibu Mari Ekowati" }],
  },
  {
    address: "Jl. Layang No. 7, Tegal",
    recipients: [
      { code: "No. 46 A", name: "Ibu Priscilla Winarti" },
      { code: "No. 78 D", name: "Bp. A. Yudy Purnama" },
    ],
  },
  {
    address: "Jl. Todak 18, Tegalsari, Tegal",
    recipients: [
      { code: "No. 91 C", name: "Bp. Dedi Harto" },
      { code: "No. 115 B", name: "Ibu E. Leni Subagio" },
      { code: "No. 16 A", name: "Ibu Maria M. Widianti" },
    ],
  },
  {
    address: "Jl. Tawes I/6, Tegalsari, Tegal",
    recipients: [{ code: "No. 58 C", name: "Ibu Enggawati" }],
  },
  {
    address: "Jl. Gabus 1, Tegalsari, Tegal",
    recipients: [{ code: "No. 3 C", name: "Bp. A. Jembar Wijayanto" }],
  },
  {
    address: "Jl. Mujaher 20, Tegalsari, Tegal",
    recipients: [{ code: "No. 17 C", name: "Ibu E. Elvira Cicilia" }],
  },
  {
    address: "Jl. Mujaher 33, Tegalsari, Tegal",
    recipients: [{ code: "No. 29 A", name: "Ibu Hengwati" }],
  },
  {
    address: "Jl. Mujaher 30, Tegalsari, Tegal",
    recipients: [{ code: "No. 12 C", name: "Ibu Tan Trima Nio" }],
  },
  {
    address: "Jl. Mujaher V/4, Tegalsari, Tegal",
    recipients: [{ code: "No. 27 B", name: "Bp. Y. Haryanto Mulyadi" }],
  },
  {
    address: "Jl. Sepat No. 31, Tegalsari, Tegal",
    recipients: [
      { code: "No. 43 C", name: "Sdri. K. Erlien Wijaya" },
      { code: "No. 13 C", name: "Ibu Oey Bwee Kwie" },
      { code: "No. 113 A", name: "Sdri. A. Listia Wati N. A." },
      { code: "No. 55 B", name: "Ibu Lea Lily Setiawati" },
    ],
  },

  // === LEMBAR 14 ===
  {
    address: "Jl. Bawal Baru Gg. Buntu No. 46/31, Tegalsari, Tegal",
    recipients: [{ code: "No. 102 C", name: "Bp. Christian Yudi H." }],
  },
  {
    address: "Jl. Sawo Timur No. 1, Kraton, Tegal",
    recipients: [
      { code: "No. 124 C", name: "Sdri. Imelda V. Handayani" },
      { code: "No. 128 C", name: "Sdr. GX Novan Adi Putra" },
    ],
  },
  {
    address: "Jl. Cempedak 21, Kraton, Tegal",
    recipients: [
      { code: "No. 36 C", name: "Bp. Lukas Christian" },
      { code: "No. 44 C", name: "Sdr. N. Kevin Christian" },
      { code: "No. 33 C", name: "Sdri. Natashia O. C." },
    ],
  },
  {
    address: "Jl. Sawo Barat 6, Kraton, Tegal",
    recipients: [
      { code: "No. 78 A", name: "Ibu Susanti Abi" },
      { code: "No. 110 B", name: "Bp. T. Yosi Hariyanto" },
      { code: "No. 11 C", name: "Ibu Maria C. Kristanti" },
      { code: "No. 81 A", name: "Sdri. Patricia Febi K." },
      { code: "No. 32 C", name: "Sdr. Andreas Oscar A." },
    ],
  },
  {
    address: "Jl. Sawo Barat 26, Kraton, Tegal",
    recipients: [{ code: "No. 137 C", name: "Sdri. Jocellyn N. Widjaya" }],
  },
  {
    address: "Baruna Asri B-22, Kraton, Tegal",
    recipients: [{ code: "No. 102 A", name: "Sdr. Edo Fideatma P." }],
  },
  {
    address: "Baruna Asri B-86, Kraton, Tegal",
    recipients: [{ code: "No. 114 B", name: "Bp. Daniel Roedi" }],
  },
  {
    address: "Jl. Nanas 2/D-161, Kraton, Tegal",
    recipients: [
      { code: "No. 66 D", name: "Bp. Natanael Haryanto" },
      { code: "No. 67 D", name: "Ibu Eunike Tan Er Nio" },
    ],
  },
  {
    address: "Citra Land G-2/01, Kraton, Tegal",
    recipients: [{ code: "No. 101 B", name: "Ibu A. Mira Kuntjoro" }],
  },
  {
    address: "Citra Land D-2/2, Kraton, Tegal",
    recipients: [{ code: "No. 64 E", name: "Bp. Tjahyo Linarto" }],
  },
  {
    address: "Jl. Raya Bulakamba 31, Brebes",
    recipients: [{ code: "No. 135 C", name: "Sdri. Cailynne J. Setiawan" }],
  },
  {
    address: "Citraland A3/23, Kraton, Tegal",
    recipients: [
      { code: "No. 69 A", name: "Bp. Setyono Hadi" },
      { code: "No. 72 B", name: "Ibu Sri Patmaningsih" },
    ],
  },
  {
    address: "Citra Land B-3/29, Kraton, Tegal",
    recipients: [{ code: "No. 49 B", name: "Bp. Bernard S. Wibowo" }],
  },
  {
    address: "Citra Land B-3/26, Kraton, Tegal",
    recipients: [
      { code: "No. 12 B", name: "Bp. Paulus Mulyono" },
      { code: "No. 108 B", name: "Ibu Monica Yoeliana H." },
      { code: "No. 101 C", name: "Sdri. Natasha Ratna P. M." },
      { code: "No. 115 C", name: "Sdri. Yulita Priska R. M." },
      { code: "No. 131 C", name: "Sdri. Mellisa M. N. Mulyono" },
    ],
  },
  {
    address: "Jl. Rambutan 5/1, Kraton, Tegal",
    recipients: [
      { code: "No. 62 E", name: "Bp. Amstrong S. S." },
      { code: "No. 121 C", name: "Sdr. Ivana Sabarian Rizky" },
      { code: "No. 122 C", name: "Sdri. Ivone Melba Rizky" },
      { code: "No. 60 B", name: "Bp. M. Leonard Ronal" },
      { code: "No. 4 A", name: "Ibu Tiur Novita Sihite" },
      { code: "No. 130 C", name: "Sdri. Natani O. Samosir" },
    ],
  },

  // === LEMBAR 15 ===
  {
    address: "Jl. Nanas Gg. Klengkeng No. 4, Kraton, Tegal",
    recipients: [
      { code: "No. 108 C", name: "Ibu Eliseba Hartati" },
      { code: "No. 110 C", name: "Sdri. E. Vanella Yonita" },
    ],
  },
  {
    address: "Jl. Blimbing 62, Pekauman, Tegal",
    recipients: [
      { code: "No. 114 A", name: "Bp. Wong Abut S." },
      { code: "No. 115 A", name: "Ibu Liong Tjie Fie" },
      { code: "No. 103 A", name: "Sdr. Daniel Suwanto" },
    ],
  },
  {
    address: "Jl. Jeruk 3, Pekauman, Tegal",
    recipients: [
      { code: "No. 104 A", name: "Bp. Hery Christianto" },
      { code: "No. 123 C", name: "Sdri. Jessicca L. Christianti" },
    ],
  },
  {
    address: "Jl. Blimbing I/5, Pekauman, Tegal (Amplop 1 - Merah)",
    specialNote: "Warna highlight berbeda (amplop terpisah dari No. 59 D & 93 C)",
    recipients: [{ code: "No. 53 D", name: "Sdr. Happy Christoffel" }],
  },
  {
    address: "Jl. Blimbing I/5, Pekauman, Tegal (Amplop 2 - Biru)",
    specialNote: "Warna highlight berbeda (amplop terpisah dari No. 53 D)",
    recipients: [
      { code: "No. 59 D", name: "Bp. Steve Robinstein" },
      { code: "No. 93 C", name: "Ibu Sylvia Sunaryo" },
    ],
  },
  {
    address: "Jl. Asem Tiga 34, Kraton, Tegal",
    recipients: [
      { code: "No. 52 E", name: "Bp. Natan Soenjoto" },
      { code: "No. 74 C", name: "Ibu Ratna" },
      { code: "No. 101 A", name: "Sdr. Nico Antonius" },
      { code: "No. 143 B", name: "Sdri. Ellena Aprilia" },
      { code: "No. 39 B", name: "Sdri. Vivi Vionita" },
    ],
  },
  {
    address: "Jl. Asem Tiga V/6, Kraton, Tegal (Amplop 1 - Pink)",
    specialNote: "Warna highlight berbeda (amplop terpisah dari No. 4 C)",
    recipients: [{ code: "No. 30 C", name: "Bp. Indrayanto" }],
  },
  {
    address: "Jl. Asem Tiga V/6, Kraton, Tegal (Amplop 2 - Coklat)",
    specialNote: "Warna highlight berbeda (amplop terpisah dari No. 30 C)",
    recipients: [{ code: "No. 4 C", name: "Sdri. Agata M. Kristiani" }],
  },
  {
    address: "Jl. Gajah Mada 34, Mintaragen, Tegal",
    recipients: [{ code: "No. 23 C", name: "Ibu Yudia Suzanty" }],
  },
  {
    address: "Jl. Asem Tiga I/6, Kraton, Tegal",
    recipients: [
      { code: "No. 119 C", name: "Ibu G. L. Endang Ratna Sari" },
      { code: "No. 138 C", name: "Sdr. Alden N. Zeng" },
      { code: "No. 139 C", name: "Sdr. Asher N. Zeng" },
    ],
  },
  {
    address: "Jl. Asem Tiga I/14, Kraton, Tegal",
    recipients: [
      { code: "No. 30 E", name: "Bp. Hartono" },
      { code: "No. 38 E", name: "Ibu Sagitawati" },
      { code: "No. 64 C", name: "Sdr. Yohanes" },
    ],
  },
  {
    address: "Jl. Bakti Gg. Sakti No. 16 A, Kemandungan, Tegal",
    recipients: [{ code: "No. 60 A", name: "Ibu Elly Wiliawati N." }],
  },

  // === LEMBAR 16 ===
  {
    address: "Jl. MT. Haryono 1-3, Tegalsari, Tegal",
    recipients: [
      { code: "No. 20 B", name: "Bp. Fortunatus Ruswoko" },
      { code: "No. 109 B", name: "Ibu E. Ivana Palmara" },
    ],
  },
  {
    address: "Jl. Kakap No. 4, Tegalsari, Tegal",
    recipients: [
      { code: "No. 153 A", name: "Pdt. Iwan Kurniawan" },
      { code: "No. 157 A", name: "Ibu Mei Tju" },
      { code: "No. 173 B", name: "Sdri. Josephine Naimia P.K." },
    ],
  },
  {
    address: "Jl. Layur 67, Tegalsari, Tegal",
    recipients: [
      { code: "No. 34 B", name: "Bp. A. Ho Yulianto S." },
      { code: "No. 35 B", name: "Ibu Sara Lukiana" },
      { code: "No. 148 A", name: "Sdr. Alan Darma Saputra" },
      { code: "No. 63 B", name: "Sdr. Albertus Andika" },
      { code: "No. 151 B", name: "Sdr. Alexander Prasetya" },
    ],
  },
  {
    address: "Jl. Layur 65, Tegalsari, Tegal",
    recipients: [{ code: "No. 7 B", name: "Ibu Liana Mariani" }],
  },
  {
    address: "Jl. Layur 63, Tegalsari, Tegal",
    recipients: [{ code: "No. 73 A", name: "Ibu Amalia Susanti" }],
  },
  {
    address: "Jl. Layur 47, Tegalsari, Tegal",
    recipients: [{ code: "No. 24 D", name: "Bp. S. Handoko Wibowo" }],
  },
  {
    address: "Jl. Layur Timur 2, Tegalsari, Tegal",
    recipients: [{ code: "No. 35 A", name: "Ibu Sri Sulistyaningsih" }],
  },
  {
    address: "Jl. Letjend. Suprapto 8, Tegalsari, Tegal",
    recipients: [
      { code: "No. 59 A", name: "Bp. Eko Gondo P. S." },
      { code: "No. 41 C", name: "Ibu Mira Mita Indrariny" },
    ],
  },
  {
    address: "Jl. Letjend. Suprapto 19, Kraton, Tegal",
    recipients: [
      { code: "No. 18 A", name: "Bp. Lucas Budijoso" },
      { code: "No. 15 A", name: "Bp. Rudi Hermawan" },
      { code: "No. 61 B", name: "Ibu Hana Rachmawati B." },
      { code: "No. 169 B", name: "Sdri. Gwenda A. Hermawan" },
      { code: "No. 170 B", name: "Sdr. Timothy Hermawan" },
    ],
  },
  {
    address: "Jl. Letjend. Suprapto 21, Kraton, Tegal (Amplop 1 - Hijau)",
    specialNote: "Warna highlight berbeda (amplop terpisah dari No. 2 B & 3 B)",
    recipients: [
      { code: "No. 15 E", name: "Bp. Kristiawan Hidayat" },
      { code: "No. 16 E", name: "Ibu Frida Augustin K." },
    ],
  },
  {
    address: "Jl. Letjend. Suprapto 21, Kraton, Tegal (Amplop 2 - Biru)",
    specialNote: "Warna highlight berbeda (amplop terpisah dari No. 15 E & 16 E)",
    recipients: [
      { code: "No. 2 B", name: "Bp. Ferry Kristiawan" },
      { code: "No. 3 B", name: "Ibu Yuliya Susanna S." },
    ],
  },
  {
    address: "Jl. MT Haryono 20, Tegalsari, Tegal",
    recipients: [{ code: "No. 72 D", name: "Ibu Paulinah Widjaja" }],
  },
  {
    address: "Jl. Asem Tiga V/12 A, Kraton, Tegal",
    recipients: [
      { code: "No. 56 A", name: "Bp. Wibowo Tanzil" },
      { code: "No. 120 B", name: "Ibu Setiowati" },
      { code: "No. 118 C", name: "Sdri. Ivonne C. Tanzil" },
      { code: "No. 136 C", name: "Sdri. Olivia V. Tanzil" },
    ],
  },
];

/**
 * Membangun daftar DeliveryPacket lengkap dari 12 lembar foto jemaat GKI Tegal,
 * otomatis dilengkapi koordinat wilayah & diurutkan berdasarkan rute terdekat dari GKI Tegal.
 */
export function createFullGkiDeliveryPackets(): DeliveryPacket[] {
  const now = new Date().toISOString();

  const rawPackets: DeliveryPacket[] = GKI_DELIVERY_SEEDS.map((seed, idx) => {
    const geo = resolveAddressGeo(seed.address, seed.areaZone);
    return {
      id: `gki_pkt_${idx + 1}`,
      address: seed.address,
      areaZone: geo.zone,
      distanceKm: geo.distanceFromGki,
      lat: geo.lat,
      lng: geo.lng,
      specialNote: seed.specialNote ?? "",
      phone: "",
      letters: seed.recipients.map((r, rIdx) => ({
        id: `gki_ltr_${idx + 1}_${rIdx + 1}`,
        recipientName: r.name,
        letterTitle: r.code,
        getsRenungan: r.renungan ?? RENUNGAN_RECIPIENT_CODES.has(r.code),
      })),
      packed: false,
      delivered: false,
      deliveredNote: "",
      createdAt: now,
      updatedAt: now,
    };
  });

  return sortPacketsByNearestRoute(rawPackets, GKI_TEGAL_ORIGIN);
}

export const GKI_DELIVERY_TOTAL_HOUSEHOLDS = GKI_DELIVERY_SEEDS.length;
export const GKI_DELIVERY_TOTAL_RECIPIENTS = GKI_DELIVERY_SEEDS.reduce(
  (sum, s) => sum + s.recipients.length,
  0
);
