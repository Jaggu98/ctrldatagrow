import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const projectRoot = path.resolve(__dirname, '..');
const galleryDir = path.join(projectRoot, 'public', 'gallery');
const outputManifestPath = path.join(projectRoot, 'src', 'data', 'galleryManifest.json');
const customMetaPath = path.join(projectRoot, 'src', 'data', 'gallery-meta.json');

const VALID_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.svg', '.avif', '.gif']);

// Curated metadata pool to give every campus photo realistic, high-impact enterprise metadata
const CURATED_MILESTONES = [
  {
    category: 'Workshops',
    tag: '3-DAY WORKSHOP',
    title: 'Advanced Data Analytics 3-Day Workshop Keynote',
    description: 'High-impact keynote delivered on SQL, Excel, and Power BI frameworks for 450+ aspiring student engineers.',
    institution: 'GITAM University, Visakhapatnam',
    attendees: '450+ Attendees',
    featured: true
  },
  {
    category: 'Keynotes',
    tag: 'KEYNOTE / SUMMIT',
    title: 'Agentic AI Conclave Keynote Speaker',
    description: 'Addressed 650+ tech talent delegates & academic leaders on applied agentic AI and enterprise data pipelines.',
    institution: 'Bengaluru Tech Conclave',
    attendees: '650+ Delegates',
    featured: true
  },
  {
    category: 'Institutional',
    tag: 'INSTITUTIONAL / LEADERSHIP',
    title: 'Academic Felicitation & Leadership Honor',
    description: 'Honored by senior university leadership for industry-aligned curriculum and student mentorship impact.',
    institution: 'SR University',
    attendees: 'Faculty & Deans',
    featured: true
  },
  {
    category: 'Keynotes',
    tag: 'INDUSTRY PERSPECTIVE',
    title: 'Media Coverage: 3-Day Advanced Workshop',
    description: 'Extensive regional media coverage highlighting hands-on corporate engineering mentorship.',
    institution: 'University Auditorium',
    attendees: '300+ Students'
  },
  {
    category: 'Guest Lectures',
    tag: 'EXECUTIVE TALK',
    title: 'Executive Corporate Address',
    description: 'Bridging the campus-to-corporate divide with actionable insights for pre-final engineering cohorts.',
    institution: 'GVP College of Engineering',
    attendees: '280+ Attendees'
  },
  {
    category: 'Workshops',
    tag: 'CAREER ROADMAP',
    title: 'Software Engineers in Their Shoes',
    description: 'System design walkthroughs and realistic engineering expectations in modern tech enterprises.',
    institution: 'Vignan Institute of Tech',
    attendees: '350+ Students'
  },
  {
    category: 'Institutional',
    tag: 'LEADERSHIP FORUM',
    title: 'Industry-Academic Excellence Meet',
    description: 'Roundtable with college principals & department heads on 2026 tech hiring benchmarks.',
    institution: 'Campus Boardroom',
    attendees: 'Institutional Deans'
  },
  {
    category: 'Institutional',
    tag: 'PARTNERSHIP',
    title: 'Corporate Partnership Formalization',
    description: 'MoU signing and strategic alignment on practical labs and hackathon sponsorships.',
    institution: 'Autonomous Engineering Campus',
    attendees: 'Executive Leadership'
  },
  {
    category: 'Guest Lectures',
    tag: 'GUEST LECTURE',
    title: 'Distributed Systems & Cloud Architecture',
    description: 'Deep dive into microservices, high-concurrency systems, and real-world deployment patterns.',
    institution: 'Kakinada Campus',
    attendees: '400+ Students'
  },
  {
    category: 'Workshops',
    tag: '5-DAY BOOTCAMP',
    title: '5-Day Advanced Analytics Masterclass',
    description: 'Hands-on practical bootcamp covering data modeling, analytical problem solving, and metrics.',
    institution: 'Engineering Auditorium',
    attendees: '500+ Students'
  },
  {
    category: 'Institutional',
    tag: 'FELICITATION',
    title: 'Mega Felicitation Ceremony',
    description: 'Institutional recognition for pioneering industry-led student empowerment programs.',
    institution: 'VIIT Auditorium',
    attendees: 'College Leadership'
  },
  {
    category: 'Institutional',
    tag: 'FACULTY DEVELOPMENT',
    title: 'Faculty Development Program (FDP)',
    description: 'Upskilling computer science faculty on enterprise data pipelines and emerging AI workflows.',
    institution: 'Faculty Senate Hall',
    attendees: '60+ Professors'
  },
  {
    category: 'Workshops',
    tag: 'HANDS-ON LAB',
    title: 'Interactive System Architecture Lab',
    description: 'Live architecture whiteboarding and query optimization strategies for high-scale databases.',
    institution: 'Advanced Computing Lab',
    attendees: '120+ Selected Students'
  },
  {
    category: 'Guest Lectures',
    tag: 'EXECUTIVE TALK',
    title: 'Agentic AI & The Future of Tech Jobs',
    description: 'Unpacking how autonomous AI agents transform software engineering roles and interview standards.',
    institution: 'Tech Innovation Hall',
    attendees: '450+ Attendees'
  },
  {
    category: 'Institutional',
    tag: 'HONORARY AWARD',
    title: 'Academic Felicitation by Principal',
    description: 'Commemorative shawl and memento presented by college management for student guidance.',
    institution: 'Administrative Wing',
    attendees: 'College Board'
  },
  {
    category: 'Guest Lectures',
    tag: 'STUDENT DIALOGUE',
    title: 'Interactive Student Session & Q&A',
    description: 'Unfiltered questions on resume building, tech stack choices, and corporate hiring realities.',
    institution: 'Seminar Hall 2',
    attendees: '250+ Students'
  },
  {
    category: 'Workshops',
    tag: 'STAGE KEYNOTE',
    title: 'Live Keynote on Stage',
    description: 'Inspiring keynote address to first-year engineering students on building high-conviction careers.',
    institution: 'Open Air Amphitheatre',
    attendees: '700+ Freshers'
  },
  {
    category: 'Institutional',
    tag: 'CAMPUS TOUR',
    title: 'Campus Innovation Hub Inauguration',
    description: 'Touring student robotics labs and incubation centers with department mentors.',
    institution: 'Technology Park',
    attendees: 'Student Innovators'
  },
  {
    category: 'Guest Lectures',
    tag: 'CAMPUS TALK',
    title: 'Campus Talk: Enterprise Engineering',
    description: 'Demystifying production CI/CD pipelines, code reviews, and enterprise branch hygiene.',
    institution: 'ECE & CSE Seminar Hall',
    attendees: '320+ Students'
  },
  {
    category: 'Institutional',
    tag: 'FELICITATION',
    title: 'Guest Speaker Felicitation',
    description: 'Traditional honoring with memento by the Department Head following a standout technical session.',
    institution: 'Faculty Lounge',
    attendees: 'Department Heads'
  },
  {
    category: 'Workshops',
    tag: 'HANDS-ON LAB',
    title: 'Interactive Data Lab Session',
    description: 'Live query benchmarks and debugging student code on live datasets.',
    institution: 'Data Science Lab',
    attendees: '150+ Students'
  },
  {
    category: 'Keynotes',
    tag: 'PANEL DISCUSSION',
    title: 'Industry Experts Panel',
    description: 'Panel discussion on product management, backend engineering, and modern DevOps.',
    institution: 'Auditorium Complex',
    attendees: '500+ Attendees'
  },
  {
    category: 'Workshops',
    tag: 'HACKATHON JURY',
    title: 'National Hackathon Mentorship & Jury',
    description: 'Evaluating 40+ student startup pitches and functional software prototypes.',
    institution: 'Incubation Center',
    attendees: '200+ Hackers'
  },
  {
    category: 'Leadership',
    tag: 'STRATEGY MEET',
    title: 'Curriculum Advisory Board Meeting',
    description: 'Advising on syllabus upgrades to reflect current 2026 industry requirements.',
    institution: 'Boardroom',
    attendees: 'Academic Council'
  }
];

