"use client";

import React from "react";
import {
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Circle,
  Focus,
  Link2,
  Play,
  UserCheck,
} from "lucide-react";
import type { Task } from "@/types/task";
import { cn, getProgressStats } from "@/lib/utils";

interface TaskCardProps {
  task: Task;
  isActiveFocus: boolean;
  onStartFocus: (taskId: string) => void;
  onOpenDetail: (taskId: string) => void;
  onToggleChecklist: (taskId: string, itemId: string) => void;
}

export function TaskCard({
  task,
  isActiveFocus,
  onStartFocus,
  onOpenDetail,
  onToggleChecklist,
}: TaskCardProps) {
  const stats = getProgressStats(task.checklist);
  const isYearly = task.cycle === "tahunan";
  const isMonthly = task.cycle === "bulanan";

  return (
    <article
      className={cn(
        "group relative rounded-2xl border bg-white p-5 transition hover:shadow-md",
        isActiveFocus
          ? "border-teal-400 ring-2 ring-teal-500/15"
          : "border-slate-200/90 hover:border-slate-300"
      )}
    >
      {/* Top Row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div
          className="min-w-0 flex-1 cursor-pointer"
          onClick={() => onOpenDetail(task.id)}
        >
          <div className="flex flex-wrap items-center gap-2">
            {isActiveFocus && (
              <span className="inline-flex items-center gap-1 rounded-full bg-teal-600 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                <Focus className="h-3 w-3" />
                Sedang Difokuskan
              </span>
            )}
            {stats.isDone && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                <CheckCircle2 className="h-3 w-3" />
                Selesai
              </span>
            )}
            {task.dueLabel && (
              <span
                className={cn(
                  "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium",
                  isMonthly
                    ? "border border-indigo-200 bg-indigo-50 text-indigo-800"
                    : isYearly
                    ? "border border-amber-200 bg-amber-50 text-amber-800"
                    : "bg-slate-100 text-slate-600"
                )}
              >
                <CalendarClock className="h-3 w-3" />
                {task.dueLabel}
              </span>
            )}
          </div>

          <h3 className="mt-2 text-base font-bold text-slate-900 transition group-hover:text-teal-700">
            {task.title}
          </h3>

          {task.picContact && (
            <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-slate-500">
              <UserCheck className="h-3.5 w-3.5 text-slate-400" />
              <span>PIC: {task.picContact}</span>
            </p>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex shrink-0 items-center gap-2">
          {!isActiveFocus && (
            <button
              type="button"
              onClick={() => onStartFocus(task.id)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-800 transition hover:bg-teal-700 hover:text-white"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>Mulai Kerjakan</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onOpenDetail(task.id)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
          >
            <BookOpen className="h-3.5 w-3.5 text-amber-600" />
            <span>Detail &amp; SOP</span>
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="font-medium text-slate-500">
            {isYearly ? "Progres Milestone" : "Progres Checklist"}:{" "}
            <strong className="text-slate-700">
              {stats.completed}/{stats.total}
            </strong>
          </span>
          <span
            className={cn(
              "font-bold",
              stats.isDone ? "text-emerald-600" : "text-teal-700"
            )}
          >
            {stats.percentage}%
          </span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className={cn(
              "h-full rounded-full transition-all duration-300",
              stats.isDone
                ? "bg-emerald-500"
                : isYearly
                ? "bg-amber-500"
                : isMonthly
                ? "bg-indigo-500"
                : "bg-teal-600"
            )}
            style={{ width: `${stats.percentage}%` }}
          />
        </div>
      </div>

      {/* Yearly Milestone Timeline View */}
      {isYearly && task.checklist.length > 0 && (
        <div className="mt-4 rounded-xl border border-amber-100 bg-amber-50/40 p-3.5">
          <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-amber-900/80">
            Peta Milestone Proyek
          </div>
          <ol className="space-y-2">
            {task.checklist.map((step, index) => (
              <li key={step.id}>
                <button
                  type="button"
                  onClick={() => onToggleChecklist(task.id, step.id)}
                  className="flex w-full items-start gap-2.5 rounded-lg p-1 text-left transition hover:bg-white/80"
                >
                  <span
                    className={cn(
                      "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold",
                      step.completed
                        ? "bg-emerald-600 text-white"
                        : "border border-amber-300 bg-white text-amber-800"
                    )}
                  >
                    {step.completed ? "✓" : index + 1}
                  </span>
                  <span
                    className={cn(
                      "text-xs leading-relaxed",
                      step.completed
                        ? "text-slate-400 line-through"
                        : "font-medium text-slate-700"
                    )}
                  >
                    {step.text}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* Weekly / Monthly quick checklist preview (compact) */}
      {!isYearly && task.checklist.length > 0 && (
        <ul className="mt-3.5 space-y-1.5">
          {task.checklist.slice(0, 3).map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => onToggleChecklist(task.id, item.id)}
                className="flex w-full items-start gap-2 rounded-md py-0.5 text-left text-xs text-slate-600 transition hover:text-slate-900"
              >
                {item.completed ? (
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                ) : (
                  <Circle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-300" />
                )}
                <span className={cn(item.completed && "text-slate-400 line-through")}>
                  {item.text}
                </span>
              </button>
            </li>
          ))}
          {task.checklist.length > 3 && (
            <li className="pl-5 text-[11px] font-medium text-slate-400">
              +{task.checklist.length - 3} langkah lainnya (klik Detail &amp; SOP)
            </li>
          )}
        </ul>
      )}

      {/* Embedded SOP Preview Footer */}
      {(task.sopNotes.trim() || task.quickLinks.length > 0) && (
        <div
          onClick={() => onOpenDetail(task.id)}
          className="mt-4 flex cursor-pointer items-start justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/80 px-3.5 py-2.5 transition hover:border-amber-200 hover:bg-amber-50/40"
        >
          <div className="flex min-w-0 items-start gap-2">
            <BookOpen className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
            <p className="line-clamp-2 text-xs leading-relaxed text-slate-600">
              {task.sopNotes.trim() || "Lihat tautan kerja di panel detail."}
            </p>
          </div>
          {task.quickLinks.length > 0 && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-white px-2 py-0.5 text-[11px] font-medium text-teal-700 ring-1 ring-slate-200">
              <Link2 className="h-3 w-3" />
              {task.quickLinks.length}
            </span>
          )}
        </div>
      )}
    </article>
  );
}
