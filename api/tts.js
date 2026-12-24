const buckets = new Map();
function allowed(req) {
  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'anonymous').split(',')[0].trim();
  const now = Date.now();
  const row = buckets.get(ip) || { start: now, count: 0 };
  if (now - row.start > 30 * 60 * 1000) { row.start = now; row.count = 0; }
  row.count += 1; buckets.set(ip, row);
  return row.count <= 60;
}
function splitText(value, max = 170) {
  const text = String(value || '').replace(/\\s+/g, ' ').trim();
  const out = [];
  let part = '';
  for (const sentence of text.split(/(?<=[.!؟،؛])\\s+/)) {
    if ((part + ' ' + sentence).trim().length <= max) part = (part + ' ' + sentence).trim();
    else {
      if (part) out.push(part);
      if (sentence.length <= max) part = sentence;
      else {
        for (let i = 0; i < sentence.length; i += max) out.push(sentence.slice(i, i + max));
        part = '';
      }
    }
  }
  if (part) out.push(part);
  return out.filter(Boolean);
}
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (!allowed(req)) return res.status(429).json({ error: 'تم الوصول للحد المؤقت للصوت. حاولي بعد قليل.' });
  const text = String(req.body?.text || '').trim().slice(0, 9000);
  if (!text) return res.status(400).json({ error: 'نص الشرح فارغ.' });
  try {
    const chunks = splitText(text);
    const pieces = [];
    for (const chunk of chunks) {
      const url = new URL('https://translate.google.com/translate_tts');
      url.searchParams.set('ie', 'UTF-8');
      url.searchParams.set('client', 'tw-ob');
      url.searchParams.set('tl', 'ar');
      url.searchParams.set('ttsspeed', '1');
      url.searchParams.set('q', chunk);
      const response = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; Mobasmagtya/1.0)' } });
      if (!response.ok) throw new Error('خدمة الصوت المجانية لم تستجب الآن. حاولي مرة أخرى.');
      pieces.push(Buffer.from(await response.arrayBuffer()));
    }
    const audio = Buffer.concat(pieces);
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Content-Length', String(audio.length));
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Disposition', 'inline; filename="lecture.mp3"');
    return res.status(200).send(audio);
  } catch (error) {
    return res.status(502).json({ error: error?.message || 'تعذر توليد الصوت الآن.' });
  }
}
