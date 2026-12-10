export type CycleType = "mingguan" | "bulanan" | "tahunan";
export type DashboardTab = CycleType | "antar_surat" | "catatan_prompt";

export interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
}

export interface QuickLink {
  id: string;
  label: string;
  url: string;
}

export interface Task {
  id: string;
  title: string;
  cycle: CycleType;
  dueLabel: string;
  picContact: string;
  sopNotes: string;
  checklist: ChecklistItem[];
  quickLinks: QuickLink[];
  createdAt: string;
  updatedAt: string;
}

export interface ScratchpadItem {
  id: string;
  text: string;
  createdAt: string;
}

export interface DeliveryLetter {
  id: string;
  recipientName: string;
  letterTitle: string;
  getsRenungan?: boolean;
}

export interface DeliveryPacket {
  id: string;
  address: string;
  areaZone: string;
  distanceKm: number | null;
  lat?: number | null;
  lng?: number | null;
  specialNote?: string;
  phone: string;
  letters: DeliveryLetter[];
  packed: boolean;
  delivered: boolean;
  deliveredNote: string;
  createdAt: string;
  updatedAt: string;
}

export interface PromptNote {
  id: string;
  title: string;
  weekKey: string;
  weekTheme: string;
  promptText: string;
  negativePrompt: string;
  styleTag: string;
  generated: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AppState {
  tasks: Task[];
  activeFocusTaskId: string | null;
  scratchpadText: string;
  scratchpadItems: ScratchpadItem[];
  deliveryPackets: DeliveryPacket[];
  deliverySopNote: string;
  promptNotes: PromptNote[];
  lastWeeklyResetKey: string;
  lastMonthlyResetKey: string;
}
