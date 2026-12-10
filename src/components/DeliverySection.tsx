"use client";

import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  BookOpen,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Circle,
  Compass,
  Database,
  ExternalLink,
  ListChecks,
  LocateFixed,
  Mail,
  MapPin,
  Navigation,
  Package,
  PackageCheck,
  Pencil,
  Phone,
  Pin,
  Plus,
  RotateCcw,
  Route,
  Search,
  Square,
  Trash2,
  X,
} from "lucide-react";
import type { DeliveryPacket } from "@/types/task";
import {
  buildMultiStopMapsBatches,
  buildSingleNavigationUrl,
  GKI_TEGAL_ORIGIN,
  sortPacketsByNearestRoute,
  type GeoPoint,
} from "@/lib/delivery-routing";
import {
  GKI_DELIVERY_TOTAL_HOUSEHOLDS,
  GKI_DELIVERY_TOTAL_RECIPIENTS,
} from "@/lib/gki-delivery-data";
import { cn } from "@/lib/utils";

type DeliveryFilter =
  | "semua"
  | "pilihan_saya"
  | "belum_packing"
  | "belum_diantar"
  | "dapat_renungan"
  | "selesai";

interface DeliverySectionProps {
  packets: DeliveryPacket[];
  sopNote: string;
  routeOrigin: GeoPoint;
  isLocatingGps: boolean;
  onChangeSopNote: (note: string) => void;
  onAddPacket: () => void;
  onEditPacket: (packet: DeliveryPacket) => void;
  onDeletePacket: (packetId: string) => void;
  onTogglePacked: (packetId: string) => void;
  onToggleDelivered: (packetId: string) => void;
  onToggleLetterRenungan: (packetId: string, letterId: string) => void;
  onUpdateDeliveredNote: (packetId: string, note: string) => void;
  onSortByNearestFromGki: () => void;
  onSortByNearestFromGps: () => void;
  onLoadFullGkiDirectory: () => void;
  onMovePacket: (packetId: string, direction: "up" | "down") => void;
  onResetDeliveryStatus: () => void;
}

