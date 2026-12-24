import { spawn } from 'node:child_process';
const PORT=9334;
const chrome=spawn('google-chrome',['--headless=new','--disable-gpu',`--remote-debugging-port=${PORT}`,'--user-data-dir=/tmp/energon-probe-profile','about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let t; for(let i=0;i<40;i++){try{t=await (await fetch(`http://127.0.0.1:${PORT}/json`)).json();break;}catch{await sleep(250);}}
const ws=new WebSocket(t.find(x=>x.type==='page').webSocketDebuggerUrl); await new Promise(r=>ws.onopen=r);
let id=0;const p=new Map(); ws.onmessage=e=>{const m=JSON.parse(e.data); if(m.id&&p.has(m.id)){p.get(m.id)(m);p.delete(m.id);}};
const send=(method,params={})=>new Promise(r=>{const i=++id;p.set(i,r);ws.send(JSON.stringify({id:i,method,params}));});
await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride',{width:1280,height:800,deviceScaleFactor:2,mobile:false});
for (const url of ['https://gringotell-web-production.up.railway.app/','https://frontend-production-a3af.up.railway.app/']) {
await send('Page.navigate',{url}); await sleep(9000);
const r=await send('Runtime.evaluate',{returnByValue:true,expression:`JSON.stringify([...document.querySelectorAll('span,div')].filter(e=>/Pilot/.test(e.textContent)&&e.children.length<2).map(e=>{const c=getComputedStyle(e);return {tag:e.tagName,cls:e.className,text:e.textContent,color:c.color,bg:c.backgroundColor,op:c.opacity,vis:c.visibility}}).concat([{bodyText:document.body.innerText.slice(0,600)}]))`});
console.log(url, r.result?.result?.value);
}
ws.close();chrome.kill();
