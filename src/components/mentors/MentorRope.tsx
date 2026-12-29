import React from 'react';

const SPARK =
  'M20 1c1.2 11.6 7.4 17.8 19 19-11.6 1.2-17.8 7.4-19 19-1.2-11.6-7.4-17.8-19-19C12.6 18.8 18.8 12.6 20 1Z';

// Outer cable, coloured sheath and the bright core. One path, three widths.
const STRANDS: Array<[number, string]> = [
  [9.1, 'var(--ink)'],
  [5.3, 'var(--teal)'],
  [1.7, 'var(--butter)'],
];

/** The cable the lanyards hang from, ending in the book-and-idea crest. Drawn by useBadgeMotion. */
export const MentorRope: React.FC<{ count: number }> = ({ count }) => (
  <div className="rope" data-rope aria-hidden="true">
    <svg>
      {STRANDS.map(([width, stroke]) => (
        <path key={stroke} className="rope__line" pathLength={1} strokeWidth={width} style={{ stroke }} />
      ))}
      {Array.from({ length: count }, (_, i) => (
        <g key={i} className="rope__node">
          <circle r="10.5" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2" />
          <circle r="4.6" fill="var(--butter)" stroke="var(--teal)" strokeWidth="1.6" />
        </g>
      ))}
      <defs>
        <clipPath id="rope-crest-clip">
          <circle cx="62" cy="24" r="42" />
        </clipPath>
      </defs>
      <g className="rope__crest">
        <g transform="translate(-8 -62)">
          <circle cx="62" cy="24" r="51" fill="var(--butter)" opacity="0.24" />
          <circle cx="62" cy="24" r="44" fill="#fff" stroke="var(--ink)" strokeWidth="2.2" />
          <image
            href="/images/mentors/mentorship-crest.webp"
            x="18"
            y="-20"
            width="88"
            height="88"
            preserveAspectRatio="xMidYMid slice"
            clipPath="url(#rope-crest-clip)"
          />
          <circle cx="62" cy="24" r="42" fill="none" stroke="var(--teal)" strokeWidth="1.3" opacity="0.35" />
          <g stroke="var(--ink)" strokeLinejoin="round">
            <path d="M12 64H56C59.5 64 62 66.5 62 70V92C52 87 26 87 12 92Z" fill="var(--paper)" strokeWidth="2.1" />
            <path d="M112 64H68C64.5 64 62 66.5 62 70V92C72 87 98 87 112 92Z" fill="var(--paper)" strokeWidth="2.1" />
            <path
              d="M8 90C24 85 50 85 62 93C74 85 100 85 116 90L114 95C100 90 74 90 62 98C50 90 24 90 10 95Z"
              fill="var(--teal)"
              strokeWidth="1.8"
            />
            <path
              d="M22 73H51M22 81H47M73 73H102M77 81H102"
              fill="none"
              strokeWidth="1.3"
              strokeLinecap="round"
              opacity="0.32"
            />
            <path d="M62 72V101L57 96.5L52 101V87" fill="var(--coral)" strokeWidth="1.6" />
          </g>
          <path d={SPARK} transform="translate(102 -6) scale(.4)" fill="var(--coral)" />
          <path d={SPARK} transform="translate(4 14) scale(.35)" fill="var(--teal)" />
        </g>
      </g>
    </svg>
  </div>
);
