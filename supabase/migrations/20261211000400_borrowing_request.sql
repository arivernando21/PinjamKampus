BEGIN;
CREATE OR REPLACE FUNCTION public.create_borrowing_request(p_item_id uuid, p_start_date date, p_due_date date, p_purpose text, p_agreement_accepted boolean, p_agreement_version text) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
 v_user_id uuid := auth.uid();
 v_today date := (now() AT TIME ZONE 'Asia/Jakarta')::date;
 v_item public.items%ROWTYPE;
 v_version text; v_terms text; v_borrowing_id uuid;
BEGIN
 IF v_user_id IS NULL THEN RAISE EXCEPTION 'Silakan masuk terlebih dahulu.'; END IF;
 IF NOT public.is_verified_student() THEN RAISE EXCEPTION 'Akses khusus mahasiswa terverifikasi.'; END IF;
 IF p_agreement_accepted IS DISTINCT FROM TRUE THEN RAISE EXCEPTION 'Perjanjian peminjaman wajib disetujui.'; END IF;
 SELECT a.version,a.terms INTO v_version,v_terms FROM public.get_borrowing_agreement() a;
 IF v_version IS NULL OR v_terms IS NULL THEN RAISE EXCEPTION 'Perjanjian peminjaman tidak tersedia.'; END IF;
 IF p_agreement_version IS DISTINCT FROM v_version THEN RAISE EXCEPTION 'Versi perjanjian telah berubah. Muat ulang halaman.'; END IF;
 IF p_start_date IS NULL OR p_due_date IS NULL THEN RAISE EXCEPTION 'Tanggal peminjaman wajib diisi.'; END IF;
 IF p_start_date < v_today THEN RAISE EXCEPTION 'Tanggal peminjaman tidak boleh sudah lewat.'; END IF;
 IF p_due_date <= p_start_date THEN RAISE EXCEPTION 'Tanggal kembali harus setelah tanggal pinjam.'; END IF;
 IF p_due_date-p_start_date > 14 THEN RAISE EXCEPTION 'Durasi peminjaman maksimal 14 hari.'; END IF;
 IF p_purpose IS NULL OR char_length(trim(p_purpose)) NOT BETWEEN 10 AND 500 THEN RAISE EXCEPTION 'Alasan peminjaman harus 10-500 karakter.'; END IF;
 SELECT * INTO v_item FROM public.items WHERE id=p_item_id FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Barang tidak ditemukan.'; END IF;
 IF v_item.owner_id=v_user_id THEN RAISE EXCEPTION 'Kamu tidak dapat meminjam barang sendiri.'; END IF;
 IF v_item.status <> 'available' THEN RAISE EXCEPTION 'Barang sedang tidak tersedia.'; END IF;
 IF NOT EXISTS (SELECT 1 FROM public.student_verifications WHERE user_id=v_item.owner_id AND status='verified') THEN RAISE EXCEPTION 'Pemilik barang belum terverifikasi.'; END IF;
 IF EXISTS (SELECT 1 FROM public.borrowings WHERE item_id=p_item_id AND borrower_id=v_user_id AND status IN ('pending','approved','active','return_requested')) THEN RAISE EXCEPTION 'Kamu sudah memiliki pengajuan aktif untuk barang ini.'; END IF;
 INSERT INTO public.borrowings(item_id,borrower_id,owner_id,start_date,due_date,purpose,status,agreement_version,agreement_text,agreement_accepted_at)
 VALUES(v_item.id,v_user_id,v_item.owner_id,p_start_date,p_due_date,trim(p_purpose),'pending',v_version,v_terms,now()) RETURNING id INTO v_borrowing_id;
 RETURN v_borrowing_id;
END;
$$;
REVOKE ALL ON FUNCTION public.create_borrowing_request(uuid,date,date,text,boolean,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_borrowing_request(uuid,date,date,text,boolean,text) TO authenticated;
NOTIFY pgrst, 'reload schema';
COMMIT;
