import type { DeliveryPacket } from "@/types/task";

export interface GeoPoint {
  lat: number;
  lng: number;
  label: string;
}

/**
 * Titik awal resmi: GKI Tegal
 * Jl. Letjen M.T. Haryono No. 1-3, Tegalsari, Tegal Barat, Kota Tegal
 */
export const GKI_TEGAL_ORIGIN: GeoPoint = {
  lat: -6.865639,
  lng: 109.138639,
  label: "GKI Tegal (Jl. Letjen M.T. Haryono No. 1-3)",
};

interface AreaGeoEntry {
  keywords: string[];
  zone: string;
  lat: number;
  lng: number;
}

/**
 * Kamus koordinat wilayah/kelurahan/perumahan sekitar Kota Tegal, Kab. Tegal, dan Brebes
 * agar alamat baru maupun alamat jemaat otomatis memiliki estimasi jarak & rute terdekat.
 */
const TEGAL_AREA_DIRECTORY: AreaGeoEntry[] = [
  // Sangat dekat GKI Tegal (Tegalsari, Kraton, Pekauman, Mangkukusuman, Mintaragen)
  { keywords: ["mt. haryono", "mt haryono", "gurami", "udang", "tegalsari", "d.i. panjaitan", "di panjaitan", "veteran", "kongkwan", "katamso", "tendean", "layang", "todak", "tawes", "gabus", "mujaher", "sepat", "bawal", "kakap", "layur", "suprapto"], zone: "Tegalsari & Pusat", lat: -6.8638, lng: 109.1342 },
  { keywords: ["kraton", "ketos", "sawo", "cempedak", "nanas", "baruna asri", "citra land", "citraland", "rambutan", "asem tiga"], zone: "Kraton", lat: -6.8635, lng: 109.1265 },
  { keywords: ["gajah mada", "kauman", "diponegoro", "hos cokroaminoto", "cokroaminoto", "pekauman", "griya ruslani", "ruslani", "blimbing", "jeruk"], zone: "Pekauman", lat: -6.8692, lng: 109.1365 },
  { keywords: ["kartini", "kh. nachrawi", "nachrawi", "musi", "zaenal arifin", "k.h. ahmad dahlan", "ahmad dahlan", "mangkukusuman"], zone: "Mangkukusuman", lat: -6.8712, lng: 109.1415 },
  { keywords: ["a. yani", "ahmad yani", "jati", "cemara", "setia budi", "kalimas", "cimanuk", "serayu", "waringin", "sangir", "seram", "nirmala", "mintaragen"], zone: "Mintaragen", lat: -6.8665, lng: 109.1462 },
  { keywords: ["sindoro", "kaligung", "panggung", "depo", "perintis kemerdekaan", "flores", "sumbing"], zone: "Panggung", lat: -6.8748, lng: 109.1485 },
  { keywords: ["arimbi", "tegal permai", "tanjung", "kejambon"], zone: "Kejambon", lat: -6.8768, lng: 109.1432 },
  { keywords: ["mliwis", "ar. hakim", "ar hakim", "kapt. sudibyo", "sudibyo", "arum indah", "dadali", "perkutut", "randugunting"], zone: "Randugunting", lat: -6.8795, lng: 109.1388 },
  { keywords: ["al fatah", "puri sebayu", "sebayu", "permata bahari", "grand citra bahari", "citra bahari", "villa garden", "debong lor"], zone: "Debong Lor & Citra Bahari", lat: -6.8772, lng: 109.1268 },
  { keywords: ["taman sejahtera", "bakti gg. sakti", "kemandungan"], zone: "Kemandungan", lat: -6.8732, lng: 109.1285 },
  { keywords: ["ks. tubun", "ks tubun", "debong tengah", "samadikun", "debong kulon", "pekauman kulon", "griya pamenang"], zone: "Debong Tengah & Kulon", lat: -6.8855, lng: 109.1255 },
  { keywords: ["jaya samudra", "pesurungan kidul", "keturen", "ndalem samiaji", "samiaji", "ndalem kinasih", "sumurpanggang"], zone: "Pesurungan & Keturen", lat: -6.8818, lng: 109.1185 },
  { keywords: ["puri lestari", "kalinyamat"], zone: "Kalinyamat", lat: -6.8925, lng: 109.1195 },
  { keywords: ["abdul syukur", "jaya permai", "margadana"], zone: "Margadana", lat: -6.8785, lng: 109.1045 },
  { keywords: ["kaligangsa", "malahayu"], zone: "Kaligangsa", lat: -6.8835, lng: 109.0925 },

  // Timur: Mejasem, Dampyak, Pacul, Talang
  { keywords: ["griya bahari sentosa", "mangga iii", "apel ii", "shangri-la", "shangrila", "dampyak"], zone: "Dampyak", lat: -6.8685, lng: 109.1675 },
  { keywords: ["mejasem barat", "pala barat", "pala 22", "pala 21", "pala 19", "pala 13", "pala 3", "griya estetika", "griya emerald", "semanggi", "angsana", "mejasem baru", "mejasem asri", "segara wana", "pattimura", "sakha amartha", "pala timur"], zone: "Mejasem Barat & Baru", lat: -6.8842, lng: 109.1662 },
  { keywords: ["erlangga residence", "mejasem timur", "green teksin", "gaharu"], zone: "Mejasem Timur & Teksin", lat: -6.8815, lng: 109.1745 },
  { keywords: ["sapphire residence", "doran park", "mutiara vantavin", "pacul", "talang"], zone: "Pacul & Talang", lat: -6.9065, lng: 109.1528 },

  // Selatan: Adiwerna, Slawi, Pangkah, Jatibarang, Margasari
  { keywords: ["adiwerna", "raya utara 193", "tembok luwung", "banjaran"], zone: "Adiwerna", lat: -6.9395, lng: 109.1345 },
  { keywords: ["griya pangkah", "bedug", "griya sejahtera", "pangkah"], zone: "Pangkah", lat: -6.9765, lng: 109.1645 },
  { keywords: ["slawi", "kudaile", "procot", "pakembaran", "kedung banteng", "kepodang", "prajamukti", "cut nyak dien", "prof.moh.yamin", "prof. moh. yamin", "srigunting", "mayjend sutoyo", "wijaya kusuma", "imam bonjol", "anggrek 2", "tonggara", "griya safira"], zone: "Slawi", lat: -6.9825, lng: 109.1375 },
  { keywords: ["jatibarang"], zone: "Jatibarang", lat: -6.9685, lng: 109.0545 },
  { keywords: ["margasari", "pandawa"], zone: "Margasari", lat: -7.0875, lng: 109.0185 },

  // Barat: Brebes, Bangsri, Bulakamba, Kersana
  { keywords: ["saditan", "di. panjaitan 6 brebes", "d.i. panjaitan 6 brebes", "holiwood", "bangsri brebes", "brebes"], zone: "Brebes", lat: -6.8725, lng: 109.0425 },
  { keywords: ["bulakamba", "bulusari"], zone: "Bulakamba (Brebes)", lat: -6.8765, lng: 108.9585 },
  { keywords: ["kersana", "ciampel"], zone: "Kersana (Brebes)", lat: -6.9245, lng: 108.8645 },
];

