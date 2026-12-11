BEGIN;
CREATE OR REPLACE FUNCTION public.get_borrowing_agreement() RETURNS TABLE(version text, terms text)
LANGUAGE sql STABLE SET search_path = '' AS $$
SELECT '1.0'::text, $terms$PERJANJIAN PEMINJAMAN PINJAMKAMPUS

1. Peminjam wajib menjaga barang dengan baik selama masa peminjaman.

2. Peminjam wajib mengembalikan barang sesuai tanggal dan lokasi yang telah disepakati.

3. Peminjam tidak diperbolehkan menjual, menggadaikan, atau memindahtangankan barang tanpa persetujuan pemilik.

4. Peminjam wajib melaporkan kehilangan atau kerusakan barang kepada pemilik.

5. Peminjam bertanggung jawab atas kerusakan atau kehilangan yang disebabkan kelalaiannya, dengan penyelesaian berdasarkan kesepakatan para pihak dan ketentuan yang berlaku.

6. Peminjam dan pemilik bersedia mengikuti mekanisme pelaporan dan penyelesaian sengketa yang tersedia.

7. Peminjaman dilakukan secara sukarela tanpa biaya sewa.$terms$::text;
$$;
REVOKE ALL ON FUNCTION public.get_borrowing_agreement() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_borrowing_agreement() TO authenticated;
COMMIT;
