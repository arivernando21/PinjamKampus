
BEGIN;

CREATE OR REPLACE FUNCTION
    public.get_user_reputation(
        p_user_id UUID
    )
RETURNS TABLE (
    user_id UUID,
    average_rating NUMERIC,
    total_reviews BIGINT,
    completed_transactions BIGINT,
    completed_as_borrower BIGINT,
    completed_as_owner BIGINT
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    -- 1. Authentication
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION
            'Anda harus login terlebih dahulu.';
    END IF;

    -- 2. Verify requesting student
    IF NOT public.is_verified_student() THEN
        RAISE EXCEPTION
            'Akun mahasiswa belum terverifikasi.';
    END IF;

    -- 3. Verify target student
    IF p_user_id IS NULL
        OR NOT EXISTS (
            SELECT 1
            FROM public.student_verifications AS sv
            WHERE sv.user_id = p_user_id
            AND sv.status = 'verified'
        )
    THEN
        RAISE EXCEPTION
            'Profil reputasi tidak tersedia.';
    END IF;

    -- 4. Calculate reputation
    RETURN QUERY
    SELECT
        p_user_id,

        (
            SELECT round(
                avg(r.rating),
                1
            )
            FROM public.borrowing_reviews AS r
            WHERE r.reviewee_id = p_user_id
        ),

        (
            SELECT count(*)
            FROM public.borrowing_reviews AS r
            WHERE r.reviewee_id = p_user_id
        ),

        (
            SELECT count(*)
            FROM public.borrowings AS b
            WHERE b.status = 'completed'
            AND (
                b.borrower_id = p_user_id
                OR b.owner_id = p_user_id
            )
        ),

        (
            SELECT count(*)
            FROM public.borrowings AS b
            WHERE b.status = 'completed'
            AND b.borrower_id = p_user_id
        ),

        (
            SELECT count(*)
            FROM public.borrowings AS b
            WHERE b.status = 'completed'
            AND b.owner_id = p_user_id
        );
END;
$$;

REVOKE ALL ON FUNCTION
    public.get_user_reputation(UUID)
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION
    public.get_user_reputation(UUID)
TO authenticated;

NOTIFY pgrst, 'reload schema';

COMMIT;
