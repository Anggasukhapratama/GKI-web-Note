"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  ExternalLink,
  Mail,
  MapPin,
  Navigation,
  Package,
  PackageCheck,
  Pencil,
  Phone,
  Plus,
  RotateCcw,
  Trash2,
} from "lucide-react";
import type { DeliveryPacket } from "@/types/task";
import { cn } from "@/lib/utils";

type DeliveryFilter = "semua" | "belum_packing" | "belum_diantar" | "selesai";

interface DeliverySectionProps {
  packets: DeliveryPacket[];
  sopNote: string;
  onChangeSopNote: (note: string) => void;
  onAddPacket: () => void;
  onEditPacket: (packet: DeliveryPacket) => void;
  onDeletePacket: (packetId: string) => void;
  onTogglePacked: (packetId: string) => void;
  onToggleDelivered: (packetId: string) => void;
  onUpdateDeliveredNote: (packetId: string, note: string) => void;
  onSortByNearest: () => void;
  onMovePacket: (packetId: string, direction: "up" | "down") => void;
  onResetDeliveryStatus: () => void;
}

export function DeliverySection({
  packets,
  sopNote,
  onChangeSopNote,
  onAddPacket,
  onEditPacket,
  onDeletePacket,
  onTogglePacked,
  onToggleDelivered,
  onUpdateDeliveredNote,
  onSortByNearest,
  onMovePacket,
  onResetDeliveryStatus,
}: DeliverySectionProps) {
  const [filter, setFilter] = useState<DeliveryFilter>("semua");
  const [showSop, setShowSop] = useState(false);

  const stats = useMemo(() => {
    const totalPackets = packets.length;
    const totalLetters = packets.reduce((sum, p) => sum + p.letters.length, 0);
    const packedCount = packets.filter((p) => p.packed).length;
    const deliveredCount = packets.filter((p) => p.delivered).length;
    return { totalPackets, totalLetters, packedCount, deliveredCount };
  }, [packets]);

  const filteredPackets = useMemo(() => {
    return packets.filter((p) => {
      if (filter === "belum_packing") return !p.packed;
      if (filter === "belum_diantar") return !p.delivered;
      if (filter === "selesai") return p.delivered;
      return true;
    });
  }, [packets, filter]);

  const multiStopMapsUrl = useMemo(() => {
    const pending = packets.filter((p) => !p.delivered && p.address.trim());
    if (pending.length === 0) return null;
    // Google Maps Directions supports origin + up to 9 waypoints + destination
    const stops = pending.slice(0, 10).map((p) => p.address.trim());
    const destination = encodeURIComponent(stops[stops.length - 1]);
    const waypoints = stops
      .slice(0, -1)
      .map((addr) => encodeURIComponent(addr))
      .join("|");
    const origin = encodeURIComponent("GKI Tegal");
    return waypoints
      ? `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}&waypoints=${waypoints}&travelmode=driving`
      : `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}&travelmode=driving`;
  }, [packets]);

  return (
    <div className="space-y-4">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-3.5">
          <div className="text-[11px] font-semibold text-slate-500">
            Total Plastik / Alamat
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-xl font-bold text-slate-900">
              {stats.totalPackets}
            </span>
            <span className="text-xs text-slate-500">plastik</span>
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

        <div className="rounded-xl border border-slate-200 bg-white p-3.5">
          <div className="text-[11px] font-semibold text-slate-500">
            Sudah Dipacking
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-xl font-bold text-amber-600">
              {stats.packedCount}
            </span>
            <span className="text-xs text-slate-500">
              / {stats.totalPackets} plastik
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-3.5">
          <div className="text-[11px] font-semibold text-slate-500">
            Sudah Diantar
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-xl font-bold text-emerald-600">
              {stats.deliveredCount}
            </span>
            <span className="text-xs text-slate-500">
              / {stats.totalPackets} alamat
            </span>
          </div>
        </div>
      </div>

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

      {/* Action Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-slate-200/90 bg-white p-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onAddPacket}
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3 py-2 text-xs font-semibold text-white shadow-2xs transition hover:bg-teal-800"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Tambah Plastik / Alamat</span>
          </button>

          <button
            type="button"
            onClick={onSortByNearest}
            disabled={packets.length < 2}
            className="inline-flex items-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50 px-3 py-2 text-xs font-semibold text-teal-800 transition hover:bg-teal-100 disabled:opacity-50"
          >
            <ArrowUpDown className="h-3.5 w-3.5" />
            <span>Urutkan Alamat Terdekat</span>
          </button>

          {multiStopMapsUrl && (
            <a
              href={multiStopMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-teal-300 hover:bg-teal-50 hover:text-teal-800"
            >
              <Navigation className="h-3.5 w-3.5 text-teal-600" />
              <span>Buka Rute Google Maps</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>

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

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-1.5">
        {(
          [
            { id: "semua", label: `Semua (${stats.totalPackets})` },
            {
              id: "belum_packing",
              label: `Belum Dipacking (${stats.totalPackets - stats.packedCount})`,
            },
            {
              id: "belum_diantar",
              label: `Belum Diantar (${stats.totalPackets - stats.deliveredCount})`,
            },
            { id: "selesai", label: `Selesai Diantar (${stats.deliveredCount})` },
          ] as { id: DeliveryFilter; label: string }[]
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setFilter(item.id)}
            className={cn(
              "rounded-full px-3 py-1 text-xs font-semibold transition",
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
              : "Tidak ada plastik surat pada filter ini."}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Tambahkan alamat jemaat beserta rincian 1 atau beberapa surat di dalam 1 plastik.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredPackets.map((packet) => {
            const globalIndex = packets.findIndex((p) => p.id === packet.id);
            const letterCount = packet.letters.length;
            const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
              packet.address
            )}`;

            return (
              <article
                key={packet.id}
                className={cn(
                  "rounded-2xl border bg-white p-4 transition sm:p-5",
                  packet.delivered
                    ? "border-emerald-200 bg-emerald-50/25"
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
                            : "bg-teal-700 text-white"
                        )}
                      >
                        #{globalIndex + 1}
                      </span>
                      {filter === "semua" && packets.length > 1 && (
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
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold",
                            letterCount > 1
                              ? "border border-amber-300 bg-amber-50 text-amber-900"
                              : "border border-teal-200 bg-teal-50 text-teal-800"
                          )}
                        >
                          <Package className="h-3 w-3" />
                          1 Plastik • {letterCount} Surat
                        </span>

                        {packet.distanceKm !== null && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                            <Navigation className="h-3 w-3 text-teal-600" />
                            {packet.distanceKm} km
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

                      {packet.phone && (
                        <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-slate-500">
                          <Phone className="h-3 w-3 text-slate-400" />
                          <span>{packet.phone}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Right: Quick Action Icons */}
                  <div className="flex shrink-0 items-center gap-1.5 self-end sm:self-start">
                    <a
                      href={mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Buka alamat di Google Maps"
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-teal-700 transition hover:border-teal-300 hover:bg-teal-50"
                    >
                      <MapPin className="h-3.5 w-3.5" />
                      <span>Maps</span>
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
                  <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Isi Surat di Dalam Plastik Ini ({letterCount})
                  </div>
                  <ul className="space-y-1.5">
                    {packet.letters.map((letter, idx) => (
                      <li
                        key={letter.id}
                        className="flex items-start gap-2 text-xs text-slate-700"
                      >
                        <Mail className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-600" />
                        <span>
                          <strong className="text-slate-900">
                            {idx + 1}. {letter.recipientName}
                          </strong>
                          {letter.letterTitle && (
                            <span className="text-slate-500">
                              {" "}
                              — {letter.letterTitle}
                            </span>
                          )}
                        </span>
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
                    className="min-w-[200px] flex-1 rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-1.5 text-xs text-slate-700 outline-none transition focus:border-teal-500 focus:bg-white"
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
