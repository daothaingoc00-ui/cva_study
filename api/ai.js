export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'method_not_allowed' });

  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(500).json({ error: 'missing_GEMINI_API_KEY' });

  const { prompt, image } = req.body || {};
  if (typeof prompt !== 'string' || !prompt.trim() || prompt.length > 20000) {
    return res.status(400).json({ error: 'bad_prompt' });
  }

  const parts = [];
  if (typeof image === 'string' && image) {
    const m = image.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
    if (!m || m[2].length > 8_000_000) return res.status(400).json({ error: 'bad_image' });
    parts.push({ inline_data: { mime_type: m[1], data: m[2] } });
  }
  parts.push({ text: prompt });

  try {
    const url = `https://googleapis.com{key}`;
    const r = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts }] })
    });
    const j = await r.json();
    if (!r.ok) {
      return res.status(502).json({ error: 'upstream', detail: j.error && j.error.message });
    }
    const text = j.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('\n') || '';
    res.status(200).json({ text });
  } catch (e) {
    res.status(502).json({ error: 'fetch_failed' });
  }
}
