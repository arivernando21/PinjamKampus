
import type { Item } from "./item";

export type BorrowingStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "cancelled"
  | "active"
  | "return_requested"
  | "completed";

export type BorrowingAgreement = {
  version: string;
  terms: string;
};

export type CreateBorrowingInput = {
  item_id: string;
  start_date: string;
  due_date: string;
  purpose: string;
  agreement_accepted: boolean;
  agreement_version: string;
};

export type Borrowing = {
  id: string;
  item_id: string;
  borrower_id: string;
  owner_id: string;

  start_date: string;
  due_date: string;
  purpose: string;

  status: BorrowingStatus;

  agreement_version: string;
  agreement_text: string;
  agreement_accepted_at: string;

  approved_at: string | null;
  rejected_at: string | null;
  cancelled_at: string | null;
  picked_up_at: string | null;
  return_requested_at: string | null;
  completed_at: string | null;

  rejection_reason: string | null;

  created_at: string;
  updated_at: string;
};

export type BorrowingWithItem = Borrowing & {
  item: Item | null;
};

export type BorrowingRole =
  | "borrower"
  | "owner";

export const BORROWING_STATUS_LABELS:
  Record<BorrowingStatus, string> = {
    pending: "Menunggu persetujuan",
    approved: "Disetujui",
    rejected: "Ditolak",
    cancelled: "Dibatalkan",
    active: "Sedang dipinjam",
    return_requested: "Menunggu pengembalian",
    completed: "Selesai",
  };

export const MAX_BORROWING_DAYS = 14;