/**
 * Menghitung jarak garis lurus (Haversine) dalam km, dikali faktor jalan (1.25x)
 * agar mendekati jarak tempuh riil di jalan raya.
 */
export function calculateRoadDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const straightKm = R * c;
  return Math.round(straightKm * 1.25 * 10) / 10;
}

/**
 * Mencari estimasi koordinat dan zona wilayah dari teks alamat.
 */
export function resolveAddressGeo(
  address: string,
  existingZone?: string
): { lat: number; lng: number; zone: string; distanceFromGki: number } {
  const lower = `${address} ${existingZone ?? ""}`.toLowerCase();

  for (const entry of TEGAL_AREA_DIRECTORY) {
    if (entry.keywords.some((kw) => lower.includes(kw))) {
      // Tambahkan sedikit jitter deterministik berdasarkan teks alamat agar alamat berbeda dalam 1 zona tetap terbedakan tipis
      let hash = 0;
      for (let i = 0; i < address.length; i++) {
        hash = (hash * 31 + address.charCodeAt(i)) % 1000;
      }
      const jitterLat = ((hash % 20) - 10) * 0.00018;
      const jitterLng = (((hash >> 4) % 20) - 10) * 0.00018;
      const lat = entry.lat + jitterLat;
      const lng = entry.lng + jitterLng;
      return {
        lat,
        lng,
        zone: existingZone?.trim() || entry.zone,
        distanceFromGki: calculateRoadDistanceKm(
          GKI_TEGAL_ORIGIN.lat,
          GKI_TEGAL_ORIGIN.lng,
          lat,
          lng
        ),
      };
    }
  }

  // Default fallback: pusat Kota Tegal
  return {
    lat: GKI_TEGAL_ORIGIN.lat + 0.008,
    lng: GKI_TEGAL_ORIGIN.lng + 0.005,
    zone: existingZone?.trim() || "Tegal & Sekitarnya",
    distanceFromGki: 1.5,
  };
}

/**
 * Mengurutkan paket pengantaran menggunakan algoritma Nearest-Neighbor (rute terdekat berantai):
 * mulai dari titik awal (GKI Tegal atau lokasi GPS kurir), selalu memilih alamat terdekat berikutnya
 * sehingga perjalanan memutar paling hemat waktu & bensin.
 * Paket yang sudah diantar diletakkan di bagian bawah.
 */
