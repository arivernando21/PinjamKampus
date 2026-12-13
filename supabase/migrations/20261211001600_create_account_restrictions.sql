
BEGIN;

CREATE TABLE public.account_restrictions (
    id UUID PRIMARY KEY
        DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL
        REFERENCES public.profiles(id)
        ON DELETE RESTRICT,

    source_report_id UUID NOT NULL
        REFERENCES public.transaction_reports(id)
        ON DELETE RESTRICT,

    reason TEXT NOT NULL,

    starts_at TIMESTAMPTZ NOT NULL
        DEFAULT now(),

    ends_at TIMESTAMPTZ,

    created_by UUID NOT NULL
        REFERENCES auth.users(id)
        ON DELETE RESTRICT,

    created_at TIMESTAMPTZ NOT NULL
        DEFAULT now(),

    revoked_at TIMESTAMPTZ,

    revoked_by UUID
        REFERENCES auth.users(id)
        ON DELETE RESTRICT,

    revocation_reason TEXT,

    CONSTRAINT valid_restriction_reason
        CHECK (
            char_length(trim(reason))
                BETWEEN 10 AND 1000
        ),

    CONSTRAINT valid_restriction_period
        CHECK (
            ends_at IS NULL
            OR ends_at > starts_at
        ),

    CONSTRAINT valid_revocation_reason
        CHECK (
            revocation_reason IS NULL
            OR char_length(trim(revocation_reason))
                BETWEEN 3 AND 1000
        ),

    CONSTRAINT valid_revocation_metadata
        CHECK (
            (
                revoked_at IS NULL
                AND revoked_by IS NULL
                AND revocation_reason IS NULL
            )
            OR
            (
                revoked_at IS NOT NULL
                AND revoked_by IS NOT NULL
                AND revocation_reason IS NOT NULL
                AND revoked_at >= created_at
            )
        )
);

CREATE INDEX account_restrictions_user_idx
    ON public.account_restrictions(user_id);

CREATE INDEX account_restrictions_report_idx
    ON public.account_restrictions(source_report_id);

CREATE INDEX account_restrictions_active_idx
    ON public.account_restrictions(user_id)
    WHERE revoked_at IS NULL;

ALTER TABLE public.account_restrictions
    ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.account_restrictions
    FROM PUBLIC, anon, authenticated;

COMMIT;
