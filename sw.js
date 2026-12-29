const CACHE = 'stella-capi-v16';
const ASSETS = ['./','./index.html','./styles.css','./rewards.css','./catalog-mvp.css','./mvp-a.css','./mvp-find.css','./mvp-clean.css','./mvp-b.css','./polish-ui.css','./polish-motion.css','./polish-core-modes.css','./polish-find-care.css','./polish-v3-modes.css','./polish-b-modes.css','./character-frames.css','./world-friends.css','./rig-engine.css','./rig-integration.css','./scene-director.css','./worlds.js','./catalog-mvp.js','./activities-v3.js','./activities-mvp-a.js','./activities-mvp-find.js','./activities-mvp-clean.js','./activities-mvp-b.js','./audio-polish.js','./narration.js','./rig-engine.js','./rig-mascots.js','./rig-friends.js','./interaction-polish.js','./world-friends.js','./scene-director.js','./scene-core.js','./scene-v3.js','./scene-abc.js','./scene-b.js','./game.js','./story-art.js','./story-words.js','./story-book.js','./story-book.css','./landscape.js','./gesture-guide.js','./immersion.css','./manifest.webmanifest','./assets/icon-192.png','./assets/icon-512.png','./assets/atlas1.png','./assets/atlas2.png','./assets/atlas3.png','./assets/atlas4.png','./assets/atlas5.png','./assets/atlas6.png','./assets/atlas7.png','./assets/mascot-poses.png','./assets/stella-frames.png','./assets/capi-frames.png','./assets/friends-1.png','./assets/friends-2.png','./assets/stella-rig.png','./assets/capi-rig.png','./assets/friends-rig-1.png','./assets/friends-rig-2.png','./assets/mascot.png',...['good','gentle','pop','finish','tap','place','bubble','slide','rain','waves','wind','shaker','drum','bird','bell','piano','flute','xylophone'].map(kind=>`./assets/audio/${kind}.wav`),...Array.from({length:8},(_,i)=>[ `./assets/world-${i+1}-1.png`, `./assets/world-${i+1}-2.png` ]).flat()];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('stella-capi-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
// Safari probes media files with byte ranges. A cached full response alone
// cannot reliably satisfy those requests, so slice the cached offline WAV.
async function audioRange(r,hit){
  const bytes=await hit.arrayBuffer(), size=bytes.byteLength;
  const match=/^bytes=(\d*)-(\d*)$/.exec(r.headers.get('Range')||'');
  const headers=new Headers({'Accept-Ranges':'bytes','Content-Type':'audio/wav'});
  const invalid=()=>{headers.set('Content-Range',`bytes */${size}`);return new Response(null,{status:416,headers});};
  if(!match||(!match[1]&&!match[2])||!size)return invalid();
  const start=match[1]?Number(match[1]):Math.max(0,size-Number(match[2]));
  const end=match[1]&&match[2]?Math.min(size-1,Number(match[2])):size-1;
  if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||start>=size||end<start)return invalid();
  headers.set('Content-Range',`bytes ${start}-${end}/${size}`);
  headers.set('Content-Length',String(end-start+1));
  return new Response(bytes.slice(start,end+1),{status:206,headers});
}
self.addEventListener('fetch',e=>{
  const r=e.request,url=new URL(r.url);
  if(r.method!=='GET'||url.origin!==self.location.origin)return;
  e.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    const isAudio=url.pathname.includes('/assets/audio/')&&url.pathname.endsWith('.wav');
    const hit=await cache.match(isAudio?r.url:r);
    if(hit)return isAudio&&r.headers.has('Range')?audioRange(r,hit):hit;
    try{return await fetch(r);}catch{return r.mode==='navigate'?cache.match('./index.html'):Response.error();}
  })());
});
