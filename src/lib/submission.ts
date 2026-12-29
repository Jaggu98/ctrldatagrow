import { supabase, isSupabaseConfigured } from './supabase';
import { SubmissionResponse } from '../types/database';

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const countPhoneDigits = (phone: string): number => phone.replace(/\D/g, '').length;

/** True only for http(s) links on linkedin.com itself, not look-alike addresses. */
export const isLinkedInUrl = (value: string): boolean => {
  try {
    const url = new URL(value.trim());
    const host = url.hostname.toLowerCase();
    return /^https?:$/.test(url.protocol) && (host === 'linkedin.com' || host.endsWith('.linkedin.com'));
  } catch {
    return false;
  }
};

/** Reference shown to the visitor, for example CB-20261229-7K2M9Q. */
export const createReferenceId = (prefix: string): string => {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  const code = Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join('');
  return `${prefix}-${date}-${code}`;
};

const NOT_CONFIGURED = 'Online submissions are not switched on for this site yet. Nothing was saved. Please email connect@ctrldatagrow.in.';
const NOT_SAVED = 'We could not save your details. Nothing was submitted. Please try again, or email connect@ctrldatagrow.in.';
const OFFLINE = 'We could not reach our server. Nothing was submitted. Please check your connection and try again.';
const LIMIT_REACHED = 'This email address has already sent several requests today. Please try again tomorrow, or email connect@ctrldatagrow.in.';

const MAX_ATTEMPTS = 3;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Save one public form record. Visitors may insert but never read, so the row
 * is not requested back: asking for it makes the database refuse the insert.
 * Only network and server faults are retried.
 */
export const insertSubmission = async <T>(
  table: string,
  record: object,
  referenceId: string,
  adjustForSchema?: (record: any, error: any) => object | null
): Promise<SubmissionResponse<T>> => {
  if (!isSupabaseConfigured()) return { success: false, error: NOT_CONFIGURED };

  let current: object = record;
  let unreachable = false;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    let error: any = null;
    let status = 0;
    try {
      ({ error, status } = await supabase.from(table).insert([current]));
    } catch (thrown) {
      error = thrown;
    }

    if (!error) return { success: true, referenceId };

    // An earlier attempt was stored but its reply was lost.
    if (attempt > 1 && error.code === '23505') return { success: true, referenceId };

    if (String(error.message).includes('submission_limit_reached')) {
      return { success: false, error: LIMIT_REACHED };
    }

    const adjusted = adjustForSchema?.(current, error);
    if (adjusted) {
      current = adjusted;
      continue;
    }

    console.error(`Saving to ${table} failed:`, error);
    unreachable = status === 0;
    if (status !== 0 && status < 500) break;
    if (attempt < MAX_ATTEMPTS) await wait(attempt * 400);
  }

  return { success: false, error: unreachable ? OFFLINE : NOT_SAVED };
};
