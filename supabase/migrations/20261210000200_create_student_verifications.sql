BEGIN;
CREATE TABLE public.student_verifications (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
 full_name text NOT NULL CHECK (length(trim(full_name)) > 0), nim text NOT NULL CHECK (nim ~ '^[0-9]{14}$'), university text NOT NULL DEFAULT 'Universitas Sriwijaya' CHECK (university = 'Universitas Sriwijaya'), faculty text NOT NULL CHECK (length(trim(faculty)) > 0), study_program text NOT NULL CHECK (length(trim(study_program)) > 0), ktm_path text NOT NULL CHECK (length(trim(ktm_path)) > 0), status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','verified','rejected')), rejection_reason text, reviewed_by uuid REFERENCES auth.users(id) ON DELETE SET NULL, reviewed_at timestamptz, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX student_verifications_status_idx ON public.student_verifications(status);
CREATE INDEX student_verifications_user_id_idx ON public.student_verifications(user_id);
CREATE UNIQUE INDEX unique_active_student_verification ON public.student_verifications(user_id) WHERE status IN ('pending','verified');
CREATE UNIQUE INDEX unique_verified_student_nim ON public.student_verifications(university,nim) WHERE status='verified';
CREATE TRIGGER on_student_verification_updated BEFORE UPDATE ON public.student_verifications FOR EACH ROW EXECUTE FUNCTION public.set_profile_updated_at();
ALTER TABLE public.student_verifications ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.student_verifications FROM PUBLIC, anon, authenticated, service_role;
GRANT SELECT, INSERT ON TABLE public.student_verifications TO authenticated;
GRANT REFERENCES, TRIGGER, TRUNCATE ON TABLE public.student_verifications TO service_role;

COMMIT;
