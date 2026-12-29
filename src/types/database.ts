// Database TypeScript interfaces for Supabase PostgreSQL tables

export type ApplicationStatus = 'pending' | 'under_review' | 'approved' | 'rejected';

export interface Speaker {
  id: string;
  registration_id: string;
  full_name: string;
  email: string;
  phone: string;
  designation: string;
  company: string;
  preferred_mode: string;
  linkedin_url: string;
  portfolio_url?: string | null;
  topics: string;
  speaking_experience?: string | null;
  fee_range?: string | null;
  agree_verify: boolean;
  resume_url?: string | null;
  photo_url?: string | null;
  status: ApplicationStatus;
  internal_notes?: string | null;
  reviewed_by?: string | null;
  reviewed_at?: string | null;
  created_at: string;
  updated_at: string;
}

export type SpeakerInsert = Omit<Speaker, 'id' | 'registration_id' | 'status' | 'created_at' | 'updated_at' | 'internal_notes' | 'reviewed_by' | 'reviewed_at'> & {
  registration_id?: string;
  status?: ApplicationStatus;
};

export interface CampusAmbassador {
  id: string;
  application_id: string;
  full_name: string;
  email: string;
  phone: string;
  college_name: string;
  city_state: string;
  branch: string;
  year_of_study: string;
  linkedin_url: string;
  club_involvement?: string | null;
  outreach_plan: string;
  resume_url?: string | null;
  status: ApplicationStatus;
  internal_notes?: string | null;
  reviewed_by?: string | null;
  reviewed_at?: string | null;
  created_at: string;
  updated_at: string;
}

export type CampusAmbassadorInsert = Omit<CampusAmbassador, 'id' | 'application_id' | 'status' | 'created_at' | 'updated_at' | 'internal_notes' | 'reviewed_by' | 'reviewed_at'> & {
  application_id?: string;
  status?: ApplicationStatus;
};

export interface CampusBooking {
  id: string;
  booking_id: string;
  institution_name: string;
  contact_person: string;
  designation: string;
  official_email: string;
  phone_number: string;
  college_location?: string | null;
  department: string;
  program_type: string;
  preferred_topic: string;
  participants: string;
  preferred_date: string;
  alternative_date?: string | null;
  delivery_mode: string;
  session_duration: string;
  venue: string;
  budget_range?: string | null;
  requirements?: string | null;
  status: ApplicationStatus;
  internal_notes?: string | null;
  reviewed_by?: string | null;
  reviewed_at?: string | null;
  created_at: string;
  updated_at: string;
}

export type CampusBookingInsert = Omit<CampusBooking, 'id' | 'booking_id' | 'status' | 'created_at' | 'updated_at' | 'internal_notes' | 'reviewed_by' | 'reviewed_at'> & {
  booking_id?: string;
  status?: ApplicationStatus;
};

export type HackathonInquiryType = 'college' | 'sponsor';

export interface HackathonInquiry {
  id: string;
  inquiry_id: string;
  inquiry_type: HackathonInquiryType;
  contact_name: string;
  email: string;
  phone: string;
  organization: string;
  event_or_tier?: string | null;
  expected_scale?: string | null;
  notes?: string | null;
  status: ApplicationStatus;
  internal_notes?: string | null;
  reviewed_by?: string | null;
  reviewed_at?: string | null;
  created_at: string;
  updated_at: string;
}

export type ResourceType = 'book' | 'guide' | 'toolkit' | 'blueprint' | 'cheatsheet';
export type ResourceCategory = 'analytics' | 'sql' | 'bi' | 'python' | 'career' | 'general';
export type ResourceBadgeType = 'free' | 'premium' | 'official' | 'doc';

export interface ResourceItem {
  id: string;
  title: string;
  type: ResourceType;
  category: ResourceCategory;
  badge: string;
  badge_type: ResourceBadgeType;
  description: string;
  price: number;
  link_text: string;
  link_url?: string | null;
  cover_image_url?: string | null;
  author?: string | null;
  tag: string;
  content_preview?: string | null;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export type ResourceItemInsert = Omit<ResourceItem, 'id' | 'created_at' | 'updated_at'>;

export interface AdminUser {
  id: string;
  user_id: string;
  email: string;
  role: 'admin' | 'super_admin';
  full_name?: string | null;
  created_at: string;
}

export interface SubmissionResponse<T> {
  success: boolean;
  data?: T;
  referenceId?: string;
  error?: string;
}
