import React from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileText,
  MessageSquare,
  Star,
  User,
  Users,
} from 'lucide-react';

const EXPERT_ROWS = [
  { role: 'Senior Data Engineer · Microsoft', badge: '98% Match' },
  { role: 'Principal Architect', badge: '5.0 ★' },
  { role: 'Director of AI', badge: '5.0 ★' },
];

const SETUP_CHECKLIST = [
  'Slides Approved',
  'Tech Check Done',
  'Calendar Synced',
  'Institution MOU Signed',
];

const CALENDAR_DAYS = Array.from({ length: 21 }, (_, idx) => idx + 1);
const HIGHLIGHTED_DAY = 11;

export const ProcessSteps: React.FC = () => {
  return (
    <section
      id="how-it-works"
      className="bg-[#F8FAFC] py-8 md:py-10 border-b border-slate-200 overflow-x-clip scroll-mt-16"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Left-Aligned Header */}
        <div className="mb-5 md:mb-6">
          <div className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#F0F9F8] border border-[#CBE7E4] text-[#0D7A6F] text-[10.5px] font-bold tracking-[0.1em] uppercase mb-2">
            How It Works
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-[34px] font-extrabold tracking-tight leading-tight text-[#061F43]">
            How We Build{' '}
            <span className="text-[#0D7A6F]">Impact-Driven Classrooms</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-1.5 max-w-2xl">
            From your first message to the final Q&amp;A, we handle the hard work so your students get real-world learning.
          </p>
        </div>

        {/* 4-Tile Asymmetric Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Tile 01: Tell us what you need (7 cols) */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 sm:gap-5">
            <div className="flex-1 min-w-0 max-w-xs">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full bg-[#F0F9F8] border border-[#CBE7E4] text-[#0D7A6F] text-[11px] font-bold tabular-nums shrink-0">
                  01
                </span>
                <h3 className="text-base sm:text-lg font-bold text-[#061F43] leading-snug">
                  Tell us what you need
                </h3>
              </div>
              <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                Share your topic, student count, and dates in minutes.
              </p>
            </div>

            {/* Mini-UI Visual: Requirement Selector */}
            <div className="w-full sm:w-[290px] md:w-[308px] shrink-0 rounded-xl border border-slate-200 bg-slate-50 p-2.5">
              <div className="grid grid-cols-12 gap-2">
                <div className="col-span-7 flex flex-col gap-1">
                  <span className="inline-flex items-center px-2 py-0.5 rounded bg-[#0D7A6F] text-white text-[10px] font-semibold w-fit">
                    AI &amp; Data Science
                  </span>
                  <span className="inline-flex items-center px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-600 text-[9.5px] font-medium w-fit">
                    Batch: 150 Students
                  </span>
                  <span className="inline-flex items-center px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-600 text-[9.5px] font-medium w-fit">
                    On-Campus Session
                  </span>
                  <span className="inline-flex items-center px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-600 text-[9.5px] font-medium w-fit">
                    Duration: 90m
                  </span>
                  <span className="inline-flex items-center px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-600 text-[9.5px] font-medium w-fit">
                    Format: Workshop
                  </span>
                </div>

                <div className="col-span-5 rounded-lg bg-white border border-slate-200 p-2 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded bg-[#0D7A6F] flex items-center justify-center shrink-0">
                        <Check className="w-2 h-2 text-white" strokeWidth={3} />
                      </span>
                      <span className="h-1.5 flex-1 rounded-full bg-slate-200" />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded bg-[#0D7A6F] flex items-center justify-center shrink-0">
                        <Check className="w-2 h-2 text-white" strokeWidth={3} />
                      </span>
                      <span className="h-1.5 flex-1 rounded-full bg-slate-200" />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded bg-[#061F43] flex items-center justify-center shrink-0">
                        <Check className="w-2 h-2 text-white" strokeWidth={3} />
                      </span>
                      <span className="h-1.5 w-7 rounded-full bg-slate-200" />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded border border-slate-300 bg-white shrink-0" />
                      <span className="h-1.5 w-5 rounded-full bg-slate-100" />
                    </div>
                  </div>

                  <div className="mt-2">
                    <span className="inline-flex w-full items-center justify-center gap-1 px-1.5 py-1 rounded bg-[#0D7A6F] text-white text-[9px] font-semibold whitespace-nowrap">
                      <span>Explore Experts</span>
                      <ArrowRight className="w-2.5 h-2.5 shrink-0" />
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Tile 02: Meet the right expert (5 cols) */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row lg:flex-col xl:flex-row xl:items-center justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full bg-[#F0F9F8] border border-[#CBE7E4] text-[#0D7A6F] text-[11px] font-bold tabular-nums shrink-0">
                  02
                </span>
                <h3 className="text-base sm:text-lg font-bold text-[#061F43] leading-snug">
                  Meet the right expert
                </h3>
              </div>
              <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                Pick from trusted industry leaders who match your syllabus.
              </p>
            </div>

            {/* Mini-UI Visual: 3 Minimalist Verified Expert Rows */}
            <div className="w-full sm:w-[258px] lg:w-full xl:w-[248px] shrink-0 flex flex-col gap-1.5">
              {EXPERT_ROWS.map((expert) => (
                <div
                  key={expert.role}
                  className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
                >
                  <div className="w-6 h-6 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
                    <User className="w-3 h-3 text-[#061F43]" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="inline-flex items-center gap-1 text-[9.5px] font-semibold text-[#0D7A6F] leading-none">
                        <CheckCircle2 className="w-2.5 h-2.5 shrink-0" />
                        <span>Verified</span>
                      </span>
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 text-[#061F43] text-[8.5px] font-bold whitespace-nowrap leading-none shrink-0">
                        {expert.badge}
                      </span>
                    </div>
                    <div className="text-[9.5px] font-medium text-slate-600 whitespace-nowrap truncate mt-0.5 leading-tight">
                      {expert.role}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Tile 03: We handle the setup (5 cols) */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row lg:flex-col xl:flex-row xl:items-center justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full bg-[#F0F9F8] border border-[#CBE7E4] text-[#0D7A6F] text-[11px] font-bold tabular-nums shrink-0">
                  03
                </span>
                <h3 className="text-base sm:text-lg font-bold text-[#061F43] leading-snug">
                  We handle the setup
                </h3>
              </div>
              <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                We take care of schedules, slides, and tech checks for you.
              </p>
            </div>

            {/* Mini-UI Visual: Mini Calendar + Overlapping Checklist Card */}
            <div className="relative w-full max-w-[232px] sm:w-[228px] lg:max-w-[232px] xl:w-[220px] h-[138px] shrink-0 mx-auto sm:mx-0">
              {/* Calendar Card */}
              <div className="absolute top-0 left-0 w-[138px] rounded-lg border border-slate-200 bg-white overflow-hidden shadow-sm">
                <div className="bg-[#061F43] px-2 py-1.5 flex items-center justify-between text-white">
                  <ChevronLeft className="w-2.5 h-2.5 text-slate-300" />
                  <span className="text-[8.5px] font-semibold tracking-wide uppercase">
                    Schedule
                  </span>
                  <ChevronRight className="w-2.5 h-2.5 text-slate-300" />
                </div>
                <div className="p-2 grid grid-cols-7 gap-1">
                  {CALENDAR_DAYS.map((day) => {
                    const isActive = day === HIGHLIGHTED_DAY;
                    return (
                      <span
                        key={day}
                        className={`w-3 h-3 rounded flex items-center justify-center ${
                          isActive
                            ? 'bg-[#0D7A6F] text-white'
                            : 'bg-slate-100'
                        }`}
                      >
                        {isActive && <span className="w-1 h-1 rounded-full bg-white" />}
                      </span>
                    );
                  })}
                </div>
              </div>

              {/* Overlapping Checklist Card */}
              <div className="absolute bottom-0 right-0 w-[158px] rounded-lg border border-slate-200 bg-white px-2.5 py-2 shadow-md">
                <ul className="space-y-1.5">
                  {SETUP_CHECKLIST.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-1.5 text-[9.5px] font-semibold text-[#061F43] leading-none"
                    >
                      <Check
                        className="w-2.5 h-2.5 text-[#0D7A6F] shrink-0"
                        strokeWidth={2.75}
                      />
                      <span className="truncate">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Tile 04: Go live on campus (7 cols, Solid Deep Navy) */}
          <div className="lg:col-span-7 bg-[#061F43] text-white rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 sm:gap-5">
            <div className="flex-1 min-w-0 max-w-xs">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full bg-[#14B8A6]/15 border border-[#14B8A6]/40 text-[#14B8A6] text-[11px] font-bold tabular-nums shrink-0">
                  04
                </span>
                <h3 className="text-base sm:text-lg font-bold text-white leading-snug">
                  Go live on campus
                </h3>
              </div>
              <p className="text-xs sm:text-[13px] text-slate-300 leading-relaxed">
                Host an engaging session with live Q&amp;A and takeaways.
              </p>
            </div>

            {/* Mini-UI Visual: Dark-Navy Live Session Panel */}
            <div className="w-full sm:w-[290px] md:w-[308px] shrink-0 rounded-xl border border-white/10 bg-white/[0.04] p-3">
              <div className="grid grid-cols-12 gap-2">
                {/* Left Column */}
                <div className="col-span-6 flex flex-col gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#14B8A6]/15 border border-[#14B8A6]/40 text-[#14B8A6] text-[9px] font-bold tracking-wider uppercase w-fit whitespace-nowrap">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#14B8A6]" />
                    Live Session
                  </span>

                  <div className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2 py-1.5">
                    <FileText className="w-3.5 h-3.5 text-[#14B8A6] shrink-0" />
                    <div className="min-w-0">
                      <div className="text-[9.5px] font-semibold text-white leading-tight truncate">
                        Materials Shared
                      </div>
                      <div className="text-[8.5px] text-slate-400 leading-tight mt-0.5">
                        Slides &amp; Q&amp;A Notes
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2 py-1.5">
                    <Users className="w-3 h-3 text-[#14B8A6] shrink-0" />
                    <span className="text-[10.5px] font-bold text-white tabular-nums">150+</span>
                    <span className="text-[9.5px] text-slate-300">Engaged</span>
                  </div>
                </div>

                {/* Right Column */}
                <div className="col-span-6 flex flex-col gap-2">
                  <div className="rounded-lg border border-white/10 bg-white/[0.05] px-2.5 py-2 text-center">
                    <div className="inline-flex items-center gap-1 text-base font-extrabold text-white tabular-nums leading-none">
                      <span>4.9</span>
                      <Star className="w-3.5 h-3.5 fill-[#14B8A6] text-[#14B8A6]" />
                    </div>
                    <div className="text-[9px] text-slate-300 font-medium mt-1 leading-none">
                      Student Feedback
                    </div>
                  </div>

                  <div className="flex-1 rounded-lg border border-white/10 bg-white/[0.03] p-2 flex flex-col justify-center gap-1.5">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#14B8A6] shrink-0" />
                      <span className="h-1.5 flex-1 rounded-full bg-white/15" />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-slate-500 shrink-0" />
                      <span className="h-1.5 w-12 rounded-full bg-white/10" />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <MessageSquare className="w-2.5 h-2.5 text-slate-400 shrink-0" />
                      <span className="h-1.5 flex-1 rounded-full bg-white/10" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
