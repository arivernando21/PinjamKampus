
BEGIN;

CREATE OR REPLACE FUNCTION
    public.submit_borrowing_review(
        p_borrowing_id UUID,
        p_rating INTEGER,
        p_comment TEXT DEFAULT NULL
    )
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_user_id UUID := auth.uid();

    v_borrowing public.borrowings%ROWTYPE;

    v_reviewee_id UUID;

    v_review_id UUID;

    v_comment TEXT;
BEGIN
    -- 1. Authentication
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION
            'Anda harus login terlebih dahulu.';
    END IF;

    -- 2. Student verification
    IF NOT public.is_verified_student() THEN
        RAISE EXCEPTION
            'Akun mahasiswa belum terverifikasi.';
    END IF;

    -- 3. Rating validation
    IF p_rating IS NULL
        OR p_rating NOT BETWEEN 1 AND 5
    THEN
        RAISE EXCEPTION
            'Rating harus berada antara 1 dan 5.';
    END IF;

    -- 4. Comment validation
    v_comment := NULLIF(
        trim(p_comment),
        ''
    );

    IF v_comment IS NOT NULL
        AND char_length(v_comment) > 500
    THEN
        RAISE EXCEPTION
            'Komentar maksimal 500 karakter.';
    END IF;

    -- 5. Find transaction
    SELECT *
    INTO v_borrowing
    FROM public.borrowings
    WHERE id = p_borrowing_id
    AND (
        borrower_id = v_user_id
        OR owner_id = v_user_id
    )
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION
            'Transaksi tidak ditemukan atau akses ditolak.';
    END IF;

    -- 6. Completed transaction validation
    IF v_borrowing.status <> 'completed'
        OR v_borrowing.completed_at IS NULL
    THEN
        RAISE EXCEPTION
            'Ulasan hanya dapat diberikan setelah transaksi selesai.';
    END IF;

    -- 7. Determine review recipient
    IF v_borrowing.borrower_id = v_user_id THEN
        v_reviewee_id := v_borrowing.owner_id;

    ELSIF v_borrowing.owner_id = v_user_id THEN
        v_reviewee_id := v_borrowing.borrower_id;

    ELSE
        RAISE EXCEPTION
            'Anda bukan peserta transaksi ini.';
    END IF;

    -- 8. Prevent self-review
    IF v_reviewee_id = v_user_id THEN
        RAISE EXCEPTION
            'Anda tidak dapat menilai diri sendiri.';
    END IF;

    -- 9. Prevent duplicate reviews
    IF EXISTS (
        SELECT 1
        FROM public.borrowing_reviews
        WHERE borrowing_id = p_borrowing_id
        AND reviewer_id = v_user_id
    ) THEN
        RAISE EXCEPTION
            'Anda sudah memberikan ulasan untuk transaksi ini.';
    END IF;

    -- 10. Insert review
    INSERT INTO public.borrowing_reviews (
        borrowing_id,
        reviewer_id,
        reviewee_id,
        rating,
        comment
    )
    VALUES (
        p_borrowing_id,
        v_user_id,
        v_reviewee_id,
        p_rating,
        v_comment
    )
    RETURNING id INTO v_review_id;

    RETURN v_review_id;
END;
$$;

REVOKE ALL ON FUNCTION
    public.submit_borrowing_review(
        UUID,
        INTEGER,
        TEXT
    )
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION
    public.submit_borrowing_review(
        UUID,
        INTEGER,
        TEXT
    )
TO authenticated;

NOTIFY pgrst, 'reload schema';

COMMIT;
