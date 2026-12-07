"use client";

import React from "react";
import {
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Circle,
  ExternalLink,
  FileEdit,
  Focus,
  Link2,
  UserCheck,
  X,
} from "lucide-react";
import type { CycleType, Task } from "@/types/task";
import { cn, getProgressStats, normalizeUrl } from "@/lib/utils";

interface ActiveFocusCardProps {
  task: Task | null;
  onToggleChecklist: (taskId: string, itemId: string) => void;
  onOpenDetail: (taskId: string) => void;
  onClearFocus: () => void;
}

const CYCLE_BADGE: Record<CycleType, { label: string; className: string }> = {
  mingguan: {
    label: "Siklus Mingguan",
    className: "bg-teal-50 text-teal-800 border-teal-200",
  },
  bulanan: {
    label: "Siklus Bulanan",
    className: "bg-indigo-50 text-indigo-800 border-indigo-200",
  },
  tahunan: {
    label: "Proyek Tahunan",
    className: "bg-amber-50 text-amber-800 border-amber-200",
  },
};

export function ActiveFocusCard({
  task,
  onToggleChecklist,
  onOpenDetail,
  onClearFocus,
}: ActiveFocusCardProps) {
  if (!task) {
    return (
      <section className="rounded-2xl border border-dashed border-slate-300 bg-white/80 p-6 text-center shadow-xs">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-teal-50 text-teal-700">
          <Focus className="h-5 w-5" />
        </div>
        <h2 className="mt-3 text-base font-semibold text-slate-900">
          Mode Fokus Belum Aktif
        </h2>
        <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
          Pilih salah satu tugas di bawah lalu klik{" "}
          <span className="font-semibold text-teal-700">&ldquo;Mulai Kerjakan&rdquo;</span>{" "}
          agar tampil di sini lengkap dengan panduan SOP dan checklist-nya.
        </p>
      </section>
    );
  }

  const stats = getProgressStats(task.checklist);
  const badge = CYCLE_BADGE[task.cycle];

  return (
    <section className="overflow-hidden rounded-2xl border border-emerald-200/90 bg-white shadow-sm">
      {/* Top Accent Strip */}
      <div className="islamic-banner-pattern flex flex-wrap items-center justify-between gap-2 border-b border-amber-400/30 bg-gradient-to-r from-emerald-900 via-emerald-800 to-emerald-900 px-5 py-3 text-white">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-2 w-2 animate-pulse rounded-full bg-amber-300" />
          <span className="text-xs font-bold uppercase tracking-wider text-amber-100">
            Bismillah • Sedang Dikerjakan (Mode Fokus)
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenDetail(task.id)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-2.5 py-1 text-xs font-medium text-white transition hover:bg-white/25"
          >
            <FileEdit className="h-3.5 w-3.5" />
            <span>Edit Detail &amp; SOP</span>
          </button>
          <button
            type="button"
            onClick={onClearFocus}
            title="Lepas dari Mode Fokus"
            className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-xs font-medium text-teal-100 transition hover:bg-white/20 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Lepas Fokus</span>
          </button>
        </div>
      </div>

      <div className="p-5 sm:p-6">
        {/* Title & Metadata */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
                  badge.className
                )}
              >
                {badge.label}
              </span>
              {task.dueLabel && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                  <CalendarClock className="h-3.5 w-3.5 text-slate-400" />
                  {task.dueLabel}
                </span>
              )}
              {task.picContact && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                  <UserCheck className="h-3.5 w-3.5 text-slate-400" />
                  PIC: {task.picContact}
                </span>
              )}
            </div>
            <h2 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
              {task.title}
            </h2>
          </div>

          {/* Progress Summary Pill */}
          <div className="shrink-0 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-right">
            <div className="text-xs font-medium text-slate-500">Progres Langkah</div>
            <div className="mt-0.5 flex items-baseline justify-end gap-1.5">
              <span className="text-lg font-bold text-teal-700">
                {stats.percentage}%
              </span>
              <span className="text-xs text-slate-500">
                ({stats.completed}/{stats.total})
              </span>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className={cn(
              "h-full rounded-full transition-all duration-300",
              stats.isDone ? "bg-emerald-500" : "bg-teal-600"
            )}
            style={{ width: `${stats.percentage}%` }}
          />
        </div>

        {stats.isDone && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              Alhamdulillah! Semua langkah pada tugas ini telah selesai. Anda siap beralih ke tugas berikutnya.
            </span>
            <button
              type="button"
              onClick={onClearFocus}
              className="rounded-md bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-emerald-700"
            >
              Selesai Fokus
            </button>
          </div>
        )}

        {/* Two-column body: Interactive Checklist + Embedded SOP & Quick Links */}
        <div className="mt-5 grid gap-5 lg:grid-cols-12">
          {/* Checklist Column */}
          <div className="lg:col-span-7">
            <div className="mb-2.5 flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Langkah Kerja ({stats.completed}/{stats.total})
              </h3>
              <button
                type="button"
                onClick={() => onOpenDetail(task.id)}
                className="text-xs font-medium text-teal-700 hover:underline"
              >
                + Tambah / Ubah Langkah
              </button>
            </div>

            {task.checklist.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 p-4 text-xs text-slate-500">
                Belum ada checklist. Klik &ldquo;Edit Detail &amp; SOP&rdquo; untuk menambahkan langkah kerja.
              </div>
            ) : (
              <ul className="space-y-2">
                {task.checklist.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => onToggleChecklist(task.id, item.id)}
                      className={cn(
                        "flex w-full items-start gap-3 rounded-xl border px-3.5 py-2.5 text-left text-sm transition",
                        item.completed
                          ? "border-emerald-200/80 bg-emerald-50/50 text-slate-500"
                          : "border-slate-200 bg-white text-slate-800 hover:border-teal-300 hover:bg-teal-50/30"
                      )}
                    >
                      {item.completed ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      ) : (
                        <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-300" />
                      )}
                      <span
                        className={cn(
                          "leading-snug",
                          item.completed && "line-through decoration-slate-400"
                        )}
                      >
                        {item.text}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Embedded SOP & Quick Links Column */}
          <div className="flex flex-col gap-3.5 lg:col-span-5">
            <div className="flex-1 rounded-xl border border-amber-200/80 bg-amber-50/55 p-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-900">
                  <BookOpen className="h-3.5 w-3.5 text-amber-700" />
                  Panduan SOP &amp; Catatan Anti-Lupa
                </h3>
              </div>
              <div className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-slate-700 sm:text-[13px]">
                {task.sopNotes.trim()
                  ? task.sopNotes
                  : "Belum ada catatan SOP. Klik 'Edit Detail & SOP' untuk menulis panduan agar tidak ada langkah yang terlewat."}
              </div>
            </div>

            {task.quickLinks.length > 0 && (
              <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5">
                <h3 className="mb-2 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <Link2 className="h-3.5 w-3.5 text-teal-600" />
                  Tautan Cepat
                </h3>
                <div className="flex flex-wrap gap-2">
                  {task.quickLinks.map((link) => (
                    <a
                      key={link.id}
                      href={normalizeUrl(link.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-teal-700 shadow-2xs transition hover:border-teal-300 hover:bg-teal-50"
                    >
                      <span className="max-w-[200px] truncate">{link.label}</span>
                      <ExternalLink className="h-3 w-3 shrink-0" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
