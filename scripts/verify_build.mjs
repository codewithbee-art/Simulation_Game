#!/usr/bin/env node
// `npm run build` for Dr. Bishnu's Clinic.
//
// The frontend is intentionally build-free (static HTML + CSS + ES modules, no
// bundler), so this "build" is a deterministic verification pass over the
// shipped files: every script parses, JSON/JSON-LD assets load, SEO files are
// present, and the serverless feedback handler loads and responds. It writes
// nothing and never touches case data.

import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const failures = [];
const rel = (abs) => relative(ROOT, abs).replace(/\\/g, '/');

function pass(message) {
  console.log(`  \u2713 ${message}`);
}
function fail(message) {
  failures.push(message);
  console.error(`  \u2717 ${message}`);
}
function check(condition, okMessage, failMessage) {
  if (condition) pass(okMessage);
  else fail(failMessage || okMessage);
}

console.log("Dr. Bishnu's Clinic \u2014 build verification\n");

/* ------------------------------------------------------------------ */
/* 1. Required static files                                            */
/* ------------------------------------------------------------------ */

const REQUIRED_FILES = [
  'index.html',
  'css/styles.css',
  'robots.txt',
  'sitemap.xml',
  'js/app.js',
  'js/diagnosis.js',
  'js/renderer.js',
  'js/audio.js',
  'js/feedback.js',
  'js/vendor/html2canvas.min.js',
  'js/data/cases.json',
  'js/data/i18n.js',
  'js/data/doctors.js',
  'api/feedback.js',
  'api/leaderboard.js',
  'vercel.json'
];

const missingFiles = REQUIRED_FILES.filter((file) => !existsSync(join(ROOT, file)));
check(
  missingFiles.length === 0,
  `required files present (${REQUIRED_FILES.length})`,
  `missing required file(s): ${missingFiles.join(', ')}`
);

/* ------------------------------------------------------------------ */
/* 2. JavaScript syntax (browser ES modules + serverless CommonJS)     */
/* ------------------------------------------------------------------ */

const ESM_FILES = [
  'js/app.js',
  'js/diagnosis.js',
  'js/renderer.js',
  'js/audio.js',
  'js/feedback.js',
  'js/data/i18n.js',
  'js/data/doctors.js',
  'scripts/verify_build.mjs'
];
const CJS_FILES = ['api/feedback.js', 'api/leaderboard.js'];

function syntaxErrorOutput(err) {
  const raw = err && err.stderr ? String(err.stderr) : String((err && err.message) || err);
  const lines = raw.split(/\r?\n/).filter((line) => line.trim());
  return lines.slice(0, 5).join(' | ');
}

let syntaxChecked = 0;
for (const file of ESM_FILES) {
  const abs = join(ROOT, file);
  if (!existsSync(abs)) continue;
  try {
    // Pipe the source with --input-type=module so the check works on every
    // Node version regardless of package.json "type".
    execFileSync(process.execPath, ['--check', '--input-type=module'], {
      input: readFileSync(abs),
      stdio: ['pipe', 'pipe', 'pipe']
    });
    syntaxChecked++;
  } catch (err) {
    fail(`syntax error in ${file}: ${syntaxErrorOutput(err)}`);
  }
}
for (const file of CJS_FILES) {
  const abs = join(ROOT, file);
  if (!existsSync(abs)) continue;
  try {
    execFileSync(process.execPath, ['--check', abs], { stdio: ['ignore', 'pipe', 'pipe'] });
    syntaxChecked++;
  } catch (err) {
    fail(`syntax error in ${file}: ${syntaxErrorOutput(err)}`);
  }
}
if (syntaxChecked === ESM_FILES.length + CJS_FILES.length) {
  pass(`JavaScript syntax valid (${syntaxChecked} files)`);
}

/* ------------------------------------------------------------------ */
/* 3. JSON data files                                                  */
/* ------------------------------------------------------------------ */

function readJson(abs) {
  return JSON.parse(readFileSync(abs, 'utf8').replace(/^\uFEFF/, ''));
}

try {
  const pkg = readJson(join(ROOT, 'package.json'));
  check(Boolean(pkg && typeof pkg === 'object' && pkg.name), 'package.json is valid JSON');
} catch (err) {
  fail(`package.json is not valid JSON: ${err.message}`);
}

try {
  // Static site lives in the project root; Vercel needs an explicit output
  // directory or it fails with STATIC_BUILD_NO_OUT_DIR looking for public/.
  const vercel = readJson(join(ROOT, 'vercel.json'));
  check(
    Boolean(vercel && vercel.outputDirectory === '.'),
    'vercel.json serves the project root (outputDirectory ".")'
  );
} catch (err) {
  fail(`vercel.json is missing or invalid JSON: ${err.message}`);
}

try {
  const cases = readJson(join(ROOT, 'js/data/cases.json'));
  const ok = Array.isArray(cases) && cases.length > 0 && cases.every((c) => c && c.id && c.specialty);
  check(ok, `js/data/cases.json valid (${Array.isArray(cases) ? cases.length : 0} compiled cases)`);
} catch (err) {
  fail(`js/data/cases.json is not valid JSON: ${err.message}`);
}

