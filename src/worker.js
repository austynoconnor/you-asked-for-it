// Votes for the main page. No accounts: one vote per project per browser,
// and at most a handful per project from one network.
import projects from '../site/projects.json';

const PER_NETWORK = 5;
const ids = new Set(projects.map(p => p.id));
const json = (body, status = 200, headers = {}) =>
  Response.json(body, { status, headers: { 'cache-control': 'no-store', ...headers } });

const voterOf = request => /(?:^|;\s*)voter=([0-9a-f-]{36})(?:;|$)/.exec(request.headers.get('cookie') || '')?.[1];

async function networkOf(request, env) {
  const salt = await env.DB.prepare("SELECT value FROM settings WHERE name = 'salt'").first('value');
  let ip = request.headers.get('cf-connecting-ip') || 'local';
  if (ip.includes(':')) ip = ip.split(':').slice(0, 4).join(':'); // one IPv6 home is one /64
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + ip));
  return [...new Uint8Array(hash)].map(b => b.toString(16).padStart(2, '0')).join('');
}

async function tally(env, voter) {
  const [all, own] = await env.DB.batch([
    env.DB.prepare('SELECT project, COUNT(*) AS n FROM votes GROUP BY project'),
    env.DB.prepare('SELECT project FROM votes WHERE voter = ?').bind(voter || '')
  ]);
  return { counts: Object.fromEntries(all.results.map(r => [r.project, r.n])), mine: own.results.map(r => r.project) };
}

async function vote(request, env, url) {
  if (request.headers.get('origin') !== url.origin) return json({ error: 'Vote from the main page.' }, 403);
  const body = await request.json().catch(() => null);
  if (!body || !ids.has(body.id) || typeof body.on !== 'boolean') return json({ error: 'Unknown project.' }, 400);

  const known = voterOf(request), voter = known || crypto.randomUUID();
  if (body.on) {
    const network = await networkOf(request, env);
    await env.DB.prepare(
      `INSERT OR IGNORE INTO votes (project, voter, network)
       SELECT ?1, ?2, ?3 WHERE (SELECT COUNT(*) FROM votes WHERE project = ?1 AND network = ?3) < ?4`
    ).bind(body.id, voter, network, PER_NETWORK).run();
  } else {
    await env.DB.prepare('DELETE FROM votes WHERE project = ? AND voter = ?').bind(body.id, voter).run();
  }
  const result = await tally(env, voter);
  if (body.on && !result.mine.includes(body.id)) return json({ ...result, error: 'Your network has used all its votes for this one.' }, 429);
  const secure = url.protocol === 'https:' ? '; Secure' : '';
  return json(result, 200, known ? {} : { 'set-cookie': `voter=${voter}; Path=/; Max-Age=31536000; HttpOnly; SameSite=Lax${secure}` });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    try {
      if (url.pathname === '/api/votes' && request.method === 'GET') return json(await tally(env, voterOf(request)));
      if (url.pathname === '/api/vote' && request.method === 'POST') return await vote(request, env, url);
    } catch (e) {
      console.error(e);
      return json({ error: 'Voting is not available right now.' }, 500);
    }
    return url.pathname.startsWith('/api/') ? json({ error: 'Not found.' }, 404) : env.ASSETS.fetch(request);
  }
};
