/** An achievement worn beside the portrait, like a conference award ribbon. */
export interface MentorRibbon {
  value: string;
  label: string;
  /** Where a visitor can check it. */
  href: string;
  /** Satin colour. The first ribbon is always gold. */
  colour: string;
}

export interface MentorCard {
  id: string;
  /** Arched cards use a rounded-top portrait frame. */
  arched: boolean;
  /** Portrait ground, also used for the tags. */
  tone: string;
  /** Lanyard and header band colour. */
  lanyard: string;
  kind: string;
  monogram: string;
  name: string;
  role: string;
  tags: string[];
  /** Path to a portrait in public/. The monogram shows until there is one. */
  photo?: string;
  ribbons?: MentorRibbon[];
}

// Entries without a `photo` are placeholder slots. No names or credentials are
// invented: replace each one with a confirmed mentor and their portrait.
export const MENTORS: MentorCard[] = [
  {
    id: 'CDG-M01',
    arched: false,
    tone: 'var(--mint)',
    lanyard: 'var(--teal)',
    kind: 'Founder',
    monogram: 'JP',
    name: 'Jagadeesh Pondara',
    role: 'Founder & CEO',
    tags: ['Mentorship', 'Student guidance'],
    photo: '/images/mentors/jagadeesh-pondara.webp',
    // The same figures appear in FounderVision.tsx. Change both together.
    ribbons: [
      {
        value: 'Top 4',
        label: 'globally, Topmate 2026',
        href: 'https://topmate.io/pondara_jagadeesh',
        colour: '#e6bd55',
      },
      {
        value: '20,000+',
        label: 'LinkedIn followers',
        href: 'https://www.linkedin.com/in/pondara-jagadeesh/',
        colour: '#1d5f92',
      },
      {
        value: '4.6M',
        label: 'Quora views',
        href: 'https://www.quora.com/profile/Pondara-Jagadeesh',
        colour: '#a3453d',
      },
      {
        value: '6+ years',
        label: 'of experience',
        href: 'https://www.linkedin.com/in/pondara-jagadeesh/',
        colour: '#1c6a60',
      },
    ],
  },
  {
    id: 'CDG-M02',
    arched: true,
    tone: 'var(--sky)',
    lanyard: '#5a5f9e',
    kind: 'Agentic AI',
    monogram: 'SP',
    name: 'Solige Pullaiah',
    role: 'AI Engineer & Mentor',
    tags: ['AI Systems', 'Talks'],
    photo: '/images/mentors/solige-pullaiah.webp',
  },
  {
    id: 'CDG-M03',
    arched: false,
    tone: 'var(--butter)',
    lanyard: '#8a6a1d',
    kind: 'Web & DSA',
    monogram: 'MM',
    name: 'Malla Mohith Sai',
    role: 'Web Developer & DSA Mentor',
    tags: ['Development', 'DSA'],
    photo: '/images/mentors/mohith.jpg',
  },
  {
    id: 'CDG-M04',
    arched: true,
    tone: 'var(--blush)',
    lanyard: '#a4584a',
    kind: 'Platform',
    monogram: 'PE',
    name: 'Mentor Profile 04',
    role: 'Platform Engineering · [Bio pending]',
    tags: ['Engineering', 'Hackathons'],
  },
];
