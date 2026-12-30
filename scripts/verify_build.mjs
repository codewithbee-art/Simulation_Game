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
/* 5. Serverless feedback + leaderboard handler smoke tests            */
/*    (no network, no secrets; mocks global fetch for the KV path)     */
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

const KV_ENV_KEYS = [
  'STORAGE_KV_REST_API_URL', 'STORAGE_KV_REST_API_TOKEN',
  'KV_REST_API_URL', 'KV_REST_API_TOKEN',
  'UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN'
];
const savedKvEnv = Object.fromEntries(KV_ENV_KEYS.map((key) => [key, process.env[key]]));
function restoreKvEnv() {
  for (const key of KV_ENV_KEYS) {
    if (savedKvEnv[key] === undefined) delete process.env[key];
    else process.env[key] = savedKvEnv[key];
  }
}
function freshLeaderboardHandler() {
  const abs = join(ROOT, 'api/leaderboard.js');
  const resolved = require.resolve(abs);
  delete require.cache[resolved];
  return require(abs);
}
function makeRes() {
  return {
    statusCode: 0,
    headers: {},
    body: '',
    setHeader(key, value) { this.headers[String(key).toLowerCase()] = value; },
    end(chunk) { if (chunk !== undefined) this.body += String(chunk); }
  };
}
async function callLeaderboard(handler, req) {
  const res = makeRes();
  await handler({
    headers: {},
    socket: { remoteAddress: '127.0.0.1' },
    ...req
  }, res);
  return res;
}
function parseResBody(res) {
  try { return JSON.parse(res.body); } catch { return null; }
}

/* 5a. Without KV env vars: in-memory fallback */
try {
  for (const key of KV_ENV_KEYS) delete process.env[key];
  const handler = freshLeaderboardHandler();

  const resMethod = await callLeaderboard(handler, { method: 'DELETE' });
  check(resMethod.statusCode === 405, 'api/leaderboard.js loads and rejects non-GET/POST requests (HTTP 405)');

  const resGet = await callLeaderboard(handler, { method: 'GET', url: '/api/leaderboard' });
  const getPayload = parseResBody(resGet);
  check(
    resGet.statusCode === 200 && getPayload && getPayload.ok === true && Array.isArray(getPayload.top) && getPayload.storage === 'memory',
    'api/leaderboard.js GET works without KV env vars (memory fallback, HTTP 200)'
  );

  const playerId = '22222222-2222-4222-8222-222222222222';
  const resPost = await callLeaderboard(handler, {
    method: 'POST',
    url: '/api/leaderboard',
    headers: { 'content-type': 'application/json' },
    body: {
      playerId,
      doctorName: 'Dr. Build Test',
      recoveryCode: 'DR-BUIL',
      totalCured: 3,
      totalCases: 4,
      correctDiagnoses: 3,
      shiftsCompleted: 1,
      bestReputation: 80,
      lastReputation: 80
    }
  });
  const postPayload = parseResBody(resPost);
  check(
    resPost.statusCode === 200 && postPayload && postPayload.ok === true
      && postPayload.profile && postPayload.profile.playerId === playerId && postPayload.rank === 1,
    'api/leaderboard.js POST + GET works without KV env vars (memory fallback)'
  );

  const resMine = await callLeaderboard(handler, {
    method: 'GET',
    url: `/api/leaderboard?playerId=${encodeURIComponent(playerId)}`
  });
  const minePayload = parseResBody(resMine);
  check(
    resMine.statusCode === 200 && minePayload && minePayload.rank === 1
      && minePayload.entry && minePayload.entry.playerId === playerId,
    'api/leaderboard.js reports player rank without KV env vars'
  );
} catch (err) {
  fail(`api/leaderboard.js no-KV test failed: ${err.message}`);
}

