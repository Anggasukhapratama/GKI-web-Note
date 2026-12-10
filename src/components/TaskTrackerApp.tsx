"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  BookMarked,
  CalendarDays,
  CalendarRange,
  CheckCircle2,
  Info,
  Plus,
  RefreshCw,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import type {
  AppState,
  CycleType,
  DashboardTab,
  DeliveryPacket,
  PromptNote,
  ScratchpadItem,
  Task,
} from "@/types/task";
import {
  applyAutoReset,
  formatWeekRangeLabel,
  getCurrentMonthKey,
  getCurrentWeekKey,
  getNextFirstOfMonthLabel,
  getNextMondayLabel,
} from "@/lib/cycle-reset";
import {
  createInitialAppState,
  createInitialDeliveryPackets,
  createInitialPromptNotes,
  DEFAULT_DELIVERY_SOP,
  STORAGE_KEY,
} from "@/lib/initial-data";
import {
  GKI_TEGAL_ORIGIN,
  sortPacketsByNearestRoute,
  type GeoPoint,
} from "@/lib/delivery-routing";
import {
  createFullGkiDeliveryPackets,
  GKI_DELIVERY_TOTAL_HOUSEHOLDS,
  GKI_DELIVERY_TOTAL_RECIPIENTS,
} from "@/lib/gki-delivery-data";
import { cn, generateId, getProgressStats } from "@/lib/utils";
import { HeaderBar } from "@/components/HeaderBar";
import { ActiveFocusCard } from "@/components/ActiveFocusCard";
import { TaskCard } from "@/components/TaskCard";
import { TaskDetailDrawer } from "@/components/TaskDetailDrawer";
import { QuickScratchpad } from "@/components/QuickScratchpad";
import { NewTaskModal } from "@/components/NewTaskModal";
import { DeliverySection } from "@/components/DeliverySection";
import { DeliveryPacketModal } from "@/components/DeliveryPacketModal";
import { PromptNotesSection } from "@/components/PromptNotesSection";
import { PromptNoteModal } from "@/components/PromptNoteModal";
import { DailyImanCard } from "@/components/DailyImanCard";

const DASHBOARD_TABS: {
  id: DashboardTab;
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: "mingguan",
    label: "Mingguan",
    subtitle: "Rutin • Reset tiap Senin",
    icon: RefreshCw,
  },
  {
    id: "bulanan",
    label: "Bulanan",
    subtitle: "Periodik • Reset tgl 1",
    icon: CalendarDays,
  },
  {
    id: "tahunan",
    label: "Tahunan",
    subtitle: "Proyek Besar & Buku",
    icon: BookMarked,
  },
  {
    id: "antar_surat",
    label: "Antar Surat",
    subtitle: "Plastik & Rute Terdekat",
    icon: Send,
  },
  {
    id: "catatan_prompt",
    label: "Catatan Prompt",
    subtitle: "Prompt Gambar • Per Minggu",
    icon: Sparkles,
  },
];

