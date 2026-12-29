// Глобальный счётчик чоканий (Vercel Serverless Function + Upstash Redis REST)
const KEY = 'otschet2027_cheers';

module.exports = async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'GET' && req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const url = process.env.KV_REST_API_URL;
  const token = process.env.KV_REST_API_TOKEN;
  if (!url || !token) return res.status(500).json({ error: 'Storage is not configured' });

  try {
    const command = req.method === 'POST' ? 'incr' : 'get';
    const reply = await fetch(`${url.replace(/\/$/, '')}/${command}/${KEY}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(5000)
    });
    if (!reply.ok) throw new Error('Redis HTTP ' + reply.status);

    const data = await reply.json();
    if (data.error) throw new Error('Redis command failed');

    const count = data.result === null ? 0 : Number(data.result);
    if (!Number.isFinite(count)) throw new Error('Bad counter value');

    return res.status(200).json({ count });
  } catch (err) {
    console.error('cheers:', err.message);
    return res.status(502).json({ error: 'Storage unavailable' });
  }
};
