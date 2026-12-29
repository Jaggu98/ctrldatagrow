-- ====================================================================
-- Ctrl + Data + Grow (CDG) Complete Database Initialization Script
-- Tables: speakers, campus_ambassadors, campus_bookings, hackathon_inquiries,
--         resources, admin_users
-- Storage Buckets: speaker-photos (public), speaker-resumes, ambassador-resumes (private)
-- Row Level Security (RLS) & Triggers
-- ====================================================================

-- 1. Enable Required Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ====================================================================
-- 2. Create Reusable Functions
-- ====================================================================

-- Trigger function for automatic updated_at maintenance
CREATE OR REPLACE FUNCTION handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = timezone('utc'::text, now());
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger function to atomically generate unique registration_id for speakers (SPK-YYYYMMDD-XXXXXX)
CREATE OR REPLACE FUNCTION generate_speaker_reg_id()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.registration_id IS NULL OR NEW.registration_id = '' THEN
    NEW.registration_id := 'SPK-' || to_char(now(), 'YYYYMMDD') || '-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6));
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger function to atomically generate unique application_id for ambassadors (AMB-YYYYMMDD-XXXXXX)
CREATE OR REPLACE FUNCTION generate_ambassador_app_id()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.application_id IS NULL OR NEW.application_id = '' THEN
    NEW.application_id := 'AMB-' || to_char(now(), 'YYYYMMDD') || '-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6));
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ====================================================================
-- 3. Create admin_users Table
-- ====================================================================
CREATE TABLE IF NOT EXISTS admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'super_admin')),
  full_name TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- ====================================================================
-- 4. Create speakers Table
-- ====================================================================
CREATE TABLE IF NOT EXISTS speakers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  registration_id TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  designation TEXT NOT NULL,
  company TEXT NOT NULL,
  preferred_mode TEXT NOT NULL DEFAULT 'Both Online & Offline (Weekends)',
  linkedin_url TEXT NOT NULL,
  portfolio_url TEXT,
  topics TEXT NOT NULL,
  speaking_experience TEXT,
  fee_range TEXT,
  agree_verify BOOLEAN NOT NULL DEFAULT true,
  resume_url TEXT,
  photo_url TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'under_review', 'approved', 'rejected')),
  internal_notes TEXT,
  reviewed_by UUID REFERENCES auth.users(id),
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

COMMENT ON COLUMN speakers.photo_url IS 'Public or base64 data URL of the speaker professional headshot / profile picture';

