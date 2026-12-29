import { supabase } from './supabase';
import { ApplicationStatus } from '../types/database';

export const ADMIN_PAGE_SIZE = 50;

export interface RecordFilterOptions {
  status?: ApplicationStatus | 'all';
  searchQuery?: string;
  limit?: number;
  offset?: number;
}

export interface MutationResult {
  success: boolean;
  error?: string;
}

const NOTHING_CHANGED = 'Nothing was changed. The record may be gone, or this account may not have administrator access.';

const messageOf = (error: any, fallback: string): string => error?.message || fallback;

/** Build an "any of these columns contains" filter with the search text safely quoted. */
export const buildSearchFilter = (columns: string[], term: string): string => {
  const escaped = term.trim().replace(/\\/g, '\\\\').replace(/"/g, '\\"');
  return columns.map((column) => `${column}.ilike."%${escaped}%"`).join(',');
};

export const listRecords = async <T>(
  table: string,
  searchColumns: string[],
  { status = 'all', searchQuery = '', limit = ADMIN_PAGE_SIZE, offset = 0 }: RecordFilterOptions
): Promise<{ records: T[]; totalCount: number; error?: string }> => {
  try {
    let query = supabase.from(table).select('*', { count: 'exact' });
    if (status !== 'all') query = query.eq('status', status);
    if (searchQuery.trim()) query = query.or(buildSearchFilter(searchColumns, searchQuery));

    const { data, error, count } = await query
      .order('created_at', { ascending: false })
      .order('id')
      .range(offset, offset + limit - 1);

    if (error) throw error;
    return { records: (data as T[]) || [], totalCount: count || 0 };
  } catch (error) {
    return { records: [], totalCount: 0, error: messageOf(error, 'The records could not be loaded.') };
  }
};

/**
 * Change a submission's status or notes. A blocked update changes zero rows
 * without raising an error, so the changed row is requested back and checked.
 */
export const reviewRecord = async (
  table: string,
  id: string,
  changes: { status?: ApplicationStatus; internalNotes?: string }
): Promise<MutationResult> => {
  try {
    const { data: sessionData } = await supabase.auth.getSession();
    const payload: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (changes.status) {
      payload.status = changes.status;
      payload.reviewed_by = sessionData.session?.user.id ?? null;
      payload.reviewed_at = new Date().toISOString();
    }
    if (changes.internalNotes !== undefined) payload.internal_notes = changes.internalNotes.trim() || null;

    const { data, error } = await supabase.from(table).update(payload).eq('id', id).select('id');
    if (error) throw error;
    return data?.length ? { success: true } : { success: false, error: NOTHING_CHANGED };
  } catch (error) {
    return { success: false, error: messageOf(error, 'The change could not be saved.') };
  }
};

/** Shared check for updates and deletes that return the affected ids. */
export const confirmChanged = (result: { data: unknown[] | null; error: any }): MutationResult => {
  if (result.error) return { success: false, error: messageOf(result.error, 'The change could not be saved.') };
  return result.data?.length ? { success: true } : { success: false, error: NOTHING_CHANGED };
};

/** Null means the answer could not be determined. */
export const checkIsAdmin = async (): Promise<boolean | null> => {
  const { data, error } = await supabase.rpc('is_admin');
  return error ? null : data === true;
};
