import { beforeEach, describe, expect, it, vi } from 'vitest';

const { insert, configured } = vi.hoisted(() => ({ insert: vi.fn(), configured: { value: true } }));
vi.mock('../src/lib/supabase', () => ({
  supabase: { from: () => ({ insert }) },
  isSupabaseConfigured: () => configured.value,
}));

import { isLinkedInUrl } from '../src/lib/submission';
import { submitCampusBooking } from '../src/services/campusBookingService';
import { submitHackathonInquiry } from '../src/services/hackathonService';

const booking = {
  institutionName: 'Test College', contactPerson: 'Test Person', designation: 'PROFESSOR', officialEmail: 'T@Example.test',
  phoneNumber: '+91 00000 00000', department: 'CSE', programType: 'Guest Lectures', preferredTopic: 'SQL', participants: '40-60',
  preferredDate: '2999-01-01', deliveryMode: 'Hybrid', sessionDuration: '90–120 min', venue: 'Auditorium',
};
const refused = { error: { code: '42501', message: 'row-level security' }, status: 401 };
const offline = { error: { message: 'Failed to fetch' }, status: 0 };
const saved = { error: null, status: 201 };

beforeEach(() => {
  insert.mockReset();
  configured.value = true;
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

describe('public submissions', () => {
  it('reports success only when the database accepted the booking', async () => {
    insert.mockResolvedValue(saved);
    const result = await submitCampusBooking({ ...booking, requestedExpert: 'A. Expert', requirements: 'Projector' });
    expect(result.success).toBe(true);
    expect(insert.mock.calls[0][0][0]).toMatchObject({
      booking_id: result.referenceId, official_email: 't@example.test', status: 'pending',
      requirements: 'Requested expert: A. Expert\nProjector',
    });
  });

  it('reports failure when the database refuses, without retrying', async () => {
    insert.mockResolvedValue(refused);
    const result = await submitCampusBooking(booking);
    expect(result.success).toBe(false);
    expect(result.referenceId).toBeUndefined();
    expect(insert).toHaveBeenCalledTimes(1);
  });

  it('retries a lost connection with the same reference', async () => {
    insert.mockResolvedValueOnce(offline).mockResolvedValueOnce(saved);
    expect((await submitCampusBooking(booking)).success).toBe(true);
    expect(insert.mock.calls[0][0][0].booking_id).toBe(insert.mock.calls[1][0][0].booking_id);
  });

  it('treats a duplicate on retry as already saved', async () => {
    insert.mockResolvedValueOnce(offline).mockResolvedValueOnce({ error: { code: '23505', message: 'duplicate' }, status: 409 });
    expect((await submitCampusBooking(booking)).success).toBe(true);
  });

  it('fails when the site has no database', async () => {
    configured.value = false;
    expect((await submitCampusBooking(booking)).success).toBe(false);
    expect(insert).not.toHaveBeenCalled();
  });

  it('refuses a date in the past', async () => {
    expect((await submitCampusBooking({ ...booking, preferredDate: '2020-01-01' })).success).toBe(false);
    expect(insert).not.toHaveBeenCalled();
  });

  it('saves hackathon inquiries and explains the daily limit', async () => {
    const inquiry = { type: 'college' as const, name: 'Test', email: 't@example.test', phone: '0000000000', organization: 'Test College' };
    insert.mockResolvedValueOnce(saved);
    expect((await submitHackathonInquiry(inquiry)).success).toBe(true);
    insert.mockResolvedValueOnce({ error: { code: 'P0001', message: 'submission_limit_reached' }, status: 400 });
    expect((await submitHackathonInquiry(inquiry)).error).toMatch(/already sent/);
  });
});

it('accepts only real LinkedIn addresses', () => {
  expect(isLinkedInUrl('https://www.linkedin.com/in/someone')).toBe(true);
  expect(isLinkedInUrl('https://linkedin.com.example.test/in/someone')).toBe(false);
  expect(isLinkedInUrl('javascript:alert("linkedin.com")')).toBe(false);
});
