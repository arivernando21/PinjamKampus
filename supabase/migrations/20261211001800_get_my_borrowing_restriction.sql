
BEGIN;

CREATE OR REPLACE FUNCTION
    public.get_my_borrowing_restriction()
RETURNS TABLE (
    is_restricted BOOLEAN,
    reason TEXT,
    starts_at TIMESTAMPTZ,
    ends_at TIMESTAMPTZ
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_user_id UUID := auth.uid();
BEGIN
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION
            'Anda harus login terlebih dahulu.';
    END IF;

    IF NOT public.is_verified_student() THEN
        RAISE EXCEPTION
            'Akun mahasiswa belum terverifikasi.';
    END IF;

    RETURN QUERY
    SELECT
        TRUE,
        r.reason,
        r.starts_at,
        r.ends_at
    FROM public.account_restrictions AS r
    WHERE r.user_id = v_user_id
    AND r.revoked_at IS NULL
    AND r.starts_at <= now()
    AND (
        r.ends_at IS NULL
        OR r.ends_at > now()
    )
    ORDER BY
        r.ends_at DESC NULLS FIRST,
        r.starts_at DESC,
        r.id DESC
    LIMIT 1;

    IF NOT FOUND THEN
        RETURN QUERY
        SELECT
            FALSE,
            NULL::TEXT,
            NULL::TIMESTAMPTZ,
            NULL::TIMESTAMPTZ;
    END IF;
END;
$$;

REVOKE ALL ON FUNCTION
    public.get_my_borrowing_restriction()
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION
    public.get_my_borrowing_restriction()
TO authenticated;

NOTIFY pgrst, 'reload schema';

COMMIT;
