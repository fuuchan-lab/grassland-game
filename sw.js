// レイメイ紡険譚 Service Worker: ゲーム本体と大きなデータを端末に保存し、2回目からは端末から起動する。
//  新しい版の確認は index.html 側（version.json）。新しい版があると ?v=… 付きで開き直されるので、そのときだけサーバーから取り直す。
const C = 'reimei-assets-1', PAGES = {'/':'/', '/index.html':'/', '/testworld.html':'/testworld.html'};
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
async function put(key, r){ if(r.ok && !r.redirected) try{ await (await caches.open(C)).put(key, r.clone()); }catch(e){} return r; }     // 空き容量がなくても、遊べるようにする
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if(q.method !== 'GET' || u.origin !== location.origin) return;
  if(u.pathname.startsWith('/assets/')){
    e.respondWith((async () => (await caches.match(u.pathname, {ignoreVary:true})) || put(u.pathname, await fetch(q)))()); return;
  }
  const key = PAGES[u.pathname]; if(q.mode !== 'navigate' || !key) return;
  e.respondWith((async () => {
    const have = await caches.match(key, {ignoreVary:true});
    // テストワールドは中身だけが何度も変わるので、つながるときは毎回サーバーから取り直す（保存した分は、つながらないとき用）
    if(have && !u.searchParams.has('v') && key !== '/testworld.html') return have;
    try{ const r = await fetch(u.pathname + u.search, {cache:'reload'}); if(!r.ok && have) return have; return await put(key, r); }
    catch(err){ if(have) return have; throw err; }
  })());
});
