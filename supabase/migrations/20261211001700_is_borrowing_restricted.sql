
BEGIN;

CREATE OR REPLACE FUNCTION
    public.is_borrowing_restricted(
        p_user_id UUID
    )
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.account_restrictions AS r
        WHERE r.user_id = p_user_id
        AND r.revoked_at IS NULL
        AND r.starts_at <= now()
        AND (
            r.ends_at IS NULL
            OR r.ends_at > now()
        )
    );
$$;

REVOKE ALL ON FUNCTION
    public.is_borrowing_restricted(UUID)
FROM PUBLIC, anon, authenticated;

COMMIT;
