import React, { useMemo, useState } from 'react';
import {
  Mic,
  Wrench,
  Crown,
  BarChart3,
  Database,
  Briefcase,
  Compass,
  FileText,
  Users,
  Flag,
  MessageSquare,
  Zap,
  ArrowRight,
  GraduationCap,
  PlayCircle,
  LayoutGrid,
  BookOpen,
  Lightbulb,
  Rocket,
  ChevronUp,
} from 'lucide-react';
import { pressable } from '../lib/pressable';

type CategoryId = 'all' | 'interactive' | 'knowledge' | 'career' | 'innovation';

interface EngagementFormat {
  id: string;
  name: string;
  bookingFormat?: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  iconBg: string;
  iconColor: string;
  categories: Exclude<CategoryId, 'all'>[];
  audience: string;
  duration: string;
  description: string;
}

interface TwelveWaysProps {
  onSelectFormat?: (formatName: string) => void;
}

const FEATURED_GALLERY_IMAGE =
  '/gallery/WhatsApp%20Image%202026-11-27%20at%2012.15.59%20PM.jpeg';

const CATEGORIES: {
  id: CategoryId;
  label: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
}[] = [
  { id: 'all', label: 'All Formats', icon: LayoutGrid },
  { id: 'interactive', label: 'Interactive', icon: Users },
  { id: 'knowledge', label: 'Knowledge', icon: BookOpen },
  { id: 'career', label: 'Career', icon: GraduationCap },
  { id: 'innovation', label: 'Innovation', icon: Lightbulb },
];

