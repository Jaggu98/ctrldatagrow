import { HackathonInquiry, HackathonInquiryType, ApplicationStatus, SubmissionResponse } from '../types/database';
import { createReferenceId, countPhoneDigits, EMAIL_PATTERN, insertSubmission } from '../lib/submission';
import { listRecords, MutationResult, RecordFilterOptions, reviewRecord } from '../lib/adminRecords';
import { toCsv } from '../lib/csv';

export interface HackathonInquiryInput {
  type: HackathonInquiryType;
  name: string;
  email: string;
  phone: string;
  organization: string;
  eventOrTier?: string;
  expectedScale?: string;
  notes?: string;
}

const TABLE = 'hackathon_inquiries';

export const submitHackathonInquiry = async (
  input: HackathonInquiryInput
): Promise<SubmissionResponse<HackathonInquiry>> => {
  if (input.name.trim().length < 2) return { success: false, error: 'Please enter your name.' };
  if (!EMAIL_PATTERN.test(input.email.trim())) return { success: false, error: 'Please enter a valid email address.' };
  if (countPhoneDigits(input.phone) < 8) return { success: false, error: 'Please enter a valid phone number.' };
  if (input.organization.trim().length < 2) {
    return { success: false, error: input.type === 'college' ? 'Please enter your college name.' : 'Please enter your company name.' };
  }

  const referenceId = createReferenceId('HK');
  return insertSubmission<HackathonInquiry>(
    TABLE,
    {
      inquiry_id: referenceId,
      inquiry_type: input.type,
      contact_name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      phone: input.phone.trim(),
      organization: input.organization.trim(),
      event_or_tier: input.eventOrTier?.trim() || null,
      expected_scale: input.expectedScale?.trim() || null,
      notes: input.notes?.trim() || null,
      status: 'pending',
    },
    referenceId
  );
};

export const fetchHackathonInquiries = (options: RecordFilterOptions = {}) =>
  listRecords<HackathonInquiry>(
    TABLE,
    ['contact_name', 'email', 'organization', 'event_or_tier', 'inquiry_id'],
    options
  );

export const updateHackathonInquiry = (
  id: string,
  changes: { status?: ApplicationStatus; internalNotes?: string }
): Promise<MutationResult> => reviewRecord(TABLE, id, changes);

export const exportHackathonInquiriesToCsv = (inquiries: HackathonInquiry[]): string =>
  toCsv(
    ['Inquiry ID', 'Type', 'Name', 'Email', 'Phone', 'Organization', 'Event / Tier', 'Expected Scale', 'Notes', 'Status', 'Internal Notes', 'Submitted At'],
    inquiries.map((i) => [
      i.inquiry_id, i.inquiry_type, i.contact_name, i.email, i.phone, i.organization, i.event_or_tier,
      i.expected_scale, i.notes, i.status, i.internal_notes, new Date(i.created_at).toLocaleString(),
    ])
  );