-- Indexes for high-performance querying and duplicate inspection
CREATE INDEX IF NOT EXISTS idx_speakers_email ON speakers(lower(email));
CREATE INDEX IF NOT EXISTS idx_speakers_status ON speakers(status);
CREATE INDEX IF NOT EXISTS idx_speakers_created_at ON speakers(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_speakers_registration_id ON speakers(registration_id);
CREATE INDEX IF NOT EXISTS idx_speakers_company ON speakers(company);

-- Triggers for speakers
DROP TRIGGER IF EXISTS trg_speakers_updated_at ON speakers;
CREATE TRIGGER trg_speakers_updated_at
  BEFORE UPDATE ON speakers
  FOR EACH ROW
  EXECUTE FUNCTION handle_updated_at();

DROP TRIGGER IF EXISTS trg_speakers_generate_id ON speakers;
CREATE TRIGGER trg_speakers_generate_id
  BEFORE INSERT ON speakers
  FOR EACH ROW
  EXECUTE FUNCTION generate_speaker_reg_id();

-- ====================================================================
-- 5. Create campus_ambassadors Table
-- ====================================================================
CREATE TABLE IF NOT EXISTS campus_ambassadors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  college_name TEXT NOT NULL,
  city_state TEXT NOT NULL,
  branch TEXT NOT NULL,
  year_of_study TEXT NOT NULL DEFAULT '3rd Year',
  linkedin_url TEXT NOT NULL,
  club_involvement TEXT,
  outreach_plan TEXT NOT NULL,
  resume_url TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'under_review', 'approved', 'rejected')),
  internal_notes TEXT,
  reviewed_by UUID REFERENCES auth.users(id),
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Indexes for campus_ambassadors
CREATE INDEX IF NOT EXISTS idx_ambassadors_email ON campus_ambassadors(lower(email));
CREATE INDEX IF NOT EXISTS idx_ambassadors_college ON campus_ambassadors(lower(college_name));
CREATE INDEX IF NOT EXISTS idx_ambassadors_status ON campus_ambassadors(status);
CREATE INDEX IF NOT EXISTS idx_ambassadors_created_at ON campus_ambassadors(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ambassadors_application_id ON campus_ambassadors(application_id);

-- Triggers for campus_ambassadors
DROP TRIGGER IF EXISTS trg_ambassadors_updated_at ON campus_ambassadors;
CREATE TRIGGER trg_ambassadors_updated_at
  BEFORE UPDATE ON campus_ambassadors
  FOR EACH ROW
  EXECUTE FUNCTION handle_updated_at();

DROP TRIGGER IF EXISTS trg_ambassadors_generate_id ON campus_ambassadors;
CREATE TRIGGER trg_ambassadors_generate_id
  BEFORE INSERT ON campus_ambassadors
  FOR EACH ROW
  EXECUTE FUNCTION generate_ambassador_app_id();

-- ====================================================================
-- 6. Role Grants
-- ====================================================================
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role, postgres;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role, postgres;
GRANT ALL ON ALL ROUTINES IN SCHEMA public TO service_role, postgres;

GRANT SELECT, INSERT ON TABLE public.speakers TO anon, authenticated;
GRANT SELECT, INSERT ON TABLE public.campus_ambassadors TO anon, authenticated;
GRANT SELECT ON TABLE public.admin_users TO authenticated;

-- ====================================================================
-- 7. Configure Row Level Security (RLS)
-- ====================================================================

ALTER TABLE speakers ENABLE ROW LEVEL SECURITY;
ALTER TABLE campus_ambassadors ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

-- Helper function to check if current authenticated user is an authorized admin
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  -- Service role always has access
  IF (auth.jwt() ->> 'role') = 'service_role' THEN
    RETURN TRUE;
  END IF;

  -- Authenticated user in admin_users table
  IF auth.uid() IS NOT NULL THEN
    RETURN EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.user_id = auth.uid()
         OR lower(admin_users.email) = lower(auth.jwt() ->> 'email')
    );
  END IF;

  RETURN FALSE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- --------------------------------------------------------------------
-- Policies for: speakers
-- --------------------------------------------------------------------

-- Public anonymous visitors can ONLY submit applications with status 'pending'
DROP POLICY IF EXISTS "Public can submit speaker application" ON speakers;
CREATE POLICY "Public can submit speaker application"
  ON speakers
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    status = 'pending'
    AND length(trim(full_name)) > 0
    AND length(trim(email)) > 0
    AND length(trim(phone)) > 0
    AND length(trim(designation)) > 0
    AND length(trim(company)) > 0
    AND length(trim(linkedin_url)) > 0
    AND length(trim(topics)) > 0
  );

-- Only verified admins can view speaker registrations
DROP POLICY IF EXISTS "Admins can view speakers" ON speakers;
CREATE POLICY "Admins can view speakers"
  ON speakers
  FOR SELECT
  TO authenticated
  USING (is_admin());

-- Only verified admins can update speaker registrations (e.g. status)
DROP POLICY IF EXISTS "Admins can update speakers" ON speakers;
CREATE POLICY "Admins can update speakers"
  ON speakers
  FOR UPDATE
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

-- Only verified admins can delete speaker records
DROP POLICY IF EXISTS "Admins can delete speakers" ON speakers;
CREATE POLICY "Admins can delete speakers"
  ON speakers
  FOR DELETE
  TO authenticated
  USING (is_admin());

-- --------------------------------------------------------------------
-- Policies for: campus_ambassadors
-- --------------------------------------------------------------------