try {
  const dir = join(ROOT, 'data/specialties');
  const files = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.json')).sort() : [];
  let total = 0;
  for (const file of files) {
    const rows = readJson(join(dir, file));
    if (!Array.isArray(rows)) throw new Error(`${file} is not a JSON array`);
    total += rows.length;
  }
  check(files.length > 0, `data/specialties/*.json valid (${files.length} files, ${total} source cases)`);
} catch (err) {
  fail(`specialty dataset error: ${err.message}`);
}

/* ------------------------------------------------------------------ */
/* 4. index.html SEO + JSON-LD                                         */
/* ------------------------------------------------------------------ */

try {
  const html = readFileSync(join(ROOT, 'index.html'), 'utf8');
  check(/<title>[^<]+<\/title>/i.test(html), 'index.html has a <title>');
  check(/<meta\s+name="description"\s+content="[^"]+"/i.test(html), 'index.html has a meta description');
  check(/<link\s+rel="canonical"\s+href="https:\/\/clinic\.drbishnuacharya\.com"/i.test(html), 'index.html has canonical URL');
  check(/<noscript>[\s\S]*<\/noscript>/i.test(html), 'index.html has a <noscript> fallback');

  const ldMatch = html.match(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/i);
  if (!ldMatch) {
    fail('index.html is missing JSON-LD structured data');
  } else {
    const ld = JSON.parse(ldMatch[1]);
    const types = Array.isArray(ld['@graph']) ? ld['@graph'].map((node) => node['@type']) : [ld['@type']];
    check(
      types.includes('WebApplication') && types.includes('FAQPage'),
      `index.html JSON-LD valid (${types.join(' + ')})`
    );
  }
} catch (err) {
  fail(`index.html check failed: ${err.message}`);
}

try {
  const sitemap = readFileSync(join(ROOT, 'sitemap.xml'), 'utf8');
  const ok = sitemap.includes('<urlset') && sitemap.includes('https://clinic.drbishnuacharya.com/') && sitemap.includes('</urlset>');
  check(ok, 'sitemap.xml references https://clinic.drbishnuacharya.com/');
} catch (err) {
  fail(`sitemap.xml check failed: ${err.message}`);
}

try {
  const robots = readFileSync(join(ROOT, 'robots.txt'), 'utf8');
  const ok = /User-agent:\s*\*/i.test(robots) && /Allow:\s*\//i.test(robots) && /Sitemap:\s*https:\/\/clinic\.drbishnuacharya\.com\/sitemap\.xml/i.test(robots);
  check(ok, 'robots.txt allows crawlers and points to sitemap.xml');
} catch (err) {
  fail(`robots.txt check failed: ${err.message}`);
}

/* ------------------------------------------------------------------ */
/* 5. Serverless feedback handler smoke test (no network, no secrets)  */
/* ------------------------------------------------------------------ */

try {
  const handler = require(join(ROOT, 'api/feedback.js'));
  if (typeof handler !== 'function') throw new Error('api/feedback.js does not export a handler function');

  const res = {
    statusCode: 0,
    headers: {},
    body: '',
    setHeader(key, value) { this.headers[String(key).toLowerCase()] = value; },
    end(chunk) { if (chunk !== undefined) this.body += String(chunk); }
  };
  await handler({ method: 'GET', headers: {}, socket: { remoteAddress: '127.0.0.1' } }, res);
  check(res.statusCode === 405, 'api/feedback.js loads and rejects non-POST requests (HTTP 405)');
} catch (err) {
  fail(`api/feedback.js smoke test failed: ${err.message}`);
}

try {
  const handler = require(join(ROOT, 'api/leaderboard.js'));
  if (typeof handler !== 'function') throw new Error('api/leaderboard.js does not export a handler function');

  const makeRes = () => ({
    statusCode: 0,
    headers: {},
    body: '',
    setHeader(key, value) { this.headers[String(key).toLowerCase()] = value; },
    end(chunk) { if (chunk !== undefined) this.body += String(chunk); }
  });

  const resMethod = makeRes();
  await handler({ method: 'DELETE', headers: {}, socket: { remoteAddress: '127.0.0.1' } }, resMethod);
  check(resMethod.statusCode === 405, 'api/leaderboard.js loads and rejects non-GET/POST requests (HTTP 405)');

  const resGet = makeRes();
  await handler({ method: 'GET', url: '/api/leaderboard', headers: {}, socket: { remoteAddress: '127.0.0.1' } }, resGet);
  let getOk = false;
  try {
    const payload = JSON.parse(resGet.body);
    getOk = resGet.statusCode === 200 && payload && payload.ok === true && Array.isArray(payload.top);
  } catch { getOk = false; }
  check(getOk, 'api/leaderboard.js GET returns a leaderboard payload (HTTP 200)');
} catch (err) {
  fail(`api/leaderboard.js smoke test failed: ${err.message}`);
}

/* ------------------------------------------------------------------ */
/* Summary                                                             */
/* ------------------------------------------------------------------ */

console.log('');
if (failures.length) {
  console.error(`Build verification FAILED (${failures.length} problem${failures.length === 1 ? '' : 's'}):`);
  for (const message of failures) console.error(`  - ${message}`);
  process.exit(1);
}
console.log('Build verification passed \u2713');
