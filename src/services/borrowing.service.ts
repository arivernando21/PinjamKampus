import { supabase } from "../lib/supabase";

import type {
  BorrowingAgreement,
  BorrowingWithItem,
  CreateBorrowingInput,
} from "../types/borrowing";

const BORROWING_SELECT = `
  *,
  item:items!borrowings_item_id_fkey(*)
`;

async function getVerifiedUserId(): Promise<string> {
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) {
    throw new Error("Sesi tidak valid. Silakan masuk kembali.");
  }

  if (!data.user.email_confirmed_at) {
    throw new Error("Email belum terverifikasi.");
  }

  const { data: verified, error: verificationError } = await supabase.rpc(
    "is_verified_student",
  );

  if (verificationError || verified !== true) {
    throw new Error("Akses khusus mahasiswa terverifikasi.");
  }

  return data.user.id;
}

async function getAgreement(): Promise<BorrowingAgreement> {
  await getVerifiedUserId();

  const { data, error } = await supabase.rpc("get_borrowing_agreement");

  if (error || !data?.length) {
    throw new Error("Gagal mengambil perjanjian peminjaman.");
  }

  return data[0] as BorrowingAgreement;
}

async function createRequest(input: CreateBorrowingInput): Promise<string> {
  await getVerifiedUserId();

  if (!input.agreement_accepted) {
    throw new Error("Perjanjian peminjaman wajib disetujui.");
  }

  const { data, error } = await supabase.rpc("create_borrowing_request", {
    p_item_id: input.item_id,
    p_start_date: input.start_date,
    p_due_date: input.due_date,
    p_purpose: input.purpose.trim(),
    p_agreement_accepted: input.agreement_accepted,
    p_agreement_version: input.agreement_version,
  });

  if (error) {
    throw new Error(error.message);
  }

  if (typeof data !== "string") {
    throw new Error("ID transaksi tidak ditemukan.");
  }

  return data;
}

async function getMyBorrowings(): Promise<BorrowingWithItem[]> {
  const userId = await getVerifiedUserId();

  const { data, error } = await supabase
    .from("borrowings")
    .select(BORROWING_SELECT)
    .eq("borrower_id", userId)
    .order("created_at", {
      ascending: false,
    });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as unknown as BorrowingWithItem[];
}

async function getIncomingRequests(): Promise<BorrowingWithItem[]> {
  const userId = await getVerifiedUserId();

  const { data, error } = await supabase
    .from("borrowings")
    .select(BORROWING_SELECT)
    .eq("owner_id", userId)
    .order("created_at", {
      ascending: false,
    });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as unknown as BorrowingWithItem[];
}

async function getBorrowingById(
  borrowingId: string,
): Promise<BorrowingWithItem> {
  await getVerifiedUserId();

  const { data, error } = await supabase
    .from("borrowings")
    .select(BORROWING_SELECT)
    .eq("id", borrowingId)
    .single();

  if (error) {
    throw new Error("Transaksi tidak ditemukan atau tidak dapat diakses.");
  }

  return data as unknown as BorrowingWithItem;
}

async function approveRequest(borrowingId: string): Promise<void> {
  await getVerifiedUserId();

  const { error } = await supabase.rpc("approve_borrowing_request", {
    p_borrowing_id: borrowingId,
  });

  if (error) {
    throw new Error(error.message);
  }
}

async function rejectRequest(
  borrowingId: string,
  reason: string,
): Promise<void> {
  await getVerifiedUserId();

  const { error } = await supabase.rpc("reject_borrowing_request", {
    p_borrowing_id: borrowingId,
    p_reason: reason.trim(),
  });

  if (error) {
    throw new Error(error.message);
  }
}

async function cancelRequest(borrowingId: string): Promise<void> {
  await getVerifiedUserId();

  const { error } = await supabase.rpc("cancel_borrowing_request", {
    p_borrowing_id: borrowingId,
  });

  if (error) {
    throw new Error(error.message);
  }
}

async function confirmPickup(borrowingId: string): Promise<void> {
  await getVerifiedUserId();

  const { error } = await supabase.rpc("confirm_borrowing_pickup", {
    p_borrowing_id: borrowingId,
  });

  if (error) {
    throw new Error(error.message);
  }
}

async function requestReturn(borrowingId: string): Promise<void> {
  await getVerifiedUserId();

  const { error } = await supabase.rpc("request_borrowing_return", {
    p_borrowing_id: borrowingId,
  });

  if (error) {
    throw new Error(error.message);
  }
}

async function confirmReturn(borrowingId: string): Promise<void> {
  await getVerifiedUserId();

  const { error } = await supabase.rpc("confirm_borrowing_return", {
    p_borrowing_id: borrowingId,
  });

  if (error) {
    throw new Error(error.message);
  }
}

export const borrowingService = {
  getAgreement,
  createRequest,
  getMyBorrowings,
  getIncomingRequests,
  getBorrowingById,
  approveRequest,
  rejectRequest,
  cancelRequest,
  confirmPickup,
  requestReturn,
  confirmReturn,
};
