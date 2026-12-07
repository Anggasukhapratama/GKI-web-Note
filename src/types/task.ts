export type CycleType = "mingguan" | "bulanan" | "tahunan";
export type DashboardTab = CycleType | "antar_surat";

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
}

export interface DeliveryPacket {
  id: string;
  address: string;
  areaZone: string;
  distanceKm: number | null;
  phone: string;
  letters: DeliveryLetter[];
  packed: boolean;
  delivered: boolean;
  deliveredNote: string;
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
  lastWeeklyResetKey: string;
  lastMonthlyResetKey: string;
}
