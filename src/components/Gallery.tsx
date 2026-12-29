import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  X,
  Maximize2,
  MapPin,
  Users,
  Award,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Quote,
  Star,
  ZoomIn,
  ZoomOut
} from 'lucide-react';
import { pressable } from '../lib/pressable';
import { useDialog } from '../lib/useDialog';
import galleryData from '../data/galleryManifest.json';

export interface GalleryItem {
  id: string;
  filename: string;
  src: string;
  fullResolutionSrc: string;
  category: string;
  tag: string;
  title: string;
  description: string;
  institution?: string;
  attendees?: string;
  featured?: boolean;
  order: number;
}

interface GalleryProps {
  onOpenPartnerModal: () => void;
  onOpenSpeakerModal?: () => void;
}

export const Gallery: React.FC<GalleryProps> = ({
  onOpenPartnerModal,
  onOpenSpeakerModal
}) => {
  const allItems: GalleryItem[] = useMemo(() => galleryData.items as GalleryItem[], []);

  // Filter State
  const [activeCategory, setActiveCategory] = useState<string>('All Milestones');
  const [showAll, setShowAll] = useState<boolean>(false);

  // Lightbox State
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [isZoomed, setIsZoomed] = useState<boolean>(false);

  // Filter items based on active category
  const filteredItems = useMemo(() => {
    if (activeCategory === 'All Milestones') {
      return allItems;
    }
    return allItems.filter(item => {
      if (activeCategory === 'Keynotes') return item.category.toLowerCase().includes('keynote');
      if (activeCategory === 'Workshops') return item.category.toLowerCase().includes('workshop');
      if (activeCategory === 'Guest Lectures') return item.category.toLowerCase().includes('guest') || item.category.toLowerCase().includes('lecture');
      if (activeCategory === 'Institutional') return item.category.toLowerCase().includes('institution') || item.tag.toLowerCase().includes('felicitation');
      if (activeCategory === 'Leadership') return item.category.toLowerCase().includes('leadership') || item.category.toLowerCase().includes('strategy');
      return true;
    });
  }, [allItems, activeCategory]);

  // Featured 3 items for top showcase (from all items or filtered)
  const featuredHero = useMemo(() => {
    return allItems.length >= 3 ? allItems.slice(0, 3) : allItems;
  }, [allItems]);

  // Items for the main masonry/grid (excluding the 3 featured when on "All Milestones")
  const gridItems = useMemo(() => {
    if (activeCategory === 'All Milestones') {
      return allItems.slice(3);
    }
    return filteredItems;
  }, [allItems, activeCategory, filteredItems]);

  // Paginated/Display items in the grid
  const displayedGridItems = useMemo(() => {
    if (showAll || activeCategory !== 'All Milestones') {
      return gridItems;
    }
    return gridItems.slice(0, 15); // Show first 15 in initial view
  }, [gridItems, showAll, activeCategory]);

  // Count items by category for pills
  const counts = useMemo(() => {
    const total = allItems.length;
    const keynotes = allItems.filter(i => i.category.toLowerCase().includes('keynote')).length;
    const workshops = allItems.filter(i => i.category.toLowerCase().includes('workshop')).length;
    const guestLectures = allItems.filter(i => i.category.toLowerCase().includes('guest') || i.category.toLowerCase().includes('lecture')).length;
    const institutional = allItems.filter(i => i.category.toLowerCase().includes('institution') || i.tag.toLowerCase().includes('felicitation')).length;
    const leadership = allItems.filter(i => i.category.toLowerCase().includes('leadership') || i.category.toLowerCase().includes('strategy')).length;

    return {
      all: total,
      keynotes,
      workshops,
      guestLectures,
      institutional,
      leadership
    };
  }, [allItems]);

  // Lightbox handlers
  const openLightbox = useCallback((item: GalleryItem) => {
    const idx = allItems.findIndex(i => i.id === item.id);
    if (idx !== -1) {
      setLightboxIndex(idx);
      setIsZoomed(false);
    }
  }, [allItems]);

  const closeLightbox = useCallback(() => {
    setLightboxIndex(null);
    setIsZoomed(false);
  }, []);

  const nextImage = useCallback(() => {
    if (lightboxIndex === null) return;
    setLightboxIndex((lightboxIndex + 1) % allItems.length);
    setIsZoomed(false);
  }, [lightboxIndex, allItems.length]);

  const prevImage = useCallback(() => {
    if (lightboxIndex === null) return;
    setLightboxIndex((lightboxIndex - 1 + allItems.length) % allItems.length);
    setIsZoomed(false);
  }, [lightboxIndex, allItems.length]);

  const lightbox = useDialog(lightboxIndex !== null, closeLightbox, 'Photo viewer');

  // Arrow keys move between photos. useDialog handles Escape, focus and scrolling.
  useEffect(() => {
    if (lightboxIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') nextImage();
      if (e.key === 'ArrowLeft') prevImage();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex, nextImage, prevImage]);

  const currentLightboxItem = lightboxIndex !== null ? allItems[lightboxIndex] : null;

  return (
    <section id="gallery" className="py-16 md:py-24 bg-[#F8FAFC] border-b border-[#E5F2F2] relative">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center sm:text-left mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E5F2F2] text-[#027B6F] text-xs font-bold uppercase tracking-widest mb-3 border border-[#C6E0E2]">
            <Sparkles className="w-3.5 h-3.5 text-[#027B6F]" />
            <span>COLLEGE VISIT HIGHLIGHTS</span>
          </div>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#021D41] tracking-tight leading-tight">
                Prominent Institutional Milestones
              </h2>
              <p className="text-sm sm:text-base text-[#1E3E66] mt-2 max-w-2xl font-normal">
                Authentic glimpses of high-energy keynotes, hands-on masterclasses, and corporate leadership felicitation ceremonies across top engineering campuses.
              </p>
            </div>
            
            {/* Impact Metric Badge */}
            <div className="hidden sm:inline-flex items-center gap-2.5 bg-white px-4 py-2 rounded-full border border-[#A8D3D4] shadow-xs text-xs font-semibold text-[#0A2C56] shrink-0 self-start lg:self-auto">
              <Users className="w-4 h-4 text-[#027B6F]" />
              <span>7,000+ Students Reached</span>
            </div>
          </div>
        </div>

        {/* Category Filter Navigation Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-10 scrollbar-none">
          <button
            onClick={() => { setActiveCategory('All Milestones'); setShowAll(false); }}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap transition-all duration-200 cursor-pointer ${
              activeCategory === 'All Milestones'
                ? 'bg-[#027B6F] text-white shadow-md'
                : 'bg-white text-[#0A2C56] hover:bg-[#F0F6FA] border border-[#E2E8F0]'
            }`}
          >
            All Milestones ({counts.all})
          </button>

          {counts.keynotes > 0 && <button
            onClick={() => setActiveCategory('Keynotes')}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap transition-all duration-200 cursor-pointer ${
              activeCategory === 'Keynotes'
                ? 'bg-[#027B6F] text-white shadow-md'
                : 'bg-white text-[#0A2C56] hover:bg-[#F0F6FA] border border-[#E2E8F0]'
            }`}
          >
            Keynote Sessions ({counts.keynotes})
          </button>}

          {counts.workshops > 0 && <button
            onClick={() => setActiveCategory('Workshops')}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap transition-all duration-200 cursor-pointer ${
              activeCategory === 'Workshops'
                ? 'bg-[#027B6F] text-white shadow-md'
                : 'bg-white text-[#0A2C56] hover:bg-[#F0F6FA] border border-[#E2E8F0]'
            }`}
          >
            Hands-on Workshops ({counts.workshops})
          </button>}

          {counts.guestLectures > 0 && <button
            onClick={() => setActiveCategory('Guest Lectures')}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap transition-all duration-200 cursor-pointer ${
              activeCategory === 'Guest Lectures'
                ? 'bg-[#027B6F] text-white shadow-md'
                : 'bg-white text-[#0A2C56] hover:bg-[#F0F6FA] border border-[#E2E8F0]'
            }`}
          >
            Guest Lectures & Panels ({counts.guestLectures})
          </button>}

          {counts.institutional > 0 && <button
            onClick={() => setActiveCategory('Institutional')}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap transition-all duration-200 cursor-pointer ${
              activeCategory === 'Institutional'
                ? 'bg-[#027B6F] text-white shadow-md'
                : 'bg-white text-[#0A2C56] hover:bg-[#F0F6FA] border border-[#E2E8F0]'
            }`}
          >
            Honours & Institutional ({counts.institutional})
          </button>}

          {counts.leadership > 0 && <button
            onClick={() => setActiveCategory('Leadership')}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap transition-all duration-200 cursor-pointer ${
              activeCategory === 'Leadership'
                ? 'bg-[#027B6F] text-white shadow-md'
                : 'bg-white text-[#0A2C56] hover:bg-[#F0F6FA] border border-[#E2E8F0]'
            }`}
          >
            Leadership Meets ({counts.leadership})
          </button>}
        </div>

        {/* 1. TOP HERO SHOWCASE (Matching Visual Reference Slice) */}
        {activeCategory === 'All Milestones' && featuredHero.length >= 3 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-12">
            
            {/* Left Big Featured Card (Spans 7 cols) */}
            <div
              {...pressable(() => openLightbox(featuredHero[0]), `View photo: ${featuredHero[0].title}`)}
              className="lg:col-span-7 bg-white rounded-3xl overflow-hidden border border-[#A8D3D4] shadow-md hover:shadow-xl transition-all duration-300 relative group cursor-pointer flex flex-col justify-end min-h-[460px] lg:min-h-[520px]"
            >
              <img
                src={featuredHero[0].src}
                alt={featuredHero[0].title}
                loading="lazy"
                decoding="async"
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              
              {/* Top Featured Badge */}
              <div className="absolute top-4 left-4 z-10">
                <span className="inline-flex items-center gap-1.5 bg-white/90 backdrop-blur-md text-[#027B6F] text-[11px] font-extrabold px-3 py-1.5 rounded-full shadow-sm">
                  <Star className="w-3.5 h-3.5 fill-[#027B6F]" />
                  <span>Featured Milestone</span>
                </span>
              </div>

              {/* Top-Right Full Screen Action */}
              <div className="absolute top-4 right-4 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="inline-flex items-center gap-1.5 bg-[#021D41]/80 backdrop-blur-md text-white text-xs font-semibold px-3 py-1.5 rounded-full shadow-md">
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>Full Screen</span>
                </span>
              </div>

              {/* Bottom Gradient Overlay & Metadata */}
              <div className="relative z-10 bg-gradient-to-t from-[#042147] via-[#021D41]/85 to-transparent p-6 sm:p-8 pt-20">
                <div className="inline-flex items-center gap-2 bg-[#027B6F] text-white text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider mb-3">
                  <span>{featuredHero[0].tag}</span>
                  {featuredHero[0].attendees && <span>• {featuredHero[0].attendees}</span>}
                </div>
                <h3 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-white leading-snug">
                  {featuredHero[0].title}
                </h3>
                <p className="text-xs sm:text-sm text-sky-100/90 mt-2 line-clamp-2 max-w-xl font-normal">
                  {featuredHero[0].description}
                </p>
                <div className="flex items-center justify-between text-xs text-sky-200 mt-4 pt-3 border-t border-white/15">
                  <div className="flex items-center gap-1.5">
                    {featuredHero[0].institution && <MapPin className="w-3.5 h-3.5 text-[#3B8EFF] shrink-0" />}
                    <span>{featuredHero[0].institution}</span>
                  </div>
                  <span className="font-semibold text-white group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
                    Inspect Session <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            </div>

            {/* Right Column: 2 Stacked Milestone Cards (Spans 5 cols) */}
            <div className="lg:col-span-5 flex flex-col gap-6 justify-between">
              
              {/* Secondary Card 1 */}
              <div
                {...pressable(() => openLightbox(featuredHero[1]), `View photo: ${featuredHero[1].title}`)}
                className="bg-white rounded-3xl overflow-hidden border border-[#A8D3D4] shadow-sm hover:shadow-lg transition-all duration-300 group cursor-pointer flex flex-col justify-end relative h-[250px]"
              >
                <img
                  src={featuredHero[1].src}
                  alt={featuredHero[1].title}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="relative z-10 bg-gradient-to-t from-[#042147]/95 via-[#021D41]/80 to-transparent p-5 pt-12">
                  <span className="inline-block bg-[#027B6F] text-white text-[9.5px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider mb-2">
                    {featuredHero[1].tag}
                  </span>
                  <h4 className="text-base sm:text-lg font-bold text-white leading-snug">
                    {featuredHero[1].title}
                  </h4>
                  <p className="text-xs text-sky-100/80 mt-1 line-clamp-1">
                    {featuredHero[1].description}
                  </p>
                  <div className="flex items-center justify-between text-[11px] text-sky-200 mt-2.5 pt-2 border-t border-white/10">
                    <span className="flex items-center gap-1">
                      {featuredHero[1].institution && <MapPin className="w-3 h-3 text-[#3B8EFF] shrink-0" />}
                      {featuredHero[1].institution}
                    </span>
                    <span className="text-white font-semibold">View</span>
                  </div>
                </div>
              </div>

              {/* Secondary Card 2 */}
              <div
                {...pressable(() => openLightbox(featuredHero[2]), `View photo: ${featuredHero[2].title}`)}
                className="bg-white rounded-3xl overflow-hidden border border-[#A8D3D4] shadow-sm hover:shadow-lg transition-all duration-300 group cursor-pointer flex flex-col justify-end relative h-[250px]"
              >
                <img
                  src={featuredHero[2].src}
                  alt={featuredHero[2].title}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="relative z-10 bg-gradient-to-t from-[#042147]/95 via-[#021D41]/80 to-transparent p-5 pt-12">
                  <span className="inline-block bg-[#0A2C56] text-white text-[9.5px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider mb-2">
                    {featuredHero[2].tag}
                  </span>
                  <h4 className="text-base sm:text-lg font-bold text-white leading-snug">
                    {featuredHero[2].title}
                  </h4>
                  <p className="text-xs text-sky-100/80 mt-1 line-clamp-1">
                    {featuredHero[2].description}
                  </p>
                  <div className="flex items-center justify-between text-[11px] text-sky-200 mt-2.5 pt-2 border-t border-white/10">
                    <span className="flex items-center gap-1">
                      {featuredHero[2].institution && <MapPin className="w-3 h-3 text-[#3B8EFF] shrink-0" />}
                      {featuredHero[2].institution}
                    </span>
                    <span className="text-white font-semibold">View</span>
                  </div>
                </div>
              </div>

            </div>

          </div>
        )}

        {/* 2. ENTERPRISE MASONRY / CARD GRID */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl sm:text-2xl font-extrabold text-[#021D41] tracking-tight">
              {activeCategory === 'All Milestones' ? 'Complete Event Chronicles' : `${activeCategory} Collection`}
            </h3>
            <span className="text-xs font-semibold text-[#1E3E66]">
              Showing {displayedGridItems.length} of {gridItems.length} photos
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {displayedGridItems.map((item) => (
              <div
                key={item.id}
                {...pressable(() => openLightbox(item), `View photo: ${item.title}`)}
                className="bg-white rounded-2xl overflow-hidden border border-[#E2E8F0] hover:border-[#027B6F] shadow-xs hover:shadow-lg transition-all duration-300 group cursor-pointer flex flex-col"
              >
                {/* Image Container with Aspect Ratio */}
                <div className="relative w-full aspect-[4/3] bg-slate-100 overflow-hidden">
                  <img
                    src={item.src}
                    alt={item.title}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
                    <span className="text-[11px] font-semibold text-white inline-flex items-center gap-1">
                      <Maximize2 className="w-3.5 h-3.5" /> Full view
                    </span>
                  </div>
                </div>

                {/* Card Content Footer */}
                <div className="p-4 flex flex-col flex-grow justify-between bg-white">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-[9.5px] font-bold uppercase tracking-wider text-[#027B6F] bg-[#E5F2F2] px-2 py-0.5 rounded">
                        {item.tag}
                      </span>
                      {item.attendees && (
                        <span className="text-[10px] text-slate-500 font-medium">{item.attendees}</span>
                      )}
                    </div>

                    <h4 className="text-sm font-bold text-[#021D41] group-hover:text-[#027B6F] transition-colors leading-snug line-clamp-2">
                      {item.title}
                    </h4>

                    <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  {item.institution && <div className="flex items-start justify-between gap-2 text-[11px] text-slate-500 mt-3 pt-2.5 border-t border-slate-100">
                    <span className="flex items-start gap-1 leading-snug">
                      <MapPin className="w-3 h-3 mt-px text-[#027B6F] shrink-0" />
                      <span>{item.institution}</span>
                    </span>
                    <span className="shrink-0 text-[#027B6F] font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                      Open →
                    </span>
                  </div>}
                </div>
              </div>
            ))}
          </div>

          {/* Load More / Expand Button */}
          {activeCategory === 'All Milestones' && gridItems.length > 15 && (
            <div className="mt-10 text-center">
              <button
                onClick={() => setShowAll(!showAll)}
                className="inline-flex items-center gap-2 bg-white hover:bg-[#F0F6FA] text-[#0A2C56] font-bold text-xs sm:text-sm px-6 py-3 rounded-full border border-[#A8D3D4] shadow-sm hover:shadow transition-all duration-200 active:scale-95 cursor-pointer"
              >
                <span>{showAll ? 'Show Fewer Photos' : `Explore All ${allItems.length} Photos`}</span>
                <ArrowRight className={`w-4 h-4 text-[#027B6F] transition-transform ${showAll ? '-rotate-90' : 'rotate-90'}`} />
              </button>
            </div>
          )}
        </div>

        {/* 3. TESTIMONIAL QUOTE BANNER (Matching Visual Reference) */}
        <div className="my-16 max-w-4xl mx-auto bg-white rounded-3xl p-8 sm:p-10 border border-[#C6E0E2] shadow-xs text-center relative overflow-hidden">
          <div className="w-12 h-12 mx-auto rounded-full bg-[#E5F2F2] flex items-center justify-center text-[#027B6F] mb-4">
            <Quote className="w-6 h-6" />
          </div>

          <p className="text-base sm:text-lg lg:text-xl font-medium text-[#021D41] italic leading-relaxed max-w-3xl mx-auto">
            &ldquo;Ctrl + Data + Grow bridges a vital chasm for our engineering students. Having senior industry practitioners enter our lecture halls transformed how our students prepare for corporate tech interviews and real-world projects.&rdquo;
          </p>

          <div className="mt-5">
            <h5 className="text-sm font-extrabold text-[#027B6F]">
              Dean of Computing & Engineering
            </h5>
            <p className="text-xs text-slate-500 mt-0.5">
              Autonomous Engineering Institutions, Andhra Pradesh
            </p>
            <div className="flex items-center justify-center gap-1 mt-2 text-amber-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-amber-400" />
              ))}
            </div>
          </div>
        </div>

        {/* 4. PLAN YOUR NEXT CAMPUS OR CORPORATE SESSION CTA BANNER (Matching Visual Reference) */}
        <div className="rounded-3xl bg-[#042147] text-white p-8 sm:p-12 relative overflow-hidden shadow-xl border border-[#0A2C56] text-center">
          {/* Subtle concentric background circle decoration */}
          <div className="absolute -right-20 -bottom-20 w-80 h-80 rounded-full border border-white/5 pointer-events-none" />
          <div className="absolute -left-20 -top-20 w-80 h-80 rounded-full border border-white/5 pointer-events-none" />

          <div className="max-w-2xl mx-auto relative z-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-sky-200 text-xs font-semibold uppercase tracking-wider mb-4 border border-white/15">
              <Sparkles className="w-3.5 h-3.5 text-[#3B8EFF]" />
              <span>CHOSEN BY INDUSTRY MENTORS</span>
            </div>

            <h3 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight leading-tight">
              Plan Your Next Campus or Corporate Session
            </h3>

            <p className="text-sm sm:text-base text-sky-100/90 mt-3 font-normal leading-relaxed">
              Invite Jagadeesh Pondara and our network of certified practitioners as keynote speakers, corporate workshop leaders, or academic curriculum advisors.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-4 mt-8">
              <button
                onClick={onOpenPartnerModal}
                className="inline-flex items-center justify-center gap-2 bg-[#027B6F] hover:bg-[#026258] text-white text-xs sm:text-sm font-bold px-6 py-3.5 rounded-full shadow-lg transition-all duration-200 active:scale-95 cursor-pointer"
              >
                <span>Book Campus Session</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              {onOpenSpeakerModal && (
                <button
                  onClick={onOpenSpeakerModal}
                  className="inline-flex items-center justify-center gap-2 bg-transparent hover:bg-white/10 text-white text-xs sm:text-sm font-bold px-6 py-3.5 rounded-full border border-white/20 transition-all duration-200 cursor-pointer"
                >
                  <Award className="w-4 h-4 text-sky-300" />
                  <span>Join as Resource Person</span>
                </button>
              )}
            </div>

            {/* Benefit Checkmarks */}
            <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-sky-200 mt-8 pt-6 border-t border-white/10">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#3B8EFF]" />
                <span>Custom Syllabus Alignment</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#3B8EFF]" />
                <span>Interactive Hands-on Exercises</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#3B8EFF]" />
                <span>Accredited Award Framework</span>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* 5. LIGHTBOX MODAL */}
      {currentLightboxItem && (
        <div
          {...lightbox}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#042147]/[0.92] outline-none backdrop-blur-md p-2 sm:p-6 select-none"
          onClick={closeLightbox}
        >
          {/* Top Bar Controls */}
          <div
            className="absolute top-4 left-4 right-4 flex items-center justify-between text-white z-20"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Counter & Category */}
            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-3.5 py-1.5 rounded-full text-xs font-semibold border border-white/15">
              <span className="text-sky-300">
                {(lightboxIndex ?? 0) + 1} / {allItems.length}
              </span>
              <span>•</span>
              <span className="uppercase text-[11px] tracking-wider text-white">
                {currentLightboxItem.tag}
              </span>
            </div>

            {/* Actions: Zoom Toggle + Close */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsZoomed(!isZoomed)}
                title={isZoomed ? 'Zoom Out' : 'Zoom In'}
                aria-label={isZoomed ? 'Zoom out' : 'Zoom in'}
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md flex items-center justify-center text-white transition-colors border border-white/15 cursor-pointer"
              >
                {isZoomed ? <ZoomOut className="w-5 h-5" /> : <ZoomIn className="w-5 h-5" />}
              </button>

              <button
                onClick={closeLightbox}
                title="Close (Esc)"
                aria-label="Close photo viewer"
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md flex items-center justify-center text-white transition-colors border border-white/15 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Left Arrow Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              prevImage();
            }}
            title="Previous (Left Arrow)"
            aria-label="Previous photo"
            className="absolute left-2 sm:left-6 top-1/2 -translate-y-1/2 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white/10 hover:bg-white/25 backdrop-blur-md text-white flex items-center justify-center transition-all border border-white/15 shadow-lg z-20 cursor-pointer active:scale-90"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          {/* Right Arrow Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              nextImage();
            }}
            title="Next (Right Arrow)"
            aria-label="Next photo"
            className="absolute right-2 sm:right-6 top-1/2 -translate-y-1/2 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white/10 hover:bg-white/25 backdrop-blur-md text-white flex items-center justify-center transition-all border border-white/15 shadow-lg z-20 cursor-pointer active:scale-90"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          {/* Image & Caption Container */}
          <div
            className="max-w-5xl w-full max-h-[85vh] flex flex-col items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className={`relative overflow-hidden rounded-2xl shadow-2xl transition-transform duration-300 ${
              isZoomed ? 'scale-125 cursor-zoom-out' : 'cursor-zoom-in'
            }`}
            onClick={() => setIsZoomed(!isZoomed)}
            >
              <img
                src={currentLightboxItem.fullResolutionSrc}
                alt={currentLightboxItem.title}
                className="max-h-[68vh] sm:max-h-[72vh] w-auto max-w-full object-contain mx-auto rounded-xl"
              />
            </div>

            {/* Frosted Caption Panel */}
            <div className="mt-4 bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl px-5 py-3 text-white max-w-2xl w-full text-center sm:text-left flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h4 className="text-sm sm:text-base font-bold text-white">
                  {currentLightboxItem.title}
                </h4>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 text-xs text-sky-200 mt-0.5">
                  {currentLightboxItem.institution && (
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#3B8EFF] shrink-0" />
                      {currentLightboxItem.institution}
                    </span>
                  )}
                  {currentLightboxItem.attendees && <span>{currentLightboxItem.attendees}</span>}
                </div>
              </div>

              <button
                onClick={() => { closeLightbox(); onOpenPartnerModal(); }}
                className="shrink-0 bg-[#027B6F] hover:bg-[#026258] text-white text-xs font-bold px-4 py-2 rounded-full shadow transition-colors cursor-pointer self-center sm:self-auto"
              >
                Book Session
              </button>
            </div>
          </div>

        </div>
      )}

    </section>
  );
};
