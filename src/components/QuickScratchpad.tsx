"use client";

import React, { useState } from "react";
import {
  ArrowUpRight,
  Plus,
  StickyNote,
  Trash2,
  X,
} from "lucide-react";
import type { ScratchpadItem } from "@/types/task";
import { formatShortTime } from "@/lib/utils";

interface QuickScratchpadProps {
  items: ScratchpadItem[];
  freeformText: string;
  onAddItem: (text: string) => void;
  onDeleteItem: (id: string) => void;
  onConvertToTask: (item: ScratchpadItem) => void;
  onChangeFreeform: (text: string) => void;
  onCloseMobile?: () => void;
}

export function QuickScratchpad({
  items,
  freeformText,
  onAddItem,
  onDeleteItem,
  onConvertToTask,
  onChangeFreeform,
  onCloseMobile,
}: QuickScratchpadProps) {
  const [inputText, setInputText] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed) return;
    onAddItem(trimmed);
    setInputText("");
  };

  return (
    <div className="flex h-full flex-col rounded-2xl border border-amber-200/80 bg-white shadow-xs">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-amber-100 bg-amber-50/70 px-4 py-3.5 rounded-t-2xl">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
            <StickyNote className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Catatan Kilat
            </h2>
            <p className="text-[11px] text-slate-500">
              Instruksi mendadak dari Majelis / atasan
            </p>
          </div>
        </div>
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Tutup catatan kilat"
            className="rounded-lg p-1 text-slate-400 hover:bg-amber-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Quick Capture Input */}
      <div className="border-b border-slate-100 p-3.5">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Catat pesan cepat lalu tekan Enter..."
            className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-slate-800 outline-none transition focus:border-amber-400 focus:bg-white focus:ring-2 focus:ring-amber-400/20"
          />
          <button
            type="submit"
            aria-label="Tambah catatan kilat"
            className="inline-flex shrink-0 items-center justify-center rounded-xl bg-amber-500 px-3 py-2 text-white transition hover:bg-amber-600"
          >
            <Plus className="h-4 w-4" />
          </button>
        </form>
      </div>

      {/* Captured Items List */}
      <div className="max-h-72 space-y-2 overflow-y-auto p-3.5">
        {items.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-200 px-3 py-4 text-center text-xs text-slate-400">
            Belum ada catatan kilat. Catat instruksi mendadak di atas agar tidak lupa.
          </p>
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              className="group rounded-xl border border-slate-200/80 bg-amber-50/30 p-3 transition hover:border-amber-300"
            >
              <p className="text-xs leading-relaxed text-slate-800">
                {item.text}
              </p>
              <div className="mt-2 flex items-center justify-between gap-2">
                <span className="text-[10px] text-slate-400">
                  {formatShortTime(item.createdAt)}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onConvertToTask(item)}
                    title="Pindahkan menjadi tugas resmi"
                    className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-1 text-[11px] font-semibold text-teal-700 ring-1 ring-slate-200 transition hover:bg-teal-50 hover:ring-teal-300"
                  >
                    <span>Jadikan Tugas</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteItem(item.id)}
                    aria-label="Hapus catatan"
                    className="rounded-md p-1 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Freeform Notepad */}
      <div className="flex flex-1 flex-col border-t border-slate-100 p-3.5">
        <div className="mb-1.5 flex items-center justify-between">
          <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Kertas Coretan Bebas
          </label>
          <span className="text-[10px] text-emerald-600">Tersimpan otomatis</span>
        </div>
        <textarea
          rows={6}
          value={freeformText}
          onChange={(e) => onChangeFreeform(e.target.value)}
          placeholder="Tulis nomor telepon, nomor surat sementara, draf pengumuman singkat, atau pengingat bebas lainnya..."
          className="min-h-[120px] w-full flex-1 resize-y rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-xs leading-relaxed text-slate-700 outline-none transition focus:border-amber-400 focus:bg-white focus:ring-2 focus:ring-amber-400/15"
        />
      </div>
    </div>
  );
}
