import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { Speaker, ApplicationStatus, SubmissionResponse } from '../types/database';
import { createReferenceId, countPhoneDigits, EMAIL_PATTERN, insertSubmission, isLinkedInUrl } from '../lib/submission';
import { listRecords, MutationResult, RecordFilterOptions, reviewRecord } from '../lib/adminRecords';
import { toCsv } from '../lib/csv';

export const SPEAKER_PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const SPEAKER_PHOTO_MAX_BYTES = 5 * 1024 * 1024;

export interface SpeakerFormInput {
  fullName: string;
  email: string;
  phone: string;
  designation: string;
  company: string;
  preferredMode: string;
  linkedinUrl: string;
  portfolioUrl?: string;
  topics: string;
  speakingExperience?: string;
  feeRange?: string;
  agreeVerify: boolean;
  photoFile?: File | null;
}

/**
 * Validate speaker registration form inputs
 */
export const validateSpeakerInput = (input: SpeakerFormInput): { isValid: boolean; error?: string } => {
  if (!input.fullName || input.fullName.trim().length < 2) {
    return { isValid: false, error: 'Please enter your full name.' };
  }

  if (!EMAIL_PATTERN.test(input.email.trim())) {
    return { isValid: false, error: 'Please enter a valid email address.' };
  }

  if (countPhoneDigits(input.phone) < 8) {
    return { isValid: false, error: 'Please enter a valid phone/WhatsApp number.' };
  }

  if (!input.designation || input.designation.trim().length < 2) {
    return { isValid: false, error: 'Please enter your current designation or role.' };
  }

  if (!input.company || input.company.trim().length < 2) {
    return { isValid: false, error: 'Please enter your company or organization name.' };
  }

  if (!isLinkedInUrl(input.linkedinUrl)) {
    return { isValid: false, error: 'Please enter a valid LinkedIn profile URL (mandatory for verification).' };
  }

  if (!input.topics || input.topics.trim().length < 3) {
    return { isValid: false, error: 'Please enter your key topics or domains of expertise.' };
  }

  if (!input.photoFile) {
    return { isValid: false, error: 'Please attach your profile photo.' };
  }
  if (!SPEAKER_PHOTO_TYPES.includes(input.photoFile.type) || input.photoFile.size > SPEAKER_PHOTO_MAX_BYTES) {
    return { isValid: false, error: 'Please attach a JPG, PNG or WebP photo of up to 5 MB.' };
  }

  return { isValid: true };
};

/**
 * Compresses an image file client-side to ensure fast loading and zero storage bloat
 */
export const compressImageToDataUrl = (file: File, maxDim = 800, quality = 0.85): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        let width = img.width;
        let height = img.height;
        if (width > height) {
          if (width > maxDim) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          }
        } else {
          if (height > maxDim) {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(e.target?.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(dataUrl);
      };
      img.onerror = () => reject(new Error('Failed to load image for processing'));
      img.src = e.target?.result as string;
    };
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });
};

/**
 * Upload a speaker photo to the public, image-only 'speaker-photos' bucket.
 * Returns null when storage is unavailable so the caller can fall back.
 */
export const uploadSpeakerPhoto = async (file: File, referenceId: string): Promise<string | null> => {
  try {
    if (!isSupabaseConfigured()) return null;

    const extension = { 'image/png': 'png', 'image/webp': 'webp' }[file.type] ?? 'jpg';
    const filePath = `speakers/${referenceId}-${crypto.randomUUID()}.${extension}`;
    const { error } = await supabase.storage
      .from('speaker-photos')
      .upload(filePath, file, { cacheControl: '3600', contentType: file.type });

    if (error) {
      console.warn('Photo upload failed, storing a compressed copy with the application:', error.message);
      return null;
    }
    return supabase.storage.from('speaker-photos').getPublicUrl(filePath).data.publicUrl;
  } catch (err) {
    console.warn('Photo upload failed:', err);
    return null;
  }
};

/**
 * Submit speaker application to Supabase with automatic retry on network glitches
 */
export const submitSpeakerApplication = async (
  input: SpeakerFormInput
): Promise<SubmissionResponse<Speaker>> => {
  const validation = validateSpeakerInput(input);
  if (!validation.isValid) {
    return { success: false, error: validation.error };
  }

  const generatedRef = createReferenceId('SPK');

  let photoUrl: string | null = null;
  if (input.photoFile && isSupabaseConfigured()) {
    photoUrl = await uploadSpeakerPhoto(input.photoFile, generatedRef);
    if (!photoUrl) {
      try {
        photoUrl = await compressImageToDataUrl(input.photoFile, 600, 0.85);
      } catch {
        return { success: false, error: 'We could not read that photo. Please attach a different one.' };
      }
    }
  }

  const record = {
    registration_id: generatedRef,
    full_name: input.fullName.trim(),
    email: input.email.trim().toLowerCase(),
    phone: input.phone.trim(),
    designation: input.designation.trim(),
    company: input.company.trim(),
    preferred_mode: input.preferredMode,
    linkedin_url: input.linkedinUrl.trim(),
    portfolio_url: input.portfolioUrl?.trim() || null,
    topics: input.topics.trim(),
    speaking_experience: input.speakingExperience?.trim() || null,
    fee_range: input.feeRange?.trim() || null,
    agree_verify: input.agreeVerify,
    photo_url: photoUrl,
    status: 'pending',
  };

  // Databases created before the photo_url column existed keep the photo in resume_url.
  return insertSubmission<Speaker>('speakers', record, generatedRef, (current, error) => {
    const missingColumn = error.code === 'PGRST204' && String(error.message).includes('photo_url');
    if (!missingColumn || !('photo_url' in current)) return null;
    const { photo_url, ...rest } = current;
    return { ...rest, resume_url: photo_url };
  });
};

/**
 * Administrative: Fetch speaker applications with filtering and pagination
 */
export const fetchSpeakers = (options: RecordFilterOptions = {}) =>
  listRecords<Speaker>(
    'speakers',
    ['full_name', 'email', 'company', 'designation', 'topics', 'registration_id'],
    options
  );

/**
 * Administrative: Update a speaker application's status or internal notes
 */
export const updateSpeaker = (
  id: string,
  changes: { status?: ApplicationStatus; internalNotes?: string }
): Promise<MutationResult> => reviewRecord('speakers', id, changes);

/**
 * Export speaker records to a CSV string
 */
export const exportSpeakersToCsv = (speakers: Speaker[]): string =>
  toCsv(
    [
      'Registration ID', 'Full Name', 'Email', 'Phone', 'Designation', 'Company', 'Preferred Mode', 'LinkedIn URL',
      'Portfolio URL', 'Topics', 'Speaking Experience', 'Fee Range', 'Photo Attached', 'Status', 'Internal Notes', 'Submitted At',
    ],
    speakers.map((s) => [
      s.registration_id, s.full_name, s.email, s.phone, s.designation, s.company, s.preferred_mode, s.linkedin_url,
      s.portfolio_url, s.topics, s.speaking_experience, s.fee_range, s.photo_url || s.resume_url ? 'Yes' : 'No',
      s.status, s.internal_notes, new Date(s.created_at).toLocaleString(),
    ])
  );
