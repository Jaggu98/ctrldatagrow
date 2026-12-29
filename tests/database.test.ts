import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { beforeAll, describe, expect, it } from 'vitest';

const ADMIN = '11111111-1111-1111-1111-111111111111';
const OTHER = '22222222-2222-2222-2222-222222222222';
const MIGRATIONS = [
  'migrations/20261027_init_speakers_and_ambassadors.sql',
  'migrations/20261103_add_photo_url_to_speakers.sql',
  'migrations/20261128_campus_bookings_and_resources.sql',
  'migrations/20261229_submission_and_access_fixes.sql',
];

// Stand-ins for the parts of Supabase that the scripts rely on
const PLATFORM = `
  create role anon; create role authenticated; create role service_role bypassrls;
  create schema auth; create schema storage;
  create table auth.users(id uuid primary key, email text, email_confirmed_at timestamptz);
  create function auth.jwt() returns jsonb language sql stable as
    $$ select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb $$;
  create function auth.uid() returns uuid language sql stable as $$ select (auth.jwt() ->> 'sub')::uuid $$;
  create table storage.buckets(id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
  create table storage.objects(id uuid default gen_random_uuid(), bucket_id text, name text);
  alter table storage.objects enable row level security;
  grant usage on schema auth, storage to anon, authenticated;
  grant select, insert on storage.objects to anon, authenticated;
  insert into auth.users values ('${ADMIN}', 'admin@example.test', now()), ('${OTHER}', 'other@example.test', now());`;

const readSql = (file: string) => readFileSync(`supabase/${file}`, 'utf8').replace(/CREATE EXTENSION[^;]*;/g, '');

const booking = (n: number, email = `b${n}@example.test`) => `insert into campus_bookings
  (booking_id, institution_name, contact_person, designation, official_email, phone_number, department, program_type, preferred_topic, preferred_date)
  values ('CB-${n}', 'Test', 'Test', 'x', '${email}', '00000000', 'x', 'x', 'x', '2999-01-01')`;
const inquiry = (n: number, status = 'pending') => `insert into hackathon_inquiries
  (inquiry_id, inquiry_type, contact_name, email, phone, organization, status)
  values ('HK-${n}', 'college', 'Test', 'h${n}@example.test', '00000000', 'Test', '${status}')`;

describe.each([
  ['full_schema.sql', ['full_schema.sql']],
  ['migrations', MIGRATIONS],
])('database built from %s', (_name, files) => {
  let db: PGlite;

  const as = async (role: 'anon' | 'authenticated', sub: string | null, sql: string) => {
    await db.exec(`set request.jwt.claims = '${JSON.stringify({ role, ...(sub ? { sub } : {}) })}'; set role ${role}`);
    try {
      return await db.query(sql);
    } finally {
      await db.exec('reset role');
    }
  };

  beforeAll(async () => {
    db = new PGlite();
    await db.exec(PLATFORM);
    for (const file of files) await db.exec(readSql(file));
    await db.exec(`insert into admin_users(email, role, user_id) values ('admin@example.test', 'super_admin', '${ADMIN}')`);
  }, 60_000);

  it('lets visitors submit but not read or approve', async () => {
    await as('anon', null, booking(1));
    await as('anon', null, inquiry(1));
    await expect(as('anon', null, `${booking(2)} returning *`)).rejects.toThrow(/row-level security/);
    await expect(as('anon', null, inquiry(2, 'approved'))).rejects.toThrow(/row-level security/);
    await expect(as('anon', null, 'select * from hackathon_inquiries')).rejects.toThrow(/permission denied/);
  });

  it('limits one email address to five submissions a day', async () => {
    for (let n = 10; n < 15; n++) await as('anon', null, booking(n, 'same@example.test'));
    await expect(as('anon', null, booking(15, 'SAME@example.test'))).rejects.toThrow(/submission_limit_reached/);
  });

  it('gives access to registered administrators only', async () => {
    expect((await as('authenticated', ADMIN, 'select * from hackathon_inquiries')).rows).toHaveLength(1);
    expect((await as('authenticated', ADMIN, `update campus_bookings set status = 'approved' where booking_id = 'CB-1' returning id`)).rows).toHaveLength(1);
    expect((await as('authenticated', OTHER, 'select * from campus_bookings')).rows).toHaveLength(0);
    expect((await as('authenticated', OTHER, `update campus_bookings set status = 'rejected' returning id`)).rows).toHaveLength(0);
  });

  it('never shows the link of a priced resource', async () => {
    await db.exec(`insert into resources(title, type, category, badge, badge_type, description, price, link_text, link_url, tag, is_published)
      values ('Paid', 'book', 'sql', 'x', 'premium', 'x', 19, 'x', 'https://example.test/x', 'x', true)`);
    expect((await as('anon', null, `select * from resources where title = 'Paid'`)).rows).toHaveLength(0);
    expect((await as('anon', null, 'select * from resources')).rows).toHaveLength(5);
  });

  it('accepts photos only in the photo bucket', async () => {
    await as('anon', null, `insert into storage.objects(bucket_id, name) values ('speaker-photos', 'a.jpg')`);
    await expect(as('anon', null, `insert into storage.objects(bucket_id, name) values ('speaker-resumes', 'a.jpg')`)).rejects.toThrow();
  });

  it('can be run again without duplicating or failing', async () => {
    const count = async () => (await db.query<{ n: number }>('select count(*)::int as n from resources')).rows[0].n;
    const before = await count();
    await db.exec(readSql(files[files.length - 1]));
    expect(await count()).toBe(before);
  });
});
