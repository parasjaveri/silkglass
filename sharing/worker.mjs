// Store encrypted photo stories. Only the creator's browser generates the viewing key.
const origin = 'https://parasjaveri.github.io';
const headers = {
  'Access-Control-Allow-Origin':origin,
  'Access-Control-Allow-Methods':'GET,POST,DELETE,OPTIONS',
  'Access-Control-Allow-Headers':'Content-Type, X-Remove',
  'Access-Control-Expose-Headers':'X-Expires',
  'Cache-Control':'no-store',
  'Content-Type':'application/octet-stream',
  'X-Content-Type-Options':'nosniff'
};
const reply = (status, body=null, extra={}) => new Response(body,{status,headers:{...headers,...extra}});
const day = 86400000;
const digest = async value => {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(hash), x=>x.toString(16).padStart(2,'0')).join('');
};
export default {
  async fetch(req,env) {
    const path = new URL(req.url).pathname;
    if(req.method==='OPTIONS') return reply(204);
    if(req.method==='GET' && path==='/health') return reply(200,'Stories v1',{'Content-Type':'text/plain'});
    if(req.headers.get('Origin')!==origin) return reply(403);
    const now=Date.now();
    if(path==='/v1' && req.method==='POST'){
      if(req.headers.get('Content-Type')!=='application/octet-stream') return reply(415);
      const size=Number(req.headers.get('Content-Length'));
      if(!size || size>1800000 || size<100) return reply(413);
      const {success}=await env.CREATE_LIMIT.limit({key:req.headers.get('CF-Connecting-IP') || 'unknown'});
      if(!success) return reply(429);
      const body=await req.arrayBuffer();
      if(body.byteLength!==size) return reply(400);
      const today=Math.floor(now/day);
      const slot=await env.DB.prepare('INSERT INTO daily VALUES (?,1) ON CONFLICT(day) DO UPDATE SET total=total+1 WHERE total<30 RETURNING total').bind(today).first();
      if(!slot) return reply(429);
      const id=crypto.randomUUID(), remove=crypto.randomUUID(), expires=now+7*day;
      await env.DB.prepare('INSERT INTO stories VALUES (?,?,?,?)').bind(id,expires,await digest(remove),body).run();
      return reply(201,JSON.stringify({id,remove,expires}),{'Content-Type':'application/json'});
    }
    const id=path.match(/^\/v1\/([a-f0-9-]{36})$/)?.[1];
    if(!id) return reply(404);
    if(req.method==='GET'){
      const row=await env.DB.prepare('SELECT expires,content FROM stories WHERE id=? AND expires>?').bind(id,now).first();
      return row?reply(200,new Uint8Array(row.content),{'X-Expires':String(row.expires)}):reply(404);
    }
    if(req.method==='DELETE'){
      const result=await env.DB.prepare('DELETE FROM stories WHERE id=? AND digest=?')
        .bind(id,await digest(req.headers.get('X-Remove') || '')).run();
      return reply(result.meta.changes ? 204 : 404);
    }
    return reply(405);
  },
  async scheduled(event,env){
    const now=Date.now();
    await env.DB.batch([
      env.DB.prepare('DELETE FROM stories WHERE expires<=?').bind(now),
      env.DB.prepare('DELETE FROM daily WHERE day<?').bind(Math.floor(now/day))
    ]);
  }
};
