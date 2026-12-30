import React, { useState, useEffect, useRef } from 'react';
import { Trophy, Briefcase } from 'lucide-react';

interface FounderVisionProps {
  onOpenPartnerModal?: () => void;
}

const LINKEDIN_URL = 'https://www.linkedin.com/in/pondara-jagadeesh/';
const TOPMATE_URL = 'https://topmate.io/pondara_jagadeesh';
const QUORA_URL = 'https://www.quora.com/profile/Pondara-Jagadeesh';

const TopmateIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <circle cx="12" cy="12" r="11" fill="#F24E4E" />
    <path
      d="M15.4 8.3a5.2 5.2 0 1 0 0 7.4l-1.9-1.9a2.5 2.5 0 1 1 0-3.6l1.9-1.9Z"
      fill="#FFFFFF"
    />
  </svg>
);

const LinkedInBadgeIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <rect x="2" y="2" width="20" height="20" rx="4" fill="#0077B5" />
    <path
      d="M7.6 10h2.2v7H7.6v-7Zm1.1-3.3a1.3 1.3 0 1 1 0 2.6 1.3 1.3 0 0 1 0-2.6ZM11.3 10h2.1v1c.4-.6 1.1-1.2 2.3-1.2 1.8 0 2.8 1.2 2.8 3.2v4h-2.2v-3.5c0-1-.4-1.7-1.3-1.7-.8 0-1.4.6-1.5 1.3-.1.2-.1.5-.1.7V17h-2.1v-7Z"
      fill="#FFFFFF"
    />
  </svg>
);

const LinkedInSolidIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <rect x="2" y="2" width="20" height="20" rx="4" fill="#FFFFFF" />
    <path
      d="M7.6 10h2.2v7H7.6v-7Zm1.1-3.3a1.3 1.3 0 1 1 0 2.6 1.3 1.3 0 0 1 0-2.6ZM11.3 10h2.1v1c.4-.6 1.1-1.2 2.3-1.2 1.8 0 2.8 1.2 2.8 3.2v4h-2.2v-3.5c0-1-.4-1.7-1.3-1.7-.8 0-1.4.6-1.5 1.3-.1.2-.1.5-.1.7V17h-2.1v-7Z"
      fill="#027B6F"
    />
  </svg>
);

const QuoraIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <text
      x="12"
      y="18.2"
      textAnchor="middle"
      fill="#D93832"
      fontFamily="Georgia, 'Times New Roman', serif"
      fontWeight="700"
      fontSize="20"
    >
      Q
    </text>
  </svg>
);

interface RollingCounterProps {
  end: number;
  decimals?: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  startTrigger: boolean;
}

const RollingCounter: React.FC<RollingCounterProps> = ({
  end,
  decimals = 0,
  duration = 1600,
  prefix = '',
  suffix = '',
  startTrigger,
}) => {
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!startTrigger) return;

    let startTime: number | null = null;
    let animationFrameId: number;

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);

      const easeOut = 1 - Math.pow(1 - progress, 3);
      setVal(easeOut * end);

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(animate);
      } else {
        setVal(end);
      }
    };

    animationFrameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrameId);
  }, [end, duration, startTrigger]);

  const displayVal =
    decimals > 0
      ? val.toFixed(decimals)
      : Math.floor(val).toLocaleString();

  return (
    <span>
      {prefix}
      {displayVal}
      {suffix}
    </span>
  );
};

