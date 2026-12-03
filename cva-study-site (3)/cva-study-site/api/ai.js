// Vercel Serverless Function: proxies requests to the Anthropic API so the key stays on the server.
module.exports = async (req, res) => {
  if (req.method === 'GET') return res.status(200).json({ ok: true, configured: !!process.env.ANTHROPIC_API_KEY });
  if (req.method !== 'POST') return res.status(405).json({ error: 'method_not_allowed' });
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return res.status(500).json({ error: 'missing_ANTHROPIC_API_KEY' });
  const { prompt, image } = req.body || {};
  if (typeof prompt !== 'string' || !prompt.trim() || prompt.length > 20000) return res.status(400).json({ error: 'bad_prompt' });
  const content = [];
  if (typeof image === 'string' && image) {
    const m = image.match(/^data:(image\/(?:jpeg|png|webp|gif));base64,(.+)$/);
    if (!m || m[2].length > 6_000_000) return res.status(400).json({ error: 'bad_image' });
    content.push({ type: 'image', source: { type: 'base64', media_type: m[1], data: m[2] } });
  }
  content.push({ type: 'text', text: prompt });
  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5', max_tokens: 4000, messages: [{ role: 'user', content }] }),
    });
    const j = await r.json();
    if (!r.ok) return res.status(502).json({ error: 'upstream', detail: j.error && j.error.message });
    res.status(200).json({ text: (j.content || []).filter(b => b.type === 'text').map(b => b.text).join('\n') });
  } catch (e) {
    res.status(502).json({ error: 'fetch_failed' });
  }
};
