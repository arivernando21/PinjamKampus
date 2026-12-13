export interface BorrowingRestriction {
  is_restricted: boolean; reason: string | null; starts_at: string | null; ends_at: string | null;
}
export interface UserReputation {
  user_id: string; average_rating: number | null; total_reviews: number;
  completed_transactions: number; completed_as_borrower: number; completed_as_owner: number;
}