const FORMATS: EngagementFormat[] = [
  {
    id: 'guest-lectures',
    name: 'Guest Lectures',
    icon: Mic,
    iconBg: '#DBEAFE',
    iconColor: '#2563EB',
    categories: ['knowledge', 'interactive'],
    audience: '100–300+ Students',
    duration: '90–120 min',
    description:
      'Senior tech leads delivering high-impact lectures mapped to current academic syllabi.',
  },
  {
    id: 'technical-workshops',
    name: 'Technical Workshops',
    icon: Wrench,
    iconBg: '#DCFCE7',
    iconColor: '#16A34A',
    categories: ['interactive', 'innovation'],
    audience: '40–80 Students',
    duration: 'Full Day (6 hrs)',
    description:
      'Intensive code-along labs covering SQL, MySQL, Python, and Azure Databricks.',
  },
  {
    id: 'corporate-masterclasses',
    name: 'Corporate Masterclasses',
    icon: Crown,
    iconBg: '#F3E8FF',
    iconColor: '#9333EA',
    categories: ['knowledge', 'career'],
    audience: 'Final Year & Postgrad',
    duration: 'Half Day (4 hrs)',
    description:
      'Deep-dives into modern corporate methodologies, enterprise analytics, and decision making.',
  },
  {
    id: 'business-analytics-workshops',
    name: 'Business Analytics Workshops',
    icon: BarChart3,
    iconBg: '#CFFAFE',
    iconColor: '#0891B2',
    categories: ['interactive', 'innovation'],
    audience: 'Management & B.Tech',
    duration: '3–4 Hours',
    description:
      'Practical data-driven decision making, SQL at scale, Power BI, Tableau, and Excel modeling.',
  },
  {
    id: 'data-science-ai-sessions',
    name: 'Data Science & BI Sessions',
    icon: Database,
    iconBg: '#DCFCE7',
    iconColor: '#15803D',
    categories: ['knowledge', 'innovation'],
    audience: 'CS, IT & AI Departments',
    duration: '2–3 Hours',
    description:
      'Data Analytics, Business Intelligence (BI), Azure Databricks workflows, and reporting pipelines.',
  },
  {
    id: 'industry-case-studies',
    name: 'Industry Case Studies',
    icon: Briefcase,
    iconBg: '#DBEAFE',
    iconColor: '#1D4ED8',
    categories: ['knowledge', 'innovation'],
    audience: 'Engineering & MBA',
    duration: '2 Hours',
    description:
      'Walkthroughs of real corporate data dilemmas, metric funnels, and strategic trade-offs.',
  },
  {
    id: 'career-guidance-sessions',
    name: 'Career Guidance Sessions',
    icon: Compass,
    iconBg: '#E0F2FE',
    iconColor: '#0284C7',
    categories: ['career'],
    audience: '2nd & 3rd Year Students',
    duration: '90 min',
    description:
      'Career growth roadmaps, portfolio building, and choosing the right track in Data & Engineering.',
  },
  {
    id: 'resume-interview-workshops',
    name: 'Resume & Interview Workshops',
    icon: FileText,
    iconBg: '#E0E7FF',
    iconColor: '#4F46E5',
    categories: ['career', 'interactive'],
    audience: 'Placement Batch',
    duration: 'Half Day (4 hrs)',
    description:
      'ATS resume formatting, SQL & Python coding rounds, case studies, and mock evaluations.',
  },
  {
    id: 'industry-mentorship',
    name: 'Industry Mentorship',
    icon: Users,
    iconBg: '#CCFBF1',
    iconColor: '#0D9488',
    categories: ['career', 'interactive'],
    audience: 'Select Student Cohorts',
    duration: 'Multi-week Series',
    description:
      'Sustained guidance from senior engineers coaching students through capstones and projects.',
  },
  {
    id: 'leadership-talks',
    name: 'Leadership Talks',
    icon: Flag,
    iconBg: '#FEF3C7',
    iconColor: '#D97706',
    categories: ['knowledge', 'career'],
    audience: 'Campus-wide / All Years',
    duration: '60–90 min',
    description:
      'CTOs, VPs, and founders sharing foundational mindsets, ethical tech, and career longevity.',
  },
  {
    id: 'panel-discussions',
    name: 'Panel Discussions',
    icon: MessageSquare,
    iconBg: '#FFE4E6',
    iconColor: '#E11D48',
    categories: ['interactive', 'knowledge'],
    audience: 'Faculty & Students',
    duration: '2 Hours',
    description:
      'Cross-functional debates on AI ethics, fintech trends, and evolving academic curricula.',
  },
  {
    id: 'hackathons-innovation-events',
    name: 'Hackathons & Innovation Events',
    icon: Zap,
    iconBg: '#ECFCCB',
    iconColor: '#4D7C0F',
    categories: ['innovation', 'interactive'],
    audience: 'Competitive Teams',
    duration: '1–2 Days',
    description:
      'Industry-judged problem statements, mentor office hours, live feedback, and hiring pathways.',
  },
];

