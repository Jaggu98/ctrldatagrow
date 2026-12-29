import { CampusBooking, CampusBookingInsert, ApplicationStatus, SubmissionResponse } from '../types/database';
import { createReferenceId, countPhoneDigits, EMAIL_PATTERN, insertSubmission } from '../lib/submission';
import { listRecords, MutationResult, RecordFilterOptions, reviewRecord } from '../lib/adminRecords';
import { toCsv } from '../lib/csv';
import { todayIso } from '../data/bookingOptions';

export interface CampusBookingFormInput {
  institutionName: string;
  contactPerson: string;
  designation: string;
  officialEmail: string;
  phoneNumber: string;
  collegeLocation?: string;
  department: string;
  programType: string;
  preferredTopic: string;
  participants: string;
  preferredDate: string;
  alternativeDate?: string;
  deliveryMode: string;
  sessionDuration: string;
  venue: string;
  budgetRange?: string;
  requirements?: string;
  requestedExpert?: string;
}

/**
 * Submit Campus Booking Form to Supabase
 */
export const submitCampusBooking = async (
  input: CampusBookingFormInput
): Promise<SubmissionResponse<CampusBooking>> => {
  if (!input.institutionName || input.institutionName.trim().length < 2) {
    return { success: false, error: 'Please enter institution name.' };
  }
  if (!input.contactPerson || input.contactPerson.trim().length < 2) {
    return { success: false, error: 'Please enter contact person name.' };
  }
  if (!EMAIL_PATTERN.test(input.officialEmail.trim())) {
    return { success: false, error: 'Please enter a valid official email address.' };
  }
  if (countPhoneDigits(input.phoneNumber) < 8) {
    return { success: false, error: 'Please enter a valid phone number.' };
  }
  if (!input.preferredDate) {
    return { success: false, error: 'Please select a preferred date for the session.' };
  }

  const today = todayIso();
  if (input.preferredDate < today || (input.alternativeDate && input.alternativeDate < today)) {
    return { success: false, error: 'Please choose session dates that are not in the past.' };
  }

  const generatedRef = createReferenceId('CB');
  const requirements = [
    input.requestedExpert ? `Requested expert: ${input.requestedExpert}` : '',
    input.requirements?.trim() || '',
  ].filter(Boolean).join('\n');

  const record: CampusBookingInsert = {
    booking_id: generatedRef,
    institution_name: input.institutionName.trim(),
    contact_person: input.contactPerson.trim(),
    designation: input.designation.trim(),
    official_email: input.officialEmail.trim().toLowerCase(),
    phone_number: input.phoneNumber.trim(),
    college_location: input.collegeLocation?.trim() || null,
    department: input.department.trim(),
    program_type: input.programType.trim(),
    preferred_topic: input.preferredTopic.trim(),
    participants: input.participants.trim(),
    preferred_date: input.preferredDate,
    alternative_date: input.alternativeDate || null,
    delivery_mode: input.deliveryMode.trim(),
    session_duration: input.sessionDuration.trim(),
    venue: input.venue.trim(),
    budget_range: input.budgetRange?.trim() || null,
    requirements: requirements || null,
    status: 'pending',
  };

  return insertSubmission<CampusBooking>('campus_bookings', record, generatedRef);
};

/**
 * Fetch campus bookings for Admin
 */
export const fetchCampusBookings = (options: RecordFilterOptions = {}) =>
  listRecords<CampusBooking>(
    'campus_bookings',
    ['institution_name', 'contact_person', 'official_email', 'booking_id', 'preferred_topic'],
    options
  );

/**
 * Update a campus booking's status or internal notes
 */
export const updateBooking = (
  id: string,
  changes: { status?: ApplicationStatus; internalNotes?: string }
): Promise<MutationResult> => reviewRecord('campus_bookings', id, changes);

/**
 * Export bookings to a CSV string
 */
export const exportBookingsToCsv = (bookings: CampusBooking[]): string =>
  toCsv(
    [
      'Booking ID', 'Institution Name', 'Contact Person', 'Designation', 'Official Email', 'Phone Number',
      'Location', 'Department', 'Program Type', 'Topic', 'Participants', 'Preferred Date', 'Alternative Date',
      'Delivery Mode', 'Duration', 'Venue', 'Budget', 'Requirements', 'Status', 'Internal Notes', 'Submitted At',
    ],
    bookings.map((b) => [
      b.booking_id, b.institution_name, b.contact_person, b.designation, b.official_email, b.phone_number,
      b.college_location, b.department, b.program_type, b.preferred_topic, b.participants, b.preferred_date,
      b.alternative_date, b.delivery_mode, b.session_duration, b.venue, b.budget_range, b.requirements,
      b.status, b.internal_notes, new Date(b.created_at).toLocaleString(),
    ])
  );
