BEGIN;
CREATE TABLE public.borrowings (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 item_id uuid NOT NULL REFERENCES public.items(id) ON DELETE RESTRICT,
 borrower_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
 owner_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
 start_date date NOT NULL, due_date date NOT NULL,
 purpose text NOT NULL CHECK (char_length(trim(purpose)) BETWEEN 10 AND 500),
 status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected','cancelled','active','return_requested','completed')),
 agreement_version text NOT NULL, agreement_text text NOT NULL,
 agreement_accepted_at timestamptz NOT NULL,
 approved_at timestamptz, rejected_at timestamptz, cancelled_at timestamptz,
 picked_up_at timestamptz, return_requested_at timestamptz, completed_at timestamptz,
 rejection_reason text,
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
 CONSTRAINT different_borrowing_users CHECK (borrower_id <> owner_id),
 CONSTRAINT valid_borrowing_dates CHECK (due_date > start_date AND due_date-start_date <= 14)
);
CREATE INDEX borrowings_item_idx ON public.borrowings(item_id);
CREATE INDEX borrowings_borrower_idx ON public.borrowings(borrower_id);
CREATE INDEX borrowings_owner_idx ON public.borrowings(owner_id);
CREATE INDEX borrowings_status_idx ON public.borrowings(status);
CREATE INDEX borrowings_created_at_idx ON public.borrowings(created_at DESC);
CREATE UNIQUE INDEX unique_open_borrowing ON public.borrowings(item_id,borrower_id) WHERE status IN ('pending','approved','active','return_requested');
CREATE UNIQUE INDEX unique_reserved_item ON public.borrowings(item_id) WHERE status IN ('approved','active','return_requested');
ALTER TABLE public.borrowings ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.borrowings FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.borrowings TO authenticated;
COMMIT;
