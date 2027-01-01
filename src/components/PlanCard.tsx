import React, { useState } from 'react';
import {
  Calendar,
  BookOpen,
  Layers,
  Users,
  ArrowRight,
  ChevronDown,
  GraduationCap,
  ShieldCheck,
  FileText
} from 'lucide-react';
import { BookingPrefill, DEPARTMENTS, ENGAGEMENT_FORMATS, SESSION_TOPICS, todayIso } from '../data/bookingOptions';

interface PlanCardProps {
  onPlanSession: (plan: BookingPrefill) => void;
}

export const PlanCard: React.FC<PlanCardProps> = ({ onPlanSession }) => {
  const [sessionType, setSessionType] = useState(ENGAGEMENT_FORMATS[0]);
  const [domain, setDomain] = useState(SESSION_TOPICS[0]);
  const [date, setDate] = useState('');
  const [collegeDept, setCollegeDept] = useState(DEPARTMENTS[0]);

  const handleBookSession = (e: React.FormEvent) => {
    e.preventDefault();
    onPlanSession({
      programType: sessionType,
      preferredTopic: domain,
      preferredDate: date,
      department: collegeDept,
    });
  };

  return (
    <section id="plan" className="relative z-20 pt-16 pb-36 sm:pb-32 md:pb-32 bg-[#ECF5F7] overflow-hidden border-t border-[#C6E0E2]">
      {/* Decorative Background Elements */}
      {/* Left organic wave overlay */}
      <div className="pointer-events-none absolute -top-24 -left-20 w-[420px] h-[420px] rounded-full bg-gradient-to-br from-[#C6E0E2]/60 via-[#E5F2F2]/40 to-transparent blur-3xl" />
      
      {/* Left 4x4 subtle dot matrix */}
      <div className="pointer-events-none absolute top-12 left-6 sm:left-14 opacity-40">
        <div className="grid grid-cols-4 gap-2.5">
          {Array.from({ length: 16 }).map((_, i) => (
            <span key={i} className="w-1.5 h-1.5 rounded-full bg-[#99C2FF]" />
          ))}
        </div>
      </div>

      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 relative">
        
        {/* Floating Paper Plane & Trail (Top-Right) */}
        <div className="hidden md:block absolute -top-5 right-4 lg:right-10 pointer-events-none z-10">
          <svg className="w-56 h-28 overflow-visible" viewBox="0 0 220 100" fill="none">
            {/* Dashed trajectory arc entering exactly into the arrow's middle notch */}
            <path
              d="M 12 90 C 70 94, 136 76, 184 26"
              stroke="#85D0C8"
              strokeWidth="1.75"
              strokeDasharray="4 4"
            />
            {/* Origami Paper Plane / Arrow with notch at (0,0) */}
            <g transform="translate(184, 26) rotate(48)">
              {/* Left wing (darker teal) */}
              <path
                d="M 0 -25 L -11 5 L 0 0 Z"
                fill="#026258"
              />
              {/* Right wing (primary teal) */}
              <path
                d="M 0 -25 L 11 5 L 0 0 Z"
                fill="#027B6F"
              />
            </g>
          </svg>
        </div>

        {/* Floating Pill Badge: From classroom to real-world impact */}
        <div className="hidden lg:flex items-center gap-2.5 absolute top-1 right-24 bg-white/95 backdrop-blur-sm px-3.5 py-2 rounded-2xl shadow-sm border border-[#C6E0E2] z-10">
          <div className="w-7 h-7 rounded-full bg-[#E6F0FF] flex items-center justify-center text-[#027B6F] flex-shrink-0">
            <GraduationCap className="w-3.5 h-3.5" />
          </div>
          <div className="text-left">
            <div className="text-[11px] font-semibold text-[#021D41] leading-tight">From classroom</div>
            <div className="text-[10px] text-[#4C6B8D] leading-tight">to real-world impact</div>
          </div>
        </div>

        {/* Section Heading */}
        <div className="text-center mb-9">
          {/* Eyebrow with flanking lines */}
          <div className="flex items-center justify-center gap-3 mb-2">
            <span className="w-8 h-[1px] bg-[#99C2FF]"></span>
            <span className="text-[11px] font-bold tracking-[0.2em] text-[#027B6F] uppercase">
              Campus Sessions
            </span>
            <span className="w-8 h-[1px] bg-[#99C2FF]"></span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#021D41] tracking-tight">
            Plan your campus session
          </h2>
          <p className="text-sm sm:text-base text-[#3D5B7E] mt-2 max-w-xl mx-auto font-normal">
            Choose a format, subject and date. We will carry them into your booking request.
          </p>
        </div>

        {/* The Big White Card Container */}
        <div className="bg-white rounded-3xl shadow-xl shadow-sky-900/5 border border-[#C6E0E2] p-5 sm:p-7 md:p-8">
          
          {/* Row 1: The Input Controls Bar + "Book this session ->" button */}
          <form onSubmit={handleBookSession}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 sm:gap-4 items-end">
              
              {/* Field 1: Session Format */}
              <div className="lg:col-span-3 flex flex-col">
                <label htmlFor="plan-sessionType" className="text-[12px] font-bold text-[#021D41] mb-1.5 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-[#027B6F]" />
                  <span>Session Format</span>
                </label>
                <div className="relative">
                  <select id="plan-sessionType"
                    value={sessionType}
                    onChange={(e) => setSessionType(e.target.value)}
                    className="w-full bg-[#F0F6FA] border border-[#C6E0E2] hover:border-[#027B6F]/40 rounded-xl px-3.5 py-2.5 text-xs sm:text-[13px] text-[#021D41] font-medium appearance-none focus:outline-none focus:ring-2 focus:ring-[#027B6F]/20 focus:border-[#027B6F] transition-all cursor-pointer pr-8"
                  >
                    {ENGAGEMENT_FORMATS.map((name) => (
                      <option key={name} value={name}>{name}</option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              {/* Field 2: Subject / Domain in Alphabetical Order */}
              <div className="lg:col-span-3 flex flex-col">
                <label htmlFor="plan-domain" className="text-[12px] font-bold text-[#021D41] mb-1.5 flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-[#027B6F]" />
                  <span>Subject / Domain</span>
                </label>
                <div className="relative">
                  <select id="plan-domain"
                    value={domain}
                    onChange={(e) => setDomain(e.target.value)}
                    className="w-full bg-[#F0F6FA] border border-[#C6E0E2] hover:border-[#027B6F]/40 rounded-xl px-3.5 py-2.5 text-xs sm:text-[13px] text-[#021D41] font-medium appearance-none focus:outline-none focus:ring-2 focus:ring-[#027B6F]/20 focus:border-[#027B6F] transition-all cursor-pointer pr-8"
                  >
                    {SESSION_TOPICS.map((name) => (
                      <option key={name} value={name}>{name}</option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              {/* Field 3: Preferred Date */}
              <div className="lg:col-span-2 flex flex-col">
                <label htmlFor="plan-date" className="text-[12px] font-bold text-[#021D41] mb-1.5 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#027B6F]" />
                  <span>Preferred Date</span>
                </label>
                <div className="relative">
                  <input id="plan-date"
                    type="date"
                    min={todayIso()}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full bg-[#F0F6FA] border border-[#C6E0E2] hover:border-[#027B6F]/40 rounded-xl px-3.5 py-2.5 text-xs sm:text-[13px] text-[#021D41] font-medium focus:outline-none focus:ring-2 focus:ring-[#027B6F]/20 focus:border-[#027B6F] transition-all"
                  />
                </div>
              </div>

              {/* Field 4: Target Department */}
              <div className="lg:col-span-2 flex flex-col">
                <label htmlFor="plan-collegeDept" className="text-[12px] font-bold text-[#021D41] mb-1.5 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-[#027B6F]" />
                  <span>Target Department</span>
                </label>
                <div className="relative">
                  <select id="plan-collegeDept"
                    value={collegeDept}
                    onChange={(e) => setCollegeDept(e.target.value)}
                    className="w-full bg-[#F0F6FA] border border-[#C6E0E2] hover:border-[#027B6F]/40 rounded-xl px-3.5 py-2.5 text-xs sm:text-[13px] text-[#021D41] font-medium appearance-none focus:outline-none focus:ring-2 focus:ring-[#027B6F]/20 focus:border-[#027B6F] transition-all cursor-pointer pr-8"
                  >
                    {DEPARTMENTS.map((name) => (
                      <option key={name} value={name}>{name}</option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              {/* Field 5: Action Button (Replaced with "Book this session ->") */}
              <div className="lg:col-span-2 flex flex-col justify-end">
                <button
                  type="submit"
                  className="w-full h-[42px] px-5 bg-[#021D41] hover:bg-[#0A2C56] text-white font-semibold text-xs sm:text-[13px] rounded-xl flex items-center justify-center gap-2 whitespace-nowrap shadow-sm hover:shadow transition-all duration-200 active:scale-[0.98]"
                >
                  <span>Book this session</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

            </div>
          </form>

          {/* Bottom Trust Badges (3 items in a clean row) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-6 mt-6 border-t border-[#E5F2F2]">
            {/* Feature 1 */}
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-emerald-50 border border-emerald-200/60 flex items-center justify-center text-emerald-600 flex-shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div className="text-left">
                <h4 className="text-xs sm:text-[13px] font-bold text-[#021D41]">
                  Verified experts
                </h4>
                <p className="text-[11px] text-[#4C6B8D] mt-0.5">
                  Selected through a rigorous screening
                </p>
              </div>
            </div>

            {/* Feature 2 */}
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-sky-50 border border-sky-200/60 flex items-center justify-center text-[#027B6F] flex-shrink-0">
                <FileText className="w-4 h-4" />
              </div>
              <div className="text-left">
                <h4 className="text-xs sm:text-[13px] font-bold text-[#021D41]">
                  Aligned with university syllabus
                </h4>
                <p className="text-[11px] text-[#4C6B8D] mt-0.5">
                  Relevant, structured and practical
                </p>
              </div>
            </div>

            {/* Feature 3 */}
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-purple-50 border border-purple-200/60 flex items-center justify-center text-purple-600 flex-shrink-0">
                <Users className="w-4 h-4" />
              </div>
              <div className="text-left">
                <h4 className="text-xs sm:text-[13px] font-bold text-[#021D41]">
                  Flexible formats
                </h4>
                <p className="text-[11px] text-[#4C6B8D] mt-0.5">
                  Online or on-campus sessions
                </p>
              </div>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
