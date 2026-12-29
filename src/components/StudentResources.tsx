import React, { useMemo, useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  Search,
  Eye,
  X,
  BookOpen,
  Lock,
  FileText,
  Code2,
  BarChart3,
  Cpu,
  Briefcase,
  Layers,
} from 'lucide-react';
import { ResourceItem } from '../types/database';
import { fetchPublicResources, getResourceLink, toDirectImageUrl, DEFAULT_RESOURCES } from '../services/resourceService';
import { useDialog } from '../lib/useDialog';

interface StudentResourcesProps {
  onOpenAmbassadorModal?: () => void;
}

/**
 * Convert a direct PDF or Google Drive link into an inline read-only embed URL.
 * Hides native browser PDF toolbar/download controls where supported.
 */
const toEmbedViewerUrl = (rawUrl: string): string | null => {
  const url = rawUrl.trim();

  // Google Drive folders cannot be embedded in an iframe (Google returns 403 / blocks framing)
  if (/drive\.google\.com\/.*\/folders\//i.test(url)) {
    return null;
  }

  // Google Drive file share link -> /preview embed
  const driveMatch = url.match(/drive\.google\.com\/file\/d\/([^/?#]+)/i);
  if (driveMatch?.[1]) {
    return `https://drive.google.com/file/d/${driveMatch[1]}/preview`;
  }

  // Google Docs/Slides/Sheets -> preview
  const docsMatch = url.match(/docs\.google\.com\/(document|presentation|spreadsheets)\/d\/([^/?#]+)/i);
  if (docsMatch?.[1] && docsMatch?.[2]) {
    return `https://docs.google.com/${docsMatch[1]}/d/${docsMatch[2]}/preview`;
  }

  // Direct PDF link -> suppress built-in toolbar & navigation panes
  if (/\.pdf(\?.*)?$/i.test(url)) {
    const base = url.split('#')[0];
    return `${base}#toolbar=0&navpanes=0&scrollbar=1&view=FitH`;
  }

  return url;
};

const ResourceFallbackThumb: React.FC<{ category: ResourceItem['category'] }> = ({ category }) => {
  const palette = {
    sql: { bg: '#E3F0FB', fg: '#0A2C56', accent: '#0364ED', Icon: Code2 },
    analytics: { bg: '#E5F2F2', fg: '#026258', accent: '#027B6F', Icon: BarChart3 },
    bi: { bg: '#FEF4D2', fg: '#7A5B00', accent: '#D9A100', Icon: FileText },
    python: { bg: '#E4EEFF', fg: '#0050C4', accent: '#0364ED', Icon: Cpu },
    career: { bg: '#E6F6E3', fg: '#227314', accent: '#2E961C', Icon: Briefcase },
    general: { bg: '#F0F6FA', fg: '#0A2C56', accent: '#027B6F', Icon: Layers },
  }[category] || { bg: '#F0F6FA', fg: '#0A2C56', accent: '#027B6F', Icon: BookOpen };

  const Icon = palette.Icon;

  return (
    <div
      className="w-full h-full flex flex-col items-center justify-center p-2 relative overflow-hidden"
      style={{ backgroundColor: palette.bg, color: palette.fg }}
    >
      <div
        className="w-8 h-8 rounded-lg bg-white/90 shadow-xs flex items-center justify-center mb-1.5"
        style={{ color: palette.accent }}
      >
        <Icon className="w-4 h-4" />
      </div>
      <div className="w-9 h-1 rounded-full bg-white/80 mb-1" />
      <div className="w-6 h-1 rounded-full bg-white/60" />
    </div>
  );
};

export const StudentResources: React.FC<StudentResourcesProps> = () => {
  const [resources, setResources] = useState<ResourceItem[]>(DEFAULT_RESOURCES);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [activeType, setActiveType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedResource, setSelectedResource] = useState<ResourceItem | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const dialog = useDialog(
    selectedResource !== null,
    () => setSelectedResource(null),
    selectedResource?.title ?? 'Resource Reader'
  );
  const selectedLink = selectedResource ? getResourceLink(selectedResource) : null;
  const embedUrl = selectedLink ? toEmbedViewerUrl(selectedLink) : null;
  const isGoogleEmbed = Boolean(embedUrl && /\/preview$/i.test(embedUrl));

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

  const typeCounts = useMemo(() => {
    return {
      all: resources.length,
      book: resources.filter((r) => r.type === 'book').length,
      toolkit: resources.filter((r) => r.type === 'toolkit').length,
      guide: resources.filter((r) => r.type === 'guide').length,
      blueprint: resources.filter((r) => r.type === 'blueprint').length,
    };
  }, [resources]);

  const filteredResources = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return resources.filter((item) => {
      const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
      const matchesType = activeType === 'all' || item.type === activeType;
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.tag.toLowerCase().includes(q) ||
        (item.author && item.author.toLowerCase().includes(q));

      return matchesCategory && matchesType && matchesSearch;
    });
  }, [resources, activeCategory, activeType, searchQuery]);

  const typeTabs = [
    { id: 'all', label: 'All Resources', count: typeCounts.all },
    { id: 'book', label: 'Books & Handbooks', count: typeCounts.book },
    { id: 'toolkit', label: 'Toolkits & Codes', count: typeCounts.toolkit },
    { id: 'guide', label: 'Guides', count: typeCounts.guide },
    { id: 'blueprint', label: 'BI Blueprints', count: typeCounts.blueprint },
  ];

  const domainTabs = [
    { id: 'all', label: 'All Domains' },
    { id: 'analytics', label: 'Business Analytics' },
    { id: 'sql', label: 'SQL & MySQL' },
    { id: 'bi', label: 'Power BI & Tableau' },
    { id: 'python', label: 'Python & Databricks' },
    { id: 'career', label: 'Career Growth' },
  ];

  return (
    <section
      id="resources"
      className="py-16 md:py-20 bg-[#F0F6FA] border-b border-[#C6E0E2] relative scroll-mt-16"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Left-Aligned Section Heading */}
        <div className="text-left max-w-2xl mb-7">
          <div className="inline-flex items-center px-3 py-1 rounded-full bg-[#E5F2F2] border border-[#C6E0E2] text-[#027B6F] text-xs font-bold tracking-widest uppercase mb-3">
            <span>Student Knowledge &amp; Book Hub</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#021D41] tracking-normal leading-[1.24]">
            Resources &amp; Books for Every <span className="text-[#027B6F]">Learner</span>
          </h2>
          <p className="text-sm sm:text-base text-[#1E3E66]/85 mt-2 font-normal leading-relaxed">
            Curated handbooks, technical playbooks, cheatsheets, and starter guides — open and read anytime directly on our website.
          </p>
        </div>

        {/* Row 1: Search Input + Type Filter Pills with Counts */}
        <div className="flex flex-col lg:flex-row lg:items-center gap-3 mb-3">
          <div className="relative w-full lg:w-[270px] shrink-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              aria-label="Search books, PDFs, and guides"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search books, PDFs & guides..."
              className="w-full bg-white border border-[#C6E0E2] hover:border-[#027B6F]/50 focus:border-[#027B6F] rounded-full pl-9 pr-8 py-2 text-xs text-[#021D41] font-medium shadow-xs focus:outline-none focus:ring-2 focus:ring-[#027B6F]/15 transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-semibold cursor-pointer"
              >
                ✕
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {typeTabs.map((tab) => {
              const isActive = activeType === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveType(tab.id)}
                  className={`shrink-0 text-[11.5px] font-bold px-3.5 py-1.5 rounded-full transition-all border cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-[#027B6F] text-white border-[#027B6F] shadow-xs'
                      : 'bg-white text-[#1E3E66] border-[#C6E0E2] hover:border-[#027B6F] hover:text-[#027B6F]'
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Row 2: Domain Pills + Live Count Summary */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {domainTabs.map((tab) => {
              const isActive = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveCategory(tab.id)}
                  className={`shrink-0 text-[11px] font-semibold px-3 py-1 rounded-full transition-all border cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-[#021D41] text-white border-[#021D41]'
                      : 'bg-white/90 text-[#1E3E66] border-[#C6E0E2] hover:border-[#021D41]/40 hover:text-[#021D41]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#1E3E66]/75 whitespace-nowrap shrink-0">
            <Lock className="w-3 h-3 text-[#027B6F]" />
            <span>
              Showing {filteredResources.length} of {resources.length} · Read online only
            </span>
          </span>
        </div>

        {/* Compact 4-Column Horizontal-Thumbnail Grid (Admin publishes via Admin Portal) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
          {filteredResources.map((res) => {
            const isAvailable = getResourceLink(res) !== null;
            const coverSrc = toDirectImageUrl(res.cover_image_url);
            const showImage = Boolean(coverSrc) && !failedImages[res.id];

            return (
              <div
                key={res.id}
                className="bg-white rounded-xl p-3 border border-[#C6E0E2]/90 hover:border-[#027B6F] shadow-[0_2px_8px_rgba(2,29,65,0.04)] hover:shadow-[0_10px_24px_-8px_rgba(2,29,65,0.14)] transition-all duration-200 flex flex-col justify-between gap-2.5 group"
              >
                {/* Top: Left Cover Thumbnail + Right Meta */}
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    onClick={() => setSelectedResource(res)}
                    className="w-[66px] h-[82px] rounded-lg overflow-hidden shrink-0 border border-[#E5F2F2] bg-[#F0F6FA] cursor-pointer"
                  >
                    {showImage ? (
                      <img
                        src={coverSrc!}
                        alt={res.title}
                        loading="lazy"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [res.id]: true }))
                        }
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <ResourceFallbackThumb category={res.category} />
                    )}
                  </div>

                  <div className="min-w-0 flex-1 flex flex-col">
                    {/* Tag + Read-Only / Price Pill */}
                    <div className="flex items-center justify-between gap-1.5 mb-1">
                      <span className="text-[9.5px] font-bold uppercase tracking-wider text-[#1E3E66]/70 truncate">
                        {res.tag}
                      </span>
                      <span
                        className={`shrink-0 text-[9px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded-md whitespace-nowrap ${
                          res.price > 0
                            ? 'bg-[#FEF4D2] text-[#856200] border border-[#FEC106]/50'
                            : 'bg-[#E5F2F2] text-[#027B6F]'
                        }`}
                      >
                        {res.price > 0 ? `₹${res.price}` : 'READ ONLINE'}
                      </span>
                    </div>

                    <h3
                      onClick={() => setSelectedResource(res)}
                      className="text-[13px] font-extrabold text-[#021D41] group-hover:text-[#027B6F] transition-colors leading-snug line-clamp-2 cursor-pointer"
                    >
                      {res.title}
                    </h3>

                    {res.author && (
                      <p className="text-[10px] font-medium text-[#027B6F] mt-1 truncate">
                        By {res.author}
                      </p>
                    )}

                    <p className="text-[10px] text-[#3D5B7E]/85 leading-snug line-clamp-1 mt-0.5">
                      {res.description}
                    </p>
                  </div>
                </div>

                {/* Bottom Actions (Read-only — no download buttons) */}
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E5F2F2]">
                  <button
                    type="button"
                    onClick={() => setSelectedResource(res)}
                    className="inline-flex items-center justify-center gap-1.5 bg-[#027B6F] hover:bg-[#026258] text-white text-[10.5px] font-bold px-3 py-1.5 rounded-lg transition-colors shadow-xs cursor-pointer whitespace-nowrap"
                  >
                    <BookOpen className="w-3 h-3 shrink-0" />
                    <span>
                      {isAvailable ? 'Read Online' : res.price > 0 ? 'Coming Soon' : 'Preview Details'}
                    </span>
                  </button>

                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#1E3E66]/65 whitespace-nowrap">
                    <Eye className="w-3 h-3 shrink-0" />
                    <span>View only</span>
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Empty State */}
        {filteredResources.length === 0 && (
          <div className="mt-4 text-center py-10 bg-white rounded-2xl border border-dashed border-[#C6E0E2]">
            <BookOpen className="w-9 h-9 text-slate-300 mx-auto mb-2" />
            <p className="text-sm text-slate-500 font-medium">
              No resources or books found matching your filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory('all');
                setActiveType('all');
                setSearchQuery('');
              }}
              className="mt-2.5 text-xs font-bold text-[#027B6F] underline cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        )}

        {/* Footer Info Strip */}
        <div className="mt-6 pt-4 border-t border-[#C6E0E2]/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11.5px] text-[#1E3E66]/75">
          <p className="font-medium">
            Showing {filteredResources.length} of {resources.length} curated student resources · Ctrl+Data+Grow
          </p>
          <p className="inline-flex items-center gap-1.5 font-medium">
            <Lock className="w-3.5 h-3.5 text-[#027B6F]" />
            <span>Resources are curated by admins for in-website reading only</span>
          </p>
        </div>

        {/* Modal: In-Website Read-Only PDF Reader */}
        {selectedResource &&
          createPortal(
            <div
              className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#021D41]/75 backdrop-blur-sm animate-in fade-in duration-200"
              onClick={() => setSelectedResource(null)}
              onContextMenu={(e) => e.preventDefault()}
            >
              <div
                {...dialog}
                onClick={(e) => e.stopPropagation()}
                className={`bg-white rounded-2xl sm:rounded-3xl w-full outline-none shadow-2xl border border-[#C6E0E2] relative flex flex-col overflow-hidden ${
                  embedUrl ? 'max-w-5xl h-[88vh]' : 'max-w-lg max-h-[90vh]'
                }`}
              >
                {/* Reader Header Bar */}
                <div className="px-5 py-4 bg-[#F0F6FA] border-b border-[#C6E0E2] flex items-center justify-between gap-4 shrink-0">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="text-[10px] font-bold text-[#027B6F] tracking-wider uppercase bg-[#E5F2F2] border border-[#C6E0E2] px-2 py-0.5 rounded-full">
                        {selectedResource.tag}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#0A2C56]/75 uppercase tracking-wider">
                        <Lock className="w-3 h-3 text-[#027B6F]" />
                        <span>Read-only · No download</span>
                      </span>
                    </div>
                    <h3 className="text-base sm:text-lg font-extrabold text-[#021D41] leading-[1.24] truncate">
                      {selectedResource.title}
                    </h3>
                    {selectedResource.author && (
                      <p className="text-[11px] text-[#027B6F] font-medium mt-0.5 truncate">
                        By {selectedResource.author}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedResource(null)}
                    aria-label="Close reader"
                    className="p-2 rounded-full text-[#1E3E66] hover:text-[#021D41] hover:bg-white border border-transparent hover:border-[#C6E0E2] transition-colors cursor-pointer shrink-0"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Reader Body */}
                {embedUrl ? (
                  <div
                    className="flex-1 bg-slate-100 relative overflow-hidden select-none"
                    onContextMenu={(e) => e.preventDefault()}
                  >
                    <iframe
                      src={embedUrl}
                      title={selectedResource.title}
                      className="w-full h-full border-0 bg-white"
                      referrerPolicy="no-referrer"
                    />
                    {/* Prevent clicking Google Drive's top-right pop-out/download corner button */}
                    {isGoogleEmbed && (
                      <div
                        className="absolute top-0 right-0 w-16 h-14 z-10"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                ) : (
                  <div className="p-6 sm:p-7 overflow-y-auto space-y-4">
                    {selectedResource.cover_image_url && toDirectImageUrl(selectedResource.cover_image_url) && !failedImages[selectedResource.id] && (
                      <div className="w-full h-44 rounded-xl overflow-hidden border border-[#C6E0E2]">
                        <img
                          src={toDirectImageUrl(selectedResource.cover_image_url)!}
                          alt={selectedResource.title}
                          className="w-full h-full object-cover select-none pointer-events-none"
                          draggable={false}
                        />
                      </div>
                    )}

                    <p className="text-xs sm:text-sm text-[#3D5B7E] leading-relaxed">
                      {selectedResource.description}
                    </p>

                    <div className="bg-[#F0F6FA] p-4 rounded-xl border border-[#C6E0E2]">
                      <h4 className="text-[11px] font-bold text-[#021D41] uppercase tracking-wider mb-1.5">
                        What is included in this resource:
                      </h4>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {selectedResource.content_preview ||
                          'Comprehensive guide material, code patterns, and practical execution frameworks.'}
                      </p>
                    </div>

                    <div className="flex items-start gap-2 p-3.5 rounded-xl bg-[#E5F2F2]/70 border border-[#C6E0E2] text-xs text-[#0A2C56]">
                      <Lock className="w-4 h-4 text-[#027B6F] shrink-0 mt-0.5" />
                      <span>
                        {selectedResource.price > 0
                          ? 'This resource is coming soon and is not yet available for reading.'
                          : selectedLink && /drive\.google\.com\/.*\/folders\//i.test(selectedLink)
                          ? 'This entry uses a Google Drive folder link, which cannot open inside the reader. In Admin Portal, replace it with the individual PDF file share link (/file/d/.../view) set to "Anyone with the link → Viewer".'
                          : 'This handbook is being prepared for online reading right here on Ctrl+Data+Grow.'}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>,
            document.body
          )}
      </div>
    </section>
  );
};