export function sortPacketsByNearestRoute(
  packets: DeliveryPacket[],
  origin: GeoPoint = GKI_TEGAL_ORIGIN
): DeliveryPacket[] {
  const enriched = packets.map((p) => {
    const hasCoords =
      typeof p.lat === "number" &&
      typeof p.lng === "number" &&
      !Number.isNaN(p.lat) &&
      !Number.isNaN(p.lng);

    if (hasCoords) {
      const dist = calculateRoadDistanceKm(
        origin.lat,
        origin.lng,
        p.lat as number,
        p.lng as number
      );
      return { ...p, distanceKm: dist };
    }

    const resolved = resolveAddressGeo(p.address, p.areaZone);
    const dist = calculateRoadDistanceKm(
      origin.lat,
      origin.lng,
      resolved.lat,
      resolved.lng
    );
    return {
      ...p,
      lat: resolved.lat,
      lng: resolved.lng,
      areaZone: p.areaZone || resolved.zone,
      distanceKm: dist,
    };
  });

  const pending = enriched.filter((p) => !p.delivered);
  const completed = enriched.filter((p) => p.delivered);

  const orderedPending: DeliveryPacket[] = [];
  const remaining = [...pending];
  let currLat = origin.lat;
  let currLng = origin.lng;

  while (remaining.length > 0) {
    let nearestIdx = 0;
    let nearestDist = Number.POSITIVE_INFINITY;

    for (let i = 0; i < remaining.length; i++) {
      const item = remaining[i];
      const lat = item.lat ?? GKI_TEGAL_ORIGIN.lat;
      const lng = item.lng ?? GKI_TEGAL_ORIGIN.lng;
      const d = calculateRoadDistanceKm(currLat, currLng, lat, lng);
      if (d < nearestDist) {
        nearestDist = d;
        nearestIdx = i;
      }
    }

    const [chosen] = remaining.splice(nearestIdx, 1);
    orderedPending.push(chosen);
    currLat = chosen.lat ?? currLat;
    currLng = chosen.lng ?? currLng;
  }

  return [...orderedPending, ...completed];
}

/**
 * Link Google Maps navigasi langsung (turn-by-turn) ke 1 alamat tujuan.
 */
export function buildSingleNavigationUrl(
  address: string,
  origin?: GeoPoint | null
): string {
  const query = address.toLowerCase().includes("tegal") ||
    address.toLowerCase().includes("brebes") ||
    address.toLowerCase().includes("slawi") ||
    address.toLowerCase().includes("margasari") ||
    address.toLowerCase().includes("jatibarang") ||
    address.toLowerCase().includes("adiwerna") ||
    address.toLowerCase().includes("pangkah")
    ? address
    : `${address}, Tegal`;

  const dest = encodeURIComponent(query);
  if (origin) {
    return `https://www.google.com/maps/dir/?api=1&origin=${origin.lat},${origin.lng}&destination=${dest}&travelmode=driving`;
  }
  return `https://www.google.com/maps/dir/?api=1&destination=${dest}&travelmode=driving`;
}

export interface MapsTripBatch {
  tripNumber: number;
  startIndex: number;
  endIndex: number;
  stopCount: number;
  url: string;
}

/**
 * Membagi daftar alamat yang belum diantar menjadi batch Google Maps (maks. 10 titik per rute,
 * sesuai batas Google Maps Directions: 1 origin + 9 waypoints + 1 destination).
 */
export function buildMultiStopMapsBatches(
  pendingPackets: DeliveryPacket[],
  origin: GeoPoint = GKI_TEGAL_ORIGIN
): MapsTripBatch[] {
  const valid = pendingPackets.filter((p) => p.address.trim().length > 0);
  if (valid.length === 0) return [];

  const BATCH_SIZE = 10;
  const batches: MapsTripBatch[] = [];

  for (let i = 0; i < valid.length; i += BATCH_SIZE) {
    const chunk = valid.slice(i, i + BATCH_SIZE);
    const formatAddr = (addr: string) => {
      const trimmed = addr.trim();
      return /tegal|brebes|slawi|margasari|jatibarang|adiwerna|pangkah/i.test(
        trimmed
      )
        ? trimmed
        : `${trimmed}, Tegal`;
    };

    const stops = chunk.map((p) => formatAddr(p.address));
    const destination = encodeURIComponent(stops[stops.length - 1]);
    const waypoints = stops
      .slice(0, -1)
      .map((s) => encodeURIComponent(s))
      .join("|");

    // Untuk trip 1 mulai dari origin (GKI Tegal / GPS); trip berikutnya mulai dari titik terakhir trip sebelumnya
    const tripOrigin =
      i === 0
        ? `${origin.lat},${origin.lng}`
        : encodeURIComponent(formatAddr(valid[i - 1].address));

    const url = waypoints
      ? `https://www.google.com/maps/dir/?api=1&origin=${tripOrigin}&destination=${destination}&waypoints=${waypoints}&travelmode=driving`
      : `https://www.google.com/maps/dir/?api=1&origin=${tripOrigin}&destination=${destination}&travelmode=driving`;

    batches.push({
      tripNumber: batches.length + 1,
      startIndex: i + 1,
      endIndex: i + chunk.length,
      stopCount: chunk.length,
      url,
    });
  }

  return batches;
}
