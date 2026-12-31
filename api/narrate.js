const requestBuckets = new Map();
function rateAllowed(req) {
  const key = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'anonymous').split(',')[0].trim();
  const now = Date.now();
  const windowMs = 30 * 60 * 1000;
  const old = requestBuckets.get(key) || { start: now, count: 0 };
  if (now - old.start > windowMs) { old.start = now; old.count = 0; }
  old.count += 1;
  requestBuckets.set(key, old);
  return old.count <= 15;
}
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({error:'Method not allowed'});
  if (!rateAllowed(req)) return res.status(429).json({error:'وصلتي للحد المؤقت للطلبات. حاولي لاحقًا.'});
  const token=req.headers['x-vercel-oidc-token'];
  if(!token)return res.status(503).json({error:'خدمة الشرح الذكي غير مفعلة على هذا النشر.'});
  const title=String(req.body?.title||'محاضرة الميكروبيولوجيا الزراعية').slice(0,180);
  const content=String(req.body?.content||'').trim().slice(0,11000);
  if(!content)return res.status(400).json({error:'محتوى المحاضرة فارغ.'});
  try {
    const upstream=await fetch('https://ai-gateway.vercel.sh/v1/chat/completions',{method:'POST',headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},body:JSON.stringify({model:'google/gemini-3.8-flash',temperature:0.35,max_tokens:2600,messages:[{role:'system',content:'أنتِ مُدرّسة ميكروبيولوجيا زراعية مصرية تشرحين لطالبة جامعية. حوّلي المحتوى العلمي إلى شرح شفهي باللهجة المصرية الطبيعية: ابدئي بتمهيد بسيط، اربطي الأفكار ببعضها، اشرحي لماذا وكيف، وضحي السبب والنتيجة، استخدمي مثالًا قصيرًا فقط عندما يدعمه المحتوى، ثم اختمي بخلاصة تثبّت الفكرة. لا تقرئي النقاط كقائمة ولا تكتفي بإعادة صياغة كل جملة حرفيًا. مهم جدًا: لا تحذفي أي تعريف أو علاقة أو رقم أو مصطلح علمي موجود في المادة، ولا تضيفي حقائق من خارجها. انطقي أسماء المركبات والاختصارات كما هي.'},{role:'user',content:`عنوان المحاضرة: ${title}\n\nالمادة العلمية المطلوب شرحها بالتفصيل:\n${content}`} ]})});
    const data=await upstream.json();if(!upstream.ok){const detail=String(data.error?.message||data.error||data.message||'');if(/add a credit card|credit card/i.test(detail))return res.status(402).json({error:'لتشغيل Gemini على منصة ميكرو، أضيفي وسيلة دفع/رصيد إلى Vercel AI Gateway أولًا.',billingUrl:'https://vercel.com/manal2222007-3490/~/ai-gateway?modal=add-credit-card'});return res.status(502).json({error:detail||'تعذر إعداد سيناريو الشرح.'});}
    const script=data.choices?.[0]?.message?.content;if(!script)return res.status(502).json({error:'لم يصل سيناريو الشرح.'});
    res.setHeader('Cache-Control','no-store');return res.status(200).json({script,model:'google/gemini-3.8-flash'});
  } catch(e){return res.status(502).json({error:e?.message||'حدث خطأ أثناء إعداد الشرح.'})}
}