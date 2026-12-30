import React, { type CSSProperties, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { MENTORS, type MentorCard, type MentorRibbon } from '../../data/mentors';
import { useBadgeMotion } from '../../lib/useBadgeMotion';
import { MentorDomainWatermark } from './MentorDomainWatermark';
import { MentorRope } from './MentorRope';
import './mentors.css';

const Clasp: React.FC = () => (
  <svg className="badge__clasp" viewBox="0 0 40 50" aria-hidden="true">
    <rect x="13" y="0" width="14" height="22" rx="4" fill="url(#mentor-metal)" />
    <rect x="16" y="4" width="8" height="10" rx="2" fill="#6f7a80" />
    <circle cx="20" cy="24" r="5" fill="url(#mentor-metal)" stroke="#6f7a80" strokeWidth=".8" />
    <path
      d="M12 28h16v14a4 4 0 0 1-4 4h-8a4 4 0 0 1-4-4V28Z"
      fill="url(#mentor-metal)"
      stroke="#6f7a80"
      strokeWidth=".8"
    />
    <rect x="14" y="34" width="12" height="3" rx="1.5" fill="#6f7a80" opacity=".45" />
  </svg>
);

const OrgMark: React.FC = () => (
  <svg viewBox="0 0 28 28" aria-hidden="true">
    <rect x="2.5" y="2.5" width="23" height="23" rx="7" fill="currentColor" opacity="0.16" />
    <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8.5 18.5 14 7.5l5.5 11" strokeWidth="2.4" />
      <path d="M11 14.5h6" strokeWidth="2.2" />
    </g>
    <circle cx="14" cy="7.5" r="2.2" fill="currentColor" />
    <circle cx="8.5" cy="18.5" r="2.2" fill="currentColor" />
    <circle cx="19.5" cy="18.5" r="2.2" fill="currentColor" />
  </svg>
);

const Ribbons: React.FC<{ name: string; ribbons: MentorRibbon[] }> = ({ name, ribbons }) => (
  <ul className="ribbons" aria-label={`Achievements of ${name}`}>
    {ribbons.map((ribbon, i) => (
      <li
        key={ribbon.value}
        className="ribbon"
        style={{ '--satin': ribbon.colour, '--i': i, zIndex: ribbons.length - i } as CSSProperties}
      >
        <a href={ribbon.href} target="_blank" rel="noopener noreferrer">
          <strong>{ribbon.value}</strong> <span>{ribbon.label}</span>
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </li>
    ))}
  </ul>
);

const Badge: React.FC<{ mentor: MentorCard }> = ({ mentor }) => (
  <li
    className={mentor.arched ? 'badge badge--arched' : 'badge'}
    style={{ '--tone': mentor.tone, '--lan': mentor.lanyard } as CSSProperties}
  >
    <div className="badge__body">
      <Clasp />
      <div className="badge__card">
        <div className="badge__band">
          <span className="badge__org">
            <OrgMark />
            Ctrl+Data+Grow
          </span>
          <span className="badge__kind">{mentor.kind}</span>
        </div>
        <div className={mentor.ribbons ? 'badge__media badge__media--ribbons' : 'badge__media'}>
          <figure className="badge__photo">
            {mentor.photo ? (
              <img src={mentor.photo} alt={`Portrait of ${mentor.name}`} draggable={false} />
            ) : (
              <div className="monogram">
                <MentorDomainWatermark id={mentor.id} />
                <span className="monogram__circle" aria-hidden="true">{mentor.monogram}</span>
                <span className="monogram__hint">Photo pending</span>
              </div>
            )}
            <span className="badge__holo" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path
                  d="M5 12.5l4.5 4.5L19 7.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </figure>
          {mentor.ribbons && <Ribbons name={mentor.name} ribbons={mentor.ribbons} />}
        </div>
        <h3 className="badge__name">{mentor.name}</h3>
        <p className="badge__role">{mentor.role}</p>
        <ul className="badge__langs">
          {mentor.tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
        <div className="badge__foot" aria-hidden="true">
          <span className="badge__code" />
          <span className="badge__id">{mentor.id}</span>
        </div>
      </div>
    </div>
  </li>
);

export const TrainersMentors: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const { line, ends } = useBadgeMotion(sectionRef);
  const [paused, setPaused] = useState(false);

  const togglePause = () => {
    line.current.setPaused(!paused);
    setPaused(!paused);
  };

  return (
    <section ref={sectionRef} id="mentors" className="mentors" aria-labelledby="mentors-title">
      <svg width="0" height="0" className="mentors__defs" aria-hidden="true">
        <linearGradient id="mentor-metal" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#9aa3a8" />
          <stop offset="40%" stopColor="#eef2f4" />
          <stop offset="65%" stopColor="#b9c2c7" />
          <stop offset="100%" stopColor="#859096" />
        </linearGradient>
      </svg>
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mentors__head">
          <div className="mentors__title">
            <p className="mentors__eyebrow">Trainers &amp; mentors</p>
            <h2 id="mentors-title">
              Practitioners who <em>build</em> every day
            </h2>
          </div>
          <div className="mentors__aside">
            <p className="mentors__lead">
              Ctrl+Data+Grow connects campuses with verified senior industry leaders.
            </p>
            <div className="mentors__controls">
              {/* aria-disabled, not disabled, so the keyboard keeps its place when the row ends. */}
              <button
                type="button"
                aria-label="Previous mentor"
                aria-disabled={ends.first}
                onClick={() => !ends.first && line.current.step(-1)}
              >
                <ChevronLeft aria-hidden="true" />
              </button>
              <button
                type="button"
                className="mentors__pause"
                aria-label={paused ? 'Move the cards' : 'Pause the cards'}
                onClick={togglePause}
              >
                {paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
              </button>
              <button
                type="button"
                aria-label="Next mentor"
                aria-disabled={ends.last}
                onClick={() => !ends.last && line.current.step(1)}
              >
                <ChevronRight aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
        <MentorRope count={MENTORS.length} />
        <ul className="badges">
          {MENTORS.map((mentor) => (
            <Badge key={mentor.id} mentor={mentor} />
          ))}
        </ul>
        <div className="mentors__crest" aria-hidden="true">
          <img src="/images/mentors/mentorship-crest.webp" alt="" width={44} height={44} loading="lazy" />
          <span>Mentorship &amp; open ideas</span>
        </div>
      </div>
    </section>
  );
};