-- Public anonymous visitors can ONLY submit applications with status 'pending'
DROP POLICY IF EXISTS "Public can submit ambassador application" ON campus_ambassadors;
CREATE POLICY "Public can submit ambassador application"
  ON campus_ambassadors
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    status = 'pending'
    AND length(trim(full_name)) > 0
    AND length(trim(email)) > 0
    AND length(trim(phone)) > 0
    AND length(trim(college_name)) > 0
    AND length(trim(city_state)) > 0
    AND length(trim(branch)) > 0
    AND length(trim(linkedin_url)) > 0
    AND length(trim(outreach_plan)) > 0
  );

-- Only verified admins can view campus ambassador applications
DROP POLICY IF EXISTS "Admins can view ambassadors" ON campus_ambassadors;
CREATE POLICY "Admins can view ambassadors"
  ON campus_ambassadors
  FOR SELECT
  TO authenticated
  USING (is_admin());

-- Only verified admins can update ambassador applications (e.g. status)
DROP POLICY IF EXISTS "Admins can update ambassadors" ON campus_ambassadors;
CREATE POLICY "Admins can update ambassadors"
  ON campus_ambassadors
  FOR UPDATE
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

-- Only verified admins can delete ambassador applications
DROP POLICY IF EXISTS "Admins can delete ambassadors" ON campus_ambassadors;
CREATE POLICY "Admins can delete ambassadors"
  ON campus_ambassadors
  FOR DELETE
  TO authenticated
  USING (is_admin());

-- --------------------------------------------------------------------
-- Policies for: admin_users
-- --------------------------------------------------------------------
DROP POLICY IF EXISTS "Admins can view admin_users" ON admin_users;
CREATE POLICY "Admins can view admin_users"
  ON admin_users
  FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid() OR is_admin()
  );

DROP POLICY IF EXISTS "Admins can manage admin_users" ON admin_users;
CREATE POLICY "Admins can manage admin_users"
  ON admin_users
  FOR ALL
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

-- ====================================================================
-- 8. Supabase Storage Buckets & Policies (File Uploads)
-- ====================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES
  ('speaker-resumes', 'speaker-resumes', false),
  ('ambassador-resumes', 'ambassador-resumes', false)
ON CONFLICT (id) DO NOTHING;

-- Only admins can download / read files from the private buckets
DROP POLICY IF EXISTS "Admins can read uploaded resumes" ON storage.objects;
CREATE POLICY "Admins can read uploaded resumes"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id IN ('speaker-resumes', 'ambassador-resumes')
    AND is_admin()
  );

-- 9. No administrator is seeded here. Create one with scripts/setup-admin.mjs
--    or by following docs/guides/development-setup.md.

-- ====================================================================
-- Part 10: Campus Bookings & Resources (Books/Guides)
-- ====================================================================

