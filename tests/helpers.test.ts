import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { csvCell, toCsv } from '../src/lib/csv';
import { buildSearchFilter } from '../src/lib/adminRecords';
import { ENGAGEMENT_FORMATS } from '../src/data/bookingOptions';
import { getResourceLink } from '../src/services/resourceService';
import { formatWhatsAppNumber, getStatusUpdateMessage } from '../src/services/whatsappService';
import manifest from '../src/data/galleryManifest.json';

it('stops spreadsheet formulas and keeps commas and quotes intact', () => {
  expect(csvCell('=1+1')).toBe(`"'=1+1"`);
  expect(csvCell('+91 00000 00000')).toBe(`"'+91 00000 00000"`);
  expect(toCsv(['A'], [['x, "y"'], [null]])).toBe('"A"\r\n"x, ""y"""\r\n""');
});

it('quotes search text so it cannot add filters', () => {
  expect(buildSearchFilter(['a', 'b'], 'x,y"z')).toBe('a.ilike."%x,y\\"z%",b.ilike."%x,y\\"z%"');
});

it('offers every "Twelve ways" card in the booking form', () => {
  const source = readFileSync('src/components/TwelveWays.tsx', 'utf8');
  const names = [...source.matchAll(/^\s+name: '([^']+)'/gm)].map((match) => match[1]);
  expect(names).toEqual(ENGAGEMENT_FORMATS);
});

it('opens only free resources that have a real link', () => {
  expect(getResourceLink({ price: 0, link_url: 'https://example.test/a.pdf' })).toBe('https://example.test/a.pdf');
  expect(getResourceLink({ price: 0, link_url: '#' })).toBeNull();
  expect(getResourceLink({ price: 0, link_url: 'javascript:alert(1)' })).toBeNull();
  expect(getResourceLink({ price: 19, link_url: 'https://example.test/a.pdf' })).toBeNull();
});

it('writes WhatsApp numbers and messages correctly', () => {
  expect(formatWhatsAppNumber('00000 00001')).toBe('910000000001');
  expect(formatWhatsAppNumber('0 90000 00001')).toBe('919000000001');
  expect(getStatusUpdateMessage({ name: 'A', subject: 'x', refId: 'R', status: 'pending' })).not.toMatch(/approved/i);
});

it('shows each gallery photo once, with a caption', () => {
  expect(new Set(manifest.items.map((item) => item.filename)).size).toBe(manifest.items.length);
  for (const item of manifest.items) expect(item.title && item.tag && item.category).toBeTruthy();
});
