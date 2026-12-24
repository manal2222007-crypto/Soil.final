const requestBuckets = new Map();
function rateAllowed(req) {
  const key = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'anonymous').split(',')[0].trim();
  const now = Date.now();
  const windowMs = 30 * 60 * 1000;
  const old = requestBuckets.get(key) || { start: now, count: 0 };
  if (now - old.start > windowMs) { old.start = now; old.count = 0; }
  old.count += 1;
  requestBuckets.set(key, old);
  return old.count <= 60;
}
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({error:'Method not allowed'});
  if (!rateAllowed(req)) return res.status(429).json({error:'وصلتي للحد المؤقت للطلبات. حاولي لاحقًا.'});
  const token=req.headers['x-vercel-oidc-token'];
  if(!token)return res.status(503).json({error:'خدمة صوت Gemini غير مفعلة على هذا النشر.'});
  const text=String(req.body?.text||'').trim();
  const voice=['Kore','Puck','Zephyr','Charon'].includes(req.body?.voice)?req.body.voice:'Kore';
  const instructions=String(req.body?.instructions||'Speak naturally in Egyptian Arabic, warm and explanatory.').slice(0,1000);
  if(!text)return res.status(400).json({error:'نص الشرح فارغ.'});
  if(text.length>5000)return res.status(413).json({error:'المقطع طويل جدًا؛ قسّمي الشرح إلى أجزاء أقصر.'});
  try {
    const upstream=await fetch('https://ai-gateway.vercel.sh/v4/ai/speech-model',{method:'POST',headers:{Authorization:`Bearer ${token}`,'ai-gateway-protocol-version':'0.0.1','ai-speech-model-specification-version':'4','ai-model-id':'google/gemini-3.8-flash-tts','Content-Type':'application/json'},body:JSON.stringify({text,voice,instructions,outputFormat:'wav'})});
    const data=await upstream.json();if(!upstream.ok||!data.audio){const detail=String(data.error?.message||data.error||data.message||'');if(/add a credit card|credit card/i.test(detail))return res.status(402).json({error:'لتشغيل Gemini على المبصمجتية، أضيفي وسيلة دفع/رصيد إلى Vercel AI Gateway أولًا.',billingUrl:'https://vercel.com/manal2222007-3490/~/ai-gateway?modal=add-credit-card'});return res.status(502).json({error:detail||'تعذر توليد الصوت من Gemini.'});}
    res.setHeader('Cache-Control','no-store');return res.status(200).json({audio:data.audio,format:'wav',voice,model:'google/gemini-3.8-flash-tts'});
  } catch(e){return res.status(502).json({error:e?.message||'حدث خطأ أثناء توليد الصوت.'})}
}