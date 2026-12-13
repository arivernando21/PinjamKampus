import { supabase } from "../lib/supabase";
import { MAX_REVIEW_LENGTH, type BorrowingReview, type CreateReviewInput } from "../types/review";
async function getVerifiedUserId() {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user?.email_confirmed_at) throw new Error("Sesi tidak valid atau email belum terverifikasi.");
  const { data: verified, error: e } = await supabase.rpc("is_verified_student");
  if (e || verified !== true) throw new Error("Akses khusus mahasiswa terverifikasi.");
  return data.user.id;
}
async function getMyReview(borrowingId: string): Promise<BorrowingReview | null> {
  const userId = await getVerifiedUserId();
  const { data, error } = await supabase.from("borrowing_reviews").select("*").eq("borrowing_id", borrowingId).eq("reviewer_id", userId).maybeSingle();
  if (error) throw new Error(error.message);
  return data as BorrowingReview | null;
}
async function submitReview(input: CreateReviewInput): Promise<string> {
  await getVerifiedUserId();
  const comment = input.comment?.trim() || null;
  if (!Number.isInteger(input.rating) || input.rating < 1 || input.rating > 5) throw new Error("Pilih rating 1–5.");
  if (comment && Array.from(comment).length > MAX_REVIEW_LENGTH) throw new Error("Komentar maksimal 500 karakter.");
  const { data, error } = await supabase.rpc("submit_borrowing_review", {p_borrowing_id: input.borrowing_id, p_rating: input.rating, p_comment: comment});
  if (error) throw new Error(error.message);
  if (typeof data !== "string") throw new Error("ID ulasan tidak valid.");
  return data;
}
export const reviewService = { getMyReview, submitReview };