export function generateGalleryManifest() {
  if (!fs.existsSync(galleryDir)) {
    fs.mkdirSync(galleryDir, { recursive: true });
    console.log(`Created directory: ${galleryDir}`);
  }

  const files = fs.readdirSync(galleryDir);
  const imageFiles = files.filter(f => {
    const ext = path.extname(f).toLowerCase();
    return VALID_EXTENSIONS.has(ext);
  });

  // Sort files naturally by name or timestamp
  imageFiles.sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));

  // Load custom metadata overrides if present
  let customMeta = {};
  if (fs.existsSync(customMetaPath)) {
    try {
      customMeta = JSON.parse(fs.readFileSync(customMetaPath, 'utf8'));
    } catch (err) {
      console.warn('Warning: Could not parse custom gallery metadata file:', err.message);
    }
  }

  const items = imageFiles.map((filename, index) => {
    const curated = CURATED_MILESTONES[index % CURATED_MILESTONES.length];
    const custom = customMeta[filename] || {};

    // Generate safe clean URL path
    const src = `/gallery/${encodeURI(filename)}`;
    const fullResolutionSrc = src;

    // Build intelligent aspect ratio suggestion for smooth masonry
    // Alternating between landscape and portrait for a rich masonry look
    const aspectRatios = ['aspect-[4/3]', 'aspect-[3/4]', 'aspect-[16/10]', 'aspect-[1/1]', 'aspect-[4/5]'];
    const suggestedAspect = aspectRatios[index % aspectRatios.length];

    return {
      id: `gallery-img-${index + 1}`,
      filename,
      src,
      fullResolutionSrc,
      category: custom.category || curated.category,
      tag: custom.tag || curated.tag,
      title: custom.title || curated.title,
      description: custom.description || curated.description,
      institution: custom.institution || curated.institution,
      attendees: custom.attendees || curated.attendees,
      featured: index < 3, // First 3 are featured in the top hero showcase
      aspectRatio: suggestedAspect,
      order: index + 1
    };
  });

  const categories = [
    'All Milestones',
    'Keynotes',
    'Workshops',
    'Guest Lectures',
    'Institutional',
    'Leadership'
  ];

  const manifest = {
    generatedAt: new Date().toISOString(),
    totalImages: items.length,
    categories,
    items
  };

  const outputDir = path.dirname(outputManifestPath);
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  fs.writeFileSync(outputManifestPath, JSON.stringify(manifest, null, 2), 'utf8');
  console.log(`Gallery manifest generated successfully at ${outputManifestPath} (${items.length} images)`);
  return manifest;
}

// If executed directly from CLI
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  generateGalleryManifest();
}
