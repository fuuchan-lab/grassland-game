// 全ページ共通の動き: 火の粉(表紙)、目次の現在地、図鑑のしぼり込み
(() => {
  const $ = (s, r = document) => [...r.querySelectorAll(s)];
  // 上のバーの高さ(図鑑のボタン列を、その真下に止めるため)
  const nav = document.querySelector('.nav');
  if (nav && 'ResizeObserver' in window) new ResizeObserver(() => document.documentElement.style.setProperty('--top', nav.offsetHeight + 'px')).observe(nav);

  // 目次: いま読んでいる見出しに印を付ける
  const toc = $('.toc a');
  if (toc.length) {
    const heads = toc.map(a => document.getElementById(decodeURIComponent(a.hash.slice(1))));
    let wait = false;
    const mark = () => { wait = false; let n = 0; heads.forEach((h, i) => { if (h && h.getBoundingClientRect().top < innerHeight * .3) n = i; });
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) n = toc.length - 1;
      toc.forEach((a, i) => a.classList.toggle('on', i === n)); };
    addEventListener('scroll', () => { if (!wait) { wait = true; requestAnimationFrame(mark); } }, { passive: true }); mark();
  }

  // 図鑑: おそってこないもの / 危ないもの
  const bs = $('.chips button');
  bs.forEach(b => b.addEventListener('click', () => {
    const on = b.getAttribute('aria-pressed') !== 'true', f = on ? b.dataset.f : '';
    bs.forEach(x => x.setAttribute('aria-pressed', String(x === b && on)));
    $('.card').forEach(c => { const d = +c.dataset.d; c.hidden = f === 'safe' ? d > 0 : f === 'danger' ? d < 3 : false; });
    $('.group').forEach(s => s.hidden = !$('.card', s).some(c => !c.hidden));
  }));

  // 紹介動画: 押したときだけ、その場に YouTube の再生画面を出す(別タブで開く操作はそのまま通す)
  $('.movie a[data-yt]').forEach(a => a.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
    e.preventDefault(); const f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + a.dataset.yt + '?autoplay=1&rel=0&playsinline=1'; f.title = a.dataset.title;
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin';
    a.replaceWith(f); f.focus();
  }));

  // 魂: 「世界が使い残した息」を漂わせる。色は theme.css の --soul / --core。見えていない間は止める
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const breath = (box, n) => {
    const cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.className = 'sparks'; cv.setAttribute('aria-hidden', 'true'); box.append(cv);
    const css = getComputedStyle(document.body), soul = css.getPropertyValue('--soul').trim(), core = css.getPropertyValue('--core').trim();
    let w, h, run = false, last = 0;
    const size = () => { w = cv.width = cv.clientWidth; h = cv.height = cv.clientHeight; }; size(); addEventListener('resize', size);
    const ps = Array.from({ length: Math.round(n * Math.min(1, .45 + w / 2400)) }, () => ({ x: Math.random(), y: Math.random(), r: .8 + Math.random() * 2, v: .02 + Math.random() * .045, p: Math.random() * 7 }));
    const draw = t => {
      if (!run) return; const dt = Math.min(.05, (t - last) / 1000); last = t; g.clearRect(0, 0, w, h); g.globalCompositeOperation = 'lighter';
      for (const p of ps) {
        p.y -= p.v * dt; if (p.y < -.02) { p.y = 1.02; p.x = Math.random(); }
        const x = (p.x + Math.sin(t / 2600 + p.p) * .018) * w, y = p.y * h, a = (.45 + .35 * Math.sin(t / 420 + p.p * 3)) * Math.min(1, p.y * 3);
        g.fillStyle = `rgba(${soul},${a * .24})`; g.beginPath(); g.arc(x, y, p.r * 4, 0, 7); g.fill();
        g.fillStyle = `rgba(${core},${a})`; g.beginPath(); g.arc(x, y, p.r, 0, 7); g.fill();
      }
      requestAnimationFrame(draw);
    };
    new IntersectionObserver(([e]) => { const was = run; run = e.isIntersecting; if (run && !was) { last = performance.now(); requestAnimationFrame(draw); } }).observe(box);
  };
  $('.hero').forEach(b => breath(b, 60)); $('.head').forEach(b => breath(b, 40)); $('footer').forEach(b => breath(b, 26));
})();
