/* ============================================================================
   Course certificates: issue and verify.

   POST /.netlify/functions/cert   { name, courseId }
     Called by assets/courses.js when a learner who watched the whole video
     generates a certificate. The ID is made here, on the server, and the
     course title comes from scripts/courses_registry.json, so a visitor can
     neither pick an ID nor invent a course. The record is saved in the
     Netlify Blobs store "certificates" under its ID.
     -> { ok: true, id: "GX-7K2M9QXA", name, course, date: "2026-12-15" }

   GET /.netlify/functions/cert?id=GX-XXXXXXXX
     Used by /verify. Returns only what is printed on the certificate.
     -> { ok: true, found: true, id, name, course, date }  or  { ok: true, found: false }

   No environment variables are needed: Netlify Blobs works inside any
   Netlify function of this site (the grobo-* functions use it the same way).
   ========================================================================== */

const crypto = require('crypto');
const { getStore, connectLambda } = require('@netlify/blobs');
const COURSES = require('../../scripts/courses_registry.json');

const TITLES = {};
COURSES.forEach(function (c) { TITLES[c.course_id] = c.title; });

// No 0/O, 1/I/L, so an ID read off a printout is easy to type.
const ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
const ID_RE = /^GX-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{8}$/;

function newId() {
  const bytes = crypto.randomBytes(8);
  let s = '';
  for (let i = 0; i < 8; i++) s += ALPHABET[bytes[i] % ALPHABET.length];
  return 'GX-' + s;
}

function json(status, body) {
  return {
    statusCode: status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
      'Access-Control-Allow-Origin': 'https://growxtech-it.us',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS'
    },
    body: JSON.stringify(body)
  };
}

function cleanName(v) {
  return String(v || '').replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 80);
}

exports.handler = async function (event) {
  // Lambda-style functions must hand Netlify's Blobs credentials to the
  // client first, or getStore() throws MissingBlobsEnvironmentError.
  try { connectLambda(event); } catch (e) {}
  if (event.httpMethod === 'OPTIONS') return json(204, {});
  const store = getStore('certificates');

  if (event.httpMethod === 'GET') {
    const id = String((event.queryStringParameters || {}).id || '').trim().toUpperCase();
    if (!ID_RE.test(id)) return json(200, { ok: true, found: false });
    const rec = await store.get(id, { type: 'json' }).catch(function () { return null; });
    if (!rec) return json(200, { ok: true, found: false });
    return json(200, { ok: true, found: true, id: rec.id, name: rec.name, course: rec.course, date: rec.date });
  }

  if (event.httpMethod !== 'POST') return json(405, { ok: false, error: 'method' });

  let p;
  try { p = JSON.parse(event.body || '{}'); } catch (e) { return json(400, { ok: false, error: 'bad-json' }); }
  if (p.company) return json(400, { ok: false, error: 'bad-request' }); // honeypot field filled by a bot

  const name = cleanName(p.name);
  const courseId = String(p.courseId || '').slice(0, 80);
  const course = TITLES[courseId];
  if (name.length < 2) return json(400, { ok: false, error: 'name' });
  if (!course) return json(400, { ok: false, error: 'course' });

  let id = newId();
  for (let tries = 0; tries < 3; tries++) {
    const clash = await store.get(id).catch(function () { return null; });
    if (!clash) break;
    id = newId();
  }
  const rec = { id: id, name: name, course: course, courseId: courseId, date: new Date().toISOString().slice(0, 10), issuedAt: Date.now() };
  await store.setJSON(id, rec);
  return json(200, { ok: true, id: rec.id, name: rec.name, course: rec.course, date: rec.date });
};
