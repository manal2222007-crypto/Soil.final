export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('Pragma', 'no-cache');
  if (req.method !== 'POST') return res.status(405).json({ error: 'استخدمي POST.' });

  const base = String(process.env.SUPABASE_URL || '').replace(/\/$/, '');
  const publishableKey = String(process.env.SUPABASE_PUBLISHABLE_KEY || '');
  if (!base || !publishableKey) return res.status(503).json({ error: 'اتصال قاعدة البيانات غير مضبوط على الخادم.' });

  try {
    const forwardedFor = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
    const headers = { 'Content-Type': 'application/json', apikey: publishableKey };
    if (forwardedFor) headers['x-forwarded-for'] = forwardedFor;
    const upstream = await fetch(base + '/functions/v1/social-api', {
      method: 'POST',
      headers,
      body: JSON.stringify(req.body && typeof req.body === 'object' ? req.body : {})
    });
    const raw = await upstream.text();
    let payload;
    try { payload = JSON.parse(raw); }
    catch { payload = { error: 'استجابة غير مفهومة من خدمة الأصدقاء.' }; }
    return res.status(upstream.status).json(payload);
  } catch (error) {
    console.error('[social-proxy]', error?.name || 'Error', String(error?.message || error));
    return res.status(503).json({ error: 'تعذر الاتصال بخدمة الأصدقاء حاليًا. حاولي مرة أخرى.' });
  }
}
