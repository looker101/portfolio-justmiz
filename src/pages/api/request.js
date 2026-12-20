// Receives a commission request: stores the reference images and one row in Supabase.
import { getSecret } from 'astro:env/server';
import site from '../../data/site.json';

export const prerender = false; // runs on the server

const TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
const MAX_FILES = 3;
const MAX_TOTAL = 4 * 1024 * 1024; // Netlify functions reject bodies of about 6 MB

export const POST = async ({ request, redirect }) => {
  const form = await request.formData();
  const text = (name) => String(form.get(name) ?? '').trim();

  // Honeypot: real visitors never see this field
  if (text('website')) return redirect('/thanks/', 303);

  const row = {
    commission: text('commission'),
    customer_name: text('name'),
    email: text('email'),
    description: text('description'),
  };
  const files = form.getAll('references').filter((f) => typeof f !== 'string' && f.size > 0);

  const valid =
    site.commissions.some((c) => c.slug === row.commission) &&
    row.customer_name && row.customer_name.length <= 100 &&
    /^\S+@\S+\.\S+$/.test(row.email) && row.email.length <= 200 &&
    row.description && row.description.length <= 4000 &&
    text('privacy') === 'yes' &&
    files.length <= MAX_FILES &&
    files.every((f) => TYPES[f.type]) &&
    files.reduce((sum, f) => sum + f.size, 0) <= MAX_TOTAL;
  if (!valid) return new Response('Some fields are missing or the images are too big. Please go back and check.', { status: 400 });

  const base = getSecret('SUPABASE_URL')?.replace(/\/$/, '');
  const key = getSecret('SUPABASE_SECRET_KEY');
  const call = async (path, options) => {
    const res = await fetch(`${base}${path}`, { ...options, headers: { apikey: key, ...options.headers } });
    if (!res.ok) throw new Error(`${path}: ${res.status} ${await res.text()}`);
  };

  const folder = crypto.randomUUID();
  const paths = [];
  try {
    for (const [i, file] of files.entries()) {
      const path = `${folder}/${i + 1}.${TYPES[file.type]}`;
      await call(`/storage/v1/object/references/${path}`, {
        method: 'POST',
        headers: { 'Content-Type': file.type },
        body: await file.arrayBuffer(),
      });
      paths.push(path);
    }
    await call('/rest/v1/requests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify({ ...row, reference_paths: paths }),
    });
  } catch (error) {
    console.error(error.message);
    // Do not leave orphan images behind
    await Promise.allSettled(paths.map((p) => call(`/storage/v1/object/references/${p}`, { method: 'DELETE', headers: {} })));
    return new Response('Sorry, something went wrong. Please try again or order on Ko-fi.', { status: 500 });
  }
  return redirect('/thanks/', 303);
};
