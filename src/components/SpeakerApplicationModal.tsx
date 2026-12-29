import React, { useState } from 'react';
import {
  X,
  CheckCircle2,
  Linkedin,
  Globe,
  Award,
  DollarSign,
  ShieldCheck,
  User,
  Mail,
  Phone,
  Briefcase,
  AlertCircle,
  Loader2,
  Camera,
  Upload,
  Trash2,
  MessageSquare,
  Share2
} from 'lucide-react';
import { submitSpeakerApplication, SPEAKER_PHOTO_MAX_BYTES, SPEAKER_PHOTO_TYPES } from '../services/speakerService';
import { useDialog } from '../lib/useDialog';
import {
  openWhatsApp,
  getSpeakerSubmissionUserMessage,
  getSpeakerSubmissionAdminAlert,
  CDG_OFFICIAL_WHATSAPP
} from '../services/whatsappService';

interface SpeakerApplicationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const initialFormState = {
  fullName: '',
  email: '',
  phone: '',
  designation: '',
  company: '',
  preferredMode: 'Both Online & Offline (Weekends)',
  linkedinUrl: '',
  portfolioUrl: '',
  topics: '',
  speakingExperience: '',
  feeRange: '₹5,000 - ₹15,000 per 90-min session',
  agreeVerify: true,
};

