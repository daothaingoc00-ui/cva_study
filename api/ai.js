module.exports = async (req, res) => {
  const key = (process.env.GEMINI_API_KEY || '').trim().replace(/^["']|["']$/g, '');
  if (req.method === 'GET') return res.status(200).json({ ok: true, configured: Boolean(key), provider: 'gemini' });
  if (req.method !== 'POST') { res.setHeader('Allow', 'GET, POST'); return res.status(405).json({ error: 'method_not_allowed' }); }
  if (!key) return res.status(503).json({ error: 'missing_GEMINI_API_KEY' });
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = {}; } }
  const { prompt, image } = body || {};
  if (typeof prompt !== 'string' || !prompt.trim() || prompt.length > 20000) return res.status(400).json({ error: 'bad_prompt' });
  const parts = [];
  if (typeof image === 'string' && image) {
    const match = image.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,([\s\S]+)$/);
    if (!match || match[2].length > 8000000) return res.status(400).json({ error: 'bad_image' });
    parts.push({ inline_data: { mime_type: match[1], data: match[2] } });
  }
  parts.push({ text: prompt });
  try {
    const endpoint = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent';
    const upstream = await fetch(endpoint, { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify({ contents: [{ role: 'user', parts }], generationConfig: { temperature: 0.1, maxOutputTokens: 4096, responseMimeType: 'application/json', responseSchema: { type: 'ARRAY', items: { type: 'OBJECT', properties: { d: { type: 'INTEGER' }, p: { type: 'INTEGER' }, s: { type: 'STRING' }, r: { type: 'STRING' } }, required: ['d','p','s','r'] } } } }) });
    const payload = await upstream.json().catch(() => ({}));
    if (!upstream.ok) return res.status(502).json({ error: 'gemini_upstream_error', detail: payload.error?.message || 'Gemini API request failed', upstream_status: upstream.status });
    const text = payload.candidates?.[0]?.content?.parts?.map(part => part.text || '').join('\n').trim() || '';
    if (!text) return res.status(502).json({ error: 'empty_ai_response', detail: 'Gemini không trả về nội dung.' });
    return res.status(200).json({ text });
  } catch (error) {
    return res.status(502).json({ error: 'fetch_failed', detail: error.message || 'Network error' });
  }
};
