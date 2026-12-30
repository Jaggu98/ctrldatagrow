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
  Star,
  ZoomIn,
  ZoomOut,
  Mic,
  Wrench,
  BookOpen,
  Grid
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
  /** CSS object-position of the part that must stay visible when cropped, usually a face. */
  focus?: string;
  /** Show the entire picture, for cuttings, collages and wide groups. */
  whole?: boolean;
  featured?: boolean;
  order: number;
}

/** Fills its frame without cutting faces; a `whole` picture sits on a blurred copy of itself. */
const FramedPhoto: React.FC<{ item: GalleryItem; zoom: string; lazy?: boolean }> = ({ item, zoom, lazy }) => (
  <>
    {item.whole && (
      <img
        src={item.src}
        alt=""
        aria-hidden="true"
        loading={lazy ? 'lazy' : undefined}
        className="absolute inset-0 w-full h-full object-cover scale-110 blur-xl opacity-60"
      />
    )}
    <img
      src={item.src}
      alt={item.title}
      loading={lazy ? 'lazy' : undefined}
      decoding="async"
      style={{ objectPosition: item.focus }}
      className={`absolute inset-0 w-full h-full ${
        item.whole ? 'object-contain' : `object-cover transition-transform duration-500 ${zoom}`
      }`}
    />
  </>
);

interface GalleryProps {
  onOpenPartnerModal: () => void;
  onOpenSpeakerModal?: () => void;
}

