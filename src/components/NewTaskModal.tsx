"use client";

import React, { useEffect, useState } from "react";
import { Plus, X } from "lucide-react";
import type { CycleType, Task } from "@/types/task";
import { generateId } from "@/lib/utils";

interface NewTaskModalProps {
  isOpen: boolean;
  defaultCycle: CycleType;
  initialTitle?: string;
  onClose: () => void;
  onCreateTask: (task: Task, focusImmediately: boolean) => void;
}

export function NewTaskModal({
  isOpen,
  defaultCycle,
  initialTitle = "",
  onClose,
  onCreateTask,
}: NewTaskModalProps) {
  const [title, setTitle] = useState(initialTitle);
  const [cycle, setCycle] = useState<CycleType>(defaultCycle);
  const [dueLabel, setDueLabel] = useState("");
  const [picContact, setPicContact] = useState("");
  const [checklistRaw, setChecklistRaw] = useState("");
  const [sopNotes, setSopNotes] = useState("");
  const [focusNow, setFocusNow] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setTitle(initialTitle);
      setCycle(defaultCycle);
      setDueLabel("");
      setPicContact("");
      setChecklistRaw("");
      setSopNotes("");
      setFocusNow(false);
    }
  }, [isOpen, defaultCycle, initialTitle]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;

    const now = new Date().toISOString();
    const checklistLines = checklistRaw
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    const newTask: Task = {
      id: generateId("task"),
      title: trimmedTitle,
      cycle,
      dueLabel: dueLabel.trim(),
      picContact: picContact.trim(),
      sopNotes: sopNotes.trim(),
      checklist: checklistLines.map((text) => ({
        id: generateId("chk"),
        text,
        completed: false,
      })),
      quickLinks: [],
      createdAt: now,
      updatedAt: now,
    };

    onCreateTask(newTask, focusNow);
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
        aria-label="Tambah Tugas Baru"
        className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h2 className="text-base font-bold text-slate-900">
            Tambah Tugas Baru
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="max-h-[80vh] space-y-4 overflow-y-auto p-5">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Judul Tugas <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Misal: Warta Jemaat Mingguan / Surat Undangan Rapat"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Siklus Waktu
              </label>
              <select
                value={cycle}
                onChange={(e) => setCycle(e.target.value as CycleType)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15"
              >
                <option value="mingguan">Mingguan (Rutin)</option>
                <option value="bulanan">Bulanan (Periodik)</option>
                <option value="tahunan">Tahunan (Proyek / Buku)</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Tenggat / Pengingat Jadwal
              </label>
              <input
                type="text"
                value={dueLabel}
                onChange={(e) => setDueLabel(e.target.value)}
                placeholder="Misal: Setiap Kamis / Tgl 25"
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Kontak PIC Terkait
            </label>
            <input
              type="text"
              value={picContact}
              onChange={(e) => setPicContact(e.target.value)}
              placeholder="Misal: Sekretaris Majelis / Ketua Komisi"
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Checklist Langkah Kerja (1 baris = 1 langkah)
            </label>
            <textarea
              rows={3}
              value={checklistRaw}
              onChange={(e) => setChecklistRaw(e.target.value)}
              placeholder={"Kumpulkan data terbaru\nSusun draf dokumen\nCek ulang ejaan & tanggal"}
              className="w-full resize-y rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-800 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Catatan Panduan / SOP Singkat
            </label>
            <textarea
              rows={3}
              value={sopNotes}
              onChange={(e) => setSopNotes(e.target.value)}
              placeholder="Tulis pengingat penting atau alur pengerjaan agar tidak lupa..."
              className="w-full resize-y rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-800 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15"
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-teal-100 bg-teal-50/50 px-3.5 py-2.5">
            <input
              type="checkbox"
              checked={focusNow}
              onChange={(e) => setFocusNow(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-500"
            />
            <span className="text-xs font-medium text-teal-900">
              Langsung tampilkan di Banner &ldquo;Sedang Dikerjakan&rdquo; (Mode Fokus)
            </span>
          </label>

          <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-teal-800"
            >
              <Plus className="h-4 w-4" />
              <span>Simpan Tugas</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
