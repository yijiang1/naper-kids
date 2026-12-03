// Runs the Worker against a real in-memory SQLite (node:sqlite, Node 22+)
// wrapped to look like D1. Usage: node worker/test.mjs
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import worker from './src/index.js';
import { VENUE_IDS } from './src/venue_ids.js';

const sql = new DatabaseSync(':memory:');
sql.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));
const DB = {
  prepare(q) {
    const st = sql.prepare(q);
    const mk = (args) => ({
      bind: (...a) => mk(a),
      all: async () => ({ results: st.all(...args) }),
      first: async () => st.get(...args) || null,
      run: async () => { st.run(...args); return {}; },
    });
    return mk([]);
  },
};
const env = { DB, ALLOWED_ORIGINS: 'https://yijiang1.github.io,http://localhost:8000', IP_SALT: 'test-salt' };
const SITE = 'https://yijiang1.github.io';
const voter = (ch) => ch.repeat(32);
const A = voter('a'), B = voter('b');

let failed = 0;
const eq = (got, want, msg) => {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  if (!ok) failed++;
  console.log(ok ? 'ok  ' : 'FAIL', msg, ok ? '' : JSON.stringify(got) + ' != ' + JSON.stringify(want));
};
const call = async (method, body, { origin = SITE, ip = '203.0.113.1', e = env } = {}) => {
  const headers = origin ? { Origin: origin, 'Content-Type': 'text/plain;charset=UTF-8' } : {};
  if (ip) headers['CF-Connecting-IP'] = ip;
  const res = await worker.fetch(new Request('https://w.example/', {
    method, headers, body: body === undefined ? undefined : JSON.stringify(body) }), e);
  return { status: res.status, headers: res.headers, json: res.status === 204 ? null : await res.json() };
};
const post = (o, opts) => call('POST', o, opts);

// The Worker's list of places must match the page's (build.py writes it).
const venues = JSON.parse(readFileSync(new URL('../venues.json', import.meta.url), 'utf8')).venues;
eq([...VENUE_IDS].sort(), venues.map(v => v.id).sort(), 'venue_ids.js matches venues.json (run build.py if not)');

eq((await post({ venue: 'knoch-park', voter: A, rating: 2 })).json.counts, [0, 1, 0, 0, 0], 'first rating');
eq((await post({ venue: 'knoch-park', voter: B, rating: 2 })).json.counts, [0, 2, 0, 0, 0], 'second voter');
eq((await post({ venue: 'knoch-park', voter: A, rating: 4 })).json.counts, [0, 1, 0, 1, 0], 'changing replaces, not adds');
eq((await call('GET')).json.ratings['knoch-park'], [0, 1, 0, 1, 0], 'summary');
eq((await post({ venue: 'knoch-park', voter: A, rating: 0 })).json.counts, [0, 1, 0, 0, 0], 'clear');
eq((await post({ venue: 'knoch-park', voter: A, rating: 0 })).json.counts, [0, 1, 0, 0, 0], 'clearing twice is a no-op');
for (const bad of [{ venue: 'X y', voter: A, rating: 1 }, { venue: 'not-a-real-place', voter: A, rating: 1 },
  { venue: 'knoch-park', voter: 'zz', rating: 1 }, { venue: 'knoch-park', voter: A, rating: 6 },
  { venue: 'knoch-park', voter: A, rating: 2.5 }, { venue: 'knoch-park', voter: A, rating: 'x' }, {}, null, 7])
  eq((await post(bad)).status, 400, 'rejects ' + JSON.stringify(bad));
eq((await post({ venue: 'knoch-park', voter: A, rating: 1 }, { origin: 'https://evil.example' })).status, 403,
  'POST from another origin is refused');
eq((await post({ venue: 'knoch-park', voter: A, rating: 1 }, { origin: null })).status, 403, 'POST with no Origin is refused');
const ok = await post({ venue: 'cosley-zoo', voter: A, rating: 3 });
eq(ok.headers.get('access-control-allow-origin'), SITE, 'CORS header for the site');
eq((await call('OPTIONS')).status, 204, 'preflight');

// One IP can't invent voters to stuff a place: five new voter ids a day, then no more.
const ip = '198.51.100.7';
for (const ch of 'cde12') eq((await post({ venue: 'cosley-zoo', voter: voter(ch), rating: 5 }, { ip })).status, 200, 'voter ' + ch + ' on this IP');
eq((await post({ venue: 'cosley-zoo', voter: voter('f'), rating: 5 }, { ip })).json.error, 'limit', 'sixth new voter on one IP is refused');
eq((await post({ venue: 'knoch-park', voter: voter('c'), rating: 1 }, { ip })).status, 200, 'a voter it already has can rate other places');
eq((await post({ venue: 'cosley-zoo', voter: voter('c'), rating: 2 }, { ip })).status, 200, 'and change a rating');
eq((await post({ venue: 'cosley-zoo', voter: voter('f'), rating: 5 }, { ip: '198.51.100.8' })).status, 200, 'another IP is unaffected');
eq(sql.prepare("SELECT COUNT(*) AS n FROM ip_voters WHERE who LIKE '%198.51.100%'").get(), { n: 0 }, 'no raw IPs stored');

// Old hashes are cleaned up as new ones come in.
sql.prepare("INSERT INTO ip_voters (day, who, voter) VALUES ('2000-01-01', 'x', 'y')").run();
await post({ venue: 'cosley-zoo', voter: voter('9'), rating: 3 }, { ip: '198.51.100.9' });
eq(sql.prepare("SELECT COUNT(*) AS n FROM ip_voters WHERE day = '2000-01-01'").get(), { n: 0 }, 'stale IP hashes are deleted');

// The optional Cloudflare rate limiter turns a burst into 429s.
const limited = Object.assign({}, env, { WRITE_LIMITER: { limit: async () => ({ success: false }) } });
eq((await post({ venue: 'cosley-zoo', voter: A, rating: 1 }, { e: limited })).status, 429, 'rate limiter refuses bursts');

process.exit(failed ? 1 : 0);
