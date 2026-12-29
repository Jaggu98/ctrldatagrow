import { CampusAmbassador, CampusAmbassadorInsert, ApplicationStatus, SubmissionResponse } from '../types/database';
import { createReferenceId, countPhoneDigits, EMAIL_PATTERN, insertSubmission, isLinkedInUrl } from '../lib/submission';
import { listRecords, MutationResult, RecordFilterOptions, reviewRecord } from '../lib/adminRecords';
import { toCsv } from '../lib/csv';

export interface AmbassadorFormInput {
  fullName: string;
  email: string;
  phone: string;
  collegeName: string;
  cityState: string;
  branch: string;
  yearOfStudy: string;
  linkedinUrl: string;
  clubInvolvement?: string;
  outreachPlan: string;
  resumeUrl?: string;
}

/**
 * Validate campus ambassador application form inputs
 */
export const validateAmbassadorInput = (input: AmbassadorFormInput): { isValid: boolean; error?: string } => {
  if (!input.fullName || input.fullName.trim().length < 2) {
    return { isValid: false, error: 'Please enter your full name.' };
  }

  if (!EMAIL_PATTERN.test(input.email.trim())) {
    return { isValid: false, error: 'Please enter a valid email address.' };
  }

  if (countPhoneDigits(input.phone) < 8) {
    return { isValid: false, error: 'Please enter a valid WhatsApp phone number.' };
  }

  if (!input.collegeName || input.collegeName.trim().length < 2) {
    return { isValid: false, error: 'Please enter your college or university name.' };
  }

  if (!input.cityState || input.cityState.trim().length < 2) {
    return { isValid: false, error: 'Please enter your college city and state.' };
  }

  if (!input.branch || input.branch.trim().length < 2) {
    return { isValid: false, error: 'Please specify your department or branch (e.g. CSE, AI, ECE).' };
  }

  if (!isLinkedInUrl(input.linkedinUrl)) {
    return { isValid: false, error: 'Please enter a valid LinkedIn profile URL for student verification.' };
  }

  if (!input.outreachPlan || input.outreachPlan.trim().length < 10) {
    return { isValid: false, error: 'Please briefly describe how you plan to connect CDG with student clubs or campus heads.' };
  }

  return { isValid: true };
};

/**
 * Submit campus ambassador application to Supabase with automatic retry
 */
export const submitCampusAmbassador = async (
  input: AmbassadorFormInput
): Promise<SubmissionResponse<CampusAmbassador>> => {
  const validation = validateAmbassadorInput(input);
  if (!validation.isValid) {
    return { success: false, error: validation.error };
  }

  const generatedRef = createReferenceId('AMB');

  const record: CampusAmbassadorInsert = {
    application_id: generatedRef,
    full_name: input.fullName.trim(),
    email: input.email.trim().toLowerCase(),
    phone: input.phone.trim(),
    college_name: input.collegeName.trim(),
    city_state: input.cityState.trim(),
    branch: input.branch.trim(),
    year_of_study: input.yearOfStudy,
    linkedin_url: input.linkedinUrl.trim(),
    club_involvement: input.clubInvolvement?.trim() || null,
    outreach_plan: input.outreachPlan.trim(),
    resume_url: input.resumeUrl || null,
    status: 'pending',
  };

  return insertSubmission<CampusAmbassador>('campus_ambassadors', record, generatedRef);
};

/**
 * Administrative: Fetch campus ambassador applications with filtering and pagination
 */
export const fetchCampusAmbassadors = (options: RecordFilterOptions = {}) =>
  listRecords<CampusAmbassador>(
    'campus_ambassadors',
    ['full_name', 'email', 'college_name', 'city_state', 'branch', 'application_id'],
    options
  );

/**
 * Administrative: Update an ambassador application's status or internal notes
 */
export const updateAmbassador = (
  id: string,
  changes: { status?: ApplicationStatus; internalNotes?: string }
): Promise<MutationResult> => reviewRecord('campus_ambassadors', id, changes);

/**
 * Export ambassador records to a CSV string
 */
export const exportAmbassadorsToCsv = (ambassadors: CampusAmbassador[]): string =>
  toCsv(
    [
      'Application ID', 'Full Name', 'Email', 'Phone', 'College Name', 'City & State', 'Branch', 'Year of Study',
      'LinkedIn URL', 'Club Involvement', 'Outreach Plan', 'Status', 'Internal Notes', 'Submitted At',
    ],
    ambassadors.map((a) => [
      a.application_id, a.full_name, a.email, a.phone, a.college_name, a.city_state, a.branch, a.year_of_study,
      a.linkedin_url, a.club_involvement, a.outreach_plan, a.status, a.internal_notes,
      new Date(a.created_at).toLocaleString(),
    ])
  );
