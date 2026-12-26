// Portable, inspectable version: fail closed until owner authentication and upstream are configured.
const TABS=['members','payments','plans','outbox','reports','errors'];
const safeHeaders={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY'};
const json=(obj,status=200,extra={})=>new Response(JSON.stringify(obj),{status,headers:{...safeHeaders,...extra,'Content-Type':'application/json; charset=utf-8'}});
const safeURL=(value)=>{try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password?u.href:''}catch{return ''}};
const challenge=()=>json({error:'Owner sign-in required.'},401,{'WWW-Authenticate':'Basic realm="Gym Control", charset="UTF-8"'});
const encoder=new TextEncoder();
async function equalDigest(left,right){
  const [a,b]=await Promise.all([crypto.subtle.digest('SHA-256',encoder.encode(left)),crypto.subtle.digest('SHA-256',encoder.encode(right))]);
  const aa=new Uint8Array(a),bb=new Uint8Array(b);let diff=0;
  for(let i=0;i<aa.length;i++)diff|=aa[i]^bb[i];return diff===0;
}
export default {async fetch(request,env={}){
  const u=new URL(request.url),path=u.pathname;
  if(u.protocol!=='https:')return json({error:'HTTPS required.'},403);
  if(typeof env.GYM_OWNER_USERNAME!=='string'||!env.GYM_OWNER_USERNAME||env.GYM_OWNER_USERNAME.includes(':')||
     typeof env.GYM_OWNER_PASSWORD!=='string'||env.GYM_OWNER_PASSWORD.length<20)return json({error:'Owner authentication is not configured.'},503);
  const auth=request.headers.get('Authorization')||'';
  if(!auth.startsWith('Basic ')||auth.length>4096)return challenge();
  let decoded;try{decoded=new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(auth.slice(6)),c=>c.charCodeAt(0)))}catch{return challenge()}
  if(!await equalDigest(decoded,env.GYM_OWNER_USERNAME+':'+env.GYM_OWNER_PASSWORD))return challenge();
  if(request.method!=='GET')return json({error:'Method not allowed.'},405);
  if(path==='/api/config')return json({workbook:safeURL(env.GYM_CRM_WORKBOOK_URL),register:safeURL(env.GYM_STAFF_FORM_URL),demo:false});
  if(path==='/api/crm'){
    const target=safeURL(env.GYM_N8N_READ_URL);
    if(!target||typeof env.GYM_DASHBOARD_KEY!=='string'||env.GYM_DASHBOARD_KEY.length<20)return json({error:'Dashboard upstream is not configured.'},503);
    try{
      const upstream=await fetch(target,{method:'GET',headers:{'X-Gym-Dashboard-Key':env.GYM_DASHBOARD_KEY,'Accept':'application/json'},redirect:'error',signal:AbortSignal.timeout(35000)});
      if(!upstream.ok)return json({error:'The protected n8n read endpoint is unavailable.'},502);
      const payload=await upstream.json();
      if(!payload||!TABS.every(k=>Array.isArray(payload[k])))return json({error:'n8n returned incomplete CRM data.'},502);
      return json({updated_at:payload.updated_at||new Date().toISOString(),...Object.fromEntries(TABS.map(k=>[k,payload[k]]))});
    }catch{return json({error:'Could not reach the protected n8n read endpoint.'},502)}
  }
  if(path==='/'||path==='/index.html')return new Response(HTML,{headers:{...safeHeaders,'Content-Type':'text/html; charset=utf-8'}});
  if(path==='/app.js')return new Response(APP,{headers:{...safeHeaders,'Content-Type':'application/javascript; charset=utf-8'}});
  return json({error:'Not found'},404);
}};
