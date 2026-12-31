// SNAFU first-look list. POST { email } → stored in Vercel Blob.
// Blob files are readable by anyone who knows their address, so the list lives at an address
// made from a server secret, never one written in this repo. If LOOKS_EDITOR_SESSION_SECRET
// ever changes, export the list from the Desk first: the address changes with it.
// The Desk password can read the list: GET /api/subscribe (signed-in Desk cookie only).
const crypto = require('crypto');

const OLD_PATH = 'snafu/subscribers.json'; // the old, guessable address. Emptied by load() below.
function listPath() {
  const secret = process.env.LOOKS_EDITOR_SESSION_SECRET || process.env.BLOB_READ_WRITE_TOKEN;
  return 'snafu/list-' + crypto.createHmac('sha256', secret).update('subscribers').digest('hex').slice(0, 40) + '.json';
}
const COOKIE = 'snafu_looks_desk';

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}
function storeId() { return String(process.env.BLOB_READ_WRITE_TOKEN || '').split('_')[3] || ''; }
function readJson(req) {
  return new Promise((resolve, reject) => {
    let b = '';
    req.on('data', c => { b += c; if (b.length > 2000) { reject(new Error('Too large.')); req.destroy(); } });
    req.on('end', () => { try { resolve(JSON.parse(b || '{}')); } catch { reject(new Error('Invalid request.')); } });
    req.on('error', reject);
  });
}
function isEditor(req) {
  const m = String(req.headers.cookie || '').match(/(?:^|;\s*)snafu_looks_desk=([^;]+)/);
  const [expires, sig] = (m ? decodeURIComponent(m[1]) : '').split('.');
  if (!expires || !sig || !process.env.LOOKS_EDITOR_SESSION_SECRET || Number(expires) < Date.now()) return false;
  const expected = crypto.createHmac('sha256', process.env.LOOKS_EDITOR_SESSION_SECRET).update(expires).digest('base64url');
  return sig.length === expected.length && crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
}
async function readList(path) {
  const r = await fetch('https://' + storeId() + '.public.blob.vercel-storage.com/' + path + '?v=' + Date.now(), { cache: 'no-store' });
  if (r.status === 404) return [];
  if (!r.ok) throw new Error('Try again in a minute.'); // never treat an outage as an empty list
  const d = await r.json();
  return Array.isArray(d.subscribers) ? d.subscribers : [];
}
async function writeList(path, list) {
  const r = await fetch('https://vercel.com/api/blob?pathname=' + encodeURIComponent(path), {
    method: 'PUT',
    headers: {
      authorization: 'Bearer ' + process.env.BLOB_READ_WRITE_TOKEN,
      'x-vercel-blob-store-id': storeId(),
      'x-api-version': '12',
      'x-api-blob-request-id': crypto.randomUUID(),
      'x-api-blob-request-attempt': '0',
      'content-type': 'application/json',
      'x-content-type': 'application/json',
      'x-add-random-suffix': '0',
      'x-allow-overwrite': '1',
      'x-cache-control-max-age': '0',
    },
    body: JSON.stringify({ subscribers: list }),
  });
  if (!r.ok) throw new Error('Could not save.');
}
async function load() {
  const [list, old] = await Promise.all([readList(listPath()), readList(OLD_PATH)]);
  if (!old.length) return list;
  const merged = old.concat(list.filter(s => !old.some(o => o.email === s.email)));
  await save(merged);              // copy first,
  await writeList(OLD_PATH, []);   // then empty the old address
  return merged;
}
function save(list) { return writeList(listPath(), list); }

module.exports = async (req, res) => {
  try {
    if (!process.env.BLOB_READ_WRITE_TOKEN) return send(res, 503, { message: 'Sign-ups open soon.' });
    if (req.method === 'GET') {
      const list = await load(); // runs before the sign-in check so any visit finishes the move off the old address
      if (!isEditor(req)) return send(res, 401, { message: 'Sign in to the Desk first.' });
      return send(res, 200, { count: list.length, subscribers: list });
    }
    if (req.method !== 'POST') return send(res, 405, { message: 'Method not allowed.' });
    const body = await readJson(req);
    if (body.website) return send(res, 200, { ok: true }); // honeypot: bots fill hidden fields
    const email = String(body.email || '').trim().toLowerCase().slice(0, 200);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return send(res, 400, { message: 'That email doesn’t look right.' });
    const list = await load();
    if (!list.some(s => s.email === email)) {
      list.push({ email, at: new Date().toISOString(), from: String(body.from || '').slice(0, 80) });
      await save(list);
    }
    return send(res, 200, { ok: true });
  } catch (e) {
    return send(res, 500, { message: 'Something went wrong. Try again.' });
  }
};
