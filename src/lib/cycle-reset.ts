import type { AppState, CycleType } from "@/types/task";

/**
 * Returns local YYYY-MM-DD of the Monday for the given date's week.
 * Weekly tasks reset automatically every Monday.
 */
export function getCurrentWeekKey(date = new Date()): string {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = d.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  const diffToMonday = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diffToMonday);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const dayNum = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${dayNum}`;
}

/**
 * Returns local YYYY-MM for the given date.
 * Monthly tasks reset automatically on the 1st of every month.
 */
export function getCurrentMonthKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

export interface AutoResetResult {
  nextState: AppState;
  resetCycles: CycleType[];
}

/**
 * Checks if weekly (Monday) or monthly (1st of month) cycles have rolled over.
 * Only resets checklist completion status; SOP notes, PIC, and Quick Links remain intact.
 */
export function applyAutoReset(state: AppState, now = new Date()): AutoResetResult {
  const currentWeekKey = getCurrentWeekKey(now);
  const currentMonthKey = getCurrentMonthKey(now);

  const shouldResetWeekly =
    Boolean(state.lastWeeklyResetKey) && state.lastWeeklyResetKey !== currentWeekKey;
  const shouldResetMonthly =
    Boolean(state.lastMonthlyResetKey) && state.lastMonthlyResetKey !== currentMonthKey;

  if (!shouldResetWeekly && !shouldResetMonthly) {
    // Ensure keys are initialized even if missing from older state
    if (!state.lastWeeklyResetKey || !state.lastMonthlyResetKey) {
      return {
        nextState: {
          ...state,
          lastWeeklyResetKey: state.lastWeeklyResetKey || currentWeekKey,
          lastMonthlyResetKey: state.lastMonthlyResetKey || currentMonthKey,
        },
        resetCycles: [],
      };
    }
    return { nextState: state, resetCycles: [] };
  }

  const resetCycles: CycleType[] = [];
  if (shouldResetWeekly) resetCycles.push("mingguan");
  if (shouldResetMonthly) resetCycles.push("bulanan");

  const updatedTasks = state.tasks.map((task) => {
    if (
      (shouldResetWeekly && task.cycle === "mingguan") ||
      (shouldResetMonthly && task.cycle === "bulanan")
    ) {
      return {
        ...task,
        checklist: task.checklist.map((item) => ({ ...item, completed: false })),
        updatedAt: now.toISOString(),
      };
    }
    return task;
  });

  return {
    nextState: {
      ...state,
      tasks: updatedTasks,
      lastWeeklyResetKey: currentWeekKey,
      lastMonthlyResetKey: currentMonthKey,
    },
    resetCycles,
  };
}

export function getNextMondayLabel(now = new Date()): string {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const day = d.getDay();
  const daysUntilNextMonday = day === 0 ? 1 : 8 - day;
  d.setDate(d.getDate() + daysUntilNextMonday);
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "short",
  }).format(d);
}

export function getNextFirstOfMonthLabel(now = new Date()): string {
  const d = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
}

/**
 * Converts a YYYY-MM-DD local date string into the Monday YYYY-MM-DD weekKey of that week.
 */
export function getWeekKeyFromDateString(dateStr: string): string {
  const parts = dateStr.split("-").map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) {
    return getCurrentWeekKey();
  }
  const [year, month, day] = parts;
  return getCurrentWeekKey(new Date(year, month - 1, day));
}

/**
 * Formats a Monday weekKey (YYYY-MM-DD) into a readable Indonesian range, e.g.:
 * "7–13 Des 2026" or "30 Nov – 6 Des 2026".
 */
export function formatWeekRangeLabel(weekKey: string): string {
  const parts = weekKey.split("-").map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) {
    return weekKey;
  }
  const [year, month, day] = parts;
  const start = new Date(year, month - 1, day);
  const end = new Date(year, month - 1, day + 6);

  const shortMonth = (d: Date) =>
    new Intl.DateTimeFormat("id-ID", { month: "short" }).format(d);

  if (start.getMonth() === end.getMonth() && start.getFullYear() === end.getFullYear()) {
    return `${start.getDate()}–${end.getDate()} ${shortMonth(end)} ${end.getFullYear()}`;
  }
  if (start.getFullYear() === end.getFullYear()) {
    return `${start.getDate()} ${shortMonth(start)} – ${end.getDate()} ${shortMonth(end)} ${end.getFullYear()}`;
  }
  return `${start.getDate()} ${shortMonth(start)} ${start.getFullYear()} – ${end.getDate()} ${shortMonth(end)} ${end.getFullYear()}`;
}

/**
 * Returns the weekKey offset by N weeks from the given date (e.g. -1 for last week).
 */
export function getOffsetWeekKey(weekOffset: number, baseDate = new Date()): string {
  const d = new Date(
    baseDate.getFullYear(),
    baseDate.getMonth(),
    baseDate.getDate() + weekOffset * 7
  );
  return getCurrentWeekKey(d);
}
