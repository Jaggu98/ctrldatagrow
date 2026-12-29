-- ====================================================================
-- Ctrl + Data + Grow (CDG) Migration: submission, access and storage fixes
-- Safe to run more than once. Run after the three earlier migrations,
-- or after an older copy of full_schema.sql.
-- ====================================================================

-- 1. Hackathon inquiries (the form previously saved nothing)
CREATE TABLE IF NOT EXISTS public.hackathon_inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  inquiry_id TEXT UNIQUE NOT NULL,
  inquiry_type TEXT NOT NULL CHECK (inquiry_type IN ('college', 'sponsor')),
  contact_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  organization TEXT NOT NULL,
  event_or_tier TEXT,
  expected_scale TEXT,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'under_review', 'approved', 'rejected')),
  internal_notes TEXT,
  reviewed_by UUID REFERENCES auth.users(id),
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_hackathon_email ON public.hackathon_inquiries(lower(email));
CREATE INDEX IF NOT EXISTS idx_hackathon_status ON public.hackathon_inquiries(status);
CREATE INDEX IF NOT EXISTS idx_hackathon_created_at ON public.hackathon_inquiries(created_at DESC);

DROP TRIGGER IF EXISTS trg_hackathon_updated_at ON public.hackathon_inquiries;
CREATE TRIGGER trg_hackathon_updated_at
  BEFORE UPDATE ON public.hackathon_inquiries
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

ALTER TABLE public.hackathon_inquiries ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can submit hackathon inquiry" ON public.hackathon_inquiries;
CREATE POLICY "Public can submit hackathon inquiry"
  ON public.hackathon_inquiries FOR INSERT TO anon, authenticated
  WITH CHECK (
    status = 'pending'
    AND length(trim(contact_name)) > 0
    AND length(trim(email)) > 0
    AND length(trim(phone)) > 0
    AND length(trim(organization)) > 0
  );

DROP POLICY IF EXISTS "Admins can view hackathon inquiries" ON public.hackathon_inquiries;
CREATE POLICY "Admins can view hackathon inquiries"
  ON public.hackathon_inquiries FOR SELECT TO authenticated USING (is_admin());

DROP POLICY IF EXISTS "Admins can update hackathon inquiries" ON public.hackathon_inquiries;
CREATE POLICY "Admins can update hackathon inquiries"
  ON public.hackathon_inquiries FOR UPDATE TO authenticated
  USING (is_admin()) WITH CHECK (is_admin());

DROP POLICY IF EXISTS "Admins can delete hackathon inquiries" ON public.hackathon_inquiries;
CREATE POLICY "Admins can delete hackathon inquiries"
  ON public.hackathon_inquiries FOR DELETE TO authenticated USING (is_admin());

-- 2. Administrators are recognised by account id, not by email address.
--    Link existing confirmed accounts first so nobody loses access.
UPDATE public.admin_users a
SET user_id = u.id
FROM auth.users u
WHERE a.user_id IS NULL
  AND lower(a.email) = lower(u.email)
  AND u.email_confirmed_at IS NOT NULL;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT COALESCE((auth.jwt() ->> 'role') = 'service_role', FALSE)
      OR EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid());
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '';

-- 3. Explicit grants, so access does not depend on platform defaults.
--    Row-level security still decides which rows each role may touch.
GRANT INSERT ON public.speakers, public.campus_ambassadors, public.campus_bookings, public.hackathon_inquiries TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.speakers, public.campus_ambassadors, public.campus_bookings, public.hackathon_inquiries TO authenticated;
GRANT SELECT ON public.resources TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.resources TO authenticated;
GRANT SELECT ON public.admin_users TO authenticated;
GRANT ALL ON public.hackathon_inquiries TO service_role;

-- 4. Guard public submissions: admin-only columns cannot be set by visitors,
--    and one email address can submit each form five times in 24 hours.
CREATE OR REPLACE FUNCTION public.guard_public_submission()
RETURNS TRIGGER AS $$
DECLARE
  recent INTEGER;
BEGIN
  IF public.is_admin() THEN
    RETURN NEW;
  END IF;

  NEW.created_at := now();
  NEW.updated_at := now();
  NEW.internal_notes := NULL;
  NEW.reviewed_by := NULL;
  NEW.reviewed_at := NULL;

  EXECUTE format(
    'SELECT count(*) FROM %I.%I WHERE lower(%I) = lower($1) AND created_at > now() - interval ''24 hours''',
    TG_TABLE_SCHEMA, TG_TABLE_NAME, TG_ARGV[0]
  ) INTO recent USING to_jsonb(NEW) ->> TG_ARGV[0];

  IF recent >= 5 THEN
    RAISE EXCEPTION 'submission_limit_reached' USING ERRCODE = 'P0001';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';

DROP TRIGGER IF EXISTS trg_speakers_guard ON public.speakers;
CREATE TRIGGER trg_speakers_guard BEFORE INSERT ON public.speakers
  FOR EACH ROW EXECUTE FUNCTION public.guard_public_submission('email');
DROP TRIGGER IF EXISTS trg_ambassadors_guard ON public.campus_ambassadors;
CREATE TRIGGER trg_ambassadors_guard BEFORE INSERT ON public.campus_ambassadors
  FOR EACH ROW EXECUTE FUNCTION public.guard_public_submission('email');
DROP TRIGGER IF EXISTS trg_bookings_guard ON public.campus_bookings;
CREATE TRIGGER trg_bookings_guard BEFORE INSERT ON public.campus_bookings
  FOR EACH ROW EXECUTE FUNCTION public.guard_public_submission('official_email');
DROP TRIGGER IF EXISTS trg_hackathon_guard ON public.hackathon_inquiries;
CREATE TRIGGER trg_hackathon_guard BEFORE INSERT ON public.hackathon_inquiries
  FOR EACH ROW EXECUTE FUNCTION public.guard_public_submission('email');

-- 5. Payment does not exist yet, so a priced resource with a real link
--    must never be readable by the public.
DROP POLICY IF EXISTS "Public can view published resources" ON public.resources;
CREATE POLICY "Public can view published resources"
  ON public.resources FOR SELECT TO anon, authenticated
  USING (
    (is_published AND (price = 0 OR COALESCE(link_url, '') IN ('', '#')))
    OR is_admin()
  );

-- 6. Speaker photos get their own public bucket, images only, 5 MB each.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('speaker-photos', 'speaker-photos', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO UPDATE
SET public = EXCLUDED.public,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "Public can upload speaker photo" ON storage.objects;
CREATE POLICY "Public can upload speaker photo"
  ON storage.objects FOR INSERT TO anon, authenticated
  WITH CHECK (bucket_id = 'speaker-photos');

-- The two older buckets no longer accept public uploads. Existing files and
-- the buckets' visibility are left alone so photos already stored keep working.
DROP POLICY IF EXISTS "Public can upload speaker resume" ON storage.objects;

-- 7. One starter book pointed to a cover image that no longer exists.
UPDATE public.resources
SET cover_image_url = 'https://ctrldatagrow.in/images/engagement-mentorship.jpg'
WHERE cover_image_url = 'https://images.unsplash.com/photo-1532012164546-f432f2e3777a?auto=format&fit=crop&w=600&q=80';
