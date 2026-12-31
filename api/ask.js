const requestBuckets = new Map();
function rateAllowed(req) {
  const key = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'anonymous').split(',')[0].trim();
  const now = Date.now();
  const windowMs = 30 * 60 * 1000;
  const old = requestBuckets.get(key) || { start: now, count: 0 };
  if (now - old.start > windowMs) { old.start = now; old.count = 0; }
  old.count += 1;
  requestBuckets.set(key, old);
  return old.count <= 30;
}
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({error:'Method not allowed'});
  if (!rateAllowed(req)) return res.status(429).json({error:'وصلتي للحد المؤقت للطلبات. حاولي لاحقًا.'});
  const token=req.headers['x-vercel-oidc-token'];
  if(!token)return res.status(503).json({error:'خدمة الذكاء الاصطناعي غير مفعلة على هذا النشر بعد.'});
  const question=String(req.body?.question||'').trim();
  const context=String(req.body?.context||'').slice(0,42000);
  if(!question)return res.status(400).json({error:'اكتبي السؤال أولًا.'});
  if(!context)return res.status(400).json({error:'لم يصل محتوى من المنهج.'});
  try {
    const upstream=await fetch('https://ai-gateway.vercel.sh/v1/chat/completions',{method:'POST',headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},body:JSON.stringify({model:'google/gemini-3.8-flash',temperature:0.2,max_tokens:1600,messages:[{role:'system',content:'أنتِ مدرسّة جامعية مصرية متخصصة في الميكروبيولوجيا الزراعية. أجيبي باللهجة المصرية الواضحة مع الاحتفاظ بالمصطلحات العلمية. اعتمدي فقط على سياق المنهج المرفق، واشرحي السبب والعلاقات لا تنقلي الفقرة حرفيًا. عند وجود رقم أو تعريف من المرجع انقليه كما ورد. لا تخترعي قيمًا أو معلومات؛ إذا كانت الإجابة غير موجودة في السياق قولي إن النص المتاح لا يكفي واطلبي رقم المحاضرة أو الصفحة. اذكري المصدر ورقم الصفحة عندما يظهر في المقتطف.'},{role:'user',content:`سؤال الطالبة: ${question}\n\nمحتوى المنهج والمراجع:\n${context}`} ]})});
    const data=await upstream.json();if(!upstream.ok){const detail=String(data.error?.message||data.error||data.message||'');if(/add a credit card|credit card/i.test(detail))return res.status(402).json({error:'لتشغيل Gemini على منصة ميكرو، أضيفي وسيلة دفع/رصيد إلى Vercel AI Gateway أولًا.',billingUrl:'https://vercel.com/manal2222007-3490/~/ai-gateway?modal=add-credit-card'});return res.status(502).json({error:detail||'تعذر الوصول إلى Gemini.'});}
    const answer=data.choices?.[0]?.message?.content;if(!answer)return res.status(502).json({error:'لم يصل نص إجابة من النموذج.'});
    res.setHeader('Cache-Control','no-store');return res.status(200).json({answer,model:'google/gemini-3.8-flash'});
  } catch(e){return res.status(502).json({error:e?.message||'حدث خطأ أثناء إعداد الإجابة.'})}
}