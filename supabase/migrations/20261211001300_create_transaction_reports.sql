
BEGIN;

CREATE TABLE public.transaction_reports (
    id UUID PRIMARY KEY
        DEFAULT gen_random_uuid(),

    borrowing_id UUID NOT NULL
        REFERENCES public.borrowings(id)
        ON DELETE RESTRICT,

    reporter_id UUID NOT NULL
        REFERENCES public.profiles(id)
        ON DELETE RESTRICT,

    reported_user_id UUID NOT NULL
        REFERENCES public.profiles(id)
        ON DELETE RESTRICT,

    category TEXT NOT NULL,

    description TEXT NOT NULL,

    status TEXT NOT NULL
        DEFAULT 'pending',

    resolution_note TEXT,

    reviewed_by UUID
        REFERENCES auth.users(id)
        ON DELETE RESTRICT,

    reviewed_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL
        DEFAULT now(),

    updated_at TIMESTAMPTZ NOT NULL
        DEFAULT now(),

    CONSTRAINT valid_report_category
        CHECK (
            category IN (
                'not_returned',
                'damaged',
                'lost',
                'misconduct',
                'other'
            )
        ),

    CONSTRAINT valid_report_description
        CHECK (
            char_length(trim(description))
                BETWEEN 20 AND 1000
        ),

    CONSTRAINT valid_report_status
        CHECK (
            status IN (
                'pending',
                'under_review',
                'resolved',
                'dismissed'
            )
        ),

    CONSTRAINT different_report_users
        CHECK (
            reporter_id <> reported_user_id
        ),

    CONSTRAINT valid_report_resolution
        CHECK (
            resolution_note IS NULL
            OR char_length(trim(resolution_note))
                BETWEEN 3 AND 1000
        ),

    CONSTRAINT valid_report_review_metadata
        CHECK (
            (
                status = 'pending'
                AND reviewed_by IS NULL
                AND reviewed_at IS NULL
                AND resolution_note IS NULL
            )
            OR
            (
                status = 'under_review'
                AND reviewed_by IS NOT NULL
                AND reviewed_at IS NOT NULL
            )
            OR
            (
                status IN ('resolved', 'dismissed')
                AND reviewed_by IS NOT NULL
                AND reviewed_at IS NOT NULL
                AND resolution_note IS NOT NULL
            )
        )
);

CREATE INDEX transaction_reports_borrowing_idx
    ON public.transaction_reports(borrowing_id);

CREATE INDEX transaction_reports_reporter_idx
    ON public.transaction_reports(reporter_id);

CREATE INDEX transaction_reports_reported_user_idx
    ON public.transaction_reports(reported_user_id);

CREATE INDEX transaction_reports_status_idx
    ON public.transaction_reports(status);

CREATE INDEX transaction_reports_created_at_idx
    ON public.transaction_reports(created_at DESC);

CREATE UNIQUE INDEX unique_open_transaction_report
    ON public.transaction_reports(
        borrowing_id,
        reporter_id
    )
    WHERE status IN (
        'pending',
        'under_review'
    );

ALTER TABLE public.transaction_reports
    ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.transaction_reports
    FROM PUBLIC, anon, authenticated;

GRANT SELECT ON TABLE public.transaction_reports
    TO authenticated;

COMMIT;
