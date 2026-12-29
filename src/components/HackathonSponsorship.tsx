import React, { useState } from 'react';
import {
  Trophy,
  Rocket,
  Code2,
  DollarSign,
  Cpu,
  Users,
  Building2,
  CheckCircle2,
  Send,
  ShieldCheck,
  Briefcase,
  AlertCircle
} from 'lucide-react';
import { submitHackathonInquiry } from '../services/hackathonService';
import { useDialog } from '../lib/useDialog';

interface HackathonSponsorshipProps {
  onRequestSponsorship?: () => void;
}

const initialInquiry = {
  name: '',
  email: '',
  phone: '',
  organization: '',
  hackathonName: '',
  expectedScale: '',
  notes: '',
};

const SCALE_OPTIONS = {
  college: ['100 - 300 Students', '300 - 500 Students', '500 - 1,000 Students', '1,000+ Students (State / National Level)'],
  sponsor: ['1 - 5 hires', '6 - 20 hires', '21 - 50 hires', '50+ hires', 'Not hiring, brand sponsorship only'],
};

export const HackathonSponsorship: React.FC<HackathonSponsorshipProps> = ({
  onRequestSponsorship
}) => {
  const [activeTab, setActiveTab] = useState<'colleges' | 'corporates'>('colleges');
  const [inquiryModalOpen, setInquiryModalOpen] = useState(false);
  const [inquiryType, setInquiryType] = useState<'college' | 'sponsor'>('college');
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [formData, setFormData] = useState(initialInquiry);
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [referenceId, setReferenceId] = useState('');

  const dialog = useDialog(inquiryModalOpen, () => setInquiryModalOpen(false), 'Hackathon and sponsorship inquiry');

  const handleOpenInquiry = (type: 'college' | 'sponsor') => {
    if (formSubmitted) setFormData(initialInquiry);
    else if (type !== inquiryType) setFormData((prev) => ({ ...prev, expectedScale: '' }));
    setInquiryType(type);
    setFormSubmitted(false);
    setErrorMsg(null);
    setInquiryModalOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSending(true);
    const result = await submitHackathonInquiry({
      type: inquiryType,
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      organization: formData.organization,
      eventOrTier: formData.hackathonName,
      expectedScale: formData.expectedScale,
      notes: formData.notes,
    });
    setSending(false);
    if (result.success) {
      setReferenceId(result.referenceId || '');
      setFormSubmitted(true);
    } else {
      setErrorMsg(result.error || 'We could not send your inquiry. Please try again.');
    }
  };

  return (
    <section id="hackathons" className="py-20 bg-gradient-to-b from-[#021D41] via-[#021B3B] to-[#021D41] text-white relative overflow-hidden">
      {/* Decorative Background Elements */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#0364ED]/15 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-[#2E961C]/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute inset-0 bg-[radial-gradient(#1769AA_1px,transparent_1px)] [background-size:24px_24px] opacity-10 pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#2E961C]/20 text-[#7CEB70] border border-[#2E961C]/40 uppercase tracking-widest mb-4">
            <Trophy className="w-3.5 h-3.5 text-[#2E961C]" />
            CDG Hackathon Ecosystem & Sponsorship
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tight leading-tight">
            Powering Next-Gen Hackathons <br className="hidden sm:block" />
            <span className="text-[#027B6F]">
              With Grants, Problem Statements &amp; Sponsors
            </span>
          </h2>
          <p className="mt-4 text-base sm:text-lg text-gray-300 leading-relaxed">
            We bridge college hackathons with corporate tech sponsors. Whether you are a college club seeking co-sponsorship or a brand looking to recruit the top 1% builders, CDG is your growth partner.
          </p>

          {/* Dual Toggle Pill */}
          <div className="mt-8 inline-flex p-1.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10 shadow-lg">
            <button
              onClick={() => setActiveTab('colleges')}
              className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 cursor-pointer flex items-center gap-2 ${
                activeTab === 'colleges'
                  ? 'bg-[#0364ED] text-white shadow-md'
                  : 'text-gray-300 hover:text-white'
              }`}
            >
              <Rocket className="w-4 h-4" />
              For Colleges &amp; Hackathon Organizers
            </button>
            <button
              onClick={() => setActiveTab('corporates')}
              className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 cursor-pointer flex items-center gap-2 ${
                activeTab === 'corporates'
                  ? 'bg-[#027B6F] text-white shadow-md'
                  : 'text-gray-300 hover:text-white'
              }`}
            >
              <Building2 className="w-4 h-4" />
              For Corporate Sponsors & Hiring Brands
            </button>
          </div>
        </div>

        {/* Tab 1: For Colleges */}
        {activeTab === 'colleges' && (
          <div className="animate-in fade-in duration-300 space-y-12">
            {/* 4 Core Pillars for Colleges */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-[#0364ED]/60 hover:bg-white/[0.08] transition-all group">
                <div className="w-12 h-12 rounded-xl bg-[#0364ED]/20 text-[#6BA8FF] flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <DollarSign className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">
                  ₹25K – ₹2L Co-Sponsorship
                </h3>
                <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                  Direct cash prize pool support and co-sponsorship funds for verified college hackathons across South India.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-[#2E961C]/60 hover:bg-white/[0.08] transition-all group">
                <div className="w-12 h-12 rounded-xl bg-[#2E961C]/20 text-[#4ADE38] flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Code2 className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">
                  Industry Problem Statements
                </h3>
                <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                  Real enterprise AI, Fintech, Agentic systems, and Data pipelines problems designed by practitioners from Microsoft, Amazon, and unicorns.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-[#FEC106]/60 hover:bg-white/[0.08] transition-all group">
                <div className="w-12 h-12 rounded-xl bg-[#FEC106]/20 text-[#FFD040] flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Cpu className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">
                  Cloud & GenAI API Grants
                </h3>
                <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                  Sponsored API credits (Gemini, Groq, Supabase, Modal) and developer sandboxes for every participating student team.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-[#027B6F]/60 hover:bg-white/[0.08] transition-all group">
                <div className="w-12 h-12 rounded-xl bg-[#027B6F]/20 text-[#14B8A6] flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Users className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">
                  Senior Mentors & Jury
                </h3>
                <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                  Industry VPs, Engineering Directors, and Principal Architects fly down or join live to mentor and judge the grand finale.
                </p>
              </div>
            </div>

            {/* Banner: How CDG Helps College Clubs */}
            <div className="p-8 rounded-3xl bg-gradient-to-r from-[#0364ED]/30 via-[#021D41] to-[#027B6F]/20 border border-[#0364ED]/40 flex flex-col lg:flex-row items-center justify-between gap-6 shadow-2xl">
              <div className="space-y-2 text-center lg:text-left">
                <span className="text-xs font-bold text-[#FFD040] uppercase tracking-wider flex items-center justify-center lg:justify-start">
                  College Hackathon Grants 2026-27
                </span>
                <h4 className="text-2xl sm:text-3xl font-extrabold text-white">
                  Organizing a Hackathon on Your Campus?
                </h4>
                <p className="text-sm text-gray-300 max-w-2xl leading-relaxed">
                  Apply with your college proposal. We evaluate the scale, student footfall, and tracks to provide co-sponsorship grants within 5 working days.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 shrink-0">
                <button
                  onClick={() => handleOpenInquiry('college')}
                  className="px-6 py-3.5 rounded-xl bg-[#027B6F] hover:bg-[#026258] text-white font-bold text-sm shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <Rocket className="w-4 h-4" />
                  <span>Apply for Hackathon Co-Sponsorship</span>
                </button>
                {onRequestSponsorship && (
                  <button
                    onClick={onRequestSponsorship}
                    className="px-5 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm border border-white/20 transition-all cursor-pointer"
                  >
                    Campus Session Booking
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: For Corporate Sponsors */}
        {activeTab === 'corporates' && (
          <div className="animate-in fade-in duration-300 space-y-12">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Tier 1 */}
              <div className="p-7 rounded-2xl bg-white/5 border border-white/10 hover:border-gray-300/40 transition-all flex flex-col justify-between">
                <div>
                  <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">
                    Track Sponsor
                  </div>
                  <h3 className="text-2xl font-black text-white">₹50,000</h3>
                  <p className="text-xs text-gray-300 mt-2">
                    Sponsor a dedicated problem track (e.g., Best AI Agent, Best Open Source Hack).
                  </p>
                  <div className="mt-5 space-y-2.5 text-xs text-gray-300 border-t border-white/10 pt-4">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#2E961C] shrink-0" />
                      <span>Custom problem statement & branding</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#2E961C] shrink-0" />
                      <span>Access to top 10 finalist resumes</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#2E961C] shrink-0" />
                      <span>Logo on all banners, certificates & website</span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => handleOpenInquiry('sponsor')}
                  className="mt-6 w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  Sponsor a Track
                </button>
              </div>

              {/* Tier 2 (Highlighted) */}
              <div className="p-7 rounded-2xl bg-[#021D41] border-2 border-[#0364ED] relative flex flex-col justify-between shadow-2xl">
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-[#FEC106] text-[#021D41] text-[11px] font-extrabold uppercase tracking-wide shadow-md">
                  Most Popular For Hiring
                </div>
                <div>
                  <div className="text-xs font-bold text-[#6BA8FF] uppercase tracking-widest mb-1">
                    Premier Co-Sponsor
                  </div>
                  <h3 className="text-2xl font-black text-white">₹1,50,000</h3>
                  <p className="text-xs text-gray-200 mt-2">
                    Full recruitment access, jury seat, keynote slot, and top-tier brand placement.
                  </p>
                  <div className="mt-5 space-y-2.5 text-xs text-gray-200 border-t border-white/20 pt-4">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#4ADE38] shrink-0" />
                      <span>Direct hiring rights for top 50 engineering participants</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#4ADE38] shrink-0" />
                      <span>Keynote / Tech talk slot before hackathon kickoff</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#4ADE38] shrink-0" />
                      <span>Seat on the Grand Finale evaluation jury panel</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#4ADE38] shrink-0" />
                      <span>Official brand booth / recruitment lounge at venue</span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => handleOpenInquiry('sponsor')}
                  className="mt-6 w-full py-3 rounded-xl bg-[#027B6F] hover:bg-[#026258] text-white text-xs font-extrabold shadow-md transition-all cursor-pointer"
                >
                  Become Premier Co-Sponsor
                </button>
              </div>

              {/* Tier 3 */}
              <div className="p-7 rounded-2xl bg-white/5 border border-white/10 hover:border-gray-300/40 transition-all flex flex-col justify-between">
                <div>
                  <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">
                    API & Developer Tool Sponsor
                  </div>
                  <h3 className="text-2xl font-black text-white">In-Kind / Credits</h3>
                  <p className="text-xs text-gray-300 mt-2">
                    Provide cloud credits, API keys, or developer tooling for students to build on your platform.
                  </p>
                  <div className="mt-5 space-y-2.5 text-xs text-gray-300 border-t border-white/10 pt-4">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#2E961C] shrink-0" />
                      <span>Mass adoption: 500+ students integrate your API</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#2E961C] shrink-0" />
                      <span>'Best Project built on [Your Tool]' award category</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#2E961C] shrink-0" />
                      <span>Live product demo workshop before hacking begins</span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => handleOpenInquiry('sponsor')}
                  className="mt-6 w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  Offer Developer Credits
                </button>
              </div>
            </div>

            {/* Corporate Value Prop */}
            <div className="p-6 rounded-2xl bg-[#042147] border border-[#0364ED]/40 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-gray-300">
              <div className="flex items-center gap-3">
                <Briefcase className="w-6 h-6 text-[#FEC106] shrink-0" />
                <span>
                  <strong>Why Brands Sponsor with CDG:</strong> Save 70% in campus recruitment costs by identifying vetted, code-tested engineers through high-stakes hackathons across 50+ universities.
                </span>
              </div>
              <button
                onClick={() => handleOpenInquiry('sponsor')}
                className="shrink-0 px-4 py-2 rounded-lg bg-[#FEC106] hover:bg-[#D9A400] text-[#021D41] font-bold transition-colors cursor-pointer"
              >
                Request Sponsor Deck
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Inquiry Modal */}
      {inquiryModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div {...dialog} className="relative w-full max-w-xl max-h-[92vh] overflow-y-auto outline-none bg-white text-gray-900 rounded-2xl shadow-2xl p-6 sm:p-8 animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setInquiryModalOpen(false)}
              className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-700 rounded-full"
              aria-label="Close inquiry form"
            >
              ✕
            </button>

            {formSubmitted ? (
              <div className="py-8 text-center space-y-3">
                <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full mx-auto flex items-center justify-center">
                  <ShieldCheck className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-bold text-[#021D41]">
                  Inquiry Submitted Successfully!
                </h3>
                <p className="text-sm text-gray-600 max-w-md mx-auto">
                  Thank you, <strong>{formData.name}</strong>. Our Hackathon & Partnerships desk will review your {inquiryType === 'college' ? 'college hackathon proposal' : 'sponsorship request'} and contact you within 24 hours.
                </p>
                {referenceId && (
                  <p className="text-xs text-gray-600">
                    Reference: <strong className="font-mono text-[#021D41]">{referenceId}</strong>
                  </p>
                )}
                <div className="pt-4">
                  <button
                    onClick={() => setInquiryModalOpen(false)}
                    className="px-6 py-2.5 rounded-xl bg-[#021D41] text-white text-xs font-bold hover:bg-[#0364ED] transition-colors"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleFormSubmit} className="space-y-4">
                <div>
                  <span className="text-xs font-bold text-[#0364ED] uppercase tracking-wider">
                    {inquiryType === 'college' ? 'College Organizer Form' : 'Corporate Brand Sponsorship'}
                  </span>
                  <h3 className="text-xl sm:text-2xl font-bold text-[#021D41] mt-1">
                    {inquiryType === 'college'
                      ? 'Apply for Hackathon Co-Sponsorship & Grants'
                      : 'Partner as a Hackathon Corporate Sponsor'}
                  </h3>
                  <p className="text-xs text-gray-500 mt-1">
                    Fill in key details below and our team will get in touch immediately.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="inquiry-name" className="block text-xs font-bold text-gray-700 mb-1">Your Name *</label>
                    <input id="inquiry-name"
                      type="text"
                      required
                      placeholder="e.g. Dr. Ramesh / Sai Kumar"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-[#0364ED] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="inquiry-email" className="block text-xs font-bold text-gray-700 mb-1">Work / College Email *</label>
                    <input id="inquiry-email"
                      type="email"
                      required
                      placeholder="name@domain.edu / com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-[#0364ED] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="inquiry-phone" className="block text-xs font-bold text-gray-700 mb-1">Phone / WhatsApp *</label>
                    <input id="inquiry-phone"
                      type="tel"
                      required
                      placeholder="+91 98765 43210"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-[#0364ED] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="inquiry-organization" className="block text-xs font-bold text-gray-700 mb-1">
                      {inquiryType === 'college' ? 'College / University' : 'Company / Brand Name'} *
                    </label>
                    <input id="inquiry-organization"
                      type="text"
                      required
                      placeholder={inquiryType === 'college' ? 'e.g. VIIT / SRM / GITAM' : 'e.g. Acme AI Corp'}
                      value={formData.organization}
                      onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-[#0364ED] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="inquiry-hackathonName" className="block text-xs font-bold text-gray-700 mb-1">
                      {inquiryType === 'college' ? 'Hackathon Title / Edition' : 'Target Sponsorship Tier'}
                    </label>
                    <input id="inquiry-hackathonName"
                      type="text"
                      placeholder={inquiryType === 'college' ? 'e.g. HackSprint 2026' : 'Premier / Track / API'}
                      value={formData.hackathonName}
                      onChange={(e) => setFormData({ ...formData, hackathonName: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-[#0364ED] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="inquiry-expectedScale" className="block text-xs font-bold text-gray-700 mb-1">
                      {inquiryType === 'college' ? 'Expected Student Participation' : 'Target Hiring Volume'}
                    </label>
                    <select id="inquiry-expectedScale"
                      value={formData.expectedScale}
                      onChange={(e) => setFormData({ ...formData, expectedScale: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-[#0364ED] bg-white"
                    >
                      <option value="">Not decided yet</option>
                      {SCALE_OPTIONS[inquiryType].map((option) => (
                        <option key={option} value={option}>{option}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="inquiry-notes" className="block text-xs font-bold text-gray-700 mb-1">
                    Additional Details / Specific Requirements
                  </label>
                  <textarea id="inquiry-notes"
                    rows={2}
                    placeholder="Tentative dates, preferred tracks, jury requirements, or sponsorship package inquiries..."
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-[#0364ED] focus:outline-none resize-none"
                  />
                </div>

                {errorMsg && (
                  <div role="alert" className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={sending}
                    className="disabled:opacity-60 w-full py-3 rounded-xl bg-[#027B6F] hover:bg-[#026258] text-white font-bold text-xs uppercase tracking-wider transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>
                      {sending ? 'Sending...' : inquiryType === 'college' ? 'Send Hackathon Proposal' : 'Send Sponsorship Inquiry'}
                    </span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
