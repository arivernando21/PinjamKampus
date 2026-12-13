
BEGIN;

CREATE OR REPLACE FUNCTION
    public.submit_transaction_report(
        p_borrowing_id UUID,
        p_category TEXT,
        p_description TEXT
    )
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_user_id UUID := auth.uid();

    v_borrowing public.borrowings%ROWTYPE;

    v_reported_user_id UUID;

    v_report_id UUID;

    v_category TEXT;

    v_description TEXT;

    v_today DATE :=
        (now() AT TIME ZONE 'Asia/Jakarta')::DATE;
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

    -- 3. Normalize input
    v_category := trim(p_category);
    v_description := trim(p_description);

    -- 4. Category validation
    IF v_category IS NULL
        OR v_category NOT IN (
            'not_returned',
            'damaged',
            'lost',
            'misconduct',
            'other'
        )
    THEN
        RAISE EXCEPTION
            'Kategori laporan tidak valid.';
    END IF;

    -- 5. Description validation
    IF v_description IS NULL
        OR char_length(v_description)
            NOT BETWEEN 20 AND 1000
    THEN
        RAISE EXCEPTION
            'Deskripsi laporan harus 20 sampai 1000 karakter.';
    END IF;

    -- 6. Find related transaction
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

    -- 7. Transaction status validation
    IF v_borrowing.status NOT IN (
        'approved',
        'active',
        'return_requested',
        'completed'
    ) THEN
        RAISE EXCEPTION
            'Status transaksi tidak mengizinkan pelaporan.';
    END IF;

    -- 8. Special validation for physical item issues
    IF v_category IN ('damaged', 'lost')
        AND v_borrowing.picked_up_at IS NULL
    THEN
        RAISE EXCEPTION
            'Laporan kondisi barang hanya tersedia setelah pengambilan.';
    END IF;

    -- 9. Special validation for overdue returns
    IF v_category = 'not_returned' THEN

        IF v_borrowing.owner_id <> v_user_id THEN
            RAISE EXCEPTION
                'Hanya pemilik yang dapat melaporkan barang tidak dikembalikan.';
        END IF;

        IF v_borrowing.status NOT IN (
            'active',
            'return_requested'
        ) THEN
            RAISE EXCEPTION
                'Transaksi tidak memenuhi syarat laporan pengembalian.';
        END IF;

        IF v_today <= v_borrowing.due_date THEN
            RAISE EXCEPTION
                'Barang belum melewati tanggal jatuh tempo.';
        END IF;

    END IF;

    -- 10. Determine reported user automatically
    IF v_borrowing.borrower_id = v_user_id THEN
        v_reported_user_id :=
            v_borrowing.owner_id;
    ELSE
        v_reported_user_id :=
            v_borrowing.borrower_id;
    END IF;

    -- 11. Prevent self-report
    IF v_reported_user_id = v_user_id THEN
        RAISE EXCEPTION
            'Anda tidak dapat melaporkan diri sendiri.';
    END IF;

    -- 12. Prevent duplicate open reports
    IF EXISTS (
        SELECT 1
        FROM public.transaction_reports
        WHERE borrowing_id = p_borrowing_id
        AND reporter_id = v_user_id
        AND status IN (
            'pending',
            'under_review'
        )
    ) THEN
        RAISE EXCEPTION
            'Anda masih memiliki laporan terbuka untuk transaksi ini.';
    END IF;

    -- 13. Create report
    INSERT INTO public.transaction_reports (
        borrowing_id,
        reporter_id,
        reported_user_id,
        category,
        description,
        status
    )
    VALUES (
        p_borrowing_id,
        v_user_id,
        v_reported_user_id,
        v_category,
        v_description,
        'pending'
    )
    RETURNING id INTO v_report_id;

    RETURN v_report_id;
END;
$$;

REVOKE ALL ON FUNCTION
    public.submit_transaction_report(
        UUID,
        TEXT,
        TEXT
    )
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION
    public.submit_transaction_report(
        UUID,
        TEXT,
        TEXT
    )
TO authenticated;

NOTIFY pgrst, 'reload schema';

COMMIT;
