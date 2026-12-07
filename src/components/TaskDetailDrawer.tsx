"use client";

import React, { useEffect, useState } from "react";
import {
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Circle,
  ExternalLink,
  Focus,
  Link2,
  ListChecks,
  Play,
  Plus,
  RotateCcw,
  Trash2,
  UserCheck,
  X,
} from "lucide-react";
import type { CycleType, Task } from "@/types/task";
import { cn, generateId, getProgressStats, normalizeUrl } from "@/lib/utils";

interface TaskDetailDrawerProps {
  task: Task | null;
  isActiveFocus: boolean;
  onClose: () => void;
  onUpdateTask: (updatedTask: Task) => void;
  onDeleteTask: (taskId: string) => void;
  onStartFocus: (taskId: string) => void;
}

export function TaskDetailDrawer({
  task,
  isActiveFocus,
  onClose,
  onUpdateTask,
  onDeleteTask,
  onStartFocus,
}: TaskDetailDrawerProps) {
  const [newStepText, setNewStepText] = useState("");
  const [newLinkLabel, setNewLinkLabel] = useState("");
  const [newLinkUrl, setNewLinkUrl] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    setConfirmDelete(false);
    setNewStepText("");
    setNewLinkLabel("");
    setNewLinkUrl("");
  }, [task?.id]);

  useEffect(() => {
    if (!task) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [task, onClose]);

  if (!task) return null;

  const stats = getProgressStats(task.checklist);

  const patchTask = (patch: Partial<Task>) => {
    onUpdateTask({
      ...task,
      ...patch,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleToggleItem = (itemId: string) => {
    patchTask({
      checklist: task.checklist.map((item) =>
        item.id === itemId ? { ...item, completed: !item.completed } : item
      ),
    });
  };

  const handleEditItemText = (itemId: string, text: string) => {
    patchTask({
      checklist: task.checklist.map((item) =>
        item.id === itemId ? { ...item, text } : item
      ),
    });
  };

  const handleDeleteItem = (itemId: string) => {
    patchTask({
      checklist: task.checklist.filter((item) => item.id !== itemId),
    });
  };

  const handleAddChecklistItem = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newStepText.trim();
    if (!trimmed) return;
    patchTask({
      checklist: [
        ...task.checklist,
        { id: generateId("chk"), text: trimmed, completed: false },
      ],
    });
    setNewStepText("");
  };

  const handleResetChecklist = () => {
    patchTask({
      checklist: task.checklist.map((item) => ({ ...item, completed: false })),
    });
  };

  const handleAddQuickLink = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedUrl = newLinkUrl.trim();
    if (!trimmedUrl) return;
    const trimmedLabel = newLinkLabel.trim() || trimmedUrl;
    patchTask({
      quickLinks: [
        ...task.quickLinks,
        {
          id: generateId("lnk"),
          label: trimmedLabel,
          url: normalizeUrl(trimmedUrl),
        },
      ],
    });
    setNewLinkLabel("");
    setNewLinkUrl("");
  };

  const handleDeleteQuickLink = (linkId: string) => {
    patchTask({
      quickLinks: task.quickLinks.filter((l) => l.id !== linkId),
    });
  };

  const insertSopSnippet = (snippet: string) => {
    const prefix = task.sopNotes.trim().length > 0 ? "\n" : "";
    patchTask({ sopNotes: `${task.sopNotes}${prefix}${snippet}` });
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/35 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Slide-Over Panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Detail Tugas & Panduan SOP"
        className="relative z-10 flex h-full w-full max-w-xl flex-col bg-white shadow-2xl"
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-teal-700" />
            <span className="text-sm font-bold text-slate-900">
              Detail Tugas &amp; Panduan SOP
            </span>
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
              Tersimpan otomatis
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panel"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
          {/* Title & Cycle */}
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-500">
                Judul Tugas
              </label>
              <input
                type="text"
                value={task.title}
                onChange={(e) => patchTask({ title: e.target.value })}
                placeholder="Nama tugas..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-base font-bold text-slate-900 outline-none transition focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/15"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-500">
                  Siklus Waktu
                </label>
                <select
                  value={task.cycle}
                  onChange={(e) =>
                    patchTask({ cycle: e.target.value as CycleType })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15"
                >
                  <option value="mingguan">Mingguan (Reset tiap Senin)</option>
                  <option value="bulanan">Bulanan (Reset tiap tgl 1)</option>
                  <option value="tahunan">Tahunan (Proyek / Milestone)</option>
                </select>
              </div>

              <div>
                <label className="mb-1 inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                  <CalendarClock className="h-3.5 w-3.5" />
                  Tenggat / Pengingat Jadwal
                </label>
                <input
                  type="text"
                  value={task.dueLabel}
                  onChange={(e) => patchTask({ dueLabel: e.target.value })}
                  placeholder="Misal: Setiap Jumat, 15:00 WIB"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                <UserCheck className="h-3.5 w-3.5" />
                Kontak PIC Terkait
              </label>
              <input
                type="text"
                value={task.picContact}
                onChange={(e) => patchTask({ picContact: e.target.value })}
                placeholder="Misal: Sekretaris Majelis, Pdt., atau nomor WA PIC..."
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15"
              />
            </div>
          </div>

          {/* Checklist Section */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ListChecks className="h-4 w-4 text-teal-700" />
                <h3 className="text-sm font-bold text-slate-900">
                  {task.cycle === "tahunan"
                    ? "Checklist Milestone"
                    : "Checklist Langkah Kerja"}
                </h3>
                <span className="rounded-full bg-teal-100 px-2 py-0.5 text-xs font-bold text-teal-800">
                  {stats.percentage}%
                </span>
              </div>
              {stats.completed > 0 && (
                <button
                  type="button"
                  onClick={handleResetChecklist}
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 transition hover:text-teal-700"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset Centang</span>
                </button>
              )}
            </div>

            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className={cn(
                  "h-full rounded-full transition-all duration-300",
                  stats.isDone ? "bg-emerald-500" : "bg-teal-600"
                )}
                style={{ width: `${stats.percentage}%` }}
              />
            </div>

            <ul className="mt-3.5 space-y-2">
              {task.checklist.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white px-3 py-2"
                >
                  <button
                    type="button"
                    onClick={() => handleToggleItem(item.id)}
                    aria-label="Tandai selesai"
                    className="shrink-0"
                  >
                    {item.completed ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    ) : (
                      <Circle className="h-4 w-4 text-slate-300 hover:text-teal-600" />
                    )}
                  </button>
                  <input
                    type="text"
                    value={item.text}
                    onChange={(e) => handleEditItemText(item.id, e.target.value)}
                    className={cn(
                      "min-w-0 flex-1 bg-transparent text-sm outline-none",
                      item.completed
                        ? "text-slate-400 line-through"
                        : "text-slate-800"
                    )}
                  />
                  <button
                    type="button"
                    onClick={() => handleDeleteItem(item.id)}
                    aria-label="Hapus langkah"
                    className="shrink-0 rounded-md p-1 text-slate-300 transition hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>

            <form onSubmit={handleAddChecklistItem} className="mt-3 flex gap-2">
              <input
                type="text"
                value={newStepText}
                onChange={(e) => setNewStepText(e.target.value)}
                placeholder="Tambah langkah kerja baru..."
                className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15"
              />
              <button
                type="submit"
                className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-teal-700 px-3 py-2 text-xs font-semibold text-white transition hover:bg-teal-800"
              >
                <Plus className="h-4 w-4" />
                <span>Tambah</span>
              </button>
            </form>
          </div>

          {/* Embedded SOP / Personal Notes Section */}
          <div className="rounded-2xl border border-amber-200/90 bg-amber-50/45 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-amber-700" />
                <h3 className="text-sm font-bold text-amber-950">
                  Catatan / SOP Pribadi (Anti-Lupa)
                </h3>
              </div>
              <div className="flex flex-wrap items-center gap-1">
                <button
                  type="button"
                  onClick={() => insertSopSnippet("Format Penomoran: ")}
                  className="rounded-md border border-amber-200 bg-white px-2 py-0.5 text-[11px] font-medium text-amber-900 hover:bg-amber-100"
                >
                  + Format Surat
                </button>
                <button
                  type="button"
                  onClick={() => insertSopSnippet("Catatan Revisi: ")}
                  className="rounded-md border border-amber-200 bg-white px-2 py-0.5 text-[11px] font-medium text-amber-900 hover:bg-amber-100"
                >
                  + Revisi
                </button>
                <button
                  type="button"
                  onClick={() => insertSopSnippet("- ")}
                  className="rounded-md border border-amber-200 bg-white px-2 py-0.5 text-[11px] font-medium text-amber-900 hover:bg-amber-100"
                >
                  + Poin
                </button>
              </div>
            </div>
            <p className="mt-1 text-xs text-amber-800/80">
              Catatan ini tetap tersimpan utuh walaupun checklist mingguan/bulanan ter-reset otomatis.
            </p>
            <textarea
              rows={6}
              value={task.sopNotes}
              onChange={(e) => patchTask({ sopNotes: e.target.value })}
              placeholder="Tulis langkah detail, rumus Excel, format penomoran surat, atau hal yang sering terlupa..."
              className="mt-2.5 w-full resize-y rounded-xl border border-amber-200 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-slate-800 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-500/15"
            />
          </div>

          {/* Quick Links Section */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex items-center gap-2">
              <Link2 className="h-4 w-4 text-teal-700" />
              <h3 className="text-sm font-bold text-slate-900">
                Tautan Cepat (Quick Links)
              </h3>
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              Simpan link Google Drive, dokumen Word/Excel, atau folder arsip terkait.
            </p>

            {task.quickLinks.length > 0 && (
              <ul className="mt-3 space-y-2">
                {task.quickLinks.map((link) => (
                  <li
                    key={link.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2"
                  >
                    <a
                      href={normalizeUrl(link.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex min-w-0 flex-1 items-center gap-2 text-xs font-semibold text-teal-700 hover:underline"
                    >
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{link.label}</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => handleDeleteQuickLink(link.id)}
                      aria-label="Hapus tautan"
                      className="shrink-0 rounded-md p-1 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <form onSubmit={handleAddQuickLink} className="mt-3 space-y-2">
              <div className="grid gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  value={newLinkLabel}
                  onChange={(e) => setNewLinkLabel(e.target.value)}
                  placeholder="Label (misal: Folder Arsip)"
                  className="rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs text-slate-800 outline-none focus:border-teal-500 focus:bg-white"
                />
                <input
                  type="text"
                  value={newLinkUrl}
                  onChange={(e) => setNewLinkUrl(e.target.value)}
                  placeholder="URL (https://drive.google.com/...)"
                  className="rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs text-slate-800 outline-none focus:border-teal-500 focus:bg-white"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-teal-300 hover:bg-teal-50 hover:text-teal-800"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Simpan Tautan</span>
              </button>
            </form>
          </div>
        </div>

        {/* Drawer Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3.5">
          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Hapus Tugas</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-rose-700">Yakin hapus?</span>
              <button
                type="button"
                onClick={() => {
                  onDeleteTask(task.id);
                  onClose();
                }}
                className="rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
              >
                Ya, Hapus
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
              >
                Batal
              </button>
            </div>
          )}

          <div className="flex items-center gap-2">
            {isActiveFocus ? (
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-teal-50 px-3 py-2 text-xs font-semibold text-teal-800">
                <Focus className="h-3.5 w-3.5" />
                Sedang di Mode Fokus
              </span>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onStartFocus(task.id);
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-teal-800"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>Mulai Kerjakan</span>
              </button>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
