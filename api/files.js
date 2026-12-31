import { list } from '@vercel/blob';
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='GET')return res.status(405).json({error:'GET only'});
 const token=process.env.BLOB_READ_WRITE_TOKEN;
 if(!token)return res.status(503).json({error:'Blob storage is not configured'});
 try{
  const items=[];let cursor;
  for(let i=0;i<5;i++){
   const page=await list({limit:1000,cursor,token});
   items.push(...page.blobs.filter(b=>b.pathname.startsWith('micro/')).map(b=>({pathname:b.pathname,url:b.url,size:b.size,uploadedAt:b.uploadedAt})));
   if(!page.hasMore||!page.cursor)break;cursor=page.cursor;
  }
  return res.status(200).json({ok:true,count:items.length,files:items});
 }catch(e){return res.status(500).json({error:String(e.message||e)})}
}