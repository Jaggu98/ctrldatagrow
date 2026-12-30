import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const projectRoot = path.resolve(__dirname, '..');
const galleryDir = path.join(projectRoot, 'public', 'gallery');
const outputManifestPath = path.join(projectRoot, 'src', 'data', 'galleryManifest.json');
const customMetaPath = path.join(projectRoot, 'src', 'data', 'gallery-meta.json');

const VALID_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.svg', '.avif', '.gif']);

// Shown for a photo that has no entry in src/data/gallery-meta.json yet.
// It claims nothing about the place, the people or the numbers.
const NEUTRAL_CAPTION = {
  category: 'Campus Sessions',
  tag: 'Campus session',
  title: 'Campus Session',
  description: ''
};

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

  // Skip copies of a photo that is already in the list, preferring a captioned file.
  const captionedFirst = [...imageFiles].sort((a, b) => Number(b in customMeta) - Number(a in customMeta));
  const seen = new Set();
  const unique = new Set();
  for (const filename of captionedFirst) {
    const hash = crypto.createHash('sha256').update(fs.readFileSync(path.join(galleryDir, filename))).digest('hex');
    if (seen.has(hash)) continue;
    seen.add(hash);
    unique.add(filename);
  }

  // "featured": 1, 2 or 3 in the metadata puts a photo in the large showcase, in that order.
  const rank = (filename) => customMeta[filename]?.featured || Infinity;
  const ordered = imageFiles
    .filter((filename) => unique.has(filename))
    .sort((a, b) => (rank(a) === rank(b) ? 0 : rank(a) - rank(b)));

  const items = ordered.map((filename, index) => {
    const caption = { ...NEUTRAL_CAPTION, ...customMeta[filename] };
    const src = `/gallery/${encodeURIComponent(filename)}`;

    return {
      id: `gallery-img-${index + 1}`,
      filename,
      src,
      fullResolutionSrc: src,
      category: caption.category,
      tag: caption.tag,
      title: caption.title,
      description: caption.description,
      ...(caption.institution ? { institution: caption.institution } : {}),
      ...(caption.attendees ? { attendees: caption.attendees } : {}),
      // How the photo sits in a frame of another shape: the point to keep, or show all of it.
      ...(caption.focus ? { focus: caption.focus } : {}),
      ...(caption.whole ? { whole: true } : {}),
      featured: index < 3,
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
    totalImages: items.length,
    categories,
    items
  };

  const outputDir = path.dirname(outputManifestPath);
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  // Write only when something changed, so a build does not leave the repository modified.
  const content = `${JSON.stringify(manifest, null, 2)}\n`;
  const existing = fs.existsSync(outputManifestPath) ? fs.readFileSync(outputManifestPath, 'utf8').replace(/\r\n/g, '\n') : '';
  if (existing !== content) fs.writeFileSync(outputManifestPath, content, 'utf8');
  console.log(`Gallery manifest generated successfully at ${outputManifestPath} (${items.length} images)`);
  return manifest;
}

// If executed directly from CLI
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  generateGalleryManifest();
}
