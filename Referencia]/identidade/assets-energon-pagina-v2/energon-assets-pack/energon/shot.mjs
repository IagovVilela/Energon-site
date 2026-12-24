import { spawn } from 'node:child_process';
import fs from 'node:fs';
const PORT = 9333;
const OUT = '/workspace/energon-assets/servicos/';
const shots = [
 ['barbernegon-desktop.png','https://barbernegon.app',1280,800,false],
 ['barbernegon-mobile.png','https://barbernegon.app',390,844,true],
 ['aprendaaqui-desktop.png','https://aprendaaqui.up.railway.app',1280,800,false],
 ['gestor-consulta-desktop.png','https://frontend-production-a3af.up.railway.app',1280,800,false],
 ['reviewweb-desktop.png','https://www.avalieganhe.app',1280,800,false],
 ['reviewweb-mobile.png','https://www.avalieganhe.app',390,844,true],
 ['portfolio-desktop.png','https://portfolio-iago.vercel.app',1280,800,false],
 ['gringotell-desktop.png','https://gringotell-web-production.up.railway.app',1280,800,false],
];
const chrome = spawn('google-chrome', ['--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check',`--remote-debugging-port=${PORT}`,'--user-data-dir=/tmp/energon-shot-profile','--hide-scrollbars','--window-size=1280,800','about:blank'], {stdio:'ignore'});
const sleep = ms => new Promise(r=>setTimeout(r,ms));
let targets;
for (let i=0;i<40;i++){ try { targets = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json(); break; } catch { await sleep(250);} }
const page = targets.find(t=>t.type==='page');
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise(r=>ws.onopen=r);
let id=0; const pending=new Map(); const events=[];
ws.onmessage = e => { const m=JSON.parse(e.data); if(m.id&&pending.has(m.id)){pending.get(m.id)(m);pending.delete(m.id);} else if(m.method) events.push(m.method); };
const send=(method,params={})=>new Promise(r=>{const i=++id;pending.set(i,r);ws.send(JSON.stringify({id:i,method,params}));});
await send('Page.enable'); await send('Runtime.enable');
const report=[];
for (const [name,url,w,h,mobile] of shots){
  await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:2,mobile});
  if(mobile) await send('Emulation.setUserAgentOverride',{userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'});
  else await send('Emulation.setUserAgentOverride',{userAgent:'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36'});
  events.length=0;
  const nav = await send('Page.navigate',{url});
  const t0=Date.now();
  while(!events.includes('Page.loadEventFired') && Date.now()-t0<30000) await sleep(200);
  const loaded = events.includes('Page.loadEventFired');
  await sleep(4000);
  await send('Runtime.evaluate',{expression:`(()=>{const s=document.createElement('style');s.textContent='::-webkit-scrollbar{display:none!important;width:0!important}html{scrollbar-width:none!important}';document.head.appendChild(s);window.scrollTo(0,0);})()`});
  await sleep(300);
  const info = await send('Runtime.evaluate',{expression:`JSON.stringify({title:document.title,url:location.href,text:(document.body&&document.body.innerText||'').trim().length,imgs:document.images.length,vw:innerWidth,vh:innerHeight})`,returnByValue:true});
  const shot = await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
  if(shot.result?.data) fs.writeFileSync(OUT+name, Buffer.from(shot.result.data,'base64'));
  report.push({name,loaded,navErr:nav.result?.errorText||null,info:info.result?.result?.value});
}
console.log(JSON.stringify(report,null,1));
ws.close(); chrome.kill();