export const FounderVision: React.FC<FounderVisionProps> = () => {
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="team"
      ref={sectionRef}
      className="relative py-20 md:py-24 bg-[#021D41] text-white overflow-hidden border-y border-[#0364ED]/20"
    >
      <div id="founder" className="absolute -top-24 pointer-events-none" />

      {/* Subtle ambient background glows */}
      <div className="pointer-events-none absolute -top-20 left-1/4 w-96 h-96 bg-[#027B6F]/10 rounded-full blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 right-16 w-80 h-80 bg-[#0364ED]/10 rounded-full blur-3xl" />

      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">

          {/* Left Column: Vision, Stats & Platform Actions */}
          <div className="lg:col-span-7 flex flex-col items-start">

            {/* Top Recognition Pill */}
            <a
              href={TOPMATE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FEC106]/[0.08] border border-[#FEC106]/40 hover:border-[#FEC106] hover:bg-[#FEC106]/15 transition-colors mb-6 group"
            >
              <Trophy className="w-3.5 h-3.5 text-[#FEC106] shrink-0" />
              <TopmateIcon className="w-4 h-4 shrink-0" />
              <span className="text-[10.5px] sm:text-xs font-bold tracking-[0.08em] uppercase text-[#FFD040] leading-none">
                Top 4 in the World · Topmate Creator of the Year 2026
              </span>
            </a>

            {/* Main Heading */}
            <h2 className="text-3xl sm:text-4xl lg:text-[46px] font-extrabold tracking-tight leading-[1.15] sm:leading-[1.15] text-balance text-white mb-6">
              A Vision to Bridge the Gap{' '}
              <span className="block text-[#14B8A6]">Between Classrooms and Corporates</span>
            </h2>

            {/* Founder Vision Copy */}
            <div className="space-y-4 text-sm sm:text-[15.5px] text-slate-300 leading-relaxed max-w-[580px] mb-9">
              <p>
                I believe education becomes more meaningful when academic knowledge meets real-world experience. Ctrl + Data + Grow is envisioned as a bridge between campuses and industry professionals, creating opportunities for students to learn directly from people who solve real business and technology problems every day.
              </p>
              <p>
                Our goal is to make industry exposure more accessible, practical, and valuable for academic institutions and students across India.
              </p>
            </div>

            {/* Platform Profile Stat Strip */}
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap lg:flex-nowrap items-stretch gap-3 sm:gap-3.5 xl:gap-5 mb-8 w-full">

              {/* Topmate — Featured Highlighted Card */}
              <a
                href={TOPMATE_URL}
                target="_blank"
                rel="noopener noreferrer"
                title="View Jagadeesh Pondara on Topmate"
                className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-[#FEC106]/60 ring-1 ring-[#FEC106]/20 hover:ring-[#FEC106]/50 shadow-[0_0_24px_rgba(254,193,6,0.12)] transition-all group shrink-0"
              >
                <TopmateIcon className="w-7 h-7 shrink-0 group-hover:scale-105 transition-transform" />
                <div className="leading-tight">
                  <div className="text-[15px] font-bold text-white whitespace-nowrap">
                    Top 4 Globally
                  </div>
                  <div className="text-xs text-[#FFD040]/90 font-medium mt-0.5 whitespace-nowrap">
                    Topmate 2026
                  </div>
                </div>
              </a>

              {/* LinkedIn */}
              <a
                href={LINKEDIN_URL}
                target="_blank"
                rel="noopener noreferrer"
                title="View Jagadeesh Pondara on LinkedIn"
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-white/[0.06] border border-transparent hover:border-[#0077B5]/40 transition-all group shrink-0"
              >
                <LinkedInBadgeIcon className="w-6 h-6 shrink-0 group-hover:scale-105 transition-transform" />
                <div className="leading-tight">
                  <div className="text-[15px] font-bold text-white tabular-nums whitespace-nowrap">
                    <RollingCounter end={20000} suffix="+" startTrigger={isVisible} />
                  </div>
                  <div className="text-xs text-slate-400 group-hover:text-sky-300 font-medium mt-0.5 whitespace-nowrap transition-colors">
                    Followers
                  </div>
                </div>
              </a>

              {/* Quora */}
              <a
                href={QUORA_URL}
                target="_blank"
                rel="noopener noreferrer"
                title="View Jagadeesh Pondara on Quora"
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl hover:bg-white/[0.06] border border-transparent hover:border-[#D93832]/40 transition-all group shrink-0"
              >
                <QuoraIcon className="w-6 h-6 shrink-0 group-hover:scale-105 transition-transform" />
                <div className="leading-tight">
                  <div className="text-[15px] font-bold text-white tabular-nums whitespace-nowrap">
                    <RollingCounter end={4.6} decimals={1} suffix=" Million" startTrigger={isVisible} />
                  </div>
                  <div className="text-xs text-slate-400 group-hover:text-rose-300 font-medium mt-0.5 whitespace-nowrap transition-colors">
                    Quora Views
                  </div>
                </div>
              </a>

              {/* Experience (links to LinkedIn profile) */}
              <a
                href={LINKEDIN_URL}
                target="_blank"
                rel="noopener noreferrer"
                title="View Experience on LinkedIn"
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-white/[0.06] border border-transparent hover:border-[#14B8A6]/40 transition-all group shrink-0"
              >
                <Briefcase className="w-5 h-5 text-[#14B8A6] shrink-0 group-hover:scale-105 transition-transform" />
                <div className="leading-tight">
                  <div className="text-[15px] font-bold text-white tabular-nums whitespace-nowrap">
                    <RollingCounter end={6} suffix=" Years+" startTrigger={isVisible} />
                  </div>
                  <div className="text-xs text-slate-400 group-hover:text-[#7FD1C8] font-medium mt-0.5 whitespace-nowrap transition-colors">
                    Experience
                  </div>
                </div>
              </a>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center gap-3.5">
              <a
                href={LINKEDIN_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#027B6F] hover:bg-[#026258] border border-[#14B8A6]/40 text-white text-sm font-bold px-5 py-2.5 rounded-lg shadow-md transition-all active:scale-[0.98]"
              >
                <LinkedInSolidIcon className="w-4 h-4 shrink-0" />
                <span>Connect on LinkedIn</span>
              </a>
              <a
                href={TOPMATE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-white/[0.04] hover:bg-white/[0.1] border border-white/25 hover:border-[#FEC106]/60 text-white text-sm font-semibold px-5 py-2.5 rounded-lg transition-all active:scale-[0.98]"
              >
                <TopmateIcon className="w-4 h-4 shrink-0" />
                <span>Book on Topmate</span>
              </a>
            </div>
          </div>

          {/* Right Column: Clean Founder Portrait Card */}
          <div className="lg:col-span-5 flex flex-col items-center lg:items-end">
            <div className="w-full max-w-[390px] rounded-2xl overflow-hidden shadow-2xl border border-white/15 bg-[#082246]">
              <div className="bg-[#E6F0FF] overflow-hidden">
                <img
                  src="/images/founder-jagadeesh-clean.webp"
                  alt="Jagadeesh Pondara - Founder & CEO of Ctrl + Data + Grow"
                  className="w-full aspect-[4/3.85] object-cover object-top block"
                />
              </div>

              {/* Centered caption bar inside card */}
              <div className="px-5 py-4 text-center border-t border-white/10 bg-[#0A2547]">
                <h3 className="text-base sm:text-lg font-extrabold tracking-[0.06em] uppercase text-white leading-tight">
                  Jagadeesh Pondara
                </h3>
                <p className="text-[11px] sm:text-xs text-slate-300/80 uppercase tracking-[0.12em] mt-1">
                  Founder &amp; CEO · Ctrl + Data + Grow
                </p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
