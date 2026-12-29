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
}

// Placeholder slots. No names or credentials are invented: replace each entry
// with a confirmed mentor and add `photo` when the portrait is ready.
export const MENTORS: MentorCard[] = [
  {
    id: 'CDG-M01',
    arched: false,
    tone: 'var(--mint)',
    lanyard: 'var(--teal)',
    kind: 'Systems',
    monogram: 'DS',
    name: 'Mentor Profile 01',
    role: 'Distributed Systems · [Bio pending]',
    tags: ['Architecture', 'Labs'],
  },
  {
    id: 'CDG-M02',
    arched: true,
    tone: 'var(--sky)',
    lanyard: '#5a5f9e',
    kind: 'Agentic AI',
    monogram: 'AI',
    name: 'Mentor Profile 02',
    role: 'AI & Agentic Workflows · [Bio pending]',
    tags: ['AI Systems', 'Talks'],
  },
  {
    id: 'CDG-M03',
    arched: false,
    tone: 'var(--butter)',
    lanyard: '#8a6a1d',
    kind: 'Data & BI',
    monogram: 'BI',
    name: 'Mentor Profile 03',
    role: 'Data Analytics & BI · [Bio pending]',
    tags: ['Analytics', 'Workshops'],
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
