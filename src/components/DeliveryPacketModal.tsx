"use client";

import React, { useEffect, useState } from "react";
import { BookOpen, Mail, Plus, Trash2, X } from "lucide-react";
import type { DeliveryLetter, DeliveryPacket } from "@/types/task";
import { resolveAddressGeo } from "@/lib/delivery-routing";
import { generateId } from "@/lib/utils";

interface DeliveryPacketModalProps {
  isOpen: boolean;
  editingPacket: DeliveryPacket | null;
  onClose: () => void;
  onSavePacket: (packet: DeliveryPacket) => void;
}

export function DeliveryPacketModal({
  isOpen,
  editingPacket,
  onClose,
  onSavePacket,
}: DeliveryPacketModalProps) {
  const [address, setAddress] = useState("");
  const [areaZone, setAreaZone] = useState("");
  const [distanceRaw, setDistanceRaw] = useState("");
  const [phone, setPhone] = useState("");
  const [specialNote, setSpecialNote] = useState("");
  const [letters, setLetters] = useState<DeliveryLetter[]>([]);

  useEffect(() => {
    if (!isOpen) return;
    if (editingPacket) {
      setAddress(editingPacket.address);
      setAreaZone(editingPacket.areaZone);
      setDistanceRaw(
        editingPacket.distanceKm !== null ? String(editingPacket.distanceKm) : ""
      );
      setPhone(editingPacket.phone);
      setSpecialNote(editingPacket.specialNote ?? "");
      setLetters(
        editingPacket.letters.length > 0
          ? editingPacket.letters
          : [{ id: generateId("ltr"), recipientName: "", letterTitle: "" }]
      );
    } else {
      setAddress("");
      setAreaZone("");
      setDistanceRaw("");
      setPhone("");
      setSpecialNote("");
      setLetters([
        { id: generateId("ltr"), recipientName: "", letterTitle: "" },
      ]);
    }
  }, [isOpen, editingPacket]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleAddLetterRow = () => {
    setLetters((prev) => [
      ...prev,
      {
        id: generateId("ltr"),
        recipientName: "",
        letterTitle: "",
        getsRenungan: false,
      },
    ]);
  };

  const handleToggleLetterRenungan = (id: string) => {
    setLetters((prev) =>
      prev.map((l) =>
        l.id === id ? { ...l, getsRenungan: !l.getsRenungan } : l
      )
    );
  };

  const handleUpdateLetter = (
    id: string,
    field: "recipientName" | "letterTitle",
    value: string
  ) => {
    setLetters((prev) =>
      prev.map((l) => (l.id === id ? { ...l, [field]: value } : l))
    );
  };

  const handleRemoveLetter = (id: string) => {
    if (letters.length <= 1) return;
    setLetters((prev) => prev.filter((l) => l.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedAddress = address.trim();
    if (!trimmedAddress) return;

    const cleanedLetters = letters
      .map((l) => ({
        ...l,
        recipientName: l.recipientName.trim(),
        letterTitle: l.letterTitle.trim(),
      }))
      .filter((l) => l.recipientName.length > 0);

    if (cleanedLetters.length === 0) return;

    const parsedDistance =
      distanceRaw.trim() === "" ? null : Number(distanceRaw.replace(",", "."));
    const validDistance =
      parsedDistance !== null && !Number.isNaN(parsedDistance) && parsedDistance >= 0
        ? parsedDistance
        : null;

    const geo = resolveAddressGeo(trimmedAddress, areaZone);
    const now = new Date().toISOString();
    const packet: DeliveryPacket = {
      id: editingPacket ? editingPacket.id : generateId("pkt"),
      address: trimmedAddress,
      areaZone: areaZone.trim() || geo.zone,
      distanceKm: validDistance ?? geo.distanceFromGki,
      lat: geo.lat,
      lng: geo.lng,
      specialNote: specialNote.trim(),
      phone: phone.trim(),
      letters: cleanedLetters,
      packed: editingPacket ? editingPacket.packed : false,
      delivered: editingPacket ? editingPacket.delivered : false,
      deliveredNote: editingPacket ? editingPacket.deliveredNote : "",
      createdAt: editingPacket ? editingPacket.createdAt : now,
      updatedAt: now,
    };

    onSavePacket(packet);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={editingPacket ? "Edit Plastik Surat" : "Tambah Plastik Surat"}
        className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              {editingPacket
                ? "Edit Plastik & Isi Surat"
                : "Tambah Plastik Pengantaran Surat"}
            </h2>
            <p className="text-xs text-slate-500">
              1 plastik untuk 1 alamat tujuan (bisa berisi 1 atau lebih surat/penerima).
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="max-h-[80vh] space-y-4 overflow-y-auto p-5"
        >
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Alamat Tujuan <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              autoFocus
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Misal: Jl. Ahmad Yani No. 12, Tegal"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="sm:col-span-1">
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Estimasi Jarak (km)
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                value={distanceRaw}
                onChange={(e) => setDistanceRaw(e.target.value)}
                placeholder="Misal: 1.5"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15"
              />
            </div>

            <div className="sm:col-span-1">
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Wilayah / Patokan
              </label>
              <input
                type="text"
                value={areaZone}
                onChange={(e) => setAreaZone(e.target.value)}
                placeholder="Misal: Tegal Timur"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15"
              />
            </div>

            <div className="sm:col-span-1">
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                No. HP / WA (Opsional)
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0812-xxxx"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Catatan Khusus Plastik (Opsional)
            </label>
            <input
              type="text"
              value={specialNote}
              onChange={(e) => setSpecialNote(e.target.value)}
              placeholder="Misal: Pisah plastik, dapat 1 renungan harian..."
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15"
            />
          </div>

          {/* Letters Inside Plastic */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5">
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Mail className="h-4 w-4 text-teal-700" />
                <span className="text-xs font-bold text-slate-800">
                  Daftar Surat dalam Plastik Ini ({letters.length})
                </span>
              </div>
              <button
                type="button"
                onClick={handleAddLetterRow}
                className="inline-flex items-center gap-1 rounded-lg bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-800 transition hover:bg-teal-100"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Tambah Surat</span>
              </button>
            </div>

            <div className="space-y-2">
              {letters.map((letter, idx) => (
                <div
                  key={letter.id}
                  className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-2.5 sm:flex-row sm:items-center sm:p-2"
                >
                  <div className="flex flex-1 items-center gap-2">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-100 text-[11px] font-bold text-slate-600">
                      {idx + 1}
                    </span>
                    <div className="grid flex-1 gap-2 sm:grid-cols-2">
                      <input
                        type="text"
                        required
                        value={letter.recipientName}
                        onChange={(e) =>
                          handleUpdateLetter(
                            letter.id,
                            "recipientName",
                            e.target.value
                          )
                        }
                        placeholder="Nama Penerima (misal: Bp. Budi)"
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-800 outline-none focus:border-teal-500"
                      />
                      <input
                        type="text"
                        value={letter.letterTitle}
                        onChange={(e) =>
                          handleUpdateLetter(
                            letter.id,
                            "letterTitle",
                            e.target.value
                          )
                        }
                        placeholder="Kode / Jenis Surat (misal: No. 35 D)"
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-800 outline-none focus:border-teal-500"
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 pl-8 sm:justify-end sm:pl-0">
                    <button
                      type="button"
                      onClick={() => handleToggleLetterRenungan(letter.id)}
                      title="Tandai dapat renungan (tulisan merah/putih)"
                      className={`inline-flex shrink-0 items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                        letter.getsRenungan
                          ? "border-rose-300 bg-rose-100 text-rose-700"
                          : "border-slate-200 bg-slate-50 text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                      }`}
                    >
                      <BookOpen className="h-3 w-3" />
                      <span>
                        {letter.getsRenungan ? "Renungan ✓" : "Renungan"}
                      </span>
                    </button>
                    {letters.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveLetter(letter.id)}
                        aria-label="Hapus baris surat"
                        className="shrink-0 rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-teal-800"
            >
              <Plus className="h-4 w-4" />
              <span>{editingPacket ? "Simpan Perubahan" : "Simpan Plastik"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
