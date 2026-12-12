// 친환경인증 사후관리 사후관리앱 V3.7 최종판 - 오프라인 캐시
// 화면(HTML)은 네트워크 우선(새 버전 즉시 적용, 3초 안에 응답 없으면 캐시), 나머지는 캐시 우선
const CACHE='naqs-eco-v3.7-final2';
const ASSETS=['./','./index.html','./xlsx.full.min.js','./manifest.json','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.map(u=>new Request(u,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;
  const url=new URL(req.url);if(url.origin!==location.origin)return;
  const isPage=req.mode==='navigate'||url.pathname.endsWith('/')||url.pathname.endsWith('.html')||url.pathname.endsWith('sw.js');
  if(isPage){
    e.respondWith(new Promise(res=>{
      let done=false;const fb=()=>caches.match(req,{ignoreSearch:true}).then(h=>h||caches.match('./index.html'));
      const t=setTimeout(()=>{if(!done){done=true;res(fb())}},3000);
      fetch(req,{cache:'no-store'}).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(req,cp))}if(!done){done=true;clearTimeout(t);res(r)}})
        .catch(()=>{if(!done){done=true;clearTimeout(t);res(fb())}});
    }));
    return;
  }
  e.respondWith(caches.match(req,{ignoreSearch:true}).then(hit=>hit||fetch(req).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(req,cp))}return r})));
});
