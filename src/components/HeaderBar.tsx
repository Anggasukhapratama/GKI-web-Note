"use client";

import React, { useRef } from "react";
import {
  Calendar,
  Download,
  MoonStar,
  Plus,
  StickyNote,
  Upload,
} from "lucide-react";
import { formatHijriDate, formatIndonesianDate } from "@/lib/utils";

interface HeaderBarProps {
  today: Date;
  scratchpadCount: number;
  onAddTask: () => void;
  onToggleMobileScratchpad: () => void;
  onExportBackup: () => void;
  onImportBackup: (file: File) => void;
}

export function HeaderBar({
  today,
  scratchpadCount,
  onAddTask,
  onToggleMobileScratchpad,
  onExportBackup,
  onImportBackup,
}: HeaderBarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const hijriDate = formatHijriDate(today);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportBackup(file);
      e.target.value = "";
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-emerald-900/10 bg-white/95 backdrop-blur-md">
      {/* Subtle Top Bismillah Strip */}
      <div className="islamic-banner-pattern border-b border-amber-400/30 bg-emerald-900 px-4 py-1.5 text-center text-white">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-center gap-x-3 gap-y-0.5 sm:justify-between sm:px-2 lg:px-4">
          <span
            dir="rtl"
            className="font-arabic text-sm tracking-wide text-amber-200 sm:text-base"
          >
            بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ
          </span>
          <span className="hidden text-[11px] font-medium text-emerald-100/90 sm:inline">
            Niatkan bekerja dengan jujur &amp; amanah sebagai ibadah • Jaga sholat di tengah kesibukan
          </span>
        </div>
      </div>

      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* Left: Brand & Date */}
        <div className="flex items-center gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-400/50 bg-gradient-to-br from-emerald-800 to-emerald-950 text-amber-300 shadow-sm">
            <MoonStar className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-base font-bold tracking-tight text-emerald-950 sm:text-lg">
                Task &amp; Note Tracker
              </h1>
              <span className="hidden rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-800 sm:inline-block">
                Amanah Kerja &amp; SOP
              </span>
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-600">
                <Calendar className="h-3.5 w-3.5 text-emerald-700" />
                {formatIndonesianDate(today)}
              </span>
              {hijriDate && (
                <>
                  <span className="text-amber-500">•</span>
                  <span className="font-medium text-emerald-800">
                    {hijriDate}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex w-full flex-wrap items-center justify-between gap-2 sm:w-auto sm:justify-end">
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleFileChange}
            className="hidden"
          />

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onExportBackup}
              title="Ekspor cadangan data & SOP (JSON)"
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-white px-2.5 py-2 text-xs font-medium text-emerald-900 transition hover:bg-emerald-50"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Cadangkan</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Pulihkan data dari file cadangan (JSON)"
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-white px-2.5 py-2 text-xs font-medium text-emerald-900 transition hover:bg-emerald-50"
            >
              <Upload className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Pulihkan</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={onToggleMobileScratchpad}
              className="relative inline-flex items-center gap-1.5 rounded-lg border border-amber-300/80 bg-amber-50 px-2.5 py-2 text-xs font-semibold text-amber-900 transition hover:bg-amber-100 sm:px-3 xl:hidden"
            >
              <StickyNote className="h-4 w-4" />
              <span className="hidden xs:inline sm:inline">Catatan Kilat</span>
              <span className="sm:hidden">Catatan</span>
              {scratchpadCount > 0 && (
                <span className="ml-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-600 px-1 text-[10px] font-bold text-white">
                  {scratchpadCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onAddTask}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-800 px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-900 active:scale-[0.99] sm:px-3.5 sm:text-sm"
            >
              <Plus className="h-4 w-4 text-amber-300" />
              <span className="sm:hidden">Tugas Baru</span>
              <span className="hidden sm:inline">Tambah Tugas Baru</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
