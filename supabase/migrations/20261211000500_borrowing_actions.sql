    BEGIN;
    CREATE OR REPLACE FUNCTION public.approve_borrowing_request(p_borrowing_id uuid) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
    DECLARE
    v_user_id uuid := auth.uid();
    v_today date := (now() AT TIME ZONE 'Asia/Jakarta')::date;
    v_b public.borrowings%ROWTYPE; v_item public.items%ROWTYPE;
    BEGIN
    IF v_user_id IS NULL THEN RAISE EXCEPTION 'Silakan masuk terlebih dahulu.'; END IF;
    IF NOT public.is_verified_student() THEN RAISE EXCEPTION 'Akses khusus mahasiswa terverifikasi.'; END IF;
    SELECT * INTO v_b FROM public.borrowings WHERE id=p_borrowing_id;
    IF NOT FOUND OR v_b.owner_id IS DISTINCT FROM v_user_id THEN RAISE EXCEPTION 'Tidak berhak melakukan tindakan ini.'; END IF;
    SELECT * INTO v_item FROM public.items WHERE id=v_b.item_id FOR UPDATE;
    IF NOT FOUND THEN RAISE EXCEPTION 'Barang tidak ditemukan.'; END IF;
    SELECT * INTO v_b FROM public.borrowings WHERE id=p_borrowing_id FOR UPDATE;
    IF NOT FOUND OR v_b.owner_id IS DISTINCT FROM v_user_id THEN RAISE EXCEPTION 'Transaksi tidak ditemukan atau akses ditolak.'; END IF;
    IF v_b.status <> 'pending' OR v_item.status <> 'available' OR v_item.owner_id <> v_user_id THEN RAISE EXCEPTION 'Permintaan tidak dapat disetujui.'; END IF;
    IF v_b.start_date < v_today THEN RAISE EXCEPTION 'Tanggal mulai sudah lewat.'; END IF;
    IF NOT EXISTS (SELECT 1 FROM public.student_verifications WHERE user_id=v_b.borrower_id AND status='verified') THEN RAISE EXCEPTION 'Peminjam belum terverifikasi.'; END IF;
    UPDATE public.borrowings SET status='approved',approved_at=now(),updated_at=now() WHERE id=v_b.id;
    UPDATE public.items SET status='unavailable',updated_at=now() WHERE id=v_item.id;
    UPDATE public.borrowings SET status='rejected',rejection_reason='Barang telah dipesan oleh peminjam lain.',rejected_at=now(),updated_at=now() WHERE item_id=v_item.id AND status='pending' AND id<>v_b.id;
    END;
    $$;
    REVOKE ALL ON FUNCTION public.approve_borrowing_request(uuid) FROM PUBLIC, anon, authenticated;
    GRANT EXECUTE ON FUNCTION public.approve_borrowing_request(uuid) TO authenticated;
    CREATE OR REPLACE FUNCTION public.reject_borrowing_request(p_borrowing_id uuid,p_reason text) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
    DECLARE v_user_id uuid := auth.uid();
    BEGIN
    IF v_user_id IS NULL THEN RAISE EXCEPTION 'Silakan masuk terlebih dahulu.'; END IF;
    IF NOT public.is_verified_student() THEN RAISE EXCEPTION 'Akses khusus mahasiswa terverifikasi.'; END IF;
    IF p_reason IS NULL OR char_length(trim(p_reason)) NOT BETWEEN 3 AND 300 THEN RAISE EXCEPTION 'Alasan penolakan harus 3-300 karakter.'; END IF;
    UPDATE public.borrowings SET status='rejected',rejection_reason=trim(p_reason),rejected_at=now(),updated_at=now() WHERE id=p_borrowing_id AND owner_id=v_user_id AND status='pending';
    IF NOT FOUND THEN RAISE EXCEPTION 'Permintaan tidak dapat ditolak.'; END IF;
    END;
    $$;
    REVOKE ALL ON FUNCTION public.reject_borrowing_request(uuid,text) FROM PUBLIC, anon, authenticated;
    GRANT EXECUTE ON FUNCTION public.reject_borrowing_request(uuid,text) TO authenticated;
    CREATE OR REPLACE FUNCTION public.cancel_borrowing_request(p_borrowing_id uuid) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
    DECLARE v_user_id uuid := auth.uid();
    BEGIN
    IF v_user_id IS NULL THEN RAISE EXCEPTION 'Silakan masuk terlebih dahulu.'; END IF;
    IF NOT public.is_verified_student() THEN RAISE EXCEPTION 'Akses khusus mahasiswa terverifikasi.'; END IF;
    UPDATE public.borrowings SET status='cancelled',cancelled_at=now(),updated_at=now() WHERE id=p_borrowing_id AND borrower_id=v_user_id AND status='pending';
    IF NOT FOUND THEN RAISE EXCEPTION 'Permintaan tidak dapat dibatalkan.'; END IF;
    END;
    $$;
    REVOKE ALL ON FUNCTION public.cancel_borrowing_request(uuid) FROM PUBLIC, anon, authenticated;
    GRANT EXECUTE ON FUNCTION public.cancel_borrowing_request(uuid) TO authenticated;
    CREATE OR REPLACE FUNCTION public.confirm_borrowing_pickup(p_borrowing_id uuid) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
    DECLARE
    v_user_id uuid := auth.uid();
    v_today date := (now() AT TIME ZONE 'Asia/Jakarta')::date;
    v_b public.borrowings%ROWTYPE; v_item public.items%ROWTYPE;
    BEGIN
    IF v_user_id IS NULL THEN RAISE EXCEPTION 'Silakan masuk terlebih dahulu.'; END IF;
    IF NOT public.is_verified_student() THEN RAISE EXCEPTION 'Akses khusus mahasiswa terverifikasi.'; END IF;
    SELECT * INTO v_b FROM public.borrowings WHERE id=p_borrowing_id;
    IF NOT FOUND OR v_b.borrower_id IS DISTINCT FROM v_user_id THEN RAISE EXCEPTION 'Tidak berhak melakukan tindakan ini.'; END IF;
    SELECT * INTO v_item FROM public.items WHERE id=v_b.item_id FOR UPDATE;
    IF NOT FOUND THEN RAISE EXCEPTION 'Barang tidak ditemukan.'; END IF;
    SELECT * INTO v_b FROM public.borrowings WHERE id=p_borrowing_id FOR UPDATE;
    IF NOT FOUND OR v_b.borrower_id IS DISTINCT FROM v_user_id THEN RAISE EXCEPTION 'Transaksi tidak ditemukan atau akses ditolak.'; END IF;
    IF v_b.status <> 'approved' OR v_item.status <> 'unavailable' OR v_item.owner_id <> v_b.owner_id THEN RAISE EXCEPTION 'Penerimaan tidak dapat dikonfirmasi.'; END IF;
    IF v_today < v_b.start_date OR v_today >= v_b.due_date THEN RAISE EXCEPTION 'Di luar periode penerimaan barang.'; END IF;
    UPDATE public.borrowings SET status='active',picked_up_at=now(),updated_at=now() WHERE id=v_b.id;
    UPDATE public.items SET status='borrowed',updated_at=now() WHERE id=v_item.id;
    END;
    $$;
    REVOKE ALL ON FUNCTION public.confirm_borrowing_pickup(uuid) FROM PUBLIC, anon, authenticated;
    GRANT EXECUTE ON FUNCTION public.confirm_borrowing_pickup(uuid) TO authenticated;
    NOTIFY pgrst, 'reload schema';
    COMMIT;
