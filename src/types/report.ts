
export const REPORT_CATEGORIES = [
  "not_returned",
  "damaged",
  "lost",
  "misconduct",
  "other",
] as const;

export type ReportCategory =
  (typeof REPORT_CATEGORIES)[number];

export type ReportStatus =
  | "pending"
  | "under_review"
  | "resolved"
  | "dismissed";

export interface TransactionReport {
  id: string;
  borrowing_id: string;
  reporter_id: string;
  reported_user_id: string;
  category: ReportCategory;
  description: string;
  status: ReportStatus;
  resolution_note: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateReportInput {
  borrowing_id: string;
  category: ReportCategory;
  description: string;
}

export const REPORT_CATEGORY_LABELS:
  Record<ReportCategory, string> = {
    not_returned: "Barang tidak dikembalikan",
    damaged: "Barang rusak",
    lost: "Barang hilang",
    misconduct: "Perilaku tidak pantas",
    other: "Masalah lainnya",
  };

export const REPORT_STATUS_LABELS:
  Record<ReportStatus, string> = {
    pending: "Menunggu pemeriksaan",
    under_review: "Sedang diperiksa",
    resolved: "Diselesaikan",
    dismissed: "Ditolak",
  };

export const MIN_REPORT_LENGTH = 20;
export const MAX_REPORT_LENGTH = 1000;