
BEGIN;

CREATE TABLE public.borrowing_reviews (
    id UUID PRIMARY KEY
        DEFAULT gen_random_uuid(),

    borrowing_id UUID NOT NULL
        REFERENCES public.borrowings(id)
        ON DELETE RESTRICT,

    reviewer_id UUID NOT NULL
        REFERENCES public.profiles(id)
        ON DELETE RESTRICT,

    reviewee_id UUID NOT NULL
        REFERENCES public.profiles(id)
        ON DELETE RESTRICT,

    rating SMALLINT NOT NULL,

    comment TEXT,

    created_at TIMESTAMPTZ NOT NULL
        DEFAULT now(),

    CONSTRAINT valid_review_rating
        CHECK (rating BETWEEN 1 AND 5),

    CONSTRAINT valid_review_comment
        CHECK (
            comment IS NULL
            OR char_length(trim(comment))
                BETWEEN 1 AND 500
        ),

    CONSTRAINT different_review_users
        CHECK (reviewer_id <> reviewee_id),

    CONSTRAINT unique_borrowing_reviewer
        UNIQUE (borrowing_id, reviewer_id)
);

CREATE INDEX borrowing_reviews_reviewee_idx
    ON public.borrowing_reviews(reviewee_id);

CREATE INDEX borrowing_reviews_reviewer_idx
    ON public.borrowing_reviews(reviewer_id);

CREATE INDEX borrowing_reviews_created_at_idx
    ON public.borrowing_reviews(created_at DESC);

ALTER TABLE public.borrowing_reviews
    ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.borrowing_reviews
    FROM PUBLIC, anon, authenticated;

GRANT SELECT ON TABLE public.borrowing_reviews
    TO authenticated;

COMMIT;