export const SpeakerApplicationModal: React.FC<SpeakerApplicationModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [formData, setFormData] = useState(initialFormState);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [registrationId, setRegistrationId] = useState<string>('');

  const handleRemovePhoto = () => {
    setPhotoFile(null);
    if (photoPreview) {
      URL.revokeObjectURL(photoPreview);
      setPhotoPreview(null);
    }
  };

  const handleReset = () => {
    setFormData(initialFormState);
    handleRemovePhoto();
    setSubmitted(false);
    setErrorMessage(null);
    setRegistrationId('');
    onClose();
  };

  // After a finished application, closing always clears it for the next person.
  const handleClose = () => (submitted ? handleReset() : onClose());

  const dialog = useDialog(isOpen, handleClose, 'Resource person application');

  if (!isOpen) return null;

  const attachPhoto = (file: File | undefined) => {
    setPhotoError(null);
    if (!file) return;

    if (!SPEAKER_PHOTO_TYPES.includes(file.type)) {
      setPhotoError('Please upload an image file (JPG, PNG, or WebP).');
      return;
    }

    if (file.size > SPEAKER_PHOTO_MAX_BYTES) {
      setPhotoError('Image size exceeds 5MB. Please upload a smaller image.');
      return;
    }

    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoFile(file);
    const previewUrl = URL.createObjectURL(file);
    setPhotoPreview(previewUrl);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    if (!photoFile) {
      setPhotoError('Please attach your profile photo.');
      document.getElementById('speaker-photo-upload')?.scrollIntoView({ block: 'center' });
      return;
    }
    setLoading(true);

    try {
      const result = await submitSpeakerApplication({
        ...formData,
        photoFile,
      });

      if (result.success) {
        setRegistrationId(result.referenceId || '');
        setSubmitted(true);
      } else {
        setErrorMessage(result.error || 'Failed to submit application. Please verify your details.');
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/65 backdrop-blur-sm animate-in fade-in duration-200">
      <div {...dialog} className="bg-white rounded-2xl max-w-2xl w-full outline-none p-4 sm:p-6 shadow-2xl border border-[#C6E0E2] max-h-[92vh] overflow-y-auto relative">
        
        {/* Close button */}
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          aria-label="Close modal"
        >
          <X className="w-4 h-4" />
        </button>

        {!submitted ? (
          <div>
            {/* Header matching Image 3 */}
            <div className="mb-4">
              <div className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#0364ED]/15 border border-[#0364ED]/30 text-[#0364ED] text-[10px] font-bold tracking-widest uppercase mb-1.5">
                <span>Resource Person Application • Verified Network</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-[#021D41] tracking-tight flex flex-wrap items-center gap-x-1.5 gap-y-1">
                <span>Apply to Become a</span>
                <span className="text-[#027B6F]">Resource Person</span>
                <span>for</span>
                <img
                  src="/assets/cdg-emblem.png"
                  alt="CDG"
                  className="inline-block h-6 sm:h-7 w-auto object-contain align-middle"
                />
              </h3>
              <p className="text-xs text-[#3D5B7E] mt-1 font-normal">
                Tell us about your background, session availability and session topics. All profiles undergo human LinkedIn verification before listing.
              </p>
            </div>

            {/* LinkedIn Verification Protocol Notice */}
            <div className="p-3 rounded-xl bg-[#E5F2F2] border border-[#C6E0E2] flex items-start gap-2.5 mb-4">
              <ShieldCheck className="w-4 h-4 text-[#027B6F] flex-shrink-0 mt-0.5" />
              <div className="text-[11px] text-[#021D41] leading-relaxed">
                <strong className="text-[#027B6F] font-bold">Rigorous Profile Verification Protocol: </strong>
                To protect partner colleges and students, our editorial committee verifies work history and designations via LinkedIn before any speaker is featured in our directory.
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Row 1: Full Name & Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="speaker-fullName" className="text-[11px] font-bold text-[#021D41] mb-1 flex items-center gap-1">
                    <User className="w-3 h-3 text-[#027B6F]" />
                    <span>Full Name *</span>
                  </label>
                  <input id="speaker-fullName"
                    type="text"
                    required
                    placeholder="e.g. Vikram Malhotra"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className="w-full bg-[#F0F6FA] border border-[#C6E0E2] rounded-xl px-3.5 py-2.5 text-xs text-[#021D41] font-medium focus:outline-none focus:ring-2 focus:ring-[#027B6F]/20 focus:border-[#027B6F]"
                  />
                </div>

                <div>
                  <label htmlFor="speaker-email" className="text-[11px] font-bold text-[#021D41] mb-1 flex items-center gap-1">
                    <Mail className="w-3 h-3 text-[#027B6F]" />
                    <span>Email Address *</span>
                  </label>
                  <input id="speaker-email"
                    type="email"
                    required
                    placeholder="vikram@domain.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full bg-[#F0F6FA] border border-[#C6E0E2] rounded-xl px-3.5 py-2.5 text-xs text-[#021D41] font-medium focus:outline-none focus:ring-2 focus:ring-[#027B6F]/20 focus:border-[#027B6F]"
                  />
                </div>
              </div>

              {/* Row 2: Phone & Current Designation */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="speaker-phone" className="text-[11px] font-bold text-[#021D41] mb-1 flex items-center gap-1">
                    <Phone className="w-3 h-3 text-[#027B6F]" />
                    <span>Phone / WhatsApp Number *</span>
                  </label>
                  <input id="speaker-phone"
                    type="tel"
                    required
                    placeholder="+91 98765 43210"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full bg-[#F0F6FA] border border-[#C6E0E2] rounded-xl px-3.5 py-2.5 text-xs text-[#021D41] font-medium focus:outline-none focus:ring-2 focus:ring-[#027B6F]/20 focus:border-[#027B6F]"
                  />
                </div>

                <div>
                  <label htmlFor="speaker-designation" className="text-[11px] font-bold text-[#021D41] mb-1 flex items-center gap-1">
                    <Briefcase className="w-3 h-3 text-[#027B6F]" />
                    <span>Current Designation / Role *</span>
                  </label>
                  <input id="speaker-designation"
                    type="text"
                    required
                    placeholder="e.g. Senior Staff Engineer / AI Researcher"
                    value={formData.designation}
                    onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                    className="w-full bg-[#F0F6FA] border border-[#C6E0E2] rounded-xl px-3.5 py-2.5 text-xs text-[#021D41] font-medium focus:outline-none focus:ring-2 focus:ring-[#027B6F]/20 focus:border-[#027B6F]"
                  />
                </div>
              </div>

              {/* Row 3: Company & Preferred Session Mode */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="speaker-company" className="text-[11px] font-bold text-[#021D41] mb-1 block">
                    Company / Organization *
                  </label>
                  <input id="speaker-company"
                    type="text"
                    required
                    placeholder="e.g. Microsoft / Amazon / Leading Tech Org"
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    className="w-full bg-[#F0F6FA] border border-[#C6E0E2] rounded-xl px-3.5 py-2.5 text-xs text-[#021D41] font-medium focus:outline-none focus:ring-2 focus:ring-[#027B6F]/20 focus:border-[#027B6F]"
                  />
                </div>

                <div>
                  <label htmlFor="speaker-preferredMode" className="text-[11px] font-bold text-[#021D41] mb-1 block">
                    Preferred Session Mode &amp; Availability *
                  </label>
                  <select id="speaker-preferredMode"
                    value={formData.preferredMode}
                    onChange={(e) => setFormData({ ...formData, preferredMode: e.target.value })}
                    className="w-full bg-[#F0F6FA] border border-[#C6E0E2] rounded-xl px-3.5 py-2.5 text-xs text-[#021D41] font-medium focus:outline-none focus:ring-2 focus:ring-[#027B6F]/20 focus:border-[#027B6F]"
                  >
                    <option value="Both Online & Offline (Weekends)">Both Online &amp; Offline (Weekends)</option>
                    <option value="Hackathon Jury & Mentorship Only">Hackathon Jury &amp; Mentorship</option>
                    <option value="On-Campus Offline Guest Keynotes Only">On-Campus Offline Guest Keynotes</option>
                    <option value="Online Virtual Workshops (Saturdays/Sundays)">Online Virtual Workshops (Weekends)</option>
                  </select>
                </div>
              </div>

              {/* Row 4: LinkedIn Profile URL (Crucial) & Portfolio Link */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="speaker-linkedinUrl" className="text-[11px] font-bold text-[#021D41] mb-1 flex items-center gap-1">
                    <Linkedin className="w-3.5 h-3.5 text-[#0077B5]" />
                    <span>LinkedIn Profile URL * (Mandatory for Verification)</span>
                  </label>
                  <input id="speaker-linkedinUrl"
                    type="url"
                    required
                    placeholder="https://linkedin.com/in/username"
                    value={formData.linkedinUrl}
                    onChange={(e) => setFormData({ ...formData, linkedinUrl: e.target.value })}
                    className="w-full bg-[#F0F6FA] border border-[#C6E0E2] rounded-xl px-3.5 py-2.5 text-xs text-[#021D41] font-medium focus:outline-none focus:ring-2 focus:ring-[#0077B5]/20 focus:border-[#0077B5]"
                  />
                </div>

                <div>
                  <label htmlFor="speaker-portfolioUrl" className="text-[11px] font-bold text-[#021D41] mb-1 flex items-center gap-1">
                    <Globe className="w-3.5 h-3.5 text-[#027B6F]" />
                    <span>Portfolio / GitHub / YouTube Link</span>
                  </label>
                  <input id="speaker-portfolioUrl"
                    type="url"
                    placeholder="https://yourportfolio.com or github"
                    value={formData.portfolioUrl}
                    onChange={(e) => setFormData({ ...formData, portfolioUrl: e.target.value })}
                    className="w-full bg-[#F0F6FA] border border-[#C6E0E2] rounded-xl px-3.5 py-2.5 text-xs text-[#021D41] font-medium focus:outline-none focus:ring-2 focus:ring-[#027B6F]/20 focus:border-[#027B6F]"
                  />
                </div>
              </div>

              {/* Professional Profile Photo / Headshot Attachment */}
              <div className="p-3.5 sm:p-4 rounded-xl bg-[#ECF5F7] border border-[#C6E0E2] space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="text-[11px] font-bold text-[#021D41] flex items-center gap-1.5">
                    <Camera className="w-3.5 h-3.5 text-[#027B6F]" />
                    <span>Professional Profile Photo / Headshot *</span>
                  </span>
                  <span className="text-[10px] font-semibold text-[#027B6F] bg-[#027B6F]/10 px-2 py-0.5 rounded-full border border-[#027B6F]/20">
                    JPG, PNG, WebP • Max 5MB
                  </span>
                </div>

                {!photoPreview ? (
                  <div>
                    <label
                      htmlFor="speaker-photo-upload"
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        attachPhoto(e.dataTransfer.files[0]);
                      }}
                      className="relative focus-within:border-[#027B6F] focus-within:ring-2 focus-within:ring-[#027B6F]/30 flex flex-col items-center justify-center p-4 border-2 border-dashed border-[#A8D3D4] hover:border-[#027B6F] bg-white rounded-xl cursor-pointer transition-all hover:bg-[#F6FAF9] group text-center"
                    >
                      <div className="w-10 h-10 rounded-full bg-[#027B6F]/10 flex items-center justify-center text-[#027B6F] group-hover:scale-110 group-hover:bg-[#027B6F] group-hover:text-white transition-all mb-2">
                        <Upload className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-bold text-[#021D41] group-hover:text-[#027B6F]">
                        Click to attach professional profile photo or drag &amp; drop
                      </span>
                      <span className="text-[11px] text-slate-500 mt-0.5">
                        Square headshot, corporate portrait, or speaking stage picture
                      </span>
                      <input
                        id="speaker-photo-upload"
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/jpg"
                        onChange={(e) => {
                          attachPhoto(e.target.files?.[0]);
                          e.target.value = '';
                        }}
                        className="sr-only"
                      />
                    </label>
                  </div>
                ) : (
                  <div className="p-2.5 bg-white rounded-xl border border-[#C6E0E2] flex items-center justify-between gap-3 shadow-sm">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative w-12 h-12 rounded-xl overflow-hidden border-2 border-[#027B6F] shrink-0 bg-slate-100 shadow-sm">
                        <img
                          src={photoPreview}
                          alt="Profile Preview"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#021D41] truncate">
                          {photoFile?.name || 'speaker-photo.jpg'}
                        </p>
                        <p className="text-[10px] text-slate-500">
                          {photoFile ? `${(photoFile.size / 1024).toFixed(0)} KB • Ready for verification` : 'Attached'}
                        </p>
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-600 mt-0.5">
                          <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                          <span>Photo attached successfully</span>
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <label
                        htmlFor="speaker-photo-upload"
                        className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-[#027B6F] hover:bg-[#027B6F]/10 cursor-pointer transition-colors border border-[#027B6F]/30"
                      >
                        Change
                      </label>
                      <button
                        type="button"
                        onClick={handleRemovePhoto}
                        className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 hover:text-red-700 cursor-pointer transition-colors"
                        title="Remove photo"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <input
                        id="speaker-photo-upload"
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/jpg"
                        onChange={(e) => {
                          attachPhoto(e.target.files?.[0]);
                          e.target.value = '';
                        }}
                        className="sr-only"
                      />
                    </div>
                  </div>
                )}

                {photoError && (
                  <p role="alert" className="text-[11px] text-red-600 font-semibold flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>{photoError}</span>
                  </p>
                )}

                <p className="text-[10px] text-slate-500 leading-normal">
                  📸 Your professional photo will be featured on your verified speaker card, college workshop flyers, and lecture hall announcements.
                </p>
              </div>

              {/* Row 5: Topics / Domains of Expertise */}
              <div>
                <label htmlFor="speaker-topics" className="text-[11px] font-bold text-[#021D41] mb-1 flex items-center justify-between">
                  <span className="flex items-center gap-1">
                    <Award className="w-3 h-3 text-[#027B6F]" />
                    <span>Topics / Domains of Expertise *</span>
                  </span>
                  <span className="text-[10px] text-[#027B6F] font-medium">SQL • Analytics • Python • Power BI</span>
                </label>
                <textarea id="speaker-topics"
                  required
                  rows={2}
                  placeholder="e.g. SQL & MySQL, Business Analytics, Python, Microsoft Excel, Azure Databricks, Power BI, Tableau, Business Intelligence, Data-driven Decision Making, Career Growth..."
                  value={formData.topics}
                  onChange={(e) => setFormData({ ...formData, topics: e.target.value })}
                  className="w-full bg-[#F0F6FA] border border-[#C6E0E2] rounded-xl px-3.5 py-2 text-xs text-[#021D41] font-medium focus:outline-none focus:ring-2 focus:ring-[#027B6F]/20 focus:border-[#027B6F]"
                />
                <p className="text-[10px] text-slate-500 mt-1">
                  Popular topics: SQL, MySQL, Business Analytics, Python (Programming Language), Microsoft Excel, Azure Databricks, Power BI, Tableau, Business Intelligence, Data-driven Decision Making, Career Growth.
                </p>
              </div>

              {/* Row 6: Past Speaking & Training Experience */}
              <div>
                <label htmlFor="speaker-speakingExperience" className="text-[11px] font-bold text-[#021D41] mb-1 block">
                  Past Speaking &amp; Training Experience
                </label>
                <textarea id="speaker-speakingExperience"
                  rows={2}
                  placeholder="Briefly mention key colleges, conferences, internal tech symposiums, or companies where you delivered sessions..."
                  value={formData.speakingExperience}
                  onChange={(e) => setFormData({ ...formData, speakingExperience: e.target.value })}
                  className="w-full bg-[#F0F6FA] border border-[#C6E0E2] rounded-xl px-3.5 py-2 text-xs text-[#021D41] font-medium focus:outline-none focus:ring-2 focus:ring-[#027B6F]/20 focus:border-[#027B6F]"
                />
              </div>

              {/* Row 7: Expected Fee Range per Session */}
              <div>
                <label htmlFor="speaker-feeRange" className="text-[11px] font-bold text-[#021D41] mb-1 flex items-center gap-1">
                  <DollarSign className="w-3 h-3 text-[#2E961C]" />
                  <span>Expected Honorarium / Fee Range per Session (₹)</span>
                </label>
                <input id="speaker-feeRange"
                  type="text"
                  placeholder="e.g. ₹5,000 - ₹10,000 per 90-min session (or Pro-bono / Volunteer for students)"
                  value={formData.feeRange}
                  onChange={(e) => setFormData({ ...formData, feeRange: e.target.value })}
                  className="w-full bg-[#F0F6FA] border border-[#C6E0E2] rounded-xl px-3.5 py-2.5 text-xs text-[#021D41] font-medium focus:outline-none focus:ring-2 focus:ring-[#027B6F]/20 focus:border-[#027B6F]"
                />
              </div>

              {/* Error Alert Banner */}
              {errorMessage && (
                <div role="alert" className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-500 mt-0.5" />
                  <div className="space-y-0.5">
                    <p className="font-semibold text-red-800">Submission Error</p>
                    <p className="text-[11px] text-red-600 leading-relaxed">{errorMessage}</p>
                  </div>
                </div>
              )}

              {/* Submit CTA matching Image 3 */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#021D41] hover:bg-[#0364ED] disabled:bg-[#021D41]/70 text-white font-bold text-xs sm:text-sm py-3.5 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 active:scale-[0.98] cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-[#7FD1C8]" />
                      <span>Sending your application...</span>
                    </>
                  ) : (
                    <span>Submit Expert Application</span>
                  )}
                </button>
              </div>

            </form>
          </div>
        ) : (
          /* Submission Confirmation */
          <div className="text-center py-8 sm:py-10">
            <div className="w-16 h-16 bg-[#0364ED]/15 text-[#0364ED] rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h4 className="text-2xl font-extrabold text-[#021D41]">
              Application Received for Review
            </h4>
            <p className="text-sm text-[#3D5B7E] mt-2 max-w-md mx-auto">
              Thank you, <span className="font-semibold text-[#021D41]">{formData.fullName}</span>. Your resource person application has reached our team.
            </p>
            <div className="mt-5 p-4 rounded-xl bg-[#F0F6FA] border border-[#C6E0E2] max-w-sm mx-auto text-xs text-left space-y-2 text-slate-600">
              {photoPreview && (
                <div className="flex items-center gap-3 pb-2.5 border-b border-[#C6E0E2]">
                  <img
                    src={photoPreview}
                    alt={formData.fullName}
                    className="w-12 h-12 rounded-xl object-cover border-2 border-[#027B6F] shadow-sm shrink-0"
                  />
                  <div className="min-w-0">
                    <span className="text-[11px] font-bold text-[#021D41] block truncate">
                      {photoFile?.name || 'Professional Headshot'}
                    </span>
                    <span className="text-[10px] text-emerald-600 font-semibold inline-flex items-center gap-1 mt-0.5">
                      <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                      <span>Photo attached</span>
                    </span>
                  </div>
                </div>
              )}
              {registrationId && (
                <p>Registration ID: <strong className="text-[#027B6F] font-mono tracking-wide">{registrationId}</strong></p>
              )}
              <p>Role: <strong className="text-[#021D41]">{formData.designation} at {formData.company}</strong></p>
              <p>LinkedIn: <strong className="text-[#0077B5] truncate block">{formData.linkedinUrl}</strong></p>
              <p>Review Timeline: <strong className="text-[#2E961C]">2–3 business days</strong></p>
              <p>Status: <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-100 text-amber-800 uppercase tracking-wider">Pending Review</span></p>
            </div>
            <p className="text-xs text-slate-400 mt-4 max-w-xs mx-auto">
              Once your profile is verified, we will contact you about sessions that match your topics.
            </p>

            {/* WhatsApp Notification Actions */}
            <div className="mt-5 space-y-2 max-w-sm mx-auto">
              <button
                type="button"
                onClick={() => {
                  const msg = getSpeakerSubmissionUserMessage(formData.fullName, registrationId);
                  openWhatsApp(formData.phone, msg);
                }}
                className="w-full inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20ba59] text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-sm transition-all"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Keep a copy on WhatsApp</span>
              </button>

              {CDG_OFFICIAL_WHATSAPP && <button
                type="button"
                onClick={() => {
                  const msg = getSpeakerSubmissionAdminAlert({
                    fullName: formData.fullName,
                    designation: formData.designation,
                    company: formData.company,
                    topics: formData.topics,
                    phone: formData.phone,
                    refId: registrationId,
                  });
                  openWhatsApp(CDG_OFFICIAL_WHATSAPP, msg);
                }}
                className="w-full inline-flex items-center justify-center gap-2 bg-[#027B6F] hover:bg-[#021D41] text-white text-xs font-semibold px-4 py-2 rounded-xl transition-all"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Message the CDG desk on WhatsApp</span>
              </button>}
            </div>

            <button
              onClick={handleReset}
              className="mt-6 bg-[#021D41] hover:bg-[#0364ED] text-white text-xs font-semibold px-6 py-2.5 rounded-xl shadow-sm transition-all"
            >
              Done
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
