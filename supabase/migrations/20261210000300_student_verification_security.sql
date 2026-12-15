BEGIN;
CREATE OR REPLACE FUNCTION public.is_verified_student()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
    SELECT EXISTS (
        SELECT 1
        FROM public.student_verifications
        WHERE user_id = auth.uid()
          AND status = 'verified'
    );
$function$;
REVOKE ALL ON FUNCTION public.is_verified_student() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.is_verified_student() TO authenticated;
CREATE POLICY "Students can read own verification" ON public.student_verifications FOR SELECT TO authenticated USING ((SELECT auth.uid())=user_id);
CREATE POLICY "Students can submit own verification" ON public.student_verifications FOR INSERT TO authenticated WITH CHECK ((SELECT auth.uid())=user_id AND status='pending' AND reviewed_by IS NULL AND reviewed_at IS NULL AND rejection_reason IS NULL AND split_part(ktm_path,'/',1)=(SELECT auth.uid())::text AND split_part(ktm_path,'/',2)<>'');

COMMIT;
