BEGIN;
CREATE TABLE public.items (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), owner_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
 name text NOT NULL CHECK (char_length(trim(name)) BETWEEN 3 AND 100), description text NOT NULL CHECK (char_length(trim(description)) BETWEEN 10 AND 1000), category text NOT NULL CHECK (category IN ('Akademik','Elektronik','Buku','Lainnya')), condition text NOT NULL CHECK (condition IN ('Seperti baru','Baik','Cukup baik')), image_path text NOT NULL, pickup_location text NOT NULL CHECK (char_length(trim(pickup_location)) BETWEEN 3 AND 150), latitude double precision NOT NULL CHECK (latitude BETWEEN -90 AND 90), longitude double precision NOT NULL CHECK (longitude BETWEEN -180 AND 180), status text NOT NULL DEFAULT 'available' CHECK (status IN ('available','borrowed','unavailable')), created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(), CONSTRAINT items_check CHECK (split_part(image_path,'/',1)=owner_id::text AND split_part(image_path,'/',2)<>''));
CREATE INDEX items_category_idx ON public.items(category);
CREATE INDEX items_created_at_idx ON public.items(created_at DESC);
CREATE INDEX items_owner_id_idx ON public.items(owner_id);
CREATE INDEX items_status_idx ON public.items(status);
ALTER TABLE public.items ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.items FROM PUBLIC, anon, authenticated, service_role;
GRANT SELECT, INSERT ON TABLE public.items TO authenticated;
GRANT REFERENCES, TRIGGER, TRUNCATE ON TABLE public.items TO service_role;

COMMIT;
