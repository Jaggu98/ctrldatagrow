import React from 'react';
import {
  Mic,
  Wrench,
  Award,
  BarChart3,
  Cpu,
  BookOpen,
  Compass,
  FileText,
  Users,
  Flag,
  MessageSquare,
  Zap,
  ArrowRight
} from 'lucide-react';

import { pressable } from '../lib/pressable';

interface TwelveWaysProps {
  onSelectFormat?: (formatName: string) => void;
}

export const TwelveWays: React.FC<TwelveWaysProps> = ({ onSelectFormat }) => {
  const formats = [
    {
      id: 'guest-lectures',
      name: 'Guest Lectures',
      icon: Mic,
      color: '#0364ED', // Corporate blue
      meta: 'Audience · format · duration',
      audience: '100–300+ Students',
      format: 'Interactive Keynote',
      duration: '90–120 min',
      description: 'Senior tech leads delivering high-impact lectures mapped to current academic syllabi.'
    },
    {
      id: 'technical-workshops',
      name: 'Technical Workshops',
      icon: Wrench,
      color: '#027B6F', // Teal
      meta: 'Audience · format · duration',
      audience: '40–80 Students',
      format: 'Hands-on Coding Lab',
      duration: 'Full Day (6 hrs)',
      description: 'Intensive code-along labs covering SQL, MySQL, Python (Programming Language), and Azure Databricks.'
    },
    {
      id: 'corporate-masterclasses',
      name: 'Corporate Masterclasses',
      icon: Award,
      color: '#2E961C', // Growth green
      meta: 'Audience · format · duration',
      audience: 'Final Year & Postgrad',
      format: 'Executive Masterclass',
      duration: 'Half Day (4 hrs)',
      description: 'Exclusive deep-dives into modern corporate methodologies, enterprise analytics, and data-driven decision making.'
    },
    {
      id: 'business-analytics-workshops',
      name: 'Business Analytics Workshops',
      icon: BarChart3,
      color: '#0364ED',
      meta: 'Audience · format · duration',
      audience: 'Management & B.Tech',
      format: 'Case Study Lab',
      duration: '3–4 Hours',
      description: 'Practical data-driven decision making, SQL at scale, Power BI, Tableau, and Microsoft Excel modeling.'
    },
    {
      id: 'data-science-ai-sessions',
      name: 'Data Science & BI Sessions',
      icon: Cpu,
      color: '#027B6F',
      meta: 'Audience · format · duration',
      audience: 'CS, IT & AI Departments',
      format: 'Architecture Deep-Dive',
      duration: '2–3 Hours',
      description: 'Data Analytics, Business Intelligence (BI), Azure Databricks workflows, and automated reporting pipelines.'
    },
    {
      id: 'industry-case-studies',
      name: 'Industry Case Studies',
      icon: BookOpen,
      color: '#2E961C',
      meta: 'Audience · format · duration',
      audience: 'Engineering & MBA',
      format: 'Real Incident Analysis',
      duration: '2 Hours',
      description: 'Walkthroughs of actual corporate data dilemmas, metric funnels, and data-driven decision making trade-offs.'
    },
    {
      id: 'career-guidance-sessions',
      name: 'Career Guidance Sessions',
      icon: Compass,
      color: '#0364ED',
      meta: 'Audience · format · duration',
      audience: '2nd & 3rd Year Students',
      format: 'Strategic Roadmap',
      duration: '90 min',
      description: 'Career growth roadmaps, portfolio building, and choosing the right track in Data Analytics, BI, and Engineering.'
    },
    {
      id: 'resume-interview-workshops',
      name: 'Resume & Interview Workshops',
      icon: FileText,
      color: '#027B6F',
      meta: 'Audience · format · duration',
      audience: 'Placement Batch',
      format: 'Live Critiques & Mocks',
      duration: 'Half Day (4 hrs)',
      description: 'ATS resume formatting, SQL & Python live coding rounds, analytics case studies, and mock evaluations.'
    },
    {
      id: 'industry-mentorship',
      name: 'Industry Mentorship',
      icon: Users,
      color: '#2E961C',
      meta: 'Audience · format · duration',
      audience: 'Select Student Cohorts',
      format: '1-on-1 & Small Group',
      duration: 'Multi-week Series',
      description: 'Sustained guidance from senior engineers coaching students through capstones and open-source projects.'
    },
    {
      id: 'leadership-talks',
      name: 'Leadership Talks',
      icon: Flag,
      color: '#0364ED',
      meta: 'Audience · format · duration',
      audience: 'Campus-wide / All Years',
      format: 'Inspirational Keynote',
      duration: '60–90 min',
      description: 'CTOs, VPs, and founders sharing foundational mindsets, ethical tech, and career longevity.'
    },
    {
      id: 'panel-discussions',
      name: 'Panel Discussions',
      icon: MessageSquare,
      color: '#027B6F',
      meta: 'Audience · format · duration',
      audience: 'Faculty & Students',
      format: 'Multi-expert Debate',
      duration: '2 Hours',
      description: 'Cross-functional debates on AI ethics, fintech trends, and how academic curriculum should adapt.'
    },
    {
      id: 'hackathons-innovation-events',
      name: 'Hackathons & Innovation Events',
      icon: Zap,
      color: '#2E961C',
      meta: 'Audience · format · duration',
      audience: 'Competitive Teams',
      format: '24–48hr Hackathon',
      duration: '1–2 Days',
      description: 'Industry-judged problem statements, mentor office hours, live feedback, and hiring opportunities.'
    },
  ];

  return (
    <section id="courses" className="py-20 md:py-28 bg-white border-b border-[#C6E0E2] relative">
      <div id="programs" className="absolute -top-24 pointer-events-none" />
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Heading */}
        <div className="text-left mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E5F2F2] border border-[#C6E0E2] text-[#027B6F] text-xs font-bold tracking-widest uppercase mb-3">
            <span>Engagement Catalog</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#021D41] tracking-tight">
            Twelve Ways to Bring <span className="text-[#027B6F]">Industry Experience to Campus</span>
          </h2>
          <p className="text-sm sm:text-base text-[#3D5B7E] mt-3 max-w-2xl font-normal">
            Tailored, structured engagement formats designed for every semester, academic level, and department goal.
          </p>
        </div>

        {/* 12-Card Grid (4 Columns on Desktop, 2 on Tablet, 1 on Mobile) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {formats.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.id}
                {...pressable(() => onSelectFormat?.(item.name), `Book ${item.name}`)}
                className="group relative bg-[#ECF5F7] hover:bg-white rounded-2xl p-5 border border-[#C6E0E2] hover:border-[#027B6F] hover:shadow-lg transition-all duration-300 flex flex-col justify-between cursor-pointer"
              >
                <div>
                  {/* Icon & Title Header */}
                  <div className="flex items-center gap-3.5 mb-3.5">
                    <div
                      className="w-11 h-11 rounded-full flex items-center justify-center text-white flex-shrink-0 shadow-sm transition-transform duration-300 group-hover:scale-110"
                      style={{ backgroundColor: item.color }}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-sm sm:text-[15px] font-bold text-[#021D41] group-hover:text-[#027B6F] transition-colors leading-snug">
                      {item.name}
                    </h3>
                  </div>

                  {/* Metadata line: Audience · format · duration */}
                  <div className="mb-2">
                    <span className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase block">
                      {item.meta}
                    </span>
                    <span className="text-xs text-[#1E3E66] font-medium block mt-0.5">
                      {item.audience} • {item.duration}
                    </span>
                  </div>

                  <p className="text-xs text-[#4C6B8D] leading-relaxed mt-2 font-normal">
                    {item.description}
                  </p>
                </div>

                {/* Subtle Action Link */}
                <div className="mt-4 pt-3 border-t border-[#C6E0E2]/70 flex items-center justify-between text-xs font-semibold text-[#027B6F] group-hover:text-[#026258]">
                  <span>Book this format</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
