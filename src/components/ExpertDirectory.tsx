import React, { useState, useEffect } from 'react';
import { EXPERTS_DATA, Expert } from '../data/mockData';
import { ArrowRight, CheckCircle2, Calendar } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface ExpertDirectoryProps {
  onSelectExpert: (expert: Expert) => void;
  onOpenSpeakerModal?: () => void;
}

export const ExpertDirectory: React.FC<ExpertDirectoryProps> = ({
  onSelectExpert,
  onOpenSpeakerModal
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [approvedSpeakers, setApprovedSpeakers] = useState<Expert[]>([]);

  useEffect(() => {
    let isMounted = true;
    supabase
      .from('speakers')
      .select('*')
      .eq('status', 'approved')
      .then(({ data }) => {
        if (!isMounted || !data) return;
        const mapped: Expert[] = data.map((s) => ({
          id: s.id,
          name: s.full_name,
          role: s.designation,
          company: s.company,
          category: (s.topics?.toLowerCase().includes('sql')
            ? 'sql'
            : s.topics?.toLowerCase().includes('python')
            ? 'python'
            : s.topics?.toLowerCase().includes('bi') || s.topics?.toLowerCase().includes('tableau')
            ? 'bi'
            : s.topics?.toLowerCase().includes('career')
            ? 'career'
            : 'analytics') as any,
          categoryLabel: s.topics?.split(',')[0] || 'Analytics & Tech',
          expertise: s.topics,
          topics: s.topics?.split(',').map((t: string) => t.trim()) || [],
          availability: 'Weekends & Evenings',
          format: s.preferred_mode || 'Both Online & Offline',
          image: s.photo_url || s.resume_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
          bio: s.speaking_experience || `${s.designation} at ${s.company}`,
          experience: 'Verified Industry Leader',
        }));
        setApprovedSpeakers(mapped);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const categories = [
    { id: 'all', label: 'All Resource Persons' },
    { id: 'analytics', label: 'Data & Business Analytics' },
    { id: 'sql', label: 'SQL & MySQL' },
    { id: 'python', label: 'Python & Azure Databricks' },
    { id: 'bi', label: 'Power BI & Tableau' },
    { id: 'career', label: 'Excel & Career Growth' },
  ];

  const allExperts = [...approvedSpeakers, ...EXPERTS_DATA];

  const filteredExperts = allExperts.filter((expert) => {
    return selectedCategory === 'all' || expert.category === selectedCategory;
  });

  return (
    <section id="experts" className="py-16 md:py-24 bg-white border-b border-[#E5F2F2]">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header & Filter Controls Row */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-8 gap-6">
          <div>
            <span className="text-xs font-bold tracking-widest text-[#027B6F] uppercase">
              Resource Persons &amp; Speakers
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#021D41] tracking-tight mt-1">
              Learn from verified industry leaders
            </h2>
            <p className="text-sm sm:text-base text-[#1E3E66] mt-2 max-w-xl">
              Vetted practitioners and analytics leaders eager to mentor students in SQL, MySQL, Python, Excel, Azure Databricks, Power BI, Tableau, and Data-driven Decision Making.
            </p>
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => {
              const isActive = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`text-xs sm:text-sm font-semibold px-4 py-2 rounded-full transition-all duration-200 ${
                    isActive
                      ? 'bg-[#0A2C56] text-white shadow-sm'
                      : 'bg-[#F0F6FA] text-[#1E3E66] hover:bg-[#E5F2F2] hover:text-[#021D41] border border-[#A8D3D4]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Directory Rows (Horizontal Table/List matching slice 5) */}
        <div className="border border-[#A8D3D4] rounded-2xl overflow-hidden bg-white shadow-sm">
          
          {/* Table Header (Desktop) */}
          <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-3.5 bg-[#F0F6FA] border-b border-[#A8D3D4] text-[11.5px] font-bold text-[#0A2C56] uppercase tracking-wider">
            <div className="col-span-4">Resource Person &amp; Designation</div>
            <div className="col-span-4">Subject Expertise &amp; Topics</div>
            <div className="col-span-2">Availability &amp; Mode</div>
            <div className="col-span-2 text-right">Action</div>
          </div>

          {/* Rows */}
          <div className="divide-y divide-[#E5F2F2]">
            {filteredExperts.length > 0 ? (
              filteredExperts.map((expert) => (
                <div
                  key={expert.id}
                  className="p-5 sm:px-6 sm:py-5 hover:bg-[#F6FAF9] transition-colors flex flex-col md:grid md:grid-cols-12 gap-4 items-start md:items-center"
                >
                  {/* Column 1: Profile Photo & Name */}
                  <div className="col-span-4 flex items-center gap-3.5 w-full md:w-auto">
                    <div className="relative flex-shrink-0">
                      <img
                        src={expert.image}
                        alt={expert.name}
                        className="w-12 h-12 rounded-full object-cover border-2 border-[#027B6F] shadow-sm"
                      />
                      <span className="absolute -bottom-0.5 -right-0.5 bg-[#027B6F] text-white p-0.5 rounded-full">
                        <CheckCircle2 className="w-3 h-3" />
                      </span>
                    </div>

                    <div>
                      <h4 className="text-sm sm:text-base font-bold text-[#021D41] flex items-center gap-2">
                        {expert.name}
                      </h4>
                      <p className="text-xs text-slate-500 font-medium">
                        {expert.role} • <span className="text-[#0A2C56] font-semibold">{expert.company}</span>
                      </p>
                      <span className="inline-block md:hidden mt-1 text-[10px] font-bold uppercase tracking-wider text-[#027B6F] bg-[#E5F2F2] px-2 py-0.5 rounded">
                        {expert.categoryLabel}
                      </span>
                    </div>
                  </div>

                  {/* Column 2: Subject Expertise */}
                  <div className="col-span-4 w-full md:w-auto">
                    <span className="text-xs font-bold text-[#021D41] block">
                      {expert.expertise}
                    </span>
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      {expert.topics.map((t, idx) => (
                        <span
                          key={idx}
                          className="text-[10px] bg-[#E5F2F2] text-[#0A2C56] px-2 py-0.5 rounded font-medium"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Column 3: Availability & Mode */}
                  <div className="col-span-2 text-xs text-[#1E3E66]">
                    <div className="flex items-center gap-1.5 font-semibold text-[#021D41]">
                      <Calendar className="w-3.5 h-3.5 text-[#027B6F]" />
                      <span>{expert.availability}</span>
                    </div>
                    <span className="text-[11px] text-slate-500 block mt-0.5">
                      {expert.format}
                    </span>
                  </div>

                  {/* Column 4: Action */}
                  <div className="col-span-2 w-full md:w-auto flex md:justify-end">
                    <button
                      onClick={() => onSelectExpert(expert)}
                      className="w-full md:w-auto inline-flex items-center justify-center gap-1.5 bg-[#F0F6FA] hover:bg-[#027B6F] hover:text-white text-[#027B6F] font-semibold text-xs px-4 py-2 rounded-xl border border-[#A8D3D4] hover:border-[#027B6F] transition-all shadow-sm"
                    >
                      <span>Request Session</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-slate-500 text-sm">
                No experts found matching this filter. Try selecting "All Experts".
              </div>
            )}
          </div>
        </div>

        {/* Bottom Directory Link & Speaker Application Banner */}
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-[#1E3E66] gap-3">
          <span>Displaying verified speakers with active campus availability for upcoming semesters.</span>
          <button
            onClick={() => setSelectedCategory('all')}
            className="font-bold text-[#027B6F] hover:text-[#026258] flex items-center gap-1 cursor-pointer"
          >
            <span>View all 100+ industry profiles</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Join as Resource Person Callout */}
        {onOpenSpeakerModal && (
          <div className="mt-8 p-6 rounded-2xl bg-[#021D41] text-white flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg border border-[#0364ED]/30">
            <div className="space-y-1 text-center sm:text-left">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#027B6F]/20 text-[#3B8EFF] border border-[#027B6F]/40 uppercase tracking-wider">
                For Industry Professionals
              </div>
              <h4 className="text-base sm:text-lg font-bold">
                Passionate About Mentoring in Data, Analytics &amp; Career Growth?
              </h4>
              <p className="text-xs text-sky-100/80 max-w-xl">
                Register as a CDG Resource Person. Share your expertise in SQL, Business Analytics, Python, Power BI, Tableau, Azure Databricks, and Decision Making with student communities across 50+ colleges.
              </p>
            </div>
            <a
              href="/register"
              onClick={(e) => {
                e.preventDefault();
                onOpenSpeakerModal();
              }}
              className="shrink-0 px-5 py-2.5 rounded-xl bg-[#027B6F] hover:bg-[#026258] text-white font-bold text-xs uppercase tracking-wider shadow-md transition-all cursor-pointer flex items-center gap-2"
            >
              <span>Join as Resource Person</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        )}

      </div>
    </section>
  );
};