export function TaskTrackerApp() {
  const [appState, setAppState] = useState<AppState | null>(null);
  const [activeTab, setActiveTab] = useState<DashboardTab>("mingguan");
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [isDeliveryModalOpen, setIsDeliveryModalOpen] = useState(false);
  const [editingPacket, setEditingPacket] = useState<DeliveryPacket | null>(
    null
  );
  const [isPromptModalOpen, setIsPromptModalOpen] = useState(false);
  const [editingPrompt, setEditingPrompt] = useState<PromptNote | null>(null);
  const [promptDefaultWeekKey, setPromptDefaultWeekKey] = useState<
    string | undefined
  >(undefined);
  const [modalPrefillTitle, setModalPrefillTitle] = useState("");
  const [convertingScratchpadId, setConvertingScratchpadId] = useState<
    string | null
  >(null);
  const [isMobileScratchpadOpen, setIsMobileScratchpadOpen] = useState(false);
  const [routeOrigin, setRouteOrigin] = useState<GeoPoint>(GKI_TEGAL_ORIGIN);
  const [isLocatingGps, setIsLocatingGps] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [today, setToday] = useState<Date>(() => new Date());

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 4500);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  // Hydrate from localStorage and run auto-reset check
  useEffect(() => {
    const now = new Date();
    setToday(now);

    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<AppState>;
        if (parsed && Array.isArray(parsed.tasks)) {
          const normalized: AppState = {
            tasks: parsed.tasks,
            activeFocusTaskId: parsed.activeFocusTaskId ?? null,
            scratchpadText: parsed.scratchpadText ?? "",
            scratchpadItems: Array.isArray(parsed.scratchpadItems)
              ? parsed.scratchpadItems
              : [],
            deliveryPackets: Array.isArray(parsed.deliveryPackets)
              ? parsed.deliveryPackets.map((pkt) => ({
                  ...pkt,
                  letters: pkt.letters.map((l) =>
                    l.letterTitle === "No. 72 A" ||
                    /thio sian lie|eva theresia sulistianti/i.test(
                      l.recipientName
                    )
                      ? {
                          ...l,
                          recipientName: "Ibu Tua Theresia Sulistianti",
                        }
                      : l
                  ),
                }))
              : createInitialDeliveryPackets(),
            deliverySopNote:
              typeof parsed.deliverySopNote === "string"
                ? parsed.deliverySopNote
                : DEFAULT_DELIVERY_SOP,
            promptNotes: Array.isArray(parsed.promptNotes)
              ? parsed.promptNotes
              : createInitialPromptNotes(),
            lastWeeklyResetKey: parsed.lastWeeklyResetKey || getCurrentWeekKey(now),
            lastMonthlyResetKey:
              parsed.lastMonthlyResetKey || getCurrentMonthKey(now),
          };
          const { nextState, resetCycles } = applyAutoReset(normalized, now);
          setAppState(nextState);
          if (resetCycles.length > 0) {
            const labels = resetCycles
              .map((c) => (c === "mingguan" ? "Mingguan" : "Bulanan"))
              .join(" & ");
            showToast(
              `Checklist tugas ${labels} otomatis di-reset untuk siklus baru. Catatan SOP tetap tersimpan.`
            );
          }
          return;
        }
      }
    } catch {
      // Fall back to initial template data if storage is corrupted
    }

    setAppState(createInitialAppState());
  }, [showToast]);

  // Persist to localStorage on every state update
  useEffect(() => {
    if (!appState) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
    } catch {
      // Ignore quota errors
    }
  }, [appState]);

  // Re-check auto-reset when tab regains visibility (e.g. left open overnight)
  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState !== "visible") return;
      const now = new Date();
      setToday(now);
      setAppState((prev) => {
        if (!prev) return prev;
        const { nextState, resetCycles } = applyAutoReset(prev, now);
        if (resetCycles.length > 0) {
          const labels = resetCycles
            .map((c) => (c === "mingguan" ? "Mingguan" : "Bulanan"))
            .join(" & ");
          showToast(
            `Checklist tugas ${labels} otomatis di-reset untuk siklus baru. Catatan SOP tetap tersimpan.`
          );
        }
        return nextState;
      });
    };

    document.addEventListener("visibilitychange", handleVisibility);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibility);
  }, [showToast]);

  const activeFocusTask = useMemo(() => {
    if (!appState || !appState.activeFocusTaskId) return null;
    return (
      appState.tasks.find((t) => t.id === appState.activeFocusTaskId) ?? null
    );
  }, [appState]);

  const selectedTask = useMemo(() => {
    if (!appState || !selectedTaskId) return null;
    return appState.tasks.find((t) => t.id === selectedTaskId) ?? null;
  }, [appState, selectedTaskId]);

  const tasksByCycle = useMemo(() => {
    const map: Record<CycleType, Task[]> = {
      mingguan: [],
      bulanan: [],
      tahunan: [],
    };
    if (!appState) return map;
    for (const task of appState.tasks) {
      map[task.cycle].push(task);
    }
    return map;
  }, [appState]);

  const handleToggleChecklist = (taskId: string, itemId: string) => {
    setAppState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        tasks: prev.tasks.map((task) => {
          if (task.id !== taskId) return task;
          return {
            ...task,
            checklist: task.checklist.map((item) =>
              item.id === itemId
                ? { ...item, completed: !item.completed }
                : item
            ),
            updatedAt: new Date().toISOString(),
          };
        }),
      };
    });
  };

  const handleUpdateTask = (updatedTask: Task) => {
    setAppState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === updatedTask.id ? updatedTask : t
        ),
      };
    });
  };

  const handleDeleteTask = (taskId: string) => {
    setAppState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        tasks: prev.tasks.filter((t) => t.id !== taskId),
        activeFocusTaskId:
          prev.activeFocusTaskId === taskId ? null : prev.activeFocusTaskId,
      };
    });
    showToast("Tugas berhasil dihapus.");
  };

  const handleStartFocus = (taskId: string) => {
    setAppState((prev) => {
      if (!prev) return prev;
      return { ...prev, activeFocusTaskId: taskId };
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
    showToast("Tugas dipindahkan ke Mode Fokus. Kerjakan satu per satu dengan tenang.");
  };

  const handleClearFocus = () => {
    setAppState((prev) => {
      if (!prev) return prev;
      return { ...prev, activeFocusTaskId: null };
    });
  };

  const handleCreateTask = (newTask: Task, focusImmediately: boolean) => {
    setAppState((prev) => {
      if (!prev) return prev;
      const nextScratchpadItems = convertingScratchpadId
        ? prev.scratchpadItems.filter((i) => i.id !== convertingScratchpadId)
        : prev.scratchpadItems;
      return {
        ...prev,
        tasks: [newTask, ...prev.tasks],
        activeFocusTaskId: focusImmediately
          ? newTask.id
          : prev.activeFocusTaskId,
        scratchpadItems: nextScratchpadItems,
      };
    });
    setActiveTab(newTask.cycle);
    setConvertingScratchpadId(null);
    setModalPrefillTitle("");
    showToast(`Tugas "${newTask.title}" ditambahkan ke tab ${newTask.cycle}.`);
  };

  const handleManualResetCycle = (cycle: CycleType) => {
    const label = cycle === "mingguan" ? "Mingguan" : "Bulanan";
    const confirmed = window.confirm(
      `Reset semua centang checklist pada tugas ${label}? Catatan SOP, kontak PIC, dan tautan cepat tetap tersimpan.`
    );
    if (!confirmed) return;

    const now = new Date();
    setAppState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        tasks: prev.tasks.map((task) =>
          task.cycle === cycle
            ? {
                ...task,
                checklist: task.checklist.map((item) => ({
                  ...item,
                  completed: false,
                })),
                updatedAt: now.toISOString(),
              }
            : task
        ),
        lastWeeklyResetKey:
          cycle === "mingguan"
            ? getCurrentWeekKey(now)
            : prev.lastWeeklyResetKey,
        lastMonthlyResetKey:
          cycle === "bulanan"
            ? getCurrentMonthKey(now)
            : prev.lastMonthlyResetKey,
      };
    });
    showToast(`Checklist tugas ${label} berhasil di-reset. SOP tetap aman.`);
  };

  const handleAddScratchpadItem = (text: string) => {
    const item: ScratchpadItem = {
      id: generateId("scr"),
      text,
      createdAt: new Date().toISOString(),
    };
    setAppState((prev) => {
      if (!prev) return prev;
      return { ...prev, scratchpadItems: [item, ...prev.scratchpadItems] };
    });
  };

  const handleDeleteScratchpadItem = (id: string) => {
    setAppState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        scratchpadItems: prev.scratchpadItems.filter((i) => i.id !== id),
      };
    });
  };

  const handleConvertScratchpadToTask = (item: ScratchpadItem) => {
    setConvertingScratchpadId(item.id);
    setModalPrefillTitle(item.text);
    setIsMobileScratchpadOpen(false);
    setIsNewModalOpen(true);
  };

  const handleChangeFreeformScratchpad = (text: string) => {
    setAppState((prev) => {
      if (!prev) return prev;
      return { ...prev, scratchpadText: text };
    });
  };

  const handleSaveDeliveryPacket = (packet: DeliveryPacket) => {
    setAppState((prev) => {
      if (!prev) return prev;
      const exists = prev.deliveryPackets.some((p) => p.id === packet.id);
      const nextPackets = exists
        ? prev.deliveryPackets.map((p) => (p.id === packet.id ? packet : p))
        : [...prev.deliveryPackets, packet];
      return { ...prev, deliveryPackets: nextPackets };
    });
    showToast(
      `Plastik untuk "${packet.address}" (${packet.letters.length} surat) tersimpan.`
    );
  };

  const handleDeleteDeliveryPacket = (packetId: string) => {
    const confirmed = window.confirm("Hapus plastik pengantaran ini dari daftar?");
    if (!confirmed) return;
    setAppState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        deliveryPackets: prev.deliveryPackets.filter((p) => p.id !== packetId),
      };
    });
    showToast("Plastik pengantaran dihapus.");
  };

  const handleTogglePacketPacked = (packetId: string) => {
    setAppState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        deliveryPackets: prev.deliveryPackets.map((p) =>
          p.id === packetId
            ? { ...p, packed: !p.packed, updatedAt: new Date().toISOString() }
            : p
        ),
      };
    });
  };

  const handleTogglePacketDelivered = (packetId: string) => {
    setAppState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        deliveryPackets: prev.deliveryPackets.map((p) =>
          p.id === packetId
            ? {
                ...p,
                delivered: !p.delivered,
                packed: !p.delivered ? true : p.packed,
                updatedAt: new Date().toISOString(),
              }
            : p
        ),
      };
    });
  };

  const handleToggleLetterRenungan = (packetId: string, letterId: string) => {
    setAppState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        deliveryPackets: prev.deliveryPackets.map((p) =>
          p.id === packetId
            ? {
                ...p,
                letters: p.letters.map((l) =>
                  l.id === letterId
                    ? { ...l, getsRenungan: !l.getsRenungan }
                    : l
                ),
                updatedAt: new Date().toISOString(),
              }
            : p
        ),
      };
    });
  };

  const handleUpdatePacketDeliveredNote = (packetId: string, note: string) => {
    setAppState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        deliveryPackets: prev.deliveryPackets.map((p) =>
          p.id === packetId ? { ...p, deliveredNote: note } : p
        ),
      };
    });
  };

  const handleSortPacketsByNearestFromGki = () => {
    setRouteOrigin(GKI_TEGAL_ORIGIN);
    setAppState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        deliveryPackets: sortPacketsByNearestRoute(
          prev.deliveryPackets,
          GKI_TEGAL_ORIGIN
        ),
      };
    });
    showToast(
      "Daftar plastik diurutkan berdasarkan rute terdekat dari GKI Tegal."
    );
  };

  const handleSortPacketsByNearestFromGps = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      showToast(
        "Browser ini tidak mendukung GPS. Menggunakan titik awal GKI Tegal."
      );
      handleSortPacketsByNearestFromGki();
      return;
    }

    setIsLocatingGps(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const gpsOrigin: GeoPoint = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          label: "Lokasi GPS Saya Sekarang",
        };
        setRouteOrigin(gpsOrigin);
        setAppState((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            deliveryPackets: sortPacketsByNearestRoute(
              prev.deliveryPackets,
              gpsOrigin
            ),
          };
        });
        setIsLocatingGps(false);
        showToast(
          "Rute berhasil diurutkan dari lokasi GPS kamu saat ini menuju alamat terdekat!"
        );
      },
      () => {
        setIsLocatingGps(false);
        showToast(
          "Izin lokasi GPS tidak aktif / ditolak. Silakan aktifkan lokasi atau gunakan rute dari GKI Tegal."
        );
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleLoadFullGkiDirectory = () => {
    const confirmed = window.confirm(
      `Muat daftar lengkap ${GKI_DELIVERY_TOTAL_HOUSEHOLDS} amplop alamat (${GKI_DELIVERY_TOTAL_RECIPIENTS} penerima) dari 16 lembar jemaat GKI Tegal? Daftar akan otomatis diurutkan dari yang terdekat dengan GKI Tegal. (Tugas, SOP, Catatan Kilat, dan Catatan Prompt kamu tidak akan berubah.)`
    );
    if (!confirmed) return;

    const fullList = createFullGkiDeliveryPackets();
    setRouteOrigin(GKI_TEGAL_ORIGIN);
    setAppState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        deliveryPackets: fullList,
      };
    });
    showToast(
      `Berhasil memuat ${fullList.length} plastik alamat jemaat GKI Tegal, sudah diurutkan dari yang terdekat!`
    );
  };

  const handleMoveDeliveryPacket = (
    packetId: string,
    direction: "up" | "down"
  ) => {
    setAppState((prev) => {
      if (!prev) return prev;
      const idx = prev.deliveryPackets.findIndex((p) => p.id === packetId);
      if (idx === -1) return prev;
      const targetIdx = direction === "up" ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= prev.deliveryPackets.length) return prev;
      const copy = [...prev.deliveryPackets];
      const [moved] = copy.splice(idx, 1);
      copy.splice(targetIdx, 0, moved);
      return { ...prev, deliveryPackets: copy };
    });
  };

  const handleResetDeliveryStatus = () => {
    const confirmed = window.confirm(
      "Reset semua status 'Sudah Dipacking' dan 'Sudah Diantar' untuk memulai pengantaran baru? Daftar alamat dan isi surat tetap tersimpan."
    );
    if (!confirmed) return;
    setAppState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        deliveryPackets: prev.deliveryPackets.map((p) => ({
          ...p,
          packed: false,
          delivered: false,
          deliveredNote: "",
          updatedAt: new Date().toISOString(),
        })),
      };
    });
    showToast("Status pengantaran surat di-reset untuk pengiriman baru.");
  };

  const handleChangeDeliverySopNote = (note: string) => {
    setAppState((prev) => {
      if (!prev) return prev;
      return { ...prev, deliverySopNote: note };
    });
  };

  const handleSavePromptNote = (note: PromptNote) => {
    setAppState((prev) => {
      if (!prev) return prev;
      const exists = prev.promptNotes.some((p) => p.id === note.id);
      const nextNotes = exists
        ? prev.promptNotes.map((p) => (p.id === note.id ? note : p))
        : [note, ...prev.promptNotes];
      return { ...prev, promptNotes: nextNotes };
    });
    showToast(
      `Prompt "${note.title}" tersimpan untuk pekan ${formatWeekRangeLabel(note.weekKey)}.`
    );
  };

  const handleDeletePromptNote = (promptId: string) => {
    const confirmed = window.confirm("Hapus catatan prompt gambar ini?");
    if (!confirmed) return;
    setAppState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        promptNotes: prev.promptNotes.filter((p) => p.id !== promptId),
      };
    });
    showToast("Catatan prompt berhasil dihapus.");
  };

  const handleTogglePromptGenerated = (promptId: string) => {
    setAppState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        promptNotes: prev.promptNotes.map((p) =>
          p.id === promptId
            ? {
                ...p,
                generated: !p.generated,
                updatedAt: new Date().toISOString(),
              }
            : p
        ),
      };
    });
  };

  const handleDuplicatePromptToCurrentWeek = (source: PromptNote) => {
    const now = new Date();
    const isoNow = now.toISOString();
    const currentWeekKey = getCurrentWeekKey(now);
    const duplicated: PromptNote = {
      ...source,
      id: generateId("prm"),
      weekKey: currentWeekKey,
      generated: false,
      createdAt: isoNow,
      updatedAt: isoNow,
    };
    setAppState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        promptNotes: [duplicated, ...prev.promptNotes],
      };
    });
    setEditingPrompt(duplicated);
    setPromptDefaultWeekKey(currentWeekKey);
    setIsPromptModalOpen(true);
    showToast(
      `Prompt disalin ke minggu ini (${formatWeekRangeLabel(currentWeekKey)}). Silakan sesuaikan.`
    );
  };

  const handleExportBackup = () => {
    if (!appState) return;
    const blob = new Blob([JSON.stringify(appState, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const dateStamp = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `gki-task-note-backup-${dateStamp}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Cadangan data & catatan SOP berhasil diunduh.");
  };

  const handleImportBackup = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as AppState;
        if (!parsed || !Array.isArray(parsed.tasks)) {
          showToast("Format file cadangan tidak valid.");
          return;
        }
        setAppState({
          tasks: parsed.tasks,
          activeFocusTaskId: parsed.activeFocusTaskId ?? null,
          scratchpadText: parsed.scratchpadText ?? "",
          scratchpadItems: Array.isArray(parsed.scratchpadItems)
            ? parsed.scratchpadItems
            : [],
          deliveryPackets: Array.isArray(parsed.deliveryPackets)
            ? parsed.deliveryPackets
            : createInitialDeliveryPackets(),
          deliverySopNote:
            typeof parsed.deliverySopNote === "string"
              ? parsed.deliverySopNote
              : DEFAULT_DELIVERY_SOP,
          promptNotes: Array.isArray(parsed.promptNotes)
            ? parsed.promptNotes
            : createInitialPromptNotes(),
          lastWeeklyResetKey: parsed.lastWeeklyResetKey || getCurrentWeekKey(),
          lastMonthlyResetKey:
            parsed.lastMonthlyResetKey || getCurrentMonthKey(),
        });
        showToast("Data & catatan SOP berhasil dipulihkan dari file cadangan.");
      } catch {
        showToast("Gagal membaca file cadangan. Pastikan file berformat JSON.");
      }
    };
    reader.readAsText(file);
  };

  if (!appState) {
    return (
      <div className="islamic-pattern-bg flex min-h-screen items-center justify-center">
        <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-white px-5 py-3.5 shadow-xs">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-emerald-800 border-t-transparent" />
          <span className="text-sm font-medium text-emerald-900">
            Bismillah, memuat ruang kerja...
          </span>
        </div>
      </div>
    );
  }

  const currentTabTasks =
    activeTab === "antar_surat" || activeTab === "catatan_prompt"
      ? []
      : tasksByCycle[activeTab];
  const defaultModalCycle: CycleType =
    activeTab === "antar_surat" || activeTab === "catatan_prompt"
      ? "mingguan"
      : activeTab;
  const currentWeekKey = getCurrentWeekKey(today);

  return (
    <div className="islamic-pattern-bg min-h-screen text-slate-800">
      <HeaderBar
        today={today}
        scratchpadCount={appState.scratchpadItems.length}
        onAddTask={() => {
          setConvertingScratchpadId(null);
          setModalPrefillTitle("");
          setIsNewModalOpen(true);
        }}
        onToggleMobileScratchpad={() => setIsMobileScratchpadOpen(true)}
        onExportBackup={handleExportBackup}
        onImportBackup={handleImportBackup}
      />

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-4 left-4 right-4 z-50 flex items-center justify-between gap-2.5 rounded-xl border border-teal-200 bg-slate-900 px-4 py-3 text-xs font-medium text-white shadow-lg sm:bottom-5 sm:left-auto sm:right-5 sm:max-w-md">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            <span className="leading-snug">{toastMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Tutup notifikasi"
            className="ml-1 shrink-0 rounded p-0.5 text-slate-400 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Main Content Grid */}
      <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid gap-6 xl:grid-cols-12">
          {/* Primary Focus & Cycle Workspace */}
          <div className="space-y-6 xl:col-span-8 2xl:col-span-9">
            {/* Mobile Daily Iman Card (visible on mobile/tablet; on desktop it's in the right sidebar) */}
            <div className="xl:hidden">
              <DailyImanCard />
            </div>

            {/* Active Focus Slot */}
            <ActiveFocusCard
              task={activeFocusTask}
              onToggleChecklist={handleToggleChecklist}
              onOpenDetail={(id) => setSelectedTaskId(id)}
              onClearFocus={handleClearFocus}
            />

            {/* Cycle & Delivery Tabs Section */}
            <section className="space-y-4">
              {/* Tab Bar */}
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-2.5 lg:grid-cols-5">
                {DASHBOARD_TABS.map((tab, tabIdx) => {
                  const Icon = tab.icon;
                  const isDeliveryTab = tab.id === "antar_surat";
                  const isPromptTab = tab.id === "catatan_prompt";
                  const isLastOddMobile = tabIdx === DASHBOARD_TABS.length - 1;
                  const totalCount = isDeliveryTab
                    ? appState.deliveryPackets.length
                    : isPromptTab
                    ? appState.promptNotes.length
                    : tasksByCycle[tab.id as CycleType].length;
                  const doneCount = isDeliveryTab
                    ? appState.deliveryPackets.filter((p) => p.delivered).length
                    : isPromptTab
                    ? appState.promptNotes.filter(
                        (p) => p.weekKey === currentWeekKey
                      ).length
                    : tasksByCycle[tab.id as CycleType].filter(
                        (t) => getProgressStats(t.checklist).isDone
                      ).length;
                  const isActive = activeTab === tab.id;

                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={cn(
                        "flex min-w-0 flex-col gap-2 rounded-2xl border p-3 text-left transition sm:p-3.5",
                        isLastOddMobile && "col-span-2 sm:col-span-1",
                        isActive
                          ? "border-emerald-700 bg-white shadow-sm ring-2 ring-emerald-700/15"
                          : "border-emerald-900/10 bg-white/85 hover:border-emerald-300 hover:bg-white"
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div
                          className={cn(
                            "flex h-8 w-8 shrink-0 items-center justify-center rounded-xl",
                            isActive
                              ? "bg-emerald-800 text-amber-300"
                              : "bg-emerald-50 text-emerald-700"
                          )}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="text-right">
                          <span
                            className={cn(
                              "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-bold",
                              isActive
                                ? "bg-emerald-50 text-emerald-800"
                                : "bg-slate-100 text-slate-600"
                            )}
                          >
                            {totalCount}
                          </span>
                          {totalCount > 0 && (
                            <span className="ml-1.5 text-[10px] text-slate-400">
                              {isPromptTab
                                ? `${doneCount} minggu ini`
                                : `${doneCount}/${totalCount} ${
                                    isDeliveryTab ? "antar" : "selesai"
                                  }`}
                            </span>
                          )}
                        </div>
                      </div>
                      <div>
                        <div className="text-sm font-bold text-slate-900">
                          {tab.label}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {tab.subtitle}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {activeTab === "antar_surat" ? (
                <DeliverySection
                  packets={appState.deliveryPackets}
                  sopNote={appState.deliverySopNote}
                  routeOrigin={routeOrigin}
                  isLocatingGps={isLocatingGps}
                  onChangeSopNote={handleChangeDeliverySopNote}
                  onAddPacket={() => {
                    setEditingPacket(null);
                    setIsDeliveryModalOpen(true);
                  }}
                  onEditPacket={(packet) => {
                    setEditingPacket(packet);
                    setIsDeliveryModalOpen(true);
                  }}
                  onDeletePacket={handleDeleteDeliveryPacket}
                  onTogglePacked={handleTogglePacketPacked}
                  onToggleDelivered={handleTogglePacketDelivered}
                  onToggleLetterRenungan={handleToggleLetterRenungan}
                  onUpdateDeliveredNote={handleUpdatePacketDeliveredNote}
                  onSortByNearestFromGki={handleSortPacketsByNearestFromGki}
                  onSortByNearestFromGps={handleSortPacketsByNearestFromGps}
                  onLoadFullGkiDirectory={handleLoadFullGkiDirectory}
                  onMovePacket={handleMoveDeliveryPacket}
                  onResetDeliveryStatus={handleResetDeliveryStatus}
                />
              ) : activeTab === "catatan_prompt" ? (
                <PromptNotesSection
                  promptNotes={appState.promptNotes}
                  today={today}
                  onAddPrompt={(weekKey) => {
                    setEditingPrompt(null);
                    setPromptDefaultWeekKey(weekKey);
                    setIsPromptModalOpen(true);
                  }}
                  onEditPrompt={(prompt) => {
                    setEditingPrompt(prompt);
                    setPromptDefaultWeekKey(prompt.weekKey);
                    setIsPromptModalOpen(true);
                  }}
                  onDeletePrompt={handleDeletePromptNote}
                  onToggleGenerated={handleTogglePromptGenerated}
                  onDuplicateToCurrentWeek={handleDuplicatePromptToCurrentWeek}
                />
              ) : (
                <>
                  {/* Cycle Contextual Banner (Auto-Reset Info / Yearly Milestone Guidance) */}
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white px-4 py-2.5 text-xs text-slate-600">
                    {activeTab === "mingguan" && (
                      <>
                        <div className="flex items-center gap-2">
                          <Info className="h-4 w-4 shrink-0 text-teal-600" />
                          <span>
                            Checklist mingguan otomatis ter-reset setiap hari{" "}
                            <strong className="text-slate-800">Senin</strong> (berikutnya:{" "}
                            {getNextMondayLabel(today)}). Catatan SOP tetap tersimpan.
                          </span>
                        </div>
                        {currentTabTasks.length > 0 && (
                          <button
                            type="button"
                            onClick={() => handleManualResetCycle("mingguan")}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-teal-700"
                          >
                            <RotateCcw className="h-3 w-3" />
                            <span>Reset Siklus Mingguan</span>
                          </button>
                        )}
                      </>
                    )}

                    {activeTab === "bulanan" && (
                      <>
                        <div className="flex items-center gap-2">
                          <CalendarRange className="h-4 w-4 shrink-0 text-indigo-600" />
                          <span>
                            Tugas periodik bulanan otomatis ter-reset setiap{" "}
                            <strong className="text-slate-800">tanggal 1</strong> (berikutnya:{" "}
                            {getNextFirstOfMonthLabel(today)}). Buka SOP sebelum mulai agar alur kerja tidak terlupa.
                          </span>
                        </div>
                        {currentTabTasks.length > 0 && (
                          <button
                            type="button"
                            onClick={() => handleManualResetCycle("bulanan")}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-indigo-700"
                          >
                            <RotateCcw className="h-3 w-3" />
                            <span>Reset Siklus Bulanan</span>
                          </button>
                        )}
                      </>
                    )}

                    {activeTab === "tahunan" && (
                      <div className="flex items-center gap-2">
                        <BookMarked className="h-4 w-4 shrink-0 text-amber-600" />
                        <span>
                          Tampilan berbasis{" "}
                          <strong className="text-slate-800">Milestone</strong> untuk proyek besar seperti penyusunan buku. Cicil bertahap tanpa tergesa-gesa.
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Task Cards List */}
                  {currentTabTasks.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white/70 p-10 text-center">
                      <p className="text-sm font-semibold text-slate-700">
                        Belum ada tugas pada siklus {activeTab}.
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Tambahkan tugas baru beserta catatan SOP agar setiap langkah kerja terdokumentasi rapi.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setConvertingScratchpadId(null);
                          setModalPrefillTitle("");
                          setIsNewModalOpen(true);
                        }}
                        className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800"
                      >
                        <Plus className="h-4 w-4" />
                        <span>Tambah Tugas {activeTab}</span>
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3.5">
                      {currentTabTasks.map((task) => (
                        <TaskCard
                          key={task.id}
                          task={task}
                          isActiveFocus={appState.activeFocusTaskId === task.id}
                          onStartFocus={handleStartFocus}
                          onOpenDetail={(id) => setSelectedTaskId(id)}
                          onToggleChecklist={handleToggleChecklist}
                        />
                      ))}
                    </div>
                  )}
                </>
              )}
            </section>
          </div>

          {/* Desktop Right Sidebar: Daily Iman Reminder + Quick Scratchpad */}
          <aside className="hidden xl:col-span-4 xl:block 2xl:col-span-3">
            <div className="sticky top-28 space-y-5">
              <DailyImanCard />
              <QuickScratchpad
                items={appState.scratchpadItems}
                freeformText={appState.scratchpadText}
                onAddItem={handleAddScratchpadItem}
                onDeleteItem={handleDeleteScratchpadItem}
                onConvertToTask={handleConvertScratchpadToTask}
                onChangeFreeform={handleChangeFreeformScratchpad}
              />
            </div>
          </aside>
        </div>
      </main>

      {/* Mobile Quick Scratchpad Drawer */}
      {isMobileScratchpadOpen && (
        <div className="fixed inset-0 z-50 flex justify-end xl:hidden">
          <div
            className="fixed inset-0 bg-slate-900/35 backdrop-blur-[2px]"
            onClick={() => setIsMobileScratchpadOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full w-full max-w-sm p-3">
            <QuickScratchpad
              items={appState.scratchpadItems}
              freeformText={appState.scratchpadText}
              onAddItem={handleAddScratchpadItem}
              onDeleteItem={handleDeleteScratchpadItem}
              onConvertToTask={handleConvertScratchpadToTask}
              onChangeFreeform={handleChangeFreeformScratchpad}
              onCloseMobile={() => setIsMobileScratchpadOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Task Detail & SOP Slide-Over Drawer */}
      <TaskDetailDrawer
        task={selectedTask}
        isActiveFocus={
          Boolean(selectedTask) &&
          appState.activeFocusTaskId === selectedTask?.id
        }
        onClose={() => setSelectedTaskId(null)}
        onUpdateTask={handleUpdateTask}
        onDeleteTask={handleDeleteTask}
        onStartFocus={handleStartFocus}
      />

      {/* New Task Modal */}
      <NewTaskModal
        isOpen={isNewModalOpen}
        defaultCycle={defaultModalCycle}
        initialTitle={modalPrefillTitle}
        onClose={() => {
          setIsNewModalOpen(false);
          setConvertingScratchpadId(null);
          setModalPrefillTitle("");
        }}
        onCreateTask={handleCreateTask}
      />

      {/* Delivery Packet Add/Edit Modal */}
      <DeliveryPacketModal
        isOpen={isDeliveryModalOpen}
        editingPacket={editingPacket}
        onClose={() => {
          setIsDeliveryModalOpen(false);
          setEditingPacket(null);
        }}
        onSavePacket={handleSaveDeliveryPacket}
      />

      {/* Prompt Note Add/Edit Modal */}
      <PromptNoteModal
        isOpen={isPromptModalOpen}
        editingPrompt={editingPrompt}
        defaultWeekKey={promptDefaultWeekKey}
        onClose={() => {
          setIsPromptModalOpen(false);
          setEditingPrompt(null);
          setPromptDefaultWeekKey(undefined);
        }}
        onSavePrompt={handleSavePromptNote}
      />
    </div>
  );
}
