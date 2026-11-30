import React, { useState, useEffect } from 'react';
import {
  Search,
  Layers,
  ExternalLink,
  Lock,
  FileText,
  Code,
  Cloud,
  Briefcase,
  Zap,
  ArrowRight,
  X,
  BookOpen
} from 'lucide-react';
import { ResourceItem } from '../types/database';
import { fetchPublicResources, DEFAULT_RESOURCES } from '../services/resourceService';

interface StudentResourcesProps {
  onOpenAmbassadorModal?: () => void;
}

export const StudentResources: React.FC<StudentResourcesProps> = () => {
  const [resources, setResources] = useState<ResourceItem[]>(DEFAULT_RESOURCES);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [activeType, setActiveType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedResource, setSelectedResource] = useState<ResourceItem | null>(null);
  const [unlockedItems, setUnlockedItems] = useState<string[]>([]);

  // Load resources from Supabase
  useEffect(() => {
    let isMounted = true;
    fetchPublicResources().then((data) => {
      if (isMounted && data && data.length > 0) {
        setResources(data);
      }
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredResources = resources.filter((item) => {
    const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
    const matchesType = activeType === 'all' || item.type === activeType;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.tag.toLowerCase().includes(q) ||
      (item.author && item.author.toLowerCase().includes(q));

    return matchesCategory && matchesType && matchesSearch;
  });

  const handleOpenResource = (res: ResourceItem) => {
    setSelectedResource(res);
  };

  const handleUnlock = (resId: string) => {
    if (!unlockedItems.includes(resId)) {
      setUnlockedItems([...unlockedItems, resId]);
    }
  };

  return (
    <section id="resources" className="py-16 md:py-24 bg-[#F4F9FC] border-b border-[#D7EAF3] relative">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Heading */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center px-3 py-1 rounded-full bg-[#138A9E]/10 border border-[#138A9E]/20 text-[#138A9E] text-xs font-bold tracking-widest uppercase mb-3">
            <span>Student Knowledge &amp; Book Hub</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0B1F33] tracking-tight">
            Resources &amp; Books for Every <span className="text-[#138A9E]">Learner</span>
          </h2>
          <p className="text-sm text-[#4A6D88] mt-2 font-normal leading-relaxed">
            Curated handbooks, books, interview guides, and starter repositories to accelerate your tech and analytics career.
          </p>
        </div>

        {/* Filter Type Tabs (All, Books, Toolkits, Guides, Blueprints) */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-4">
          {[
            { id: 'all', label: 'All Resources' },
            { id: 'book', label: '📖 Books & Handbooks' },
            { id: 'toolkit', label: '🛠️ Toolkits & Codes' },
            { id: 'guide', label: '📑 Step-by-Step Guides' },
            { id: 'blueprint', label: '📊 BI Blueprints' },
          ].map((type) => {
            const isActive = activeType === type.id;
            return (
              <button
                key={type.id}
                onClick={() => setActiveType(type.id)}
                className={`text-xs font-semibold px-3.5 py-1.5 rounded-full transition-all border ${
                  isActive
                    ? 'bg-[#1286A0] text-white border-[#1286A0] shadow-sm'
                    : 'bg-white text-[#244866] border-[#D7EAF3] hover:border-[#1286A0] hover:text-[#1286A0]'
                }`}
              >
                {type.label}
              </button>
            );
          })}
        </div>

        {/* Controls: Category Tabs & Search Bar */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-8">
          {/* Category Tabs */}
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-1.5 sm:gap-2">
            {[
              { id: 'all', label: 'All Domains', icon: Layers },
              { id: 'analytics', label: 'Business Analytics', icon: Zap },
              { id: 'sql', label: 'SQL & MySQL', icon: Code },
              { id: 'bi', label: 'Power BI & Tableau', icon: FileText },
              { id: 'python', label: 'Python & Databricks', icon: Cloud },
              { id: 'career', label: 'Career Growth', icon: Briefcase },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveCategory(tab.id)}
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-xl transition-all border ${
                    isActive
                      ? 'bg-[#0B1F33] text-white border-[#0B1F33] shadow-sm'
                      : 'bg-white text-[#244866] border-[#D7EAF3] hover:border-[#138A9E] hover:text-[#138A9E]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Search Input */}
          <div className="relative w-full md:w-64 shrink-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search books & resources..."
              className="w-full bg-white border border-[#D7EAF3] hover:border-[#138A9E]/40 focus:border-[#138A9E] rounded-xl pl-10 pr-8 py-2 text-xs text-[#0B1F33] font-medium shadow-sm focus:outline-none focus:ring-1 focus:ring-[#138A9E] transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-semibold"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Resource Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredResources.map((res) => {
            const isUnlocked = res.price === 0 || unlockedItems.includes(res.id);
            return (
              <div
                key={res.id}
                className="bg-white rounded-2xl p-5 border border-[#D7EAF3] hover:border-[#138A9E] hover:shadow-lg transition-all duration-200 flex flex-col justify-between group overflow-hidden"
              >
                <div>
                  {/* Cover thumbnail if available */}
                  {res.cover_image_url && (
                    <div className="w-full h-36 rounded-xl overflow-hidden mb-3.5 bg-slate-100 border border-[#D7EAF3]/80 relative group-hover:scale-[1.01] transition-transform">
                      <img
                        src={res.cover_image_url}
                        alt={res.title}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/70 backdrop-blur-xs text-white text-[9px] font-bold uppercase tracking-wider">
                        {res.type === 'book' ? '📖 Book' : res.type.toUpperCase()}
                      </span>
                    </div>
                  )}

                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-[11px] font-bold text-[#138A9E]">
                      {res.tag}
                    </span>
                    <span
                      className={`text-[10px] font-bold tracking-wider px-2 py-0.5 rounded uppercase ${
                        res.price > 0
                          ? 'bg-amber-50 text-amber-800 border border-amber-200'
                          : 'bg-[#138A9E]/10 text-[#138A9E] border border-[#138A9E]/20'
                      }`}
                    >
                      {res.badge}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-[#0B1F33] mb-1 group-hover:text-[#138A9E] transition-colors leading-snug">
                    {res.title}
                  </h3>

                  {res.author && (
                    <p className="text-[11px] font-semibold text-[#138A9E] mb-2 flex items-center gap-1">
                      <BookOpen className="w-3 h-3" />
                      <span>By {res.author}</span>
                    </p>
                  )}

                  <p className="text-xs text-[#4A6D88] leading-relaxed mb-4">
                    {res.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#D7EAF3]/60 flex items-center justify-between">
                  <div>
                    {res.price > 0 ? (
                      <div className="flex items-baseline gap-1">
                        <span className="text-sm font-extrabold text-[#0B1F33]">₹{res.price}</span>
                        <span className="text-[10px] text-slate-400 font-medium">one-time</span>
                      </div>
                    ) : (
                      <span className="text-xs font-bold text-emerald-600">Free Access</span>
                    )}
                  </div>

                  <button
                    onClick={() => handleOpenResource(res)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-1.5 rounded-xl bg-[#0B1F33] text-white hover:bg-[#138A9E] transition-all cursor-pointer shadow-xs active:scale-95"
                  >
                    <span>{isUnlocked ? res.link_text || 'Access' : 'Unlock Now'}</span>
                    {isUnlocked ? <ExternalLink className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {filteredResources.length === 0 && (
          <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-[#D7EAF3]">
            <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-sm text-slate-500 font-medium">No resources or books found matching your filter.</p>
            <button
              onClick={() => {
                setActiveCategory('all');
                setActiveType('all');
                setSearchQuery('');
              }}
              className="mt-3 text-xs font-semibold text-[#138A9E] underline cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        )}

        {/* Modal: Resource Details & Reader / Checkout */}
        {selectedResource && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-[#D7EAF3] relative max-h-[90vh] overflow-y-auto">
              
              <button
                onClick={() => setSelectedResource(null)}
                className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="mb-4">
                <span className="text-[10px] font-bold text-[#138A9E] tracking-wider uppercase bg-[#138A9E]/10 px-2 py-0.5 rounded">
                  {selectedResource.tag}
                </span>
                <h3 className="text-xl font-extrabold text-[#0B1F33] mt-2 leading-tight">
                  {selectedResource.title}
                </h3>
                {selectedResource.author && (
                  <p className="text-xs text-[#138A9E] font-medium mt-1">
                    Authored by {selectedResource.author}
                  </p>
                )}
              </div>

              {selectedResource.cover_image_url && (
                <div className="w-full h-44 rounded-xl overflow-hidden mb-4 border border-[#D7EAF3]">
                  <img
                    src={selectedResource.cover_image_url}
                    alt={selectedResource.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <p className="text-xs text-[#4A6D88] leading-relaxed mb-4">
                {selectedResource.description}
              </p>

              <div className="bg-[#F4F9FC] p-4 rounded-xl border border-[#D7EAF3] mb-6">
                <h4 className="text-[11px] font-bold text-[#0B1F33] uppercase tracking-wider mb-2">
                  What is included in this resource:
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {selectedResource.content_preview || 'Comprehensive guide material, code patterns, and practical execution frameworks.'}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-2">
                {selectedResource.link_url && selectedResource.link_url !== '#' ? (
                  <a
                    href={selectedResource.link_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-[#138A9E] hover:bg-[#0B1F33] text-white text-xs font-semibold px-5 py-2.5 rounded-xl shadow-sm transition-all"
                  >
                    <span>Open External Resource / Book</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                ) : (
                  <button
                    onClick={() => {
                      handleUnlock(selectedResource.id);
                      setSelectedResource(null);
                    }}
                    className="inline-flex items-center gap-2 bg-[#0B1F33] hover:bg-[#138A9E] text-white text-xs font-semibold px-5 py-2.5 rounded-xl shadow-sm transition-all cursor-pointer"
                  >
                    <span>Read / Download Now</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

            </div>
          </div>
        )}

      </div>
    </section>
  );
};