const GROUPED_FORMATS: EngagementFormat[] = [
  {
    id: 'guest-lectures-talks',
    name: 'Guest Lectures & Talks',
    bookingFormat: 'Guest Lectures',
    icon: Mic,
    iconBg: '#DBEAFE',
    iconColor: '#2563EB',
    categories: ['knowledge', 'career'],
    audience: '100–300+ Students',
    duration: '60–120 min',
    description:
      'Keynote guest lectures and leadership talks from senior industry practitioners.',
  },
  {
    id: 'tech-business-workshops',
    name: 'Tech & Business Workshops',
    bookingFormat: 'Technical Workshops',
    icon: Wrench,
    iconBg: '#DCFCE7',
    iconColor: '#16A34A',
    categories: ['interactive', 'innovation'],
    audience: '40–80 Students',
    duration: 'Half to Full Day',
    description:
      'Hands-on technical labs and business analytics workshops covering SQL, Python, Power BI, and Excel.',
  },
  {
    id: 'masterclasses-case-studies',
    name: 'Masterclasses & Case Studies',
    bookingFormat: 'Corporate Masterclasses',
    icon: Crown,
    iconBg: '#F3E8FF',
    iconColor: '#9333EA',
    categories: ['knowledge', 'career', 'innovation'],
    audience: 'Final Year, Engineering & MBA',
    duration: '2–4 Hours',
    description:
      'Corporate masterclasses and walkthroughs of real industry data dilemmas and strategic trade-offs.',
  },
  {
    id: 'data-science-hackathons',
    name: 'Data Science & Hackathons',
    bookingFormat: 'Data Science & BI Sessions',
    icon: Database,
    iconBg: '#ECFCCB',
    iconColor: '#65A30D',
    categories: ['interactive', 'knowledge', 'innovation'],
    audience: 'CS, IT, AI & Competitive Teams',
    duration: '2 Hours – 2 Days',
    description:
      'Data Science & BI sessions plus industry-judged hackathons and innovation sprints.',
  },
  {
    id: 'career-interview-prep',
    name: 'Career & Interview Prep',
    bookingFormat: 'Career Guidance Sessions',
    icon: Compass,
    iconBg: '#E0F2FE',
    iconColor: '#0284C7',
    categories: ['interactive', 'career'],
    audience: '2nd Year to Placement Batch',
    duration: '90 min – 4 Hours',
    description:
      'Career roadmaps, ATS resume critiques, coding rounds, and mock interview evaluations.',
  },
  {
    id: 'mentorship-panel-discussions',
    name: 'Mentorship & Panel Discussions',
    bookingFormat: 'Industry Mentorship',
    icon: Users,
    iconBg: '#CCFBF1',
    iconColor: '#0D9488',
    categories: ['interactive', 'knowledge', 'career', 'innovation'],
    audience: 'Students & Faculty',
    duration: '2 Hours – Multi-week',
    description:
      '1-on-1 or small-group mentorship and multi-expert panel discussions on modern tech careers.',
  },
];