export const Gallery: React.FC<GalleryProps> = ({
  onOpenPartnerModal,
  onOpenSpeakerModal
}) => {
  const allItems: GalleryItem[] = useMemo(() => galleryData.items as GalleryItem[], []);

  // Filter & Carousel State
  const [activeCategory, setActiveCategory] = useState<string>('All Milestones');
  const [slideIndex, setSlideIndex] = useState<number>(0);
  const [isCarouselPaused, setIsCarouselPaused] = useState<boolean>(false);
  const [showGrid, setShowGrid] = useState<boolean>(false);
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

  // Active carousel items mirror the selected category filter
  const carouselItems = filteredItems;
  const totalSlides = carouselItems.length;
  const safeSlideIndex = totalSlides > 0 ? slideIndex % totalSlides : 0;
  const activeSlide = totalSlides > 0 ? carouselItems[safeSlideIndex] : null;

  const handleSelectCategory = useCallback((cat: string) => {
    setActiveCategory(cat);
    setSlideIndex(0);
    setShowAll(false);
  }, []);

  const handlePrevSlide = useCallback(() => {
    if (totalSlides <= 1) return;
    setSlideIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  const handleNextSlide = useCallback(() => {
    if (totalSlides <= 1) return;
    setSlideIndex((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  // Sliding dot window so long collections stay sleek on a single row
  const visibleDotIndices = useMemo(() => {
    const maxDots = 14;
    if (totalSlides <= maxDots) {
      return Array.from({ length: totalSlides }, (_, idx) => idx);
    }
    const half = Math.floor(maxDots / 2);
    let start = safeSlideIndex - half;
    if (start < 0) start = 0;
    if (start + maxDots > totalSlides) start = totalSlides - maxDots;
    return Array.from({ length: maxDots }, (_, idx) => start + idx);
  }, [totalSlides, safeSlideIndex]);

  // Category icon & brand color mapping for the right-side feature badge
  const getCategoryMeta = (item: GalleryItem) => {
    const cat = item.category.toLowerCase();
    const tag = item.tag.toLowerCase();
    if (cat.includes('workshop') || tag.includes('lab')) {
      return { Icon: Wrench, bg: '#0364ED' };
    }
    if (cat.includes('guest') || cat.includes('lecture')) {
      return { Icon: Mic, bg: '#0A2C56' };
    }
    if (cat.includes('keynote')) {
      return { Icon: Sparkles, bg: '#027B6F' };
    }
    if (cat.includes('leadership') || cat.includes('strategy')) {
      return { Icon: Star, bg: '#2E961C' };
    }
    if (tag.includes('faculty')) {
      return { Icon: BookOpen, bg: '#0364ED' };
    }
    return { Icon: Award, bg: '#027B6F' };
  };

  // Items for the optional expandable grid
  const gridItems = filteredItems;

  // Paginated/Display items in the grid
  const displayedGridItems = useMemo(() => {
    if (showAll || activeCategory !== 'All Milestones') {
      return gridItems;
    }
    return gridItems.slice(0, 12);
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

  // Auto-advance carousel every 2 seconds (pauses on hover, focus, or open lightbox)
  useEffect(() => {
    if (totalSlides <= 1 || isCarouselPaused || lightboxIndex !== null) return;

    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % totalSlides);
    }, 2000);

    return () => window.clearInterval(timer);
  }, [totalSlides, isCarouselPaused, lightboxIndex, slideIndex]);

  const currentLightboxItem = lightboxIndex !== null ? allItems[lightboxIndex] : null;

  return (
    <section id="gallery" className="py-16 md:py-24 bg-[#F8FAFC] border-b border-[#E5F2F2] relative">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-left mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E5F2F2] text-[#027B6F] text-xs font-bold uppercase tracking-widest mb-3 border border-[#C6E0E2]">
            <Sparkles className="w-3.5 h-3.5 text-[#027B6F]" />
            <span>COLLEGE VISIT HIGHLIGHTS</span>
          </div>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#021D41] tracking-normal leading-[1.24]">
                Prominent <span className="text-[#027B6F]">Institutional Milestones</span>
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
        <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-8 scrollbar-none">
          <button
            onClick={() => handleSelectCategory('All Milestones')}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap transition-all duration-200 cursor-pointer ${
              activeCategory === 'All Milestones'
                ? 'bg-[#027B6F] text-white shadow-md'
                : 'bg-white text-[#0A2C56] hover:bg-[#F0F6FA] border border-[#E2E8F0]'
            }`}
          >
            All Milestones ({counts.all})
          </button>

          {counts.keynotes > 0 && <button
            onClick={() => handleSelectCategory('Keynotes')}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap transition-all duration-200 cursor-pointer ${
              activeCategory === 'Keynotes'
                ? 'bg-[#027B6F] text-white shadow-md'
                : 'bg-white text-[#0A2C56] hover:bg-[#F0F6FA] border border-[#E2E8F0]'
            }`}
          >
            Keynote Sessions ({counts.keynotes})
          </button>}

          {counts.workshops > 0 && <button
            onClick={() => handleSelectCategory('Workshops')}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap transition-all duration-200 cursor-pointer ${
              activeCategory === 'Workshops'
                ? 'bg-[#027B6F] text-white shadow-md'
                : 'bg-white text-[#0A2C56] hover:bg-[#F0F6FA] border border-[#E2E8F0]'
            }`}
          >
            Hands-on Workshops ({counts.workshops})
          </button>}

          {counts.guestLectures > 0 && <button
            onClick={() => handleSelectCategory('Guest Lectures')}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap transition-all duration-200 cursor-pointer ${
              activeCategory === 'Guest Lectures'
                ? 'bg-[#027B6F] text-white shadow-md'
                : 'bg-white text-[#0A2C56] hover:bg-[#F0F6FA] border border-[#E2E8F0]'
            }`}
          >
            Guest Lectures &amp; Panels ({counts.guestLectures})
          </button>}

          {counts.institutional > 0 && <button
            onClick={() => handleSelectCategory('Institutional')}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap transition-all duration-200 cursor-pointer ${
              activeCategory === 'Institutional'
                ? 'bg-[#027B6F] text-white shadow-md'
                : 'bg-white text-[#0A2C56] hover:bg-[#F0F6FA] border border-[#E2E8F0]'
            }`}
          >
            Honours &amp; Institutional ({counts.institutional})
          </button>}

          {counts.leadership > 0 && <button
            onClick={() => handleSelectCategory('Leadership')}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap transition-all duration-200 cursor-pointer ${
              activeCategory === 'Leadership'
                ? 'bg-[#027B6F] text-white shadow-md'
                : 'bg-white text-[#0A2C56] hover:bg-[#F0F6FA] border border-[#E2E8F0]'
            }`}
          >
            Leadership Meets ({counts.leadership})
          </button>}
        </div>

        {/* 1. SPLIT-PANEL MILESTONE SHOWCASE CAROUSEL */}
        {activeSlide && (() => {
          const { Icon: CategoryIcon, bg: iconBg } = getCategoryMeta(activeSlide);
          return (
            <div
              tabIndex={0}
              onMouseEnter={() => setIsCarouselPaused(true)}
              onMouseLeave={() => setIsCarouselPaused(false)}
              onFocus={() => setIsCarouselPaused(true)}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                  setIsCarouselPaused(false);
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'ArrowLeft') handlePrevSlide();
                if (e.key === 'ArrowRight') handleNextSlide();
              }}
              aria-roledescription="carousel"
              aria-label="Prominent institutional milestones showcase"
              className="mb-10 rounded-3xl bg-white border border-[#C6E0E2] shadow-[0_18px_46px_-20px_rgba(2,29,65,0.16)] overflow-hidden grid grid-cols-1 lg:grid-cols-12 focus:outline-none focus:ring-2 focus:ring-[#027B6F]/40"
            >
              {/* Left Half: Featured Photo + Arrows + Counter Pill */}
              <div className="lg:col-span-6 relative bg-[#021D41] aspect-[6/5] sm:aspect-[3/2] lg:aspect-auto lg:min-h-[440px] group overflow-hidden">
                <div
                  key={activeSlide.id}
                  onClick={() => openLightbox(activeSlide)}
                  className="absolute inset-0 overflow-hidden cursor-zoom-in"
                >
                  <FramedPhoto item={activeSlide} zoom="group-hover:scale-[1.03]" />
                </div>

                {/* Subtle bottom gradient for pill legibility */}
                {!activeSlide.whole && (
                  <div
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#021D41]/55 to-transparent"
                    aria-hidden="true"
                  />
                )}

                {/* Previous Arrow */}
                {totalSlides > 1 && (
                  <button
                    type="button"
                    onClick={handlePrevSlide}
                    aria-label="Previous milestone"
                    className="absolute left-3.5 sm:left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/95 hover:bg-white text-[#021D41] shadow-md border border-[#E5F2F2] flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer z-10"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                )}

                {/* Next Arrow */}
                {totalSlides > 1 && (
                  <button
                    type="button"
                    onClick={handleNextSlide}
                    aria-label="Next milestone"
                    className="absolute right-3.5 sm:right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/95 hover:bg-white text-[#021D41] shadow-md border border-[#E5F2F2] flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer z-10"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                )}

                {/* Bottom-Left Counter Pill (e.g. 1 / 32) */}
                <div className="absolute bottom-4 left-4 z-10 bg-white/95 backdrop-blur-sm text-[#021D41] text-xs font-extrabold px-3 py-1.5 rounded-full shadow-sm tabular-nums">
                  {safeSlideIndex + 1} / {totalSlides}
                </div>

                {/* Bottom-Right Full-Screen Lightbox Trigger */}
                <button
                  type="button"
                  onClick={() => openLightbox(activeSlide)}
                  aria-label="View full-screen photo"
                  title="Open full view"
                  className="absolute bottom-4 right-4 z-10 inline-flex items-center gap-1.5 bg-[#021D41]/75 hover:bg-[#021D41]/90 backdrop-blur-sm text-white text-[11px] font-semibold px-3 py-1.5 rounded-full shadow-sm transition-colors cursor-pointer"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Full view</span>
                </button>
              </div>

              {/* Right Half: Clean Editorial Info Panel */}
              <div className="lg:col-span-6 bg-white p-7 sm:p-10 lg:p-12 flex flex-col justify-center items-start">
                <div className="flex items-center gap-3 mb-5">
                  <div
                    className="w-[52px] h-[52px] rounded-2xl text-white flex items-center justify-center shadow-md shrink-0"
                    style={{ backgroundColor: iconBg }}
                  >
                    <CategoryIcon className="w-6 h-6" strokeWidth={2.2} />
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#E5F2F2] border border-[#C6E0E2] text-[#027B6F] text-[11px] font-bold uppercase tracking-wider">
                      {activeSlide.tag}
                    </span>
                    {activeSlide.attendees && (
                      <span className="text-xs font-semibold text-[#1E3E66]/70">
                        {activeSlide.attendees}
                      </span>
                    )}
                  </div>
                </div>

                <h3 className="text-2xl sm:text-[30px] font-extrabold text-[#021D41] tracking-normal leading-[1.26]">
                  {activeSlide.title}
                </h3>

                {activeSlide.description && (
                  <p className="text-sm sm:text-[15px] text-[#1E3E66]/80 leading-relaxed mt-3 max-w-lg">
                    {activeSlide.description}
                  </p>
                )}

                {activeSlide.institution && (
                  <div className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-semibold text-[#0A2C56]/80 mt-4">
                    <MapPin className="w-4 h-4 text-[#0364ED] shrink-0" />
                    <span>{activeSlide.institution}</span>
                  </div>
                )}

                {/* Dot / Active Pill Progress Indicator */}
                {totalSlides > 1 && (
                  <div className="mt-8 flex items-center gap-2 flex-wrap" role="tablist" aria-label="Choose milestone slide">
                    {visibleDotIndices.map((dotIdx) => {
                      const isActive = dotIdx === safeSlideIndex;
                      return (
                        <button
                          key={dotIdx}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          aria-label={`Go to milestone ${dotIdx + 1}`}
                          onClick={() => setSlideIndex(dotIdx)}
                          className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                            isActive
                              ? 'w-8 bg-[#0364ED]'
                              : 'w-2 bg-[#C6E0E2] hover:bg-[#027B6F]/55'
                          }`}
                        />
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          );
        })()}

        {/* Toggle Full Photo Grid */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
          <button
            type="button"
            onClick={() => setShowGrid((prev) => !prev)}
            className="inline-flex items-center gap-2 bg-white hover:bg-[#F0F6FA] text-[#0A2C56] font-bold text-xs sm:text-sm px-5 py-2.5 rounded-full border border-[#A8D3D4] shadow-xs hover:shadow-sm transition-all duration-200 cursor-pointer"
          >
            <Grid className="w-4 h-4 text-[#027B6F]" />
            <span>
              {showGrid
                ? 'Hide Photo Grid'
                : `Browse All ${filteredItems.length} ${activeCategory === 'All Milestones' ? 'Photos' : `${activeCategory} Photos`}`}
            </span>
          </button>

          <span className="text-xs font-medium text-[#1E3E66]/70">
            Use arrow buttons or dots to browse milestones
          </span>
        </div>

        {/* 2. OPTIONAL EXPANDABLE PHOTO GRID */}
        {showGrid && (
        <div className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl sm:text-2xl font-extrabold text-[#021D41] tracking-normal leading-[1.24]">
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
                  <FramedPhoto item={item} zoom="group-hover:scale-108" lazy />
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
          {activeCategory === 'All Milestones' && gridItems.length > 12 && (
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
        )}

        {/*  3. TESTIMONIAL QUOTE BANNER (Matching Visual Reference) */}
        {/* <div className="my-16 max-w-4xl mx-auto bg-white rounded-3xl p-8 sm:p-10 border border-[#C6E0E2] shadow-xs text-center relative overflow-hidden">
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
        </div> */}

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

            <h3 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-normal leading-[1.26]">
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
