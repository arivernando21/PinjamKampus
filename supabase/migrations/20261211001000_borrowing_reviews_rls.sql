
BEGIN;

CREATE POLICY
    "Review participants can view own reviews"
ON public.borrowing_reviews
FOR SELECT
TO authenticated
USING (
    public.is_verified_student()
    AND (
        reviewer_id = auth.uid()
        OR reviewee_id = auth.uid()
    )
);

COMMIT;