export const TwelveWays: React.FC<TwelveWaysProps> = ({ onSelectFormat }) => {
  const [activeCategory, setActiveCategory] = useState<CategoryId>('all');
  const [showAllFormats, setShowAllFormats] = useState(false);

  const visibleFormats = useMemo(() => {
    if (activeCategory !== 'all') {
      return GROUPED_FORMATS.filter((item) =>
        item.categories.includes(activeCategory)
      );
    }
    return showAllFormats ? FORMATS : GROUPED_FORMATS;
  }, [activeCategory, showAllFormats]);

  const handleSelectCategory = (id: CategoryId) => {
    setActiveCategory(id);
    if (id !== 'all') {
      setShowAllFormats(false);
    }
  };

  const handleExploreFormats = () => {
    setActiveCategory('all');
    setShowAllFormats(true);
    const el = document.getElementById('engagement-catalog-grid');
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleWatchWhatWeDo = () => {
    const gallery = document.getElementById('gallery');
    gallery?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleBottomButtonClick = () => {
    if (activeCategory !== 'all') {
      setActiveCategory('all');
      setShowAllFormats(true);
      return;
    }
    setShowAllFormats((prev) => !prev);
  };

  const bottomButtonLabel =
    activeCategory !== 'all'
      ? 'View All Formats'
      : showAllFormats
        ? 'Show Fewer Formats'
        : 'View All Formats';

  return (
    <section
      id="courses"
      className="relative overflow-hidden bg-gradient-to-br from-[#F4FAFB] via-[#F7FCFC] to-[#EEF7F6] pt-36 sm:pt-32 md:pt-32 pb-20 sm:pb-24"
    >
      <div id="programs" className="absolute -top-24 pointer-events-none" />

      {/* Subtle Ambient Diagonal Wash (Left) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-16 -left-24 w-[480px] h-[480px] rounded-full bg-gradient-to-tr from-[#CBECE4]/50 via-[#E2F4F2]/40 to-transparent blur-3xl"
      />

      {/* Decorative Dot Matrices (Right Edges) */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden sm:grid grid-cols-5 gap-2.5 absolute top-24 right-5 lg:right-10 opacity-45"
      >
        {Array.from({ length: 20 }).map((_, idx) => (
          <span key={idx} className="w-1.5 h-1.5 rounded-full bg-[#C7D9E2]" />
        ))}
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none hidden md:grid grid-cols-4 gap-2.5 absolute top-[46%] right-6 lg:right-12 opacity-40"
      >
        {Array.from({ length: 16 }).map((_, idx) => (
          <span key={idx} className="w-1.5 h-1.5 rounded-full bg-[#C7D9E2]" />
        ))}
      </div>

      <div className="relative z-10 max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Engagement Catalog Hero Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Editorial Content */}
          <div className="lg:col-span-6 flex flex-col items-start text-left">
            {/* Eyebrow Pill */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#D8F2EA] border border-[#B4E3D6] text-[#055C4C] text-[11px] sm:text-xs font-extrabold tracking-[0.09em] uppercase mb-5 shadow-xs">
              <GraduationCap className="w-3.5 h-3.5 text-[#016A57]" />
              <span>Engagement Catalog</span>
            </div>

            {/* Main Headline */}
            <h2 className="text-3xl sm:text-4xl lg:text-[36px] xl:text-[43px] font-extrabold text-[#021D41] tracking-tight leading-[1.12] mb-4">
              <span className="block xl:whitespace-nowrap">
                Bring{' '}
                <span className="text-[#006B58]">Industry Experience</span>
              </span>
              <span className="block mt-0.5">to Campus</span>
            </h2>

            {/* Supporting Copy */}
            <p className="text-sm sm:text-base lg:text-[16.5px] text-[#355373] leading-relaxed max-w-xl mb-7 font-normal">
              Explore guest lectures, workshops, and mentorship sessions for
              students.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={handleExploreFormats}
                className="inline-flex items-center justify-center gap-2.5 bg-[#015D4D] hover:bg-[#01493C] text-white text-sm font-bold px-6 py-3 rounded-full shadow-md shadow-[#015D4D]/20 hover:shadow-lg transition-all duration-200 active:scale-[0.98] cursor-pointer"
              >
                <Compass className="w-4 h-4" />
                <span>Explore Formats</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={handleWatchWhatWeDo}
                className="inline-flex items-center gap-2.5 text-[#021D41] hover:text-[#015D4D] text-sm font-bold px-2 py-2 rounded-full transition-colors cursor-pointer group"
              >
                <PlayCircle className="w-7 h-7 text-[#015D4D] group-hover:scale-105 transition-transform stroke-[1.75]" />
                <span>Watch What We Do</span>
              </button>
            </div>
          </div>

          {/* Right Tilted Photo Showcase */}
          <div className="lg:col-span-6 flex items-center justify-center lg:justify-end pt-2 lg:pt-0">
            <div className="relative w-full max-w-[540px] px-4 sm:px-6 py-4">
              {/* Decorative Offset Shapes Behind Photo */}
              <div
                aria-hidden="true"
                className="absolute -bottom-1 left-2 sm:left-4 w-36 h-36 sm:w-44 sm:h-44 rounded-3xl bg-[#022C4D] rotate-[16deg] shadow-lg"
              />
              <div
                aria-hidden="true"
                className="absolute top-12 -left-1 sm:left-0 w-32 h-32 sm:w-40 sm:h-40 rounded-3xl bg-gradient-to-br from-[#027B6F] to-[#24B45A] -rotate-[18deg] opacity-90"
              />
              <div
                aria-hidden="true"
                className="absolute -top-2 right-6 sm:right-8 w-44 h-36 sm:w-56 sm:h-44 rounded-3xl bg-gradient-to-br from-[#005B50] to-[#022C4D] -rotate-[3deg]"
              />
              <div
                aria-hidden="true"
                className="absolute -bottom-2 right-2 sm:right-4 w-44 h-28 rounded-3xl bg-gradient-to-tr from-[#B7EBDC]/80 to-[#DDF5EE]/50 rotate-[4deg]"
              />

              {/* Top-left accent burst dashes */}
              <div
                aria-hidden="true"
                className="pointer-events-none hidden sm:flex flex-col gap-1.5 absolute top-8 left-1 z-20 -rotate-[18deg]"
              >
                <span className="block w-5 h-1.5 rounded-full bg-[#19A06A] rotate-[18deg] -translate-x-1" />
                <span className="block w-7 h-1.5 rounded-full bg-[#027B6F] rotate-[3deg]" />
                <span className="block w-4 h-1.5 rounded-full bg-[#4ADE80] -rotate-[14deg] translate-x-1" />
              </div>

              {/* Main Tilted Photo Frame */}
              <div className="relative z-10 rounded-[28px] sm:rounded-[34px] border-[5px] border-white bg-[#021D41] shadow-[0_24px_56px_-18px_rgba(2,29,65,0.34)] overflow-hidden aspect-[16/10.5] -rotate-[2deg] hover:-rotate-[0.5deg] transition-transform duration-500">
                <img
                  src={FEATURED_GALLERY_IMAGE}
                  alt="Jagadeesh Pondara delivering a real-world corporate analytics session at New Horizon, Bengaluru"
                  loading="lazy"
                  className="w-full h-full object-cover object-[70%_20%]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Floating Category Filter Pill Bar */}
        <div
          id="engagement-catalog-grid"
          className="relative z-20 mt-10 sm:mt-12 -mb-7 flex justify-center px-1 scroll-mt-24"
        >
          <div
            role="tablist"
            aria-label="Filter engagement formats by category"
            className="inline-flex items-center gap-1 sm:gap-1.5 bg-white rounded-full p-1.5 border border-[#DDECEF] shadow-[0_12px_36px_-14px_rgba(2,29,65,0.2)] max-w-full overflow-x-auto scrollbar-none"
          >
            {CATEGORIES.map((category) => {
              const Icon = category.icon;
              const isActive = activeCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleSelectCategory(category.id)}
                  className={`inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-full text-xs sm:text-[13.5px] font-bold whitespace-nowrap transition-all duration-200 cursor-pointer shrink-0 ${
                    isActive
                      ? 'bg-[#015D4D] text-white shadow-sm'
                      : 'text-[#183558] hover:text-[#015D4D] hover:bg-[#EFF8F6]'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-white' : 'text-[#355A82]'
                    }`}
                  />
                  <span>{category.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main White Catalog Card */}
        <div className="relative bg-white rounded-[28px] sm:rounded-[34px] border border-[#DCECEF] shadow-[0_22px_60px_-24px_rgba(2,29,65,0.16)] pt-14 sm:pt-16 pb-14 sm:pb-16 px-5 sm:px-9 lg:px-12 overflow-hidden">
          {/* Decorative Inner Corner Waves */}
          <svg
            aria-hidden="true"
            viewBox="0 0 280 90"
            className="pointer-events-none absolute bottom-0 left-0 w-52 sm:w-64 h-auto"
            fill="none"
          >
            <path
              d="M0 90V22C34 52 78 68 148 76C198 82 238 86 280 90H0Z"
              fill="#015D4D"
            />
            <path
              d="M0 90V44C30 66 72 78 130 84C165 87 198 89 232 90H0Z"
              fill="#19A06A"
              opacity="0.45"
            />
          </svg>
          <svg
            aria-hidden="true"
            viewBox="0 0 360 110"
            className="pointer-events-none absolute bottom-0 right-0 w-64 sm:w-80 h-auto"
            fill="none"
          >
            <path
              d="M360 110V24C296 34 242 54 186 78C136 99 78 106 0 110H360Z"
              fill="#DDF4EE"
              opacity="0.85"
            />
            <path
              d="M360 110V58C314 68 268 82 222 96C192 105 162 108 128 110H360Z"
              fill="#BCE8DA"
              opacity="0.65"
            />
          </svg>

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-9 items-center">
            {/* Left Manifesto Column */}
            <div className="lg:col-span-3 flex flex-col items-start text-left lg:border-r lg:border-[#E2EEF0] lg:pr-7 pb-6 lg:pb-0 border-b lg:border-b-0 border-[#E2EEF0]">
              <div className="w-12 h-12 rounded-2xl bg-[#ECF8F4] border border-[#CBECE1] flex items-center justify-center mb-4">
                <Rocket className="w-6 h-6 text-[#027B6F] stroke-[2]" />
              </div>
              <h3 className="text-xl sm:text-2xl lg:text-[23px] font-extrabold text-[#021D41] leading-[1.22] tracking-tight">
                Build Skills.
                <span className="block">Gain Insights.</span>
                <span className="block">Grow Together.</span>
              </h3>
              <p className="text-[13px] sm:text-[13.5px] text-[#3B5978] leading-relaxed mt-3 max-w-[260px]">
                Powering the next generation with industry-ready knowledge.
              </p>
            </div>

            {/* Right Engagement Format Cards Grid */}
            <div className="lg:col-span-9">
              <div
                key={`${activeCategory}-${showAllFormats}`}
                className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-in fade-in"
              >
                {visibleFormats.map((item) => {
                  const Icon = item.icon;
                  const targetFormat = item.bookingFormat ?? item.name;
                  return (
                    <div
                      key={item.id}
                      title={`${item.audience} · ${item.duration} — ${item.description}`}
                      {...pressable(
                        () => onSelectFormat?.(targetFormat),
                        `Book ${item.name} (${item.audience}, ${item.duration})`
                      )}
                      className="group flex items-center gap-4 rounded-2xl bg-[#F5F9FC] hover:bg-white border border-[#DCEAF2] hover:border-[#027B6F]/55 px-5 py-[18px] shadow-[0_2px_10px_-6px_rgba(2,29,65,0.08)] hover:shadow-[0_14px_28px_-14px_rgba(1,93,77,0.24)] transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
                    >
                      <div
                        className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105"
                        style={{ backgroundColor: item.iconBg }}
                      >
                        <Icon
                          className="w-5 h-5"
                          style={{ color: item.iconColor }}
                        />
                      </div>

                      <div className="flex-1 min-w-0 text-left">
                        <span className="block text-[14.5px] sm:text-[15px] font-bold text-[#021D41] group-hover:text-[#015D4D] transition-colors leading-snug">
                          {item.name}
                        </span>
                      </div>

                      <ArrowRight className="w-4 h-4 text-[#0A2C56]/75 group-hover:text-[#015D4D] transition-transform duration-200 group-hover:translate-x-1 shrink-0" />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Centered Overlapping CTA Pill */}
        <div className="relative z-20 flex justify-center -mt-6">
          <button
            type="button"
            onClick={handleBottomButtonClick}
            className="inline-flex items-center gap-2 bg-white hover:bg-[#F1FAF7] text-[#021D41] hover:text-[#015D4D] text-sm font-bold px-7 py-3 rounded-full border-[1.5px] border-[#015D4D]/75 shadow-[0_10px_28px_-12px_rgba(2,29,65,0.25)] hover:shadow-[0_12px_30px_-10px_rgba(1,93,77,0.3)] transition-all duration-200 active:scale-[0.98] cursor-pointer"
          >
            <span>{bottomButtonLabel}</span>
            {activeCategory === 'all' && showAllFormats ? (
              <ChevronUp className="w-4 h-4 text-[#015D4D] transition-transform duration-200" />
            ) : (
              <ArrowRight className="w-4 h-4 text-[#015D4D] transition-transform duration-200" />
            )}
          </button>
        </div>
      </div>

      {/* Bottom Edge Accent Ribbons Transitioning into FounderVision */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 72"
        preserveAspectRatio="none"
        className="pointer-events-none absolute bottom-0 inset-x-0 w-full h-12 sm:h-16"
      >
        <path d="M0 72L0 18L360 72H0Z" fill="#022C4D" />
        <path d="M1440 72V10L980 72H1440Z" fill="#015D4D" />
        <path d="M1440 72V38L1140 72H1440Z" fill="#027B6F" opacity="0.6" />
      </svg>
    </section>
  );
};