/* 5b. With mock KV env vars: verify Upstash single-command REST POSTs */
try {
  delete process.env.KV_REST_API_URL;
  delete process.env.KV_REST_API_TOKEN;
  delete process.env.UPSTASH_REDIS_REST_URL;
  delete process.env.UPSTASH_REDIS_REST_TOKEN;
  process.env.STORAGE_KV_REST_API_URL = 'https://mock-kv.example/';
  process.env.STORAGE_KV_REST_API_TOKEN = 'mock-token';
  const handler = freshLeaderboardHandler();

  const calls = [];
  const values = new Map();
  const scores = new Map();
  const originalFetch = globalThis.fetch;
  const originalConsoleError = console.error;
  const makeResponse = (status, text) => ({
    ok: status >= 200 && status < 300,
    status,
    async text() { return text; }
  });
  const sortScoreMap = (map) => [...map.entries()]
    .sort((a, b) => (b[1] - a[1]) || b[0].localeCompare(a[0]));

  globalThis.fetch = async (url, options = {}) => {
    const rawBody = String(options.body ?? '');
    const parsed = JSON.parse(rawBody);
    calls.push({
      url: String(url),
      method: options.method,
      headers: options.headers || {},
      parsed,
      rawBody
    });
    const [rawCommand, ...rawArgs] = parsed;
    const command = String(rawCommand).toUpperCase();
    const args = rawArgs.map(String);
    let result = null;
    switch (command) {
      case 'GET':
        result = values.has(args[0]) ? values.get(args[0]) : null;
        break;
      case 'SET':
        values.set(args[0], args[1]);
        result = 'OK';
        break;
      case 'MGET':
        result = args.map((key) => (values.has(key) ? values.get(key) : null));
        break;
      case 'ZADD': {
        const map = scores.get(args[0]) || new Map();
        map.set(args[2], Number(args[1]));
        scores.set(args[0], map);
        result = 1;
        break;
      }
      case 'ZREVRANGE': {
        const sorted = sortScoreMap(scores.get(args[0]) || new Map());
        const start = Number(args[1]) || 0;
        const stop = Number(args[2]);
        result = sorted.slice(start, stop === -1 ? undefined : stop + 1).map(([member]) => member);
        break;
      }
      case 'ZREVRANK': {
        const sorted = sortScoreMap(scores.get(args[0]) || new Map());
        const idx = sorted.findIndex(([member]) => member === args[1]);
        result = idx === -1 ? null : idx;
        break;
      }
      case 'ZCARD':
        result = (scores.get(args[0]) || new Map()).size;
        break;
      default:
        throw new Error(`Unexpected Redis command in mock: ${command}`);
    }
    return makeResponse(200, JSON.stringify({ result }));
  };

  try {
    const resGet = await callLeaderboard(handler, { method: 'GET', url: '/api/leaderboard' });
    const getPayload = parseResBody(resGet);

    const playerId = '33333333-3333-4333-8333-333333333333';
    const resPost = await callLeaderboard(handler, {
      method: 'POST',
      url: '/api/leaderboard',
      headers: { 'content-type': 'application/json' },
      body: {
        playerId,
        doctorName: 'Dr. KV Test',
        recoveryCode: 'DR-KVTT',
        totalCured: 4,
        totalCases: 5,
        correctDiagnoses: 4,
        shiftsCompleted: 1,
        bestReputation: 85,
        lastReputation: 85
      }
    });
    const postPayload = parseResBody(resPost);

    const resMine = await callLeaderboard(handler, {
      method: 'GET',
      url: `/api/leaderboard?playerId=${encodeURIComponent(playerId)}`
    });
    const minePayload = parseResBody(resMine);

    const requestShapeOk = calls.length > 0 && calls.every((call) => {
      const auth = call.headers.Authorization || call.headers.authorization;
      const contentType = call.headers['Content-Type'] || call.headers['content-type'];
      return call.url === 'https://mock-kv.example'
        && call.method === 'POST'
        && auth === 'Bearer mock-token'
        && contentType === 'application/json'
        && Array.isArray(call.parsed)
        && call.parsed.length >= 1
        && call.parsed.every((part) => typeof part === 'string');
    });
    check(
      requestShapeOk,
      'api/leaderboard.js sends Upstash single-command POST bodies with string args to the base URL'
    );

    const commands = new Set(calls.map((call) => String(call.parsed[0]).toUpperCase()));
    const expectedCommands = ['GET', 'SET', 'MGET', 'ZADD', 'ZREVRANGE', 'ZREVRANK', 'ZCARD'];
    check(
      expectedCommands.every((cmd) => commands.has(cmd)),
      `api/leaderboard.js KV path exercises ${expectedCommands.join(', ')} via single-command REST`
    );

    check(
      resGet.statusCode === 200 && getPayload && getPayload.ok === true
        && getPayload.storage === 'kv' && getPayload.persistent === true,
      'api/leaderboard.js GET works with mock KV env vars (persistent, HTTP 200)'
    );
    check(
      resPost.statusCode === 200 && postPayload && postPayload.ok === true
        && postPayload.profile && postPayload.profile.playerId === playerId && postPayload.rank === 1,
      'api/leaderboard.js POST works with mock KV env vars'
    );
    check(
      resMine.statusCode === 200 && minePayload && minePayload.ok === true
        && minePayload.rank === 1 && minePayload.entry && minePayload.entry.playerId === playerId,
      'api/leaderboard.js GET player rank works with mock KV env vars'
    );

    const errorLogs = [];
    console.error = (...args) => { errorLogs.push(args.map(String).join(' ')); };
    globalThis.fetch = async () => makeResponse(400, 'ERR exact-upstash-400-body');
    const resErr = await callLeaderboard(handler, { method: 'GET', url: '/api/leaderboard' });
    const logText = errorLogs.join('\n');
    check(
      resErr.statusCode === 502 && logText.includes('HTTP 400') && logText.includes('ERR exact-upstash-400-body'),
      'api/leaderboard.js logs exact KV HTTP status and response text on failure'
    );
  } finally {
    globalThis.fetch = originalFetch;
    console.error = originalConsoleError;
  }
} catch (err) {
  fail(`api/leaderboard.js mock-KV test failed: ${err.message}`);
} finally {
  restoreKvEnv();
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
