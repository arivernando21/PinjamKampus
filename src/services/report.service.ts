
import { supabase } from "../lib/supabase";

import {
  CreateReportInput,
  TransactionReport,
  REPORT_CATEGORIES,
  MIN_REPORT_LENGTH,
  MAX_REPORT_LENGTH,
} from "../types/report";

async function getVerifiedUserId(): Promise<string> {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new Error("Anda harus login terlebih dahulu.");
  }

  if (!user.email_confirmed_at) {
    throw new Error("Email belum terverifikasi.");
  }

  const { data, error: verificationError } =
    await supabase.rpc("is_verified_student");

  if (verificationError) {
    throw new Error(verificationError.message);
  }

  if (data !== true) {
    throw new Error("Akun mahasiswa belum terverifikasi.");
  }

  return user.id;
}

async function submitReport(
  input: CreateReportInput,
): Promise<string> {
  await getVerifiedUserId();

  const description = input.description.trim();

  if (!REPORT_CATEGORIES.includes(input.category)) {
    throw new Error("Kategori laporan tidak valid.");
  }

  if (
    description.length < MIN_REPORT_LENGTH ||
    description.length > MAX_REPORT_LENGTH
  ) {
    throw new Error(
      "Deskripsi laporan harus 20 sampai 1000 karakter.",
    );
  }

  const { data, error } = await supabase.rpc(
    "submit_transaction_report",
    {
      p_borrowing_id: input.borrowing_id,
      p_category: input.category,
      p_description: description,
    },
  );

  if (error) {
    throw new Error(error.message);
  }

  if (typeof data !== "string") {
    throw new Error("ID laporan tidak valid.");
  }

  return data;
}

async function getMyReports(): Promise<TransactionReport[]> {
  const userId = await getVerifiedUserId();

  const { data, error } = await supabase
    .from("transaction_reports")
    .select("*")
    .eq("reporter_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as TransactionReport[];
}

async function getReportsByBorrowing(
  borrowingId: string,
): Promise<TransactionReport[]> {
  const userId = await getVerifiedUserId();

  const { data, error } = await supabase
    .from("transaction_reports")
    .select("*")
    .eq("borrowing_id", borrowingId)
    .eq("reporter_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as TransactionReport[];
}

async function getReportById(
  reportId: string,
): Promise<TransactionReport> {
  const userId = await getVerifiedUserId();

  const { data, error } = await supabase
    .from("transaction_reports")
    .select("*")
    .eq("id", reportId)
    .eq("reporter_id", userId)
    .single();

  if (error || !data) {
    throw new Error(
      "Laporan tidak ditemukan atau akses ditolak.",
    );
  }

  return data as TransactionReport;
}

export const reportService = {
  submitReport,
  getMyReports,
  getReportsByBorrowing,
  getReportById,
};