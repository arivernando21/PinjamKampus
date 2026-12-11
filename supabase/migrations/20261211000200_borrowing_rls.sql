CREATE POLICY "Borrowing participants can view transactions" ON public.borrowings FOR SELECT TO authenticated USING (public.is_verified_student() AND (borrower_id=auth.uid() OR owner_id=auth.uid()));