export function DeliverySection({
  packets,
  sopNote,
  routeOrigin,
  isLocatingGps,
  onChangeSopNote,
  onAddPacket,
  onEditPacket,
  onDeletePacket,
  onTogglePacked,
  onToggleDelivered,
  onToggleLetterRenungan,
  onUpdateDeliveredNote,
  onSortByNearestFromGki,
  onSortByNearestFromGps,
  onLoadFullGkiDirectory,
  onMovePacket,
  onResetDeliveryStatus,
}: DeliverySectionProps) {
  const [filter, setFilter] = useState<DeliveryFilter>("semua");
  const [selectedZone, setSelectedZone] = useState<string>("semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [showSop, setShowSop] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [pinnedStopId, setPinnedStopId] = useState<string | null>(null);

  const selectedIdSet = useMemo(() => new Set(selectedIds), [selectedIds]);

  const toggleSelectPacket = (packetId: string) => {
    setSelectedIds((prev) =>
      prev.includes(packetId)
        ? prev.filter((id) => id !== packetId)
        : [...prev, packetId]
    );
  };

  const handleSortSelectedByNearest = () => {
    const packetMap = new Map(packets.map((p) => [p.id, p]));
    const selectedPackets = selectedIds
      .map((id) => packetMap.get(id))
      .filter((p): p is DeliveryPacket => Boolean(p));
    if (selectedPackets.length < 2) return;
    const sorted = sortPacketsByNearestRoute(selectedPackets, routeOrigin);
    setSelectedIds(sorted.map((p) => p.id));
  };

  const handleClearSelection = () => {
    setSelectedIds([]);
    if (filter === "pilihan_saya") {
      setFilter("semua");
    }
  };

  const hasLoadedFullDirectory = useMemo(
    () => packets.some((p) => p.id.startsWith("gki_pkt_")),
    [packets]
  );

  const stats = useMemo(() => {
    const totalPackets = packets.length;
    const totalLetters = packets.reduce((sum, p) => sum + p.letters.length, 0);
    const totalRenungan = packets.reduce(
      (sum, p) => sum + p.letters.filter((l) => l.getsRenungan).length,
      0
    );
    const packetsWithRenungan = packets.filter((p) =>
      p.letters.some((l) => l.getsRenungan)
    ).length;
    const packedCount = packets.filter((p) => p.packed).length;
    const deliveredCount = packets.filter((p) => p.delivered).length;
    return {
      totalPackets,
      totalLetters,
      totalRenungan,
      packetsWithRenungan,
      packedCount,
      deliveredCount,
    };
  }, [packets]);

  // Distinct zones with remaining undelivered counts
  const zoneOptions = useMemo(() => {
    const map = new Map<string, { total: number; pending: number }>();
    for (const p of packets) {
      const zone = p.areaZone.trim() || "Lainnya";
      const entry = map.get(zone) ?? { total: 0, pending: 0 };
      entry.total += 1;
      if (!p.delivered) entry.pending += 1;
      map.set(zone, entry);
    }
    return Array.from(map.entries()).map(([zone, counts]) => ({
      zone,
      total: counts.total,
      pending: counts.pending,
    }));
  }, [packets]);

  // Packets matching zone + search (used for active navigator & Maps trips)
  const zoneAndSearchPackets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return packets.filter((p) => {
      if (selectedZone !== "semua") {
        const zone = p.areaZone.trim() || "Lainnya";
        if (zone !== selectedZone) return false;
      }
      if (!q) return true;
      return (
        p.address.toLowerCase().includes(q) ||
        p.areaZone.toLowerCase().includes(q) ||
        (p.specialNote ?? "").toLowerCase().includes(q) ||
        p.letters.some(
          (l) =>
            l.recipientName.toLowerCase().includes(q) ||
            l.letterTitle.toLowerCase().includes(q)
        )
      );
    });
  }, [packets, selectedZone, searchQuery]);

  const selectedPacketsOrdered = useMemo(() => {
    const packetMap = new Map(packets.map((p) => [p.id, p]));
    return selectedIds
      .map((id) => packetMap.get(id))
      .filter((p): p is DeliveryPacket => Boolean(p));
  }, [packets, selectedIds]);

  const selectedPendingPackets = useMemo(
    () => selectedPacketsOrdered.filter((p) => !p.delivered),
    [selectedPacketsOrdered]
  );

  const selectedStats = useMemo(() => {
    const totalEnvelopes = selectedPacketsOrdered.length;
    const pendingEnvelopes = selectedPendingPackets.length;
    const totalLetters = selectedPacketsOrdered.reduce(
      (sum, p) => sum + p.letters.length,
      0
    );
    const totalRenungan = selectedPacketsOrdered.reduce(
      (sum, p) => sum + p.letters.filter((l) => l.getsRenungan).length,
      0
    );
    return { totalEnvelopes, pendingEnvelopes, totalLetters, totalRenungan };
  }, [selectedPacketsOrdered, selectedPendingPackets]);

  const filteredPackets = useMemo(() => {
    if (filter === "pilihan_saya") {
      return selectedPacketsOrdered;
    }
    return zoneAndSearchPackets.filter((p) => {
      if (filter === "belum_packing") return !p.packed;
      if (filter === "belum_diantar") return !p.delivered;
      if (filter === "dapat_renungan")
        return p.letters.some((l) => l.getsRenungan);
      if (filter === "selesai") return p.delivered;
      return true;
    });
  }, [zoneAndSearchPackets, selectedPacketsOrdered, filter]);

  const pendingInScope = useMemo(
    () => zoneAndSearchPackets.filter((p) => !p.delivered),
    [zoneAndSearchPackets]
  );

  const pinnedStop = useMemo(() => {
    if (!pinnedStopId) return null;
    const found = packets.find((p) => p.id === pinnedStopId);
    return found && !found.delivered ? found : null;
  }, [packets, pinnedStopId]);

  const activeMode: "pinned" | "selected" | "auto" = pinnedStop
    ? "pinned"
    : selectedPendingPackets.length > 0
    ? "selected"
    : "auto";

  const nextStop =
    activeMode === "pinned"
      ? pinnedStop
      : activeMode === "selected"
      ? selectedPendingPackets[0] ?? null
      : pendingInScope[0] ?? null;

  const afterNextStop =
    activeMode === "selected"
      ? selectedPendingPackets[1] ?? null
      : activeMode === "pinned"
      ? (selectedPendingPackets.find((p) => p.id !== pinnedStop?.id) ??
          pendingInScope.find((p) => p.id !== pinnedStop?.id) ??
          null)
      : pendingInScope[1] ?? null;

  const mapsTripBatches = useMemo(
    () => buildMultiStopMapsBatches(pendingInScope, routeOrigin),
    [pendingInScope, routeOrigin]
  );

  const selectedMapsTripBatches = useMemo(
    () => buildMultiStopMapsBatches(selectedPendingPackets, routeOrigin),
    [selectedPendingPackets, routeOrigin]
  );

  const isDefaultGkiOrigin =
    routeOrigin.lat === GKI_TEGAL_ORIGIN.lat &&
    routeOrigin.lng === GKI_TEGAL_ORIGIN.lng;

  return (
    <div className="space-y-4">
      {/* Banner Muat Daftar Lengkap Jemaat GKI Tegal (12 Lembar) jika belum dimuat */}
      {!hasLoadedFullDirectory && (
        <div className="flex flex-col gap-3 rounded-2xl border border-emerald-300 bg-gradient-to-r from-emerald-50 via-teal-50/70 to-amber-50/50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-800 text-amber-300">
              <Database className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-emerald-950">
                Daftar Lengkap Pengantaran Jemaat GKI Tegal Siap Dimuat!
              </h3>
              <p className="mt-0.5 text-xs text-emerald-900/80">
                Berisi <strong>{GKI_DELIVERY_TOTAL_HOUSEHOLDS} amplop alamat</strong> (
                {GKI_DELIVERY_TOTAL_RECIPIENTS} penerima) dari 16 lembar daftar surat, sudah otomatis diurutkan dari yang terdekat dengan GKI Tegal. Data tugas &amp; catatan lainnya tetap aman.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onLoadFullGkiDirectory}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-emerald-800 px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-emerald-900"
          >
            <Database className="h-4 w-4" />
            <span>Muat Daftar 16 Lembar</span>
          </button>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
        <div className="rounded-xl border border-slate-200 bg-white p-3.5">
          <div className="text-[11px] font-semibold text-slate-500">
            Total Amplop / Alamat
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-xl font-bold text-slate-900">
              {stats.totalPackets}
            </span>
            <span className="text-xs text-slate-500">amplop</span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-3.5">
          <div className="text-[11px] font-semibold text-slate-500">
            Total Isi Surat
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-xl font-bold text-teal-700">
              {stats.totalLetters}
            </span>
            <span className="text-xs text-slate-500">surat</span>
          </div>
        </div>

        <div className="rounded-xl border border-rose-200 bg-rose-50/40 p-3.5">
          <div className="text-[11px] font-semibold text-rose-800">
            Total Renungan
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-xl font-bold text-rose-700">
              {stats.totalRenungan}
            </span>
            <span className="text-xs text-rose-700/80">buku</span>
          </div>
          <div className="mt-0.5 text-[10px] text-rose-700/70">
            di {stats.packetsWithRenungan} amplop
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-3.5">
          <div className="text-[11px] font-semibold text-slate-500">
            Sudah Dipacking
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-xl font-bold text-amber-600">
              {stats.packedCount}
            </span>
            <span className="text-xs text-slate-500">
              / {stats.totalPackets}
            </span>
          </div>
        </div>

        <div className="col-span-2 rounded-xl border border-slate-200 bg-white p-3.5 sm:col-span-1">
          <div className="text-[11px] font-semibold text-slate-500">
            Sudah Diantar
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-xl font-bold text-emerald-600">
              {stats.deliveredCount}
            </span>
            <span className="text-xs text-slate-500">
              / {stats.totalPackets}
            </span>
          </div>
        </div>
      </div>

      {/* Aturan Amplop & Renungan */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 rounded-xl border border-rose-200/80 bg-white px-3.5 py-2.5 text-xs text-slate-700">
        <span className="inline-flex items-center gap-1.5 font-bold text-slate-900">
          <BookOpen className="h-3.5 w-3.5 text-rose-600" />
          Aturan Amplop &amp; Renungan:
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-teal-600" />
          <strong>Warna sama</strong> = 1 amplop
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700">
            Dapat Renungan
          </span>
          = tulisan merah / putih
        </span>
        <span className="inline-flex items-center gap-1.5 text-slate-500">
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
            Tanpa Renungan
          </span>
          = tulisan hitam (klik badge di nama untuk ubah cepat)
        </span>
      </div>

      {/* PETUNJUK PENGANTARAN BERTAHAP: Tujuan Aktif (Pilihan Manual / Pilihan Saya / Otomatis Terdekat) */}
      {nextStop && (
        <div className="rounded-2xl border-2 border-emerald-700/25 bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 p-4 text-white shadow-sm sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-amber-400/20 text-amber-300">
                <Compass className="h-4 w-4" />
              </span>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                  {activeMode === "pinned"
                    ? "Tujuan Pilihan Manual (Antar Ini Dulu)"
                    : activeMode === "selected"
                    ? "Tujuan Berikutnya (Dari Pilihan Saya)"
                    : "Petunjuk Tujuan Terdekat Berikutnya"}
                </div>
                <div className="text-[11px] text-emerald-100/80">
                  Titik acuan: {routeOrigin.label} •{" "}
                  {activeMode === "selected"
                    ? `Sisa ${selectedPendingPackets.length} dari ${selectedStats.totalEnvelopes} amplop pilihan`
                    : `Sisa ${pendingInScope.length} alamat${
                        selectedZone !== "semua" ? ` di ${selectedZone}` : ""
                      }`}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {activeMode === "pinned" && (
                <button
                  type="button"
                  onClick={() => setPinnedStopId(null)}
                  className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-white/20"
                >
                  <X className="h-3 w-3" />
                  <span>Kembali ke Otomatis</span>
                </button>
              )}
              {nextStop.distanceKm !== null && (
                <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-amber-200">
                  <Navigation className="h-3.5 w-3.5" />
                  <span>~{nextStop.distanceKm} km</span>
                </span>
              )}
            </div>
          </div>

          <div className="mt-3.5 rounded-xl bg-white/10 p-3.5 backdrop-blur-xs">
            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="rounded-full bg-amber-400 px-2.5 py-0.5 font-bold text-emerald-950">
                1 Amplop • {nextStop.letters.length} Surat
              </span>
              {nextStop.letters.filter((l) => l.getsRenungan).length > 0 ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-rose-500 px-2.5 py-0.5 font-bold text-white">
                  <BookOpen className="h-3 w-3" />
                  {nextStop.letters.filter((l) => l.getsRenungan).length} Renungan
                </span>
              ) : (
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-medium text-emerald-100/80">
                  Tanpa Renungan
                </span>
              )}
              {nextStop.areaZone && (
                <span className="rounded-full bg-white/15 px-2.5 py-0.5 font-semibold text-emerald-50">
                  {nextStop.areaZone}
                </span>
              )}
              {nextStop.packed && (
                <span className="rounded-full bg-emerald-400/25 px-2.5 py-0.5 font-semibold text-emerald-100">
                  Sudah Dipacking ✓
                </span>
              )}
            </div>

            <h3 className="mt-2 flex items-start gap-2 text-base font-bold text-white sm:text-lg">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
              <span>{nextStop.address}</span>
            </h3>

            {nextStop.specialNote && (
              <div className="mt-2 flex items-center gap-1.5 rounded-lg bg-amber-400/20 px-2.5 py-1.5 text-xs font-semibold text-amber-200">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>Catatan Khusus: {nextStop.specialNote}</span>
              </div>
            )}

            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {nextStop.letters.map((l) => (
                <span
                  key={l.id}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs",
                    l.getsRenungan
                      ? "border border-rose-300/40 bg-rose-500/25 text-white"
                      : "bg-emerald-950/50 text-emerald-50"
                  )}
                >
                  <Mail className="h-3 w-3 text-amber-300" />
                  <strong className="font-semibold">{l.recipientName}</strong>
                  {l.letterTitle && (
                    <span className="text-emerald-200/80">({l.letterTitle})</span>
                  )}
                  {l.getsRenungan && (
                    <span className="ml-0.5 rounded bg-rose-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                      +Renungan
                    </span>
                  )}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-3.5 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
            <a
              href={buildSingleNavigationUrl(nextStop.address, routeOrigin)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-amber-400 px-4 py-3 text-xs font-bold text-emerald-950 shadow-xs transition hover:bg-amber-300 sm:w-auto sm:py-2.5"
            >
              <Navigation className="h-4 w-4" />
              <span>Buka Navigasi Google Maps</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>

            <button
              type="button"
              onClick={() => {
                if (pinnedStopId === nextStop.id) {
                  setPinnedStopId(null);
                }
                onToggleDelivered(nextStop.id);
              }}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-emerald-300/40 bg-emerald-600/90 px-4 py-3 text-xs font-bold text-white transition hover:bg-emerald-500 sm:w-auto sm:py-2.5"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Sudah Diantar &amp; Lanjut Berikutnya</span>
            </button>

            {!nextStop.packed && (
              <button
                type="button"
                onClick={() => onTogglePacked(nextStop.id)}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-white/20 sm:w-auto"
              >
                <PackageCheck className="h-4 w-4 text-amber-300" />
                <span>Tandai Dipacking</span>
              </button>
            )}
          </div>

          {afterNextStop && (
            <div className="mt-3 border-t border-white/10 pt-2.5 text-[11px] text-emerald-100/80">
              <span className="font-semibold text-amber-200">Setelah ini:</span>{" "}
              {afterNextStop.address} ({afterNextStop.letters.length} surat
              {afterNextStop.areaZone ? ` • ${afterNextStop.areaZone}` : ""})
            </div>
          )}
        </div>
      )}

      {/* PANEL RENCANA ANTAR PILIHAN SAYA (Bebas Pilih Tujuan Sendiri) */}
      {selectedStats.totalEnvelopes > 0 && (
        <div className="space-y-3 rounded-2xl border-2 border-indigo-200 bg-indigo-50/70 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-700 text-white">
                <ListChecks className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-indigo-950">
                  Rencana Antar Pilihan Saya ({selectedStats.totalEnvelopes}{" "}
                  Amplop)
                </h3>
                <p className="text-[11px] text-indigo-800/80">
                  {selectedStats.pendingEnvelopes} belum diantar •{" "}
                  {selectedStats.totalLetters} surat •{" "}
                  <strong>{selectedStats.totalRenungan} buku renungan</strong>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleSortSelectedByNearest}
                disabled={selectedStats.totalEnvelopes < 2}
                className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-indigo-800 transition hover:bg-indigo-100 disabled:opacity-50"
              >
                <ArrowUpDown className="h-3.5 w-3.5" />
                <span>Urutkan Pilihan Terdekat</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setFilter(filter === "pilihan_saya" ? "semua" : "pilihan_saya")
                }
                className={cn(
                  "inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition",
                  filter === "pilihan_saya"
                    ? "border-indigo-700 bg-indigo-700 text-white"
                    : "border-indigo-200 bg-white text-indigo-800 hover:bg-indigo-100"
                )}
              >
                <CheckSquare className="h-3.5 w-3.5" />
                <span>
                  {filter === "pilihan_saya"
                    ? "Tampilkan Semua"
                    : "Lihat Pilihan Saja"}
                </span>
              </button>

              <button
                type="button"
                onClick={handleClearSelection}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
              >
                <X className="h-3.5 w-3.5" />
                <span>Kosongkan</span>
              </button>
            </div>
          </div>

          {selectedMapsTripBatches.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 border-t border-indigo-200/70 pt-2.5">
              <span className="mr-1 text-[11px] font-bold text-indigo-900">
                Rute Maps Khusus Pilihan Saya:
              </span>
              {selectedMapsTripBatches.map((batch) => (
                <a
                  key={batch.tripNumber}
                  href={batch.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-700 px-3 py-1.5 text-xs font-semibold text-white shadow-2xs transition hover:bg-indigo-800"
                >
                  <Navigation className="h-3 w-3" />
                  <span>
                    {selectedMapsTripBatches.length === 1
                      ? `Buka Rute Maps (${batch.stopCount} pilihan)`
                      : `Trip Pilihan ${batch.tripNumber} (#${batch.startIndex}–#${batch.endIndex})`}
                  </span>
                  <ExternalLink className="h-3 w-3 opacity-80" />
                </a>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Collapsible SOP Panduan Pengantaran */}
      <div className="rounded-xl border border-amber-200/80 bg-amber-50/50">
        <button
          type="button"
          onClick={() => setShowSop((prev) => !prev)}
          className="flex w-full items-center justify-between gap-2 px-4 py-2.5 text-left"
        >
          <span className="inline-flex items-center gap-2 text-xs font-bold text-amber-950">
            <BookOpen className="h-4 w-4 text-amber-700" />
            Panduan SOP Packing &amp; Pengantaran Surat Jemaat
          </span>
          {showSop ? (
            <ChevronUp className="h-4 w-4 text-amber-700" />
          ) : (
            <ChevronDown className="h-4 w-4 text-amber-700" />
          )}
        </button>
        {showSop && (
          <div className="border-t border-amber-200/70 px-4 py-3">
            <textarea
              rows={4}
              value={sopNote}
              onChange={(e) => onChangeSopNote(e.target.value)}
              placeholder="Tulis panduan pengantaran surat agar tidak salah plastik atau terlewat..."
              className="w-full resize-y rounded-lg border border-amber-200 bg-white p-2.5 text-xs leading-relaxed text-slate-700 outline-none focus:border-amber-500"
            />
          </div>
        )}
      </div>

      {/* Action Toolbar: Tambah, Urutkan Terdekat (GKI Tegal / GPS), Muat Ulang */}
      <div className="space-y-3 rounded-xl border border-slate-200/90 bg-white p-3.5">
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:items-center">
            <button
              type="button"
              onClick={onAddPacket}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-teal-700 px-3 py-2.5 text-xs font-semibold text-white shadow-2xs transition hover:bg-teal-800 sm:w-auto sm:py-2"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Tambah Plastik / Alamat</span>
            </button>

            <button
              type="button"
              onClick={onSortByNearestFromGki}
              disabled={packets.length < 2}
              className={cn(
                "inline-flex w-full items-center justify-center gap-1.5 rounded-lg border px-3 py-2.5 text-xs font-semibold transition disabled:opacity-50 sm:w-auto sm:py-2",
                isDefaultGkiOrigin
                  ? "border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100"
                  : "border-teal-200 bg-teal-50 text-teal-800 hover:bg-teal-100"
              )}
            >
              <ArrowUpDown className="h-3.5 w-3.5" />
              <span>Urutkan Terdekat (dari GKI Tegal)</span>
            </button>

            <button
              type="button"
              onClick={onSortByNearestFromGps}
              disabled={packets.length < 2 || isLocatingGps}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2.5 text-xs font-semibold text-indigo-800 transition hover:bg-indigo-100 disabled:opacity-50 sm:w-auto sm:py-2"
            >
              <LocateFixed
                className={cn("h-3.5 w-3.5", isLocatingGps && "animate-spin")}
              />
              <span>
                {isLocatingGps
                  ? "Mencari GPS..."
                  : "Urutkan dari Lokasi Saya (GPS)"}
              </span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {hasLoadedFullDirectory && (
              <button
                type="button"
                onClick={onLoadFullGkiDirectory}
                title="Muat ulang daftar 16 lembar jemaat GKI Tegal"
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-emerald-700"
              >
                <Database className="h-3 w-3" />
                <span>Muat Ulang 16 Lembar</span>
              </button>
            )}
            {packets.length > 0 && (
              <button
                type="button"
                onClick={onResetDeliveryStatus}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-teal-700"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset Status Antar</span>
              </button>
            )}
          </div>
        </div>

        {/* Multi-Trip Google Maps Launcher (otomatis dibagi per 10 titik sesuai batas Google Maps) */}
        {mapsTripBatches.length > 0 && (
          <div className="rounded-xl border border-teal-100 bg-teal-50/50 p-3">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-1">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-950">
                <Route className="h-3.5 w-3.5 text-teal-700" />
                <span>
                  Buka Rute Google Maps (Terurut Terdekat
                  {selectedZone !== "semua" ? ` • Zona ${selectedZone}` : ""})
                </span>
              </span>
              <span className="text-[11px] text-teal-800/80">
                {pendingInScope.length} titik belum diantar • dibagi maks. 10
                titik/trip
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {mapsTripBatches.map((batch) => (
                <a
                  key={batch.tripNumber}
                  href={batch.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-teal-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-teal-800 shadow-2xs transition hover:border-teal-400 hover:bg-teal-700 hover:text-white"
                >
                  <Navigation className="h-3 w-3" />
                  <span>
                    {mapsTripBatches.length === 1
                      ? `Buka Rute Maps (${batch.stopCount} titik)`
                      : `Trip ${batch.tripNumber} (#${batch.startIndex}–#${batch.endIndex})`}
                  </span>
                  <ExternalLink className="h-3 w-3 opacity-75" />
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Search & Wilayah/Zone Filter */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama jemaat, kode (No. 35 D), atau jalan..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50/70 py-2 pl-8 pr-3 text-xs text-slate-800 outline-none transition focus:border-teal-600 focus:bg-white sm:py-1.5"
            />
          </div>

          <select
            value={selectedZone}
            onChange={(e) => setSelectedZone(e.target.value)}
            aria-label="Filter wilayah pengantaran"
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 outline-none focus:border-teal-600 sm:w-auto sm:py-1.5"
          >
            <option value="semua">
              Semua Wilayah ({packets.length} plastik)
            </option>
            {zoneOptions.map((z) => (
              <option key={z.zone} value={z.zone}>
                {z.zone} ({z.pending} sisa / {z.total})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Filter Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
        {(
          [
            {
              id: "semua",
              label: `Semua (${zoneAndSearchPackets.length})`,
            },
            ...(selectedStats.totalEnvelopes > 0
              ? [
                  {
                    id: "pilihan_saya" as DeliveryFilter,
                    label: `Pilihan Saya (${selectedStats.totalEnvelopes})`,
                  },
                ]
              : []),
            {
              id: "belum_packing",
              label: `Belum Dipacking (${
                zoneAndSearchPackets.filter((p) => !p.packed).length
              })`,
            },
            {
              id: "belum_diantar",
              label: `Belum Diantar (${pendingInScope.length})`,
            },
            {
              id: "dapat_renungan",
              label: `Dapat Renungan (${
                zoneAndSearchPackets.filter((p) =>
                  p.letters.some((l) => l.getsRenungan)
                ).length
              })`,
            },
            {
              id: "selesai",
              label: `Selesai Diantar (${
                zoneAndSearchPackets.filter((p) => p.delivered).length
              })`,
            },
          ] as { id: DeliveryFilter; label: string }[]
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setFilter(item.id)}
            className={cn(
              "shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition sm:py-1",
              filter === item.id
                ? "bg-slate-900 text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Packets List */}
      {filteredPackets.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white/70 p-10 text-center">
          <Package className="mx-auto h-8 w-8 text-slate-300" />
          <p className="mt-2 text-sm font-semibold text-slate-700">
            {packets.length === 0
              ? "Belum ada daftar plastik pengantaran surat."
              : "Tidak ada plastik surat yang cocok dengan filter / pencarian ini."}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Tambahkan alamat jemaat atau muat daftar lengkap 12 lembar GKI Tegal.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredPackets.map((packet) => {
            const globalIndex = packets.findIndex((p) => p.id === packet.id);
            const letterCount = packet.letters.length;
            const renunganCount = packet.letters.filter(
              (l) => l.getsRenungan
            ).length;
            const navUrl = buildSingleNavigationUrl(packet.address, routeOrigin);
            const isNextTarget = nextStop?.id === packet.id;
            const isSelected = selectedIdSet.has(packet.id);
            const selectedOrder = isSelected
              ? selectedIds.indexOf(packet.id) + 1
              : null;
            const isPinned = pinnedStop?.id === packet.id;

            return (
              <article
                key={packet.id}
                className={cn(
                  "rounded-2xl border bg-white p-4 transition sm:p-5",
                  packet.delivered
                    ? "border-emerald-200 bg-emerald-50/25"
                    : isSelected
                    ? "border-indigo-400 bg-indigo-50/20 ring-2 ring-indigo-500/15"
                    : isNextTarget
                    ? "border-emerald-600 ring-2 ring-emerald-600/15"
                    : packet.packed
                    ? "border-teal-200"
                    : "border-slate-200/90 hover:border-slate-300"
                )}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  {/* Left: Route Number + Address + Badges */}
                  <div className="flex items-start gap-3">
                    {/* Route Order Column */}
                    <div className="flex flex-col items-center gap-1 pt-0.5">
                      <span
                        className={cn(
                          "flex h-8 w-8 items-center justify-center rounded-xl text-xs font-bold",
                          packet.delivered
                            ? "bg-emerald-600 text-white"
                            : isNextTarget
                            ? "bg-amber-400 text-emerald-950"
                            : "bg-teal-700 text-white"
                        )}
                      >
                        #{globalIndex + 1}
                      </span>
                      {filter === "semua" &&
                        selectedZone === "semua" &&
                        !searchQuery &&
                        packets.length > 1 && (
                          <div className="flex flex-col gap-0.5">
                            <button
                              type="button"
                              onClick={() => onMovePacket(packet.id, "up")}
                              disabled={globalIndex === 0}
                              title="Geser lebih awal"
                              className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30"
                            >
                              <ArrowUp className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onMovePacket(packet.id, "down")}
                              disabled={globalIndex === packets.length - 1}
                              title="Geser lebih akhir"
                              className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30"
                            >
                              <ArrowDown className="h-3 w-3" />
                            </button>
                          </div>
                        )}
                    </div>

                    {/* Address & Metadata */}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {isNextTarget && (
                          <span className="rounded-full bg-emerald-800 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-300">
                            Tujuan Berikutnya
                          </span>
                        )}

                        <span
                          className={cn(
                            "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold",
                            letterCount > 1
                              ? "border border-amber-300 bg-amber-50 text-amber-900"
                              : "border border-teal-200 bg-teal-50 text-teal-800"
                          )}
                        >
                          <Package className="h-3 w-3" />
                          1 Amplop • {letterCount} Surat
                        </span>

                        {renunganCount > 0 ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold text-rose-700">
                            <BookOpen className="h-3 w-3" />
                            {renunganCount} Renungan
                          </span>
                        ) : (
                          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-500">
                            Tanpa Renungan
                          </span>
                        )}

                        {packet.distanceKm !== null && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                            <Navigation className="h-3 w-3 text-teal-600" />
                            ~{packet.distanceKm} km
                          </span>
                        )}

                        {packet.areaZone && (
                          <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-medium text-indigo-700">
                            {packet.areaZone}
                          </span>
                        )}
                      </div>

                      <h3
                        className={cn(
                          "mt-2 flex items-start gap-1.5 text-sm font-bold sm:text-base",
                          packet.delivered
                            ? "text-slate-500 line-through"
                            : "text-slate-900"
                        )}
                      >
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                        <span>{packet.address}</span>
                      </h3>

                      {packet.specialNote && (
                        <p className="mt-1.5 inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-900">
                          <AlertCircle className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                          <span>{packet.specialNote}</span>
                        </p>
                      )}

                      {packet.phone && (
                        <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-slate-500">
                          <Phone className="h-3 w-3 text-slate-400" />
                          <span>{packet.phone}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Right: Quick Action Icons */}
                  <div className="flex w-full shrink-0 flex-wrap items-center justify-start gap-1.5 sm:w-auto sm:justify-end sm:self-start">
                    {!packet.delivered && (
                      <>
                        <button
                          type="button"
                          onClick={() => toggleSelectPacket(packet.id)}
                          title="Pilih bebas untuk dimasukkan ke rencana antar kamu"
                          className={cn(
                            "inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition",
                            isSelected
                              ? "border-indigo-600 bg-indigo-600 text-white hover:bg-indigo-700"
                              : "border-indigo-200 bg-indigo-50/70 text-indigo-800 hover:bg-indigo-100"
                          )}
                        >
                          {isSelected ? (
                            <>
                              <CheckSquare className="h-3.5 w-3.5" />
                              <span>Dipilih #{selectedOrder}</span>
                            </>
                          ) : (
                            <>
                              <Square className="h-3.5 w-3.5" />
                              <span>Pilih Antar</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            if (isPinned) {
                              setPinnedStopId(null);
                            } else {
                              setPinnedStopId(packet.id);
                              window.scrollTo({ top: 0, behavior: "smooth" });
                            }
                          }}
                          title="Jadikan alamat ini sebagai tujuan utama sekarang"
                          className={cn(
                            "inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition",
                            isPinned
                              ? "border-amber-400 bg-amber-400 text-emerald-950"
                              : "border-slate-200 bg-white text-slate-600 hover:border-amber-300 hover:bg-amber-50 hover:text-amber-900"
                          )}
                        >
                          <Pin className="h-3.5 w-3.5" />
                          <span>{isPinned ? "Tujuan Aktif" : "Antar Ini Dulu"}</span>
                        </button>
                      </>
                    )}

                    <a
                      href={navUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Buka petunjuk arah Google Maps ke alamat ini"
                      className="inline-flex items-center gap-1 rounded-lg border border-teal-200 bg-teal-50 px-2.5 py-1.5 text-xs font-semibold text-teal-800 transition hover:bg-teal-700 hover:text-white"
                    >
                      <Navigation className="h-3.5 w-3.5" />
                      <span>Navigasi</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => onEditPacket(packet)}
                      title="Edit plastik & isi surat"
                      className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 transition hover:bg-slate-50 hover:text-slate-800"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeletePacket(packet.id)}
                      title="Hapus plastik"
                      className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-400 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Letters Inside This Plastic Bag */}
                <div className="mt-3.5 rounded-xl border border-slate-100 bg-slate-50/80 p-3">
                  <div className="mb-2 flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <span>Isi Surat di Dalam Amplop Ini ({letterCount})</span>
                    {renunganCount > 0 && (
                      <span className="text-rose-700">
                        Masukkan {renunganCount} Buku Renungan
                      </span>
                    )}
                  </div>
                  <ul className="space-y-1.5">
                    {packet.letters.map((letter, idx) => (
                      <li
                        key={letter.id}
                        className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700"
                      >
                        <div className="flex items-start gap-2">
                          <Mail
                            className={cn(
                              "mt-0.5 h-3.5 w-3.5 shrink-0",
                              letter.getsRenungan
                                ? "text-rose-600"
                                : "text-teal-600"
                            )}
                          />
                          <span>
                            <strong
                              className={cn(
                                letter.getsRenungan
                                  ? "text-rose-800"
                                  : "text-slate-900"
                              )}
                            >
                              {idx + 1}. {letter.recipientName}
                            </strong>
                            {letter.letterTitle && (
                              <span className="text-slate-500">
                                {" "}
                                — {letter.letterTitle}
                              </span>
                            )}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            onToggleLetterRenungan(packet.id, letter.id)
                          }
                          title="Klik untuk ubah status Dapat Renungan / Tanpa Renungan"
                          className={cn(
                            "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold transition",
                            letter.getsRenungan
                              ? "border border-rose-200 bg-rose-100 text-rose-700 hover:bg-rose-200"
                              : "border border-slate-200 bg-white text-slate-400 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                          )}
                        >
                          <BookOpen className="h-2.5 w-2.5" />
                          <span>
                            {letter.getsRenungan
                              ? "Dapat Renungan ✓"
                              : "Tanpa Renungan"}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* 2-Step Status Controls: Packing -> Delivered */}
                <div className="mt-3.5 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onTogglePacked(packet.id)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition",
                      packet.packed
                        ? "border-amber-300 bg-amber-50 text-amber-900"
                        : "border-slate-200 bg-white text-slate-600 hover:border-amber-300 hover:bg-amber-50/50"
                    )}
                  >
                    <PackageCheck
                      className={cn(
                        "h-4 w-4",
                        packet.packed ? "text-amber-600" : "text-slate-400"
                      )}
                    />
                    <span>
                      {packet.packed
                        ? "Sudah Dipacking ✓"
                        : "Tandai Sudah Dipacking"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleDelivered(packet.id)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition",
                      packet.delivered
                        ? "border-emerald-300 bg-emerald-600 text-white"
                        : "border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:bg-emerald-50"
                    )}
                  >
                    {packet.delivered ? (
                      <CheckCircle2 className="h-4 w-4 text-white" />
                    ) : (
                      <Circle className="h-4 w-4 text-slate-400" />
                    )}
                    <span>
                      {packet.delivered
                        ? "Sudah Diantar ✓"
                        : "Tandai Sudah Diantar"}
                    </span>
                  </button>

                  {/* Delivery Note Input */}
                  <input
                    type="text"
                    value={packet.deliveredNote}
                    onChange={(e) =>
                      onUpdateDeliveredNote(packet.id, e.target.value)
                    }
                    placeholder="Catatan terima (misal: diterima langsung / satpam)..."
                    className="w-full min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2 text-xs text-slate-700 outline-none transition focus:border-teal-500 focus:bg-white sm:min-w-[200px] sm:py-1.5"
                  />
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
