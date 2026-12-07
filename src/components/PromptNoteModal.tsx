"use client";

import React, { useEffect, useState } from "react";
import { CalendarDays, Plus, Sparkles, X } from "lucide-react";
import type { PromptNote } from "@/types/task";
import {
  formatWeekRangeLabel,
  getCurrentWeekKey,
  getWeekKeyFromDateString,
} from "@/lib/cycle-reset";
import { generateId } from "@/lib/utils";

interface PromptNoteModalProps {
  isOpen: boolean;
  editingPrompt: PromptNote | null;
  defaultWeekKey?: string;
  onClose: () => void;
  onSavePrompt: (prompt: PromptNote) => void;
}

const STYLE_PRESETS = [
  "1:1 (Feed)",
  "4:5 (IG Poster)",
  "16:9 (Slide / YouTube)",
  "9:16 (Story)",
  "Ilustrasi Hangat",
  "Foto Sinematik",
];

export function PromptNoteModal({
  isOpen,
  editingPrompt,
  defaultWeekKey,
  onClose,
  onSavePrompt,
}: PromptNoteModalProps) {
  const [title, setTitle] = useState("");
  const [dateInput, setDateInput] = useState("");
  const [weekTheme, setWeekTheme] = useState("");
  const [styleTag, setStyleTag] = useState("");
  const [promptText, setPromptText] = useState("");
  const [negativePrompt, setNegativePrompt] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    if (editingPrompt) {
      setTitle(editingPrompt.title);
      setDateInput(editingPrompt.weekKey);
      setWeekTheme(editingPrompt.weekTheme);
      setStyleTag(editingPrompt.styleTag);
      setPromptText(editingPrompt.promptText);
      setNegativePrompt(editingPrompt.negativePrompt);
    } else {
      setTitle("");
      setDateInput(defaultWeekKey || getCurrentWeekKey());
      setWeekTheme("");
      setStyleTag("");
      setPromptText("");
      setNegativePrompt("");
    }
  }, [isOpen, editingPrompt, defaultWeekKey]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const resolvedWeekKey = dateInput
    ? getWeekKeyFromDateString(dateInput)
    : getCurrentWeekKey();
  const weekRangeLabel = formatWeekRangeLabel(resolvedWeekKey);
  const isCurrentWeek = resolvedWeekKey === getCurrentWeekKey();

  const handleAppendStylePreset = (preset: string) => {
    setStyleTag((prev) => {
      const trimmed = prev.trim();
      if (!trimmed) return preset;
      if (trimmed.toLowerCase().includes(preset.toLowerCase())) return trimmed;
      return `${trimmed} • ${preset}`;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    const trimmedPrompt = promptText.trim();
    if (!trimmedTitle || !trimmedPrompt) return;

    const now = new Date().toISOString();
    const note: PromptNote = {
      id: editingPrompt ? editingPrompt.id : generateId("prm"),
      title: trimmedTitle,
      weekKey: resolvedWeekKey,
      weekTheme: weekTheme.trim(),
      promptText: trimmedPrompt,
      negativePrompt: negativePrompt.trim(),
      styleTag: styleTag.trim(),
      generated: editingPrompt ? editingPrompt.generated : false,
      createdAt: editingPrompt ? editingPrompt.createdAt : now,
      updatedAt: now,
    };

    onSavePrompt(note);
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
        aria-label={editingPrompt ? "Edit Catatan Prompt" : "Tambah Catatan Prompt"}
        className="relative z-10 w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-800 text-amber-300">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                {editingPrompt
                  ? "Edit Catatan Prompt Gambar"
                  : "Tambah Prompt Generate Gambar"}
              </h2>
              <p className="text-xs text-slate-500">
                Simpan prompt berdasarkan minggu agar terhitung rapi &amp; mudah dicari ulang.
              </p>
            </div>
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
          {/* Title */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Judul / Kebutuhan Gambar <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Misal: Poster Ibadah Minggu, Cover Warta, Background Slide Ayat..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
            />
          </div>

          {/* Week Picker & Theme */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Pilih Tanggal / Minggu <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                required
                value={dateInput}
                onChange={(e) => setDateInput(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
              />
              <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-emerald-800">
                <CalendarDays className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                <span>
                  Masuk hitungan pekan:{" "}
                  <strong>{weekRangeLabel}</strong>
                  {isCurrentWeek && (
                    <span className="ml-1 rounded-full bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800">
                      Minggu Ini
                    </span>
                  )}
                </span>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Tema / Label Minggu (Opsional)
              </label>
              <input
                type="text"
                value={weekTheme}
                onChange={(e) => setWeekTheme(e.target.value)}
                placeholder="Misal: Minggu Adven II, Pekan Keluarga..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
              />
            </div>
          </div>

          {/* Style / Ratio / AI Tool */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Rasio / Gaya / Tool AI (Opsional)
            </label>
            <input
              type="text"
              value={styleTag}
              onChange={(e) => setStyleTag(e.target.value)}
              placeholder="Misal: 4:5 • Gemini • Ilustrasi Hangat"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
            />
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {STYLE_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => handleAppendStylePreset(preset)}
                  className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
                >
                  + {preset}
                </button>
              ))}
            </div>
          </div>

          {/* Main Prompt Text */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Isi Prompt Generate Gambar <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={5}
              required
              value={promptText}
              onChange={(e) => setPromptText(e.target.value)}
              placeholder="Tulis prompt lengkap untuk generate gambar di sini..."
              className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50/50 p-3 font-mono text-xs leading-relaxed text-slate-800 outline-none focus:border-emerald-600 focus:bg-white focus:ring-2 focus:ring-emerald-600/15"
            />
          </div>

          {/* Negative Prompt / Extra Notes */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Negative Prompt / Catatan Tambahan (Opsional)
            </label>
            <textarea
              rows={2}
              value={negativePrompt}
              onChange={(e) => setNegativePrompt(e.target.value)}
              placeholder="Misal: hindari teks acak, watermark, warna terlalu gelap..."
              className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50/50 p-2.5 text-xs leading-relaxed text-slate-700 outline-none focus:border-emerald-600 focus:bg-white focus:ring-2 focus:ring-emerald-600/15"
            />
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
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-900"
            >
              <Plus className="h-4 w-4" />
              <span>{editingPrompt ? "Simpan Perubahan" : "Simpan Prompt"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
