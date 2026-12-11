BEGIN;
CREATE POLICY "Borrowing participants can view related items" ON public.items FOR SELECT TO authenticated USING (public.is_verified_student() AND EXISTS (SELECT 1 FROM public.borrowings b WHERE b.item_id=items.id AND (b.borrower_id=auth.uid() OR b.owner_id=auth.uid())));
CREATE POLICY "Borrowing participants can view related item images" ON storage.objects FOR SELECT TO authenticated USING (bucket_id='item-images' AND public.is_verified_student() AND EXISTS (SELECT 1 FROM public.items i JOIN public.borrowings b ON b.item_id=i.id WHERE i.image_path=storage.objects.name AND (b.borrower_id=auth.uid() OR b.owner_id=auth.uid())));
COMMIT;
