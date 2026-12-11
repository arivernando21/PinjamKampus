BEGIN;
CREATE OR REPLACE FUNCTION public.confirm_borrowing_return(p_borrowing_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_user_id uuid := auth.uid();
    v_borrowing public.borrowings%ROWTYPE;
    v_item public.items%ROWTYPE;
BEGIN
    IF v_user_id IS NULL OR NOT public.is_verified_student() THEN
        RAISE EXCEPTION 'Mahasiswa terverifikasi diperlukan.';
    END IF;
    SELECT * INTO v_borrowing FROM public.borrowings
    WHERE id = p_borrowing_id;
    IF NOT FOUND OR v_borrowing.owner_id IS DISTINCT FROM v_user_id THEN
        RAISE EXCEPTION 'Transaksi tidak ditemukan atau Anda bukan pemilik.';
    END IF;
    SELECT * INTO v_item FROM public.items
    WHERE id = v_borrowing.item_id FOR UPDATE;
    IF NOT FOUND THEN RAISE EXCEPTION 'Barang tidak ditemukan.'; END IF;
    SELECT * INTO v_borrowing FROM public.borrowings
    WHERE id = p_borrowing_id FOR UPDATE;
    IF NOT FOUND OR v_borrowing.owner_id IS DISTINCT FROM v_user_id THEN
        RAISE EXCEPTION 'Akses transaksi ditolak.';
    END IF;
    IF v_borrowing.status IS DISTINCT FROM 'return_requested' THEN
        RAISE EXCEPTION 'Status transaksi tidak mengizinkan tindakan ini.';
    END IF;
    IF v_item.id IS DISTINCT FROM v_borrowing.item_id
       OR v_item.owner_id IS DISTINCT FROM v_borrowing.owner_id
       OR v_item.status IS DISTINCT FROM 'borrowed' THEN
        RAISE EXCEPTION 'Status atau kepemilikan barang tidak sesuai.';
    END IF;
    UPDATE public.borrowings
    SET status = 'completed', completed_at = now(), updated_at = now()
    WHERE id = p_borrowing_id;
    UPDATE public.items SET status = 'available', updated_at = now()
    WHERE id = v_item.id;
END;
$$;
REVOKE ALL ON FUNCTION public.confirm_borrowing_return(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.confirm_borrowing_return(uuid) TO authenticated;
NOTIFY pgrst, 'reload schema';
COMMIT;