-- 1. Helper function for booking reference ID (CB-YYYYMMDD-XXXXXX)
CREATE OR REPLACE FUNCTION generate_booking_ref_id()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.booking_id IS NULL OR NEW.booking_id = '' THEN
    NEW.booking_id := 'CB-' || to_char(now(), 'YYYYMMDD') || '-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6));
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 2. Create campus_bookings Table
CREATE TABLE IF NOT EXISTS public.campus_bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id TEXT UNIQUE NOT NULL,
  institution_name TEXT NOT NULL,
  contact_person TEXT NOT NULL,
  designation TEXT NOT NULL,
  official_email TEXT NOT NULL,
  phone_number TEXT NOT NULL,
  college_location TEXT,
  department TEXT NOT NULL,
  program_type TEXT NOT NULL,
  preferred_topic TEXT NOT NULL,
  participants TEXT NOT NULL DEFAULT '40-60',
  preferred_date TEXT NOT NULL,
  alternative_date TEXT,
  delivery_mode TEXT NOT NULL DEFAULT 'Hybrid (Keynote + Remote Labs)',
  session_duration TEXT NOT NULL DEFAULT '90–120 min',
  venue TEXT NOT NULL DEFAULT 'Auditorium',
  budget_range TEXT DEFAULT 'Institutional Budget Approved',
  requirements TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'under_review', 'approved', 'rejected')),
  internal_notes TEXT,
  reviewed_by UUID REFERENCES auth.users(id),
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Indexes for campus_bookings
CREATE INDEX IF NOT EXISTS idx_bookings_email ON public.campus_bookings(lower(official_email));
CREATE INDEX IF NOT EXISTS idx_bookings_institution ON public.campus_bookings(lower(institution_name));
CREATE INDEX IF NOT EXISTS idx_bookings_status ON public.campus_bookings(status);
CREATE INDEX IF NOT EXISTS idx_bookings_created_at ON public.campus_bookings(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_bookings_booking_id ON public.campus_bookings(booking_id);

-- Triggers for campus_bookings
DROP TRIGGER IF EXISTS trg_bookings_updated_at ON public.campus_bookings;
CREATE TRIGGER trg_bookings_updated_at
  BEFORE UPDATE ON public.campus_bookings
  FOR EACH ROW
  EXECUTE FUNCTION handle_updated_at();

DROP TRIGGER IF EXISTS trg_bookings_generate_id ON public.campus_bookings;
CREATE TRIGGER trg_bookings_generate_id
  BEFORE INSERT ON public.campus_bookings
  FOR EACH ROW
  EXECUTE FUNCTION generate_booking_ref_id();

-- 3. Create resources Table (Books, Master Handbooks, Toolkits, Blueprints)
CREATE TABLE IF NOT EXISTS public.resources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'guide' CHECK (type IN ('book', 'guide', 'toolkit', 'blueprint', 'cheatsheet')),
  category TEXT NOT NULL CHECK (category IN ('analytics', 'sql', 'bi', 'python', 'career', 'general')),
  badge TEXT NOT NULL DEFAULT 'FREE GUIDE',
  badge_type TEXT NOT NULL DEFAULT 'free' CHECK (badge_type IN ('free', 'premium', 'official', 'doc')),
  description TEXT NOT NULL,
  price NUMERIC NOT NULL DEFAULT 0,
  link_text TEXT NOT NULL DEFAULT 'Read Resource',
  link_url TEXT,
  cover_image_url TEXT,
  author TEXT,
  tag TEXT NOT NULL,
  content_preview TEXT,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Indexes for resources
CREATE INDEX IF NOT EXISTS idx_resources_category ON public.resources(category);
CREATE INDEX IF NOT EXISTS idx_resources_type ON public.resources(type);
CREATE INDEX IF NOT EXISTS idx_resources_is_published ON public.resources(is_published);
CREATE INDEX IF NOT EXISTS idx_resources_created_at ON public.resources(created_at DESC);

-- Trigger for resources
DROP TRIGGER IF EXISTS trg_resources_updated_at ON public.resources;
CREATE TRIGGER trg_resources_updated_at
  BEFORE UPDATE ON public.resources
  FOR EACH ROW
  EXECUTE FUNCTION handle_updated_at();

-- 4. Permissions & Grants
GRANT ALL ON TABLE public.campus_bookings TO service_role, postgres;
GRANT ALL ON TABLE public.resources TO service_role, postgres;

GRANT SELECT, INSERT ON TABLE public.campus_bookings TO anon, authenticated;
GRANT SELECT ON TABLE public.resources TO anon, authenticated;
GRANT ALL ON TABLE public.resources TO authenticated;

-- 5. Row Level Security (RLS)
ALTER TABLE public.campus_bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resources ENABLE ROW LEVEL SECURITY;

-- campus_bookings policies
DROP POLICY IF EXISTS "Public can submit campus booking" ON public.campus_bookings;
CREATE POLICY "Public can submit campus booking"
  ON public.campus_bookings
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    status = 'pending'
    AND length(trim(institution_name)) > 0
    AND length(trim(contact_person)) > 0
    AND length(trim(official_email)) > 0
    AND length(trim(phone_number)) > 0
  );

