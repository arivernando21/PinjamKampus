export interface BorrowingReview {
  id: string; borrowing_id: string; reviewer_id: string; reviewee_id: string;
  rating: number; comment: string | null; created_at: string;
}
export interface CreateReviewInput { borrowing_id: string; rating: number; comment?: string | null; }
export const MAX_REVIEW_LENGTH = 500;
