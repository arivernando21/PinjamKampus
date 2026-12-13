
BEGIN;

CREATE OR REPLACE FUNCTION
    public.enforce_borrowing_restriction()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    IF public.is_borrowing_restricted(
        NEW.borrower_id
    ) THEN
        RAISE EXCEPTION
            'Akun Anda sedang dibatasi dan tidak dapat mengajukan peminjaman baru.';
    END IF;

    RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION
    public.enforce_borrowing_restriction()
FROM PUBLIC, anon, authenticated;

CREATE TRIGGER check_borrowing_account_restriction
BEFORE INSERT
ON public.borrowings
FOR EACH ROW
EXECUTE FUNCTION
    public.enforce_borrowing_restriction();

COMMIT;
