-- ====================================================================
-- Ctrl + Data + Grow (CDG) Migration: Campus Bookings & Resources (Books/Guides)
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

-- ====================================================================
-- 3. Create resources Table (Books, Master Handbooks, Toolkits, Blueprints)
-- ====================================================================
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

-- ====================================================================
-- 4. Permissions & Grants
-- ====================================================================
GRANT ALL ON TABLE public.campus_bookings TO service_role, postgres;
GRANT ALL ON TABLE public.resources TO service_role, postgres;

GRANT SELECT, INSERT ON TABLE public.campus_bookings TO anon, authenticated;
GRANT SELECT ON TABLE public.resources TO anon, authenticated;
GRANT ALL ON TABLE public.resources TO authenticated;

-- ====================================================================
-- 5. Row Level Security (RLS)
-- ====================================================================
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

-- ====================================================================
-- 6. Initial Seed for Resources & Books
-- ====================================================================
INSERT INTO public.resources (title, type, category, badge, badge_type, description, price, link_text, link_url, cover_image_url, author, tag, content_preview)
VALUES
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
    'https://images.unsplash.com/photo-1532012164546-f432f2e3777a?auto=format&fit=crop&w=600&q=80',
    'Vikram Malhotra & CDG Experts',
    'Career Growth',
    'Essential reading for college seniors and entry-level analysts moving into tech consulting and data strategy roles.'
  )
ON CONFLICT DO NOTHING;
