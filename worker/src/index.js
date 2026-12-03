/**
 * Naper Kids: shared "Music volume" ratings, as a Cloudflare Worker + D1.
 *
 *   GET  /                      -> {ok, ratings: {venueId: [n1..n5]}}
 *   POST / {venue, voter, rating} -> {ok, counts: [n1..n5]}   rating 0 clears
 *
 * The page sends the POST body as text/plain (no CORS preflight needed), but
 * JSON content types and OPTIONS are handled too.
 *
 * Abuse guard rails (the Origin check alone stops browsers on other sites, not
 * a script that fakes the header, and voter ids are made up by the browser):
 *   - only places that are on the page can be rated (VENUE_IDS, from build.py);
 *   - each IP can introduce only a few new voter ids a day, so one machine can't
 *     invent voters to stuff a place's average or fill the table;
 *   - an optional Cloudflare rate limiter (WRITE_LIMITER) caps bursts of writes.
 * IPs are never stored: the daily check keeps a salted one-way hash for two days.
 */
import { VENUE_IDS } from './venue_ids.js';

const MAX_ROWS = 50000;            // refuse new rows past this (a cost backstop)
const MAX_PER_VOTER = 150;         // one browser can rate at most this many places
const MAX_NEW_VOTERS_PER_IP = 5;   // new voter ids one IP may start rating with, per UTC day

function allowedOrigin(request, env) {
  const origin = request.headers.get('Origin');
  const list = String(env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
  return origin && list.indexOf(origin) !== -1 ? origin : null;
}

function reply(body, status, origin, extra) {
  const headers = Object.assign({
    'Content-Type': 'application/json; charset=utf-8',
    'Vary': 'Origin',
  }, extra || {});
  if (origin) {
    headers['Access-Control-Allow-Origin'] = origin;
    headers['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS';
    headers['Access-Control-Allow-Headers'] = 'Content-Type';
    headers['Access-Control-Max-Age'] = '86400';
  }
  return new Response(body === null ? null : JSON.stringify(body), { status, headers });
}

// Cloudflare sets CF-Connecting-IP itself; a client can't override it.
function clientIp(request) {
  return request.headers.get('CF-Connecting-IP') || 'unknown';
}

async function ipKey(ip, day, env) {
  const data = new TextEncoder().encode(`${env.IP_SALT || ''}|${day}|${ip}`);
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', data));
  return Array.from(hash.slice(0, 16), b => b.toString(16).padStart(2, '0')).join('');
}

async function countsFor(db, venue) {
  const { results } = await db
    .prepare('SELECT rating, COUNT(*) AS n FROM ratings WHERE venue = ? GROUP BY rating')
    .bind(venue).all();
  const c = [0, 0, 0, 0, 0];
  for (const r of results) c[r.rating - 1] = r.n;
  return c;
}

async function summary(db) {
  const { results } = await db
    .prepare('SELECT venue, rating, COUNT(*) AS n FROM ratings GROUP BY venue, rating')
    .all();
  const out = {};
  for (const r of results) {
    if (!out[r.venue]) out[r.venue] = [0, 0, 0, 0, 0];
    out[r.venue][r.rating - 1] = r.n;
  }
  return out;
}

// True when this IP may use `voter`: either it already has today, or it still
// has room for another new voter id today.
async function voterAllowedForIp(db, env, ip, voter, now) {
  const day = now.toISOString().slice(0, 10);
  const who = await ipKey(ip, day, env);
  const known = await db
    .prepare('SELECT 1 AS x FROM ip_voters WHERE day = ? AND who = ? AND voter = ?')
    .bind(day, who, voter).first();
  if (known) return true;
  const seen = await db
    .prepare('SELECT COUNT(*) AS n FROM ip_voters WHERE day = ? AND who = ?').bind(day, who).first();
  if (seen.n >= MAX_NEW_VOTERS_PER_IP) return false;
  // Forget hashes older than yesterday, then remember this one.
  const yesterday = new Date(now.getTime() - 86400000).toISOString().slice(0, 10);
  await db.prepare('DELETE FROM ip_voters WHERE day < ?').bind(yesterday).run();
  await db.prepare('INSERT OR IGNORE INTO ip_voters (day, who, voter) VALUES (?, ?, ?)')
    .bind(day, who, voter).run();
  return true;
}

async function rate(db, env, body, ip, now) {
  const venue = String(body.venue || '');
  const voter = String(body.voter || '');
  const rating = Number(body.rating);
  // The shapes the page produces: a place on the page, a hex browser id, a whole 0-5.
  if (!VENUE_IDS.has(venue)) return { error: 'bad venue' };
  if (!/^[a-f0-9]{16,64}$/.test(voter)) return { error: 'bad voter' };
  if (!(Number.isInteger(rating) && rating >= 0 && rating <= 5)) return { error: 'bad rating' };

  if (rating === 0) {
    await db.prepare('DELETE FROM ratings WHERE venue = ? AND voter = ?').bind(venue, voter).run();
  } else {
    const have = await db
      .prepare('SELECT 1 AS x FROM ratings WHERE venue = ? AND voter = ?').bind(venue, voter).first();
    if (!have) {
      const total = await db.prepare('SELECT COUNT(*) AS n FROM ratings').first();
      if (total.n >= MAX_ROWS) return { error: 'full' };
      const mine = await db.prepare('SELECT COUNT(*) AS n FROM ratings WHERE voter = ?').bind(voter).first();
      if (mine.n >= MAX_PER_VOTER) return { error: 'limit' };
      if (!(await voterAllowedForIp(db, env, ip, voter, now))) return { error: 'limit' };
    }
    await db
      .prepare(`INSERT INTO ratings (venue, voter, rating) VALUES (?, ?, ?)
                ON CONFLICT (venue, voter) DO UPDATE SET rating = excluded.rating, time = datetime('now')`)
      .bind(venue, voter, rating).run();
  }
  return { ok: true, counts: await countsFor(db, venue) };
}

export default {
  async fetch(request, env) {
    const origin = allowedOrigin(request, env);
    if (request.method === 'OPTIONS') return reply(null, 204, origin);

    if (request.method === 'GET') {
      // Reads are public aggregates (no voter ids), so any origin may read them,
      // but only the listed pages get the CORS header that lets a browser use them.
      return reply({ ok: true, ratings: await summary(env.DB) }, 200, origin,
        { 'Cache-Control': 'public, max-age=20' });
    }

    if (request.method === 'POST') {
      if (!origin) return reply({ ok: false, error: 'origin not allowed' }, 403, null);
      const ip = clientIp(request);
      if (env.WRITE_LIMITER) {
        const { success } = await env.WRITE_LIMITER.limit({ key: ip });
        if (!success) return reply({ ok: false, error: 'slow down' }, 429, origin);
      }
      let body;
      try { body = JSON.parse(await request.text()); }
      catch (e) { return reply({ ok: false, error: 'bad json' }, 400, origin); }
      if (!body || typeof body !== 'object') return reply({ ok: false, error: 'bad json' }, 400, origin);
      const res = await rate(env.DB, env, body, ip, new Date());
      return res.error
        ? reply({ ok: false, error: res.error }, 400, origin)
        : reply(res, 200, origin);
    }
    return reply({ ok: false, error: 'method not allowed' }, 405, origin);
  },
};
