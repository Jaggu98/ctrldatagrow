import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

// Parse .env file manually
try {
  const envContent = fs.readFileSync(path.resolve('.env'), 'utf-8');
  for (const line of envContent.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx !== -1) {
      const key = trimmed.slice(0, eqIdx).trim();
      const val = trimmed.slice(eqIdx + 1).trim();
      if (process.env[key] === undefined) process.env[key] = val;
    }
  }
} catch (e) {
  console.warn('Could not read .env file directly:', e.message);
}

const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

console.log('Connecting with URL:', supabaseUrl);

if (!supabaseUrl || !serviceKey) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env');
  process.exit(1);
}

// Credentials come from the environment and are never stored in this file.
const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
const adminPassword = process.env.ADMIN_PASSWORD || '';

if (!adminEmail || adminPassword.length < 12) {
  console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD (12 characters or more) before running this script.');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function main() {
  console.log(`Checking connection to ${supabaseUrl}...`);

  // 1. Check if admin_users table exists
  const { data: testData, error: tableError } = await supabase
    .from('admin_users')
    .select('*')
    .limit(1);

  if (tableError) {
    console.error('Error querying admin_users table:', tableError.message, tableError);
      process.exitCode = 1;
    if (tableError.code === '42P01' || tableError.message.includes('relation "admin_users" does not exist')) {
      console.log('NOTE: The table admin_users does not exist yet. Please run full_schema.sql in the Supabase SQL editor first.');
    }
    return;
  }
  console.log('admin_users table is accessible!');

  // 2. Check if auth user exists
  let adminUser = null;
  for (let page = 1; !adminUser; page++) {
    const { data, error: listUsersError } = await supabase.auth.admin.listUsers({ page, perPage: 1000 });
    if (listUsersError) {
      console.error('Error listing auth users:', listUsersError.message);
      process.exitCode = 1;
      return;
    }
    adminUser = data.users.find(u => u.email?.toLowerCase() === adminEmail) ?? null;
    if (data.users.length < 1000) break;
  }

  if (!adminUser) {
    console.log(`Creating auth user ${adminEmail}...`);
    const { data: newUserData, error: createError } = await supabase.auth.admin.createUser({
      email: adminEmail,
      password: adminPassword,
      email_confirm: true,
      user_metadata: {
        full_name: 'Ctrl Data Grow Admin',
        role: 'super_admin'
      }
    });

    if (createError) {
      console.error('Error creating user:', createError.message);
      process.exitCode = 1;
      return;
    }
    adminUser = newUserData.user;
    console.log(`User created successfully with id: ${adminUser.id}`);
  } else {
    console.log(`Auth user already exists with id: ${adminUser.id}. Updating password...`);
    const { error: updateError } = await supabase.auth.admin.updateUserById(adminUser.id, {
      password: adminPassword,
      email_confirm: true
    });
    if (updateError) {
      console.error('Error updating user password:', updateError.message);
      process.exitCode = 1;
    } else {
      console.log('Password updated successfully!');
    }
  }

  // 3. Upsert into admin_users table
  console.log('Upserting admin record in admin_users table...');
  const { data: existingAdmin } = await supabase
    .from('admin_users')
    .select('id')
    .eq('email', adminEmail)
    .maybeSingle();

  if (existingAdmin) {
    const { error: updateErr } = await supabase
      .from('admin_users')
      .update({
        user_id: adminUser.id,
        role: 'super_admin',
        full_name: 'Ctrl Data Grow Admin'
      })
      .eq('id', existingAdmin.id);

    if (updateErr) {
      console.error('Error updating admin_users record:', updateErr.message);
      process.exitCode = 1;
    } else {
      console.log('admin_users record updated successfully!');
    }
  } else {
    const { error: insertErr } = await supabase
      .from('admin_users')
      .insert({
        user_id: adminUser.id,
        email: adminEmail,
        role: 'super_admin',
        full_name: 'Ctrl Data Grow Admin'
      });

    if (insertErr) {
      console.error('Error inserting into admin_users:', insertErr.message);
      process.exitCode = 1;
    } else {
      console.log('admin_users record inserted successfully!');
    }
  }

  console.log(process.exitCode ? 'Finished with errors, see above.' : 'SUCCESS: Admin setup complete.');
}

main().catch(err => {
  console.error('Unexpected error:', err);
  process.exitCode = 1;
});
