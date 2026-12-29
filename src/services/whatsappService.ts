import { ApplicationStatus } from '../types/database';

/**
 * WhatsApp Notification and Messaging Helper
 * Generates direct wa.me deep-links and handles notification templates
 */

// CDG desk WhatsApp number, set per deployment. Buttons that message the desk
// are hidden while this is empty, so nobody is sent to a stranger's number.
export const CDG_OFFICIAL_WHATSAPP = String(import.meta.env.VITE_CDG_WHATSAPP_NUMBER ?? '').replace(/\D/g, '');

const SITE_URL = 'https://ctrldatagrow.in';

/**
 * Format raw phone number into clean E.164 without '+' or spaces for wa.me links
 * e.g., '+91 98765 43210' -> '919876543210'
 * e.g., '9876543210' (10-digit Indian number) -> '919876543210'
 */
export const formatWhatsAppNumber = (phone: string, defaultCountryCode: string = '91'): string => {
  const digits = phone.replace(/\D/g, '');
  if (!digits) return '';

  // If 10 digits, prepend default country code (India = 91)
  if (digits.length === 10) {
    return `${defaultCountryCode}${digits}`;
  }
  // Indian numbers are often typed with a leading 0
  if (digits.length === 11 && digits.startsWith('0')) {
    return `${defaultCountryCode}${digits.slice(1)}`;
  }
  return digits;
};

/**
 * Generate deep link to WhatsApp
 */
export const createWhatsAppLink = (phone: string, message: string): string => {
  const cleanPhone = formatWhatsAppNumber(phone);
  const encodedText = encodeURIComponent(message.trim());
  return `https://wa.me/${cleanPhone}?text=${encodedText}`;
};

/**
 * Open WhatsApp in a new browser tab/window
 */
export const openWhatsApp = (phone: string, message: string): void => {
  const url = createWhatsAppLink(phone, message);
  if (typeof window !== 'undefined') {
    window.open(url, '_blank', 'noopener,noreferrer');
  }
};

// ====================================================================
// Notification Message Templates
// ====================================================================

/**
 * 1. Acknowledgement message sent to applicant right after submitting Speaker Application
 */
export const getSpeakerSubmissionUserMessage = (fullName: string, refId: string): string => {
  return `Hi ${fullName},

Thank you for applying to become a Resource Person for *Ctrl + Data + Grow (CDG)*.

📋 *Application Ref:* ${refId}
🔍 *Status:* Under Review

Our editorial committee is currently verifying your LinkedIn profile and professional designations. We will notify you here once your profile is verified and listed.

Warm regards,
*Editorial & Academic Desk*
Ctrl + Data + Grow
${SITE_URL}`;
};

/**
 * 2. Alert message sent to CDG Admin/Team when a new Speaker applies
 */
export const getSpeakerSubmissionAdminAlert = (params: {
  fullName: string;
  designation: string;
  company: string;
  topics: string;
  phone: string;
  refId: string;
}): string => {
  return `🚨 *New Speaker Application Received*

👤 *Name:* ${params.fullName}
💼 *Role:* ${params.designation} at ${params.company}
🎯 *Topics:* ${params.topics}
📱 *Phone:* ${params.phone}
🆔 *Ref ID:* ${params.refId}

Review in Admin Portal:
${SITE_URL}/admin`;
};

/**
 * 3. Official confirmation message sent to Speaker when Admin approves their application
 */
export const getSpeakerApprovedConfirmationMessage = (fullName: string, refId: string): string => {
  return `🎉 *Congratulations, ${fullName}!*

Your application to join the *Ctrl + Data + Grow Verified Resource Persons Network* has been officially *APPROVED*!

✅ *Registration Ref:* ${refId}
🌐 *Status:* Approved

Our academic liaison desk will now connect you with partner institutions and college tech symposiums matching your session preferences.

Welcome aboard!
*Ctrl + Data + Grow Liaison Desk*`;
};

/**
 * 4. Acknowledgement message sent to College Representative right after submitting Campus Booking
 */
export const getCampusBookingUserMessage = (contactPerson: string, institution: string, refId: string, topic: string): string => {
  return `Dear ${contactPerson},

Thank you for submitting a Campus Booking Request for *${institution}* with *Ctrl + Data + Grow*.

🏛️ *Institution:* ${institution}
📚 *Topic:* ${topic}
📋 *Booking Ref:* ${refId}
⏳ *Status:* Under Schedule & Expert Verification

Our academic liaison desk is currently reviewing expert availability for your preferred date and curriculum requirements. We will send you an official confirmation shortly.

Warm regards,
*Academic Liaison Desk*
Ctrl + Data + Grow`;
};

/**
 * 5. Alert message sent to CDG Admin/Team when a new Campus Booking is received
 */
export const getCampusBookingAdminAlert = (params: {
  institution: string;
  contactPerson: string;
  phone: string;
  preferredDate: string;
  topic: string;
  refId: string;
}): string => {
  return `🎓 *New Campus Booking Request*

🏛️ *Institution:* ${params.institution}
👤 *Contact:* ${params.contactPerson}
📱 *Phone:* ${params.phone}
🗓️ *Preferred Date:* ${params.preferredDate}
📚 *Topic:* ${params.topic}
🆔 *Booking Ref:* ${params.refId}

Review and confirm in Admin Portal:
${SITE_URL}/admin`;
};

/**
 * 6. Official confirmation message sent to College Representative when Admin confirms the booking
 */
export const getCampusBookingApprovedConfirmationMessage = (params: {
  contactPerson: string;
  institution: string;
  refId: string;
  preferredDate: string;
  topic: string;
  deliveryMode: string;
}): string => {
  return `✅ *Campus Session Confirmed!*

Dear ${params.contactPerson},

We are thrilled to confirm your requested academic session for *${params.institution}*!

📋 *Booking Ref:* ${params.refId}
📚 *Topic:* ${params.topic}
🗓️ *Scheduled Date:* ${params.preferredDate}
📡 *Mode:* ${params.deliveryMode}
🟢 *Status:* Confirmed

Our academic coordinator will reach out to finalize the session links, lab setups, and speaker logistics.

Warm regards,
*Ctrl + Data + Grow Academic Liaison Team*`;
};

/**
 * 7. Status message for ambassadors and hackathon inquiries, and for speakers and
 *    bookings that are not approved, so an approval is never sent by mistake
 */
export const getStatusUpdateMessage = (params: {
  name: string;
  subject: string;
  refId: string;
  status: ApplicationStatus;
}): string => {
  const line =
    params.status === 'approved'
      ? 'Good news: it has been approved. Our team will contact you about the next steps.'
      : params.status === 'rejected'
      ? 'Thank you for your interest. We are not able to take this forward at the moment. You are welcome to write to us again.'
      : 'We have received it and our team is reviewing the details. We will contact you as soon as there is an update.';

  return `Hi ${params.name},

This is an update from *Ctrl + Data + Grow* about ${params.subject}.

📋 *Ref:* ${params.refId}

${line}

Warm regards,
*Ctrl + Data + Grow*
${SITE_URL}`;
};
