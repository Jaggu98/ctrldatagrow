import React, { useRef } from 'react';
import { INSTITUTIONS } from '../data/mockData';

/** Every college we have worked with, in one slow row that nearly stops while somebody reads it. */
export const CollegeMarquee: React.FC = () => {
  const track = useRef<HTMLDivElement>(null);

  const setSpeed = (rate: number) =>
    track.current?.getAnimations().forEach((animation) => animation.updatePlaybackRate(rate));

  return (
    <div
      className="overflow-hidden py-3 motion-safe:[mask-image:linear-gradient(to_right,transparent,#000_12%,#000_88%,transparent)]"
      onMouseEnter={() => setSpeed(0.2)}
      onMouseLeave={() => setSpeed(1)}
    >
      <div ref={track} className="college-marquee flex w-max motion-reduce:w-auto">
        {/* The second copy only closes the loop, so it is hidden from screen readers. */}
        {[false, true].map((isCopy) => (
          <ul
            key={String(isCopy)}
            aria-hidden={isCopy || undefined}
            className={`flex shrink-0 items-center motion-reduce:shrink motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-y-6 ${
              isCopy ? 'motion-reduce:hidden' : ''
            }`}
          >
            {INSTITUTIONS.map((college) => (
              <li key={college.tag} className="flex shrink-0 items-center gap-3.5 px-4 sm:px-5">
                {college.logo ? (
                  <img
                    src={college.logo}
                    alt=""
                    className="h-10 sm:h-12 w-auto max-w-[150px] object-contain mix-blend-multiply"
                  />
                ) : (
                  <span aria-hidden="true" className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-[#027B6F]">
                    {college.tag}
                  </span>
                )}
                <span className="max-w-[185px] sm:max-w-[200px] w-max">
                  <span className="block text-[13px] sm:text-sm font-bold leading-snug text-[#0A2C56] text-balance">
                    {college.name}
                  </span>
                  {college.location && (
                    <span className="block mt-0.5 text-xs text-slate-500">{college.location}</span>
                  )}
                </span>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
};
