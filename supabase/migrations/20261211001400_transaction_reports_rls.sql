
BEGIN;

CREATE POLICY
    "Reporters can view own transaction reports"
ON public.transaction_reports
FOR SELECT
TO authenticated
USING (
    public.is_verified_student()
    AND reporter_id = auth.uid()
);

COMMIT;
