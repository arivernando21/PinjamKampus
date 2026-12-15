BEGIN;
CREATE POLICY "Verified students can publish own items" ON public.items FOR INSERT TO authenticated WITH CHECK (owner_id=(SELECT auth.uid()) AND (SELECT public.is_verified_student()) AND status='available');
CREATE POLICY "Verified students can view items" ON public.items FOR SELECT TO authenticated USING ((SELECT public.is_verified_student()) AND (status IN ('available','borrowed') OR owner_id=(SELECT auth.uid())));

COMMIT;
