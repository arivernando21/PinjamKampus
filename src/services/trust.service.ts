import { supabase } from "../lib/supabase";
import type { BorrowingRestriction, UserReputation } from "../types/trust";
async function getMyBorrowingRestriction(): Promise<BorrowingRestriction> {
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) throw new Error("Anda harus login terlebih dahulu.");
  const { data, error } = await supabase.rpc("get_my_borrowing_restriction");
  if (error) throw new Error(error.message);
  if (!Array.isArray(data) || data.length !== 1 || typeof data[0].is_restricted !== "boolean") throw new Error("Status keamanan akun tidak valid.");
  return data[0] as BorrowingRestriction;
}
async function getUserReputation(userId: string): Promise<UserReputation> {
  const { data, error } = await supabase.rpc("get_user_reputation", {p_user_id: userId});
  if (error) throw new Error(error.message);
  if (!Array.isArray(data) || data.length !== 1 || data[0].user_id !== userId) throw new Error("Profil reputasi tidak tersedia.");
  const r = data[0];
  const count = (v: unknown) => { const n = Number(v); if (v == null || !Number.isSafeInteger(n) || n < 0) throw new Error("Data reputasi tidak valid."); return n; };
  const average = r.average_rating === null ? null : Number(r.average_rating);
  if (average !== null && (!Number.isFinite(average) || average < 1 || average > 5)) throw new Error("Rating tidak valid.");
  return {user_id: userId, average_rating: average, total_reviews: count(r.total_reviews), completed_transactions: count(r.completed_transactions), completed_as_borrower: count(r.completed_as_borrower), completed_as_owner: count(r.completed_as_owner)};
}
async function getMyReputation() {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) throw new Error("Sesi tidak valid.");
  return getUserReputation(data.user.id);
}
export const trustService = { getMyBorrowingRestriction, getUserReputation, getMyReputation };
