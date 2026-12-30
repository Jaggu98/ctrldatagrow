import React, { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { INSTITUTIONS } from '../data/mockData';
import { SAMPLE_TESTIMONIALS, TESTIMONIALS } from '../data/testimonials';

const isPreview = import.meta.env.DEV && TESTIMONIALS.length === 0;
const quotes = isPreview ? SAMPLE_TESTIMONIALS : TESTIMONIALS;

// How many cards fan out on each side without showing the same quote twice.
const reach = Math.min(2, Math.floor((quotes.length - 1) / 2));

/** Feedback slips fanned out on a table: the one being read lies on top. */
export const CollegeTestimonials: React.FC = () => {
  // Counts up and down without limit; each slip keeps its number, so it slides instead of jumping.
  const [current, setCurrent] = useState(0);
  const touchStart = useRef<number | null>(null);

  if (quotes.length === 0) return null;

  const slips = Array.from({ length: reach * 2 + 3 }, (_, i) => current + i - reach - 1);

  return (
    <section
      id="testimonials"
      aria-labelledby="testimonials-title"
      className="bg-[#E5F2F2] py-16 md:py-20 border-b border-[#C6E0E2] overflow-hidden"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 flex items-end justify-between gap-6">
        <div>
          <h2
            id="testimonials-title"
            className="text-3xl sm:text-4xl font-extrabold text-[#021D41] tracking-tight text-balance"
          >
            What colleges say after the session
          </h2>
          {isPreview && (
            <p className="mt-3 text-sm font-semibold text-[#8A4B00]">
              Preview with sample text. Visitors will not see this section until real quotes are added.
            </p>
          )}
        </div>

        {quotes.length > 1 && (
          <div className="hidden sm:flex gap-2 shrink-0">
            <StepButton label="Previous testimonial" onClick={() => setCurrent(current - 1)} Icon={ChevronLeft} />
            <StepButton label="Next testimonial" onClick={() => setCurrent(current + 1)} Icon={ChevronRight} />
          </div>
        )}
      </div>

      <div
        className="relative mt-8 h-[400px] sm:h-[440px] touch-pan-y [--slip:290px] sm:[--slip:360px]"
        onTouchStart={(e) => {
          touchStart.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          if (touchStart.current === null || quotes.length < 2) return;
          const moved = e.changedTouches[0].clientX - touchStart.current;
          touchStart.current = null;
          if (Math.abs(moved) > 40) setCurrent(current + (moved < 0 ? 1 : -1));
        }}
      >
        {slips.map((slip) => {
          const offset = slip - current;
          const item = quotes[((slip % quotes.length) + quotes.length) % quotes.length];
          const college = INSTITUTIONS.find((entry) => entry.tag === item.college);
          const isTop = offset === 0;
          const isOut = Math.abs(offset) > reach;
          const tilt = isTop ? 0 : slip % 2 === 0 ? 2.5 : -2.5;
          const drop = isTop ? -24 : slip % 2 === 0 ? 14 : -4;

          return (
            <figure
              key={slip}
              aria-hidden={!isTop}
              onClick={isTop ? undefined : () => setCurrent(slip)}
              style={{
                transform: `translate(-50%, -50%) translateX(calc(var(--slip) * ${offset * 0.72})) translateY(${drop}px) rotate(${tilt}deg)`,
                zIndex: 10 - Math.abs(offset),
                opacity: isOut ? 0 : 1,
                clipPath: 'polygon(0 0, calc(100% - 44px) 0, 100% 44px, 100% 100%, 0 100%)',
              }}
              className={`absolute left-1/2 top-1/2 w-[var(--slip)] h-[var(--slip)] flex flex-col p-6 sm:p-8 border transition-[transform,opacity,background-color,color] duration-500 ease-out ${
                isTop
                  ? 'bg-[#021D41] border-[#021D41] text-white'
                  : 'bg-white border-[#A8D3D4] text-[#0A2C56] cursor-pointer hover:border-[#027B6F]'
              } ${isOut ? 'pointer-events-none' : ''}`}
            >
              {/* The outline along the cut corner */}
              <span
                aria-hidden="true"
                className={`absolute right-0 top-[43px] h-px w-[63px] origin-top-right rotate-45 ${isTop ? 'bg-[#021D41]' : 'bg-[#A8D3D4]'}`}
              />

              <div className="h-10 flex items-center">
                {college?.logo ? (
                  <span className="inline-flex h-10 items-center bg-white rounded px-1.5">
                    <img src={college.logo} alt="" className="h-8 w-auto max-w-[130px] object-contain" />
                  </span>
                ) : (
                  <span className="text-xl font-extrabold tracking-tight">{item.college}</span>
                )}
              </div>

              <blockquote className="mt-5 text-[15px] sm:text-lg font-semibold leading-snug sm:leading-snug">
                {item.quote}
              </blockquote>

              <figcaption className="mt-auto pt-4 text-[13px] leading-snug">
                <span className="font-bold">{item.name}</span>, {item.role}
                <span className={`block mt-0.5 ${isTop ? 'text-sky-200' : 'text-slate-600'}`}>
                  {college?.name ?? item.college}
                </span>
              </figcaption>
            </figure>
          );
        })}
      </div>

      {quotes.length > 1 && (
        <div className="flex sm:hidden justify-center gap-2">
          <StepButton label="Previous testimonial" onClick={() => setCurrent(current - 1)} Icon={ChevronLeft} />
          <StepButton label="Next testimonial" onClick={() => setCurrent(current + 1)} Icon={ChevronRight} />
        </div>
      )}

      <p className="sr-only" aria-live="polite">
        Testimonial {(((current % quotes.length) + quotes.length) % quotes.length) + 1} of {quotes.length}
      </p>
    </section>
  );
};

const StepButton: React.FC<{ label: string; onClick: () => void; Icon: typeof ChevronLeft }> = ({
  label,
  onClick,
  Icon,
}) => (
  <button
    type="button"
    aria-label={label}
    onClick={onClick}
    className="w-12 h-12 flex items-center justify-center bg-white border border-[#A8D3D4] text-[#021D41] hover:bg-[#021D41] hover:border-[#021D41] hover:text-white transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#027B6F] cursor-pointer"
  >
    <Icon className="w-5 h-5" />
  </button>
);
