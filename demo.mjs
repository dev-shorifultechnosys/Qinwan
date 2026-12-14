import http from 'node:http';
import fs from 'node:fs';
import {randomBytes} from 'node:crypto';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const key=randomBytes(32).toString('hex'),sessions=new Map(),address='127.0.0.1:8765';
let seen=0;
const mime={webp:'image/webp',woff2:'font/woff2',pdf:'application/pdf',jpg:'image/jpeg',png:'image/png',svg:'image/svg+xml',ttf:'font/ttf',mp4:'video/mp4',webm:'video/webm',js:'text/javascript',html:'text/html; charset=utf-8',css:'text/css'};
http.createServer(async(req,res)=>{
 const send=(code,data)=>{res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data))};
 try{
 if(req.headers.host!==address)return send(403,{});
 if(req.method==='POST'){
 if(req.headers.origin!=='http://'+address||req.headers['content-type']!=='application/json')return send(403,{});
 let str='';req.setEncoding('utf8');for await(const chunk of req){str+=chunk;if(str.length>6000)return send(413,{})}
 const {token,message,secret}=JSON.parse(str),agent=req.url==='/agent'&&secret===key;
 if(agent)seen=Date.now();
 else if(req.url!=='/chat'||!/^[a-f0-9]{48}$/.test(token))return send(403,{});
 const live=Date.now()-seen<8000,history=sessions.get(token)||[];
 let sent=false;
 if(live&&typeof message==='string'&&message.trim()&&message.length<=900&&(agent?sessions.has(token):sessions.size<200)){
 history.push({agent,body:message.trim()});sessions.set(token,history);sent=true
 }
 return send(200,agent?Object.fromEntries(sessions):{history,live,sent})
 }
 const path=req.url.split('?')[0].slice(1)||'index.html';
 if(!/^((madinah|contact|qinwan|serenity|units|location|ownership)(-ar)?[.]html|(chapters|units|location|ownership)[.](js|css)|transition[.]js|pages[.]js|panorama[.]css|pages[.]css|index.html|ar.html|home.js|style.css|operator.html|Qinwan.pdf|media\/[\w.-]+\.(jpg|png|svg|ttf|webp|woff2|webm|mp4))$/.test(path))return send(404,{});
 const size=fs.statSync(path).size,range=req.headers.range?.match(/^bytes=(\d+)-(\d*)$/),start=range?+range[1]:0,end=range?.[2]?Math.min(size-1,+range[2]):size-1;
 if(start>end)return send(416,{});
 if(range)res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+size);
 res.writeHead(range?206:200,{'Accept-Ranges':'bytes','Content-Length':end-start+1,'Content-Type':mime[path.split('.').pop()]});
 fs.createReadStream(path,{start,end}).pipe(res)
 }catch{send(400,{})}
}).listen(8765,'127.0.0.1',()=>console.log('Home http://'+address+'/\nTeam http://'+address+'/operator.html#'+key))
