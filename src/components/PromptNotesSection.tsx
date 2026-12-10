"use client";

import React, { useMemo, useState } from "react";
import {
  CalendarDays,
  Check,
  CheckCircle2,
  Circle,
  Copy,
  CopyPlus,
  Image as ImageIcon,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import type { PromptNote } from "@/types/task";
import { formatWeekRangeLabel, getCurrentWeekKey } from "@/lib/cycle-reset";
import { cn, formatShortTime } from "@/lib/utils";

interface PromptNotesSectionProps {
  promptNotes: PromptNote[];
  today: Date;
  onAddPrompt: (defaultWeekKey?: string) => void;
  onEditPrompt: (prompt: PromptNote) => void;
  onDeletePrompt: (promptId: string) => void;
  onToggleGenerated: (promptId: string) => void;
  onDuplicateToCurrentWeek: (prompt: PromptNote) => void;
}

type WeekFilter = "semua" | "minggu_ini" | string;

export function PromptNotesSection({
  promptNotes,
  today,
  onAddPrompt,
  onEditPrompt,
  onDeletePrompt,
  onToggleGenerated,
  onDuplicateToCurrentWeek,
}: PromptNotesSectionProps) {
  const [selectedWeekFilter, setSelectedWeekFilter] =
    useState<WeekFilter>("semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const currentWeekKey = useMemo(() => getCurrentWeekKey(today), [today]);

  // Distinct weeks sorted newest first with counts
  const weekSummaries = useMemo(() => {
    const counts = new Map<string, { total: number; generated: number }>();
    for (const note of promptNotes) {
      const entry = counts.get(note.weekKey) ?? { total: 0, generated: 0 };
      entry.total += 1;
      if (note.generated) entry.generated += 1;
      counts.set(note.weekKey, entry);
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[0].localeCompare(a[0]))
      .map(([weekKey, stats]) => ({
        weekKey,
        label: formatWeekRangeLabel(weekKey),
        isCurrent: weekKey === currentWeekKey,
        total: stats.total,
        generated: stats.generated,
      }));
  }, [promptNotes, currentWeekKey]);

  const stats = useMemo(() => {
    const thisWeekCount = promptNotes.filter(
      (p) => p.weekKey === currentWeekKey
    ).length;
    const totalPrompts = promptNotes.length;
    const totalWeeks = weekSummaries.length;
    const generatedCount = promptNotes.filter((p) => p.generated).length;
    return { thisWeekCount, totalPrompts, totalWeeks, generatedCount };
  }, [promptNotes, currentWeekKey, weekSummaries.length]);

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return promptNotes.filter((note) => {
      if (selectedWeekFilter === "minggu_ini") {
        if (note.weekKey !== currentWeekKey) return false;
      } else if (selectedWeekFilter !== "semua") {
        if (note.weekKey !== selectedWeekFilter) return false;
      }

      if (!q) return true;
      return (
        note.title.toLowerCase().includes(q) ||
        note.promptText.toLowerCase().includes(q) ||
        note.weekTheme.toLowerCase().includes(q) ||
        note.styleTag.toLowerCase().includes(q) ||
        note.negativePrompt.toLowerCase().includes(q)
      );
    });
  }, [promptNotes, selectedWeekFilter, currentWeekKey, searchQuery]);

  // Group filtered notes by weekKey (newest week first)
  const groupedByWeek = useMemo(() => {
    const map = new Map<string, PromptNote[]>();
    for (const note of filteredNotes) {
      const list = map.get(note.weekKey) ?? [];
      list.push(note);
      map.set(note.weekKey, list);
    }
    return Array.from(map.entries())
      .sort((a, b) => b[0].localeCompare(a[0]))
      .map(([weekKey, items]) => ({
        weekKey,
        label: formatWeekRangeLabel(weekKey),
        isCurrent: weekKey === currentWeekKey,
        items: [...items].sort((a, b) =>
          b.createdAt.localeCompare(a.createdAt)
        ),
      }));
  }, [filteredNotes, currentWeekKey]);

  const handleCopyPrompt = async (note: PromptNote) => {
    try {
      await navigator.clipboard.writeText(note.promptText);
      setCopiedId(note.id);
      setTimeout(() => {
        setCopiedId((prev) => (prev === note.id ? null : prev));
      }, 2000);
    } catch {
      // Fallback for older browsers
      const el = document.createElement("textarea");
      el.value = note.promptText;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      setCopiedId(note.id);
      setTimeout(() => {
        setCopiedId((prev) => (prev === note.id ? null : prev));
      }, 2000);
    }
  };

  const defaultAddWeekKey =
    selectedWeekFilter !== "semua" && selectedWeekFilter !== "minggu_ini"
      ? selectedWeekFilter
      : currentWeekKey;

  return (
    <div className="space-y-4">
      {/* Weekly Summary Stats Cards */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <div className="rounded-xl border border-emerald-200/80 bg-white p-3.5">
          <div className="text-[11px] font-semibold text-slate-500">
            Prompt Minggu Ini
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-xl font-bold text-emerald-800">
              {stats.thisWeekCount}
            </span>
            <span className="text-xs text-slate-500">prompt</span>
          </div>
          <div className="mt-0.5 text-[10px] text-slate-400">
            {formatWeekRangeLabel(currentWeekKey)}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-3.5">
          <div className="text-[11px] font-semibold text-slate-500">
            Jumlah Minggu Tercatat
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-xl font-bold text-indigo-700">
              {stats.totalWeeks}
            </span>
            <span className="text-xs text-slate-500">minggu</span>
          </div>
          <div className="mt-0.5 text-[10px] text-slate-400">
            Arsip beda-beda tiap pekan
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-3.5">
          <div className="text-[11px] font-semibold text-slate-500">
            Total Semua Prompt
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-xl font-bold text-slate-900">
              {stats.totalPrompts}
            </span>
            <span className="text-xs text-slate-500">prompt</span>
          </div>
          <div className="mt-0.5 text-[10px] text-slate-400">
            Tidak ikut terhapus saat reset
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-3.5">
          <div className="text-[11px] font-semibold text-slate-500">
            Sudah Digenerate
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-xl font-bold text-amber-600">
              {stats.generatedCount}
            </span>
            <span className="text-xs text-slate-500">
              / {stats.totalPrompts}
            </span>
          </div>
          <div className="mt-0.5 text-[10px] text-slate-400">
            Status gambar selesai
          </div>
        </div>
      </div>

      {/* Action Toolbar + Search */}
      <div className="flex flex-col gap-2.5 rounded-xl border border-slate-200/90 bg-white p-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={() => onAddPrompt(defaultAddWeekKey)}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-800 px-3.5 py-2.5 text-xs font-semibold text-white shadow-2xs transition hover:bg-emerald-900 sm:w-auto sm:py-2"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Tambah Prompt Gambar</span>
        </button>

        <div className="relative w-full min-w-0 flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari judul, isi prompt, tema, gaya..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50/70 py-2 pl-8 pr-3 text-xs text-slate-800 outline-none transition focus:border-emerald-600 focus:bg-white sm:py-1.5"
          />
        </div>
      </div>

      {/* Weekly Filter & Counter Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
        <button
          type="button"
          onClick={() => setSelectedWeekFilter("semua")}
          className={cn(
            "shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition sm:py-1",
            selectedWeekFilter === "semua"
              ? "bg-slate-900 text-white"
              : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
          )}
        >
          Semua Minggu ({stats.totalPrompts})
        </button>

        <button
          type="button"
          onClick={() => setSelectedWeekFilter("minggu_ini")}
          className={cn(
            "shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition sm:py-1",
            selectedWeekFilter === "minggu_ini"
              ? "bg-emerald-800 text-white"
              : "border border-emerald-200 bg-emerald-50/70 text-emerald-800 hover:bg-emerald-100"
          )}
        >
          Minggu Ini ({stats.thisWeekCount})
        </button>

        {weekSummaries
          .filter((w) => !w.isCurrent)
          .map((w) => (
            <button
              key={w.weekKey}
              type="button"
              onClick={() => setSelectedWeekFilter(w.weekKey)}
              className={cn(
                "shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition sm:py-1",
                selectedWeekFilter === w.weekKey
                  ? "bg-indigo-700 text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:border-indigo-200 hover:bg-indigo-50/60 hover:text-indigo-800"
              )}
            >
              {w.label} ({w.total})
            </button>
          ))}
      </div>

      {/* Grouped Weekly Prompt List */}
      {groupedByWeek.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white/70 p-10 text-center">
          <ImageIcon className="mx-auto h-8 w-8 text-slate-300" />
          <p className="mt-2 text-sm font-semibold text-slate-700">
            {promptNotes.length === 0
              ? "Belum ada catatan prompt gambar."
              : selectedWeekFilter === "minggu_ini" && !searchQuery
              ? "Belum ada prompt untuk minggu ini."
              : "Tidak ada prompt yang cocok dengan filter atau pencarian."}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Simpan prompt generate gambar per minggu agar terdokumentasi rapi dan mudah diulang atau dimodifikasi.
          </p>
          <button
            type="button"
            onClick={() => onAddPrompt(defaultAddWeekKey)}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-900"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Prompt Baru</span>
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {groupedByWeek.map((group) => {
            const generatedInWeek = group.items.filter(
              (i) => i.generated
            ).length;

            return (
              <div key={group.weekKey} className="space-y-2.5">
                {/* Week Group Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-900/10 bg-white/90 px-4 py-2.5 shadow-2xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold",
                        group.isCurrent
                          ? "bg-emerald-800 text-amber-300"
                          : "bg-slate-100 text-slate-700"
                      )}
                    >
                      <CalendarDays className="h-3.5 w-3.5" />
                      <span>Pekan {group.label}</span>
                    </span>

                    {group.isCurrent && (
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-800">
                        Minggu Ini
                      </span>
                    )}

                    <span className="text-xs font-semibold text-slate-600">
                      {group.items.length} prompt
                    </span>
                    <span className="text-[11px] text-slate-400">
                      • {generatedInWeek}/{group.items.length} sudah digenerate
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onAddPrompt(group.weekKey)}
                    className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800 transition hover:bg-emerald-100"
                  >
                    <Plus className="h-3 w-3" />
                    <span>Tambah di Pekan Ini</span>
                  </button>
                </div>

                {/* Prompt Cards in This Week */}
                <div className="space-y-3">
                  {group.items.map((note) => {
                    const isCopied = copiedId === note.id;

                    return (
                      <article
                        key={note.id}
                        className={cn(
                          "rounded-2xl border bg-white p-4 transition sm:p-5",
                          note.generated
                            ? "border-emerald-200 bg-emerald-50/20"
                            : "border-slate-200/90 hover:border-emerald-300/80"
                        )}
                      >
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              {note.weekTheme && (
                                <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900">
                                  <Sparkles className="h-3 w-3 text-amber-600" />
                                  {note.weekTheme}
                                </span>
                              )}

                              {note.styleTag && (
                                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
                                  {note.styleTag}
                                </span>
                              )}

                              <span className="text-[11px] text-slate-400">
                                Diperbarui {formatShortTime(note.updatedAt)}
                              </span>
                            </div>

                            <h3 className="mt-2 text-sm font-bold text-slate-900 sm:text-base">
                              {note.title}
                            </h3>
                          </div>

                          {/* Top-Right Quick Actions */}
                          <div className="flex shrink-0 items-center gap-1.5 self-end sm:self-start">
                            <button
                              type="button"
                              onClick={() => handleCopyPrompt(note)}
                              className={cn(
                                "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition",
                                isCopied
                                  ? "border-emerald-300 bg-emerald-600 text-white"
                                  : "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                              )}
                            >
                              {isCopied ? (
                                <>
                                  <Check className="h-3.5 w-3.5" />
                                  <span>Tersalin</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3.5 w-3.5" />
                                  <span>Salin Prompt</span>
                                </>
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => onEditPrompt(note)}
                              title="Edit prompt"
                              className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 transition hover:bg-slate-50 hover:text-slate-800"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>

                            <button
                              type="button"
                              onClick={() => onDeletePrompt(note.id)}
                              title="Hapus prompt"
                              className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-400 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Prompt Body */}
                        <div className="mt-3 rounded-xl border border-slate-200/80 bg-slate-50/80 p-3.5">
                          <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Prompt Gambar
                          </div>
                          <p className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-slate-800">
                            {note.promptText}
                          </p>
                        </div>

                        {/* Optional Negative Prompt */}
                        {note.negativePrompt && (
                          <div className="mt-2 rounded-lg border border-rose-100 bg-rose-50/40 px-3 py-2 text-xs text-slate-600">
                            <span className="font-semibold text-rose-700">
                              Hindari / Catatan:{" "}
                            </span>
                            <span>{note.negativePrompt}</span>
                          </div>
                        )}

                        {/* Bottom Controls */}
                        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => onToggleGenerated(note.id)}
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition",
                              note.generated
                                ? "border-emerald-300 bg-emerald-600 text-white"
                                : "border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:bg-emerald-50"
                            )}
                          >
                            {note.generated ? (
                              <CheckCircle2 className="h-4 w-4 text-white" />
                            ) : (
                              <Circle className="h-4 w-4 text-slate-400" />
                            )}
                            <span>
                              {note.generated
                                ? "Sudah Digenerate ✓"
                                : "Tandai Sudah Digenerate"}
                            </span>
                          </button>

                          {!group.isCurrent && (
                            <button
                              type="button"
                              onClick={() => onDuplicateToCurrentWeek(note)}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
                            >
                              <CopyPlus className="h-3.5 w-3.5" />
                              <span>Duplikat ke Minggu Ini</span>
                            </button>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
