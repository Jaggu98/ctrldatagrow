import React from 'react';
import { ArrowRight, CheckCircle2, UserCheck } from 'lucide-react';
import { INSTITUTIONS } from '../data/mockData';

interface HeroProps {
  onOpenPartnerModal: () => void;
  onExploreExperts?: () => void;
  onOpenSpeakerModal?: () => void;
}

export const Hero: React.FC<HeroProps> = ({
  onOpenPartnerModal,
  onExploreExperts,
  onOpenSpeakerModal,
}) => {
  // Duplicate institution list for seamless marquee loop
  const marqueeList = [...INSTITUTIONS, ...INSTITUTIONS];

  return (
    <section id="hero" className="relative pt-10 pb-12 md:pt-14 md:pb-16 overflow-hidden bg-white">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top 2-Column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          
          {/* Left Column (Editorial Content) */}
          <div className="lg:col-span-6 flex flex-col items-start text-left">

            {/* Main Headline */}
            <h1 className="text-3xl sm:text-4xl lg:text-[46px] font-extrabold text-[#021D41] tracking-tight leading-[1.18] mb-5">
              Real industry minds, live in your{' '}
              <span className="text-[#027B6F]">lecture hall.</span>
            </h1>

            {/* Concise Supporting Copy */}
            <p className="text-base sm:text-lg text-[#1E3E66] leading-relaxed mb-8 max-w-xl font-normal">
              Empower your students with direct access to senior practitioners through live guest lectures, hands-on workshops, and industry mentorship.
            </p>

            {/* Clean Action Buttons */}
            <div className="flex flex-wrap items-center gap-3.5 w-full sm:w-auto mb-8">
              <button
                onClick={onOpenPartnerModal}
                className="inline-flex items-center justify-center gap-2 bg-[#027B6F] hover:bg-[#026258] text-white font-semibold text-sm sm:text-base px-6 py-3 rounded-xl shadow-sm hover:shadow transition-all duration-200 active:scale-[0.98] w-full sm:w-auto cursor-pointer"
              >
                <span>Book Campus Session</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <a
                href="/register"
                onClick={(e) => {
                  e.preventDefault();
                  if (onOpenSpeakerModal) {
                    onOpenSpeakerModal();
                  } else if (onExploreExperts) {
                    onExploreExperts();
                  }
                }}
                className="inline-flex items-center justify-center gap-2 bg-white hover:bg-[#F0F6FA] text-[#0A2C56] hover:text-[#027B6F] font-semibold text-sm sm:text-base px-6 py-3 rounded-xl border border-[#A8D3D4] shadow-sm hover:shadow-md transition-all duration-200 w-full sm:w-auto cursor-pointer"
              >
                <UserCheck className="w-4 h-4 text-[#027B6F]" />
                <span>Join as Resource Person</span>
              </a>
            </div>

            {/* Clean Trust Strip */}
            <div className="flex flex-wrap items-center gap-y-2 gap-x-6 text-xs sm:text-sm font-medium text-[#0A2C56]/80 pt-3 border-t border-[#E5F2F2] w-full">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#027B6F]" />
                <span>Verified Industry Leaders</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#027B6F]" />
                <span>Custom Syllabus Alignment</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#027B6F]" />
                <span>Seamless Coordination</span>
              </div>
            </div>
          </div>

          {/* Right Column (Hero Graphic - Expanded Size Without Fixed Container) */}
          <div className="lg:col-span-6 flex items-center justify-center lg:justify-end">
            <img
              src="/images/hero-auditorium.png"
              alt="From Campus to Real-World Impact - Industry-led learning sessions"
              className="w-full max-w-lg lg:max-w-2xl xl:max-w-3xl h-auto object-contain select-none transition-transform duration-300 hover:scale-[1.02] drop-shadow-xl"
            />
          </div>

        </div>

        {/* Trusted by Leading Institutions Marquee (In Hero Section Only) */}
        <div className="mt-12 md:mt-16 pt-4 border-t border-[#E5F2F2]">
          <div className="text-center mb-4">
            <span className="text-[11px] font-bold tracking-widest text-slate-400 uppercase">
              Trusted by leading institutions across India
            </span>
          </div>

          <div className="relative w-full overflow-hidden py-1">
            {/* Left & Right Gradient Fade Masks */}
            <div className="pointer-events-none absolute inset-y-0 left-0 w-16 sm:w-28 bg-gradient-to-r from-white via-white/80 to-transparent z-10" />

            <div className="animate-marquee-infinite flex items-center gap-4 sm:gap-5 cursor-pointer select-none">
              {marqueeList.map((inst, idx) => (
                <div
                  key={`${inst.tag}-${idx}`}
                  className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-white border border-[#C6E0E2] hover:border-[#027B6F] hover:shadow-xs transition-all duration-150 group flex-shrink-0"
                >
                  {inst.logo ? (
                    <div className="h-7 w-auto min-w-[28px] max-w-[120px] sm:h-8 sm:max-w-[140px] flex items-center justify-center shrink-0">
                      <img
                        src={inst.logo}
                        alt={`${inst.name} logo`}
                        className="h-full w-auto max-w-full object-contain"
                        loading="lazy"
                      />
                    </div>
                  ) : (
                    <div className="w-6 h-6 rounded-md bg-[#E5F2F2] border border-[#A8D3D4] flex items-center justify-center text-[#0A2C56] font-bold text-[9.5px] group-hover:border-[#027B6F] group-hover:text-[#027B6F] group-hover:bg-[#027B6F]/10 transition-colors shrink-0">
                      {inst.tag}
                    </div>
                  )}
                  <span className="text-[11.5px] sm:text-xs font-semibold text-[#0A2C56] group-hover:text-[#027B6F] transition-colors whitespace-nowrap tracking-tight">
                    {inst.name}
                  </span>
                  {inst.location && (
                    <span className="text-[9.5px] font-medium text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                      {inst.location}
                    </span>
                  )}
                </div>
              ))}
            </div>

            <div className="pointer-events-none absolute inset-y-0 right-0 w-16 sm:w-28 bg-gradient-to-l from-white via-white/80 to-transparent z-10" />
          </div>
        </div>

      </div>
    </section>
  );
};
