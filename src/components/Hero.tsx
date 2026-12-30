import React from 'react';
import { ArrowRight, CheckCircle2, UserCheck } from 'lucide-react';
import { CollegeMarquee } from './CollegeMarquee';

interface HeroProps {
  onOpenPartnerModal: () => void;
  onOpenSpeakerModal?: () => void;
}

export const Hero: React.FC<HeroProps> = ({
  onOpenPartnerModal,
  onOpenSpeakerModal,
}) => {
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
                  onOpenSpeakerModal?.();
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
              src="/images/hero-auditorium.webp"
              width={1536}
              height={1024}
              alt="From Campus to Real-World Impact - Industry-led learning sessions"
              className="w-full max-w-lg lg:max-w-2xl xl:max-w-3xl h-auto object-contain select-none transition-transform duration-300 hover:scale-[1.02] drop-shadow-xl"
            />
          </div>

        </div>

        {/* Leading Institutions Marquee (In Hero Section Only) */}
        <div className="mt-12 md:mt-16 pt-4 border-t border-[#E5F2F2]">
          <div className="text-center text-balance mb-4">
            <span className="text-[11px] font-bold tracking-widest text-slate-400 uppercase">
              Worked with leading institutions across India
            </span>
          </div>

          <CollegeMarquee />
        </div>

      </div>
    </section>
  );
};
