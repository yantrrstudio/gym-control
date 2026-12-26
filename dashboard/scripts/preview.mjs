// Local portfolio preview: entirely fictional/offline. No production CRM requests are made.
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const port=Number(process.env.PORT||3000);
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://localhost').pathname;
 if(req.method!=='GET'){res.writeHead(405);return res.end('Method not allowed')}
 if(path==='/api/config'){res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});return res.end(JSON.stringify({demo:true}))}
 if(path==='/api/crm'){res.writeHead(503,{'Content-Type':'application/json'});return res.end(JSON.stringify({error:'Local sample mode only; no production CRM connected.'}))}
 const file=path==='/'?'client/index.html':path==='/app.js'?'client/app.js':null;
 if(!file){res.writeHead(404);return res.end('Not found')}
 res.writeHead(200,{'Content-Type':path==='/'?'text/html; charset=utf-8':'application/javascript'});res.end(await readFile(file));
});
server.listen(port,'127.0.0.1',()=>console.log('Offline preview: http://127.0.0.1:'+port));
