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
  const hasImage = typeof image === 'string' && image.length > 0;
  if (hasImage) {
    const match = image.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,([\s\S]+)$/);
    if (!match || match[2].length > 8000000) return res.status(400).json({ error: 'bad_image' });
    parts.push({ inline_data: { mime_type: match[1], data: match[2] } });
  }
  parts.push({ text: prompt });

  // Use structured output only for image-to-timetable extraction.
  // Tutor and other learning prompts must receive ordinary natural-language responses.
  const generationConfig = hasImage
    ? {
        temperature: 0.1,
        maxOutputTokens: 4096,
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            properties: {
              d: { type: 'INTEGER' }, p: { type: 'INTEGER' },
              s: { type: 'STRING' }, r: { type: 'STRING' }
            },
            required: ['d', 'p', 's', 'r']
          }
        }
      }
    : { temperature: 0.3, maxOutputTokens: 2048 };

  // Low-latency model first for text; stronger multimodal model first for images.
  // Move to the next model immediately on temporary capacity/rate-limit errors.
  const models = hasImage
    ? ['gemini-3.8-flash', 'gemini-3.7-flash', 'gemini-3.5-flash-lite']
    : ['gemini-3.5-flash-lite', 'gemini-3.8-flash', 'gemini-3.7-flash'];
  let lastStatus = 502;
  let lastDetail = 'Gemini API request failed';
  for (const model of models) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 18000);
      let upstream;
      try {
        upstream = await fetch(
          'https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent',
          {
            method: 'POST',
            headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
            body: JSON.stringify({ contents: [{ role: 'user', parts }], generationConfig }),
            signal: controller.signal
          }
        );
      } finally {
        clearTimeout(timer);
      }
      const payload = await upstream.json().catch(() => ({}));
      if (upstream.ok) {
        const output = payload.candidates?.[0]?.content?.parts?.map(part => part.text || '').join('\\n').trim() || '';
        if (output) return res.status(200).json({ text: output, model });
        lastStatus = 502;
        lastDetail = 'Gemini returned an empty response';
        continue;
      }
      lastStatus = upstream.status;
      lastDetail = payload.error?.message || 'Gemini API request failed';
      if (![408, 429, 500, 502, 503, 504].includes(upstream.status)) {
        return res.status(502).json({ error: 'gemini_upstream_error', detail: lastDetail, upstream_status: upstream.status });
      }
    } catch (error) {
      lastStatus = error.name === 'AbortError' ? 504 : 502;
      lastDetail = error.name === 'AbortError' ? 'AI model timed out after 18 seconds' : (error.message || 'Network error');
    }
  }
  return res.status(503).json({
    error: 'ai_temporarily_unavailable',
    detail: 'Hệ thống đã tự chuyển qua các mô hình dự phòng nhưng chưa nhận được phản hồi. Vui lòng thử lại sau ít phút.',
    upstream_status: lastStatus,
    upstream_detail: lastDetail
  });
};