DROP POLICY IF EXISTS "Admins can view campus bookings" ON public.campus_bookings;
CREATE POLICY "Admins can view campus bookings"
  ON public.campus_bookings
  FOR SELECT
  TO authenticated
  USING (is_admin());

DROP POLICY IF EXISTS "Admins can update campus bookings" ON public.campus_bookings;
CREATE POLICY "Admins can update campus bookings"
  ON public.campus_bookings
  FOR UPDATE
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

DROP POLICY IF EXISTS "Admins can delete campus bookings" ON public.campus_bookings;
CREATE POLICY "Admins can delete campus bookings"
  ON public.campus_bookings
  FOR DELETE
  TO authenticated
  USING (is_admin());

-- resources policies
DROP POLICY IF EXISTS "Public can view published resources" ON public.resources;
CREATE POLICY "Public can view published resources"
  ON public.resources
  FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR is_admin());

DROP POLICY IF EXISTS "Admins can manage resources" ON public.resources;
CREATE POLICY "Admins can manage resources"
  ON public.resources
  FOR ALL
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

-- 6. Initial Seed for Resources & Books
INSERT INTO public.resources (title, type, category, badge, badge_type, description, price, link_text, link_url, cover_image_url, author, tag, content_preview)
SELECT * FROM (VALUES
  (
    'SQL & MySQL Master Handbook',
    'book',
    'sql',
    'FREE BOOK',
    'free',
    'Core joins, window functions, indexing, and query optimization patterns for technical rounds.',
    0,
    'Read Book',
    '#',
    'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80',
    'Ctrl Data Grow Editorial',
    'SQL & MySQL',
    'Covers CTEs, recursive queries, indexing strategies, GROUP BY aggregations, and MySQL schema design best practices.'
  ),
  (
    'Business Analytics Toolkit',
    'toolkit',
    'analytics',
    'FREE GUIDE',
    'free',
    'Foundations of business metrics, KPIs, cohort analyses, and diagnostic data frameworks.',
    0,
    'Explore Toolkit',
    '#',
    'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=600&q=80',
    'CDG Research Wing',
    'Business Analytics',
    'Learn churn rates, CAC/LTV funnels, unit economics, and data-driven storytelling techniques for college presentations.'
  ),
  (
    'Python for Data Analytics Kit',
    'toolkit',
    'python',
    'FREE GUIDE',
    'free',
    'Pandas, NumPy, and data wrangling blueprints with Jupyter starter notebooks.',
    0,
    'Open Python Kit',
    '#',
    'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=600&q=80',
    'CDG Mentors',
    'Python',
    'Clean real-world messy datasets, automate exploratory data analysis, and build automated visualization pipelines in Python.'
  ),
  (
    'Power BI & Tableau Blueprint Pack',
    'blueprint',
    'bi',
    'PREMIUM',
    'premium',
    'Complete interactive dashboard templates, DAX formulas, and visual storytelling kits.',
    19,
    'Unlock Blueprints',
    '#',
    'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=600&q=80',
    'Business Intelligence Labs',
    'Power BI & Tableau',
    '10 production-grade dashboard templates in Power BI and Tableau with DAX calculated measures, data models, and executive palettes.'
  ),
  (
    'Practical Data-Driven Decision Making',
    'book',
    'career',
    'RECOMMENDED BOOK',
    'free',
    'Comprehensive handbook on structuring messy business problems, stakeholder communication, and analytical thinking.',
    0,
    'Read Book',
    '#',
    'https://ctrldatagrow.in/images/engagement-mentorship.jpg',
    'Vikram Malhotra & CDG Experts',
    'Career Growth',
    'Essential reading for college seniors and entry-level analysts moving into tech consulting and data strategy roles.'
  )
) AS seed
WHERE NOT EXISTS (SELECT 1 FROM public.resources);

-- ====================================================================
-- Part 11: same statements as migrations/20261229_submission_and_access_fixes.sql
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
