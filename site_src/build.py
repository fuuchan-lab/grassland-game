#!/usr/bin/env python3
"""紹介サイト(site/)を作る。  使い方: python3 site_src/build.py   (Windows は  py site_src/build.py )

  見た目   … site_src/theme/theme.css (色は先頭の :root)、動きは theme.js
  共通の枠 … site_src/theme/layout.html (上のバー・フッター・head)、項目名とリンクは site_src/site.json
  文章     … site_src/pages/ja/*.html と site_src/pages/en/*.html
  図鑑     … site_src/zukan.json (日英が並んでいる)、絵は site/img/zukan/
site/ の html と site/theme/ は生成物なので、直接直さない。最後に「変わったファイル」を表示するので、それだけをサーバーに上げる。

見出しの書体(theme/reimei.woff2)は、見出しに使う字だけを抜き出したもの。新しい字を使ったときや、
theme/font/heading-source.woff2 を別の書体に差し替えたときは、
fonttools と brotli があれば自動で作り直す(pip install fonttools brotli)。なければ、その字だけ端末の明朝体になる。"""
import hashlib, html, json, re, sys
from pathlib import Path
SRC = Path(__file__).resolve().parent; OUT = SRC.parent / 'site'
C = json.loads((SRC/'site.json').read_text('utf-8')); BASE = C['base']
changed = []
def write(p, data):
    data = data.encode('utf-8') if isinstance(data, str) else data
    if p.exists() and p.read_bytes() == data: return
    p.parent.mkdir(parents=True, exist_ok=True); p.write_bytes(data); changed.append(p.relative_to(OUT).as_posix())
def rel(k): return '' if k == 'index' else k + '.html'
def load(lang, k):
    _, fm, body = (SRC/'pages'/lang/f'{k}.html').read_text('utf-8').split('---\n', 2)
    return dict(l.split(': ', 1) for l in fm.strip().split('\n')), body.strip()
def fill(t, v):
    t = re.sub(r'\{\{(\w+)\}\}', lambda m: v[m.group(1)] if m.group(1) in v else sys.exit(f'知らない差し込み {m.group(0)}'), t)
    return t

def zukan(lang):
    L = C[lang]['zukan']; tr = lambda x: x[lang] if isinstance(x, dict) else x
    data = json.loads((SRC/'zukan.json').read_text('utf-8')); out = []
    chips = ''.join(f'<a href="#{g["id"]}">{tr(g["title"])}</a>' for g in data)
    chips += f'<button type="button" data-f="safe" aria-pressed="false">{L["only_safe"]}</button><button type="button" data-f="danger" aria-pressed="false">{L["only_danger"]}</button>'
    for g in data:
        cards = []
        for c in g['items']:
            d = c['danger']; n = tr(c['name'])
            wa = f' <span class="wa" lang="ja">{c["name"]["ja"]}</span>' if lang == 'en' else ''   # 英語版には和名を添える
            dan = f'<div class="d">{L["danger"]} <b>{"★"*d}</b><i>{"★"*(5-d)}</i></div>' if d else f'<div class="d safe">{L["safe"]}</div>'
            st = ''.join(f'<div><dt>{L[f]}</dt><dd>{tr(c[f])}</dd></div>' for f in ('hp', 'attack', 'score'))
            info = ''.join(f'<dt>{L[f]}</dt><dd>{tr(c[f])}</dd>' for f in ('place', 'time', 'drop'))
            cards.append(f'<article class="card" data-d="{d}"><div class="pic"><img src="{{{{root}}}}img/zukan/{c["image"]}" alt="{html.escape(n)}" width="480" height="360" loading="lazy"></div>\n'
                         f'<h3>{n}{wa}</h3>{dan}<dl class="st">{st}</dl><p>{tr(c["text"])}</p><dl class="info">{info}</dl><p class="tip"><b>{L["tip"]}</b>{tr(c["tip"])}</p></article>')
        out.append(f'<section class="group" id="{g["id"]}"><h2>{tr(g["title"])} <small>{L["count"].format(n=len(cards))}</small></h2><div class="grid">\n' + '\n'.join(cards) + '\n</div></section>')
    return f'<div class="chips">{chips}</div>\n' + '\n'.join(out)

def history_data():
    """ゲーム内の更新履歴(patch145 の HISTORY)。組み立てた index.html があれば取り込み直し、history.json に控える"""
    game, cache = SRC.parent/'index.html', SRC/'history.json'
    if game.exists():
        m = re.search(r'var HISTORY\s*=\s*\[(.*?)\];', game.read_text('utf-8'), re.S)
        s = r"'((?:[^'\\]|\\.)*)'"                                                     # 文の中の \' も読む
        rows = [[re.sub(r'\\(.)', r'\1', c) for c in row] for row in re.findall(r'\[\s*' + r'\s*,\s*'.join([s]*4) + r'\s*\]', m.group(1))] if m else []
        if not rows: sys.exit('index.html から更新履歴を読めません')
        text = json.dumps(rows, ensure_ascii=False, indent=0) + '\n'
        if not cache.exists() or cache.read_text('utf-8') != text: cache.write_text(text, 'utf-8')
    return json.loads(cache.read_text('utf-8'))

def history(lang):
    def rows(a): return ''.join(f'<li><p class="v"><b>v{html.escape(v)}</b> <span>{d}</span></p><p>{html.escape(e if lang == "en" else j, quote=False)}</p></li>' for v, d, j, e in a)
    h = history_data(); more = {'ja': f'これまでの更新をすべて見る（ほか{len(h)-5}件）', 'en': f'Show all earlier updates ({len(h)-5} more)'}[lang]
    return f'<ol class="history">{rows(h[:5])}</ol>\n<details class="history-more"><summary>{more}</summary><ol class="history">{rows(h[5:])}</ol></details>'

def read_page(meta, body, lang):
    """見出しに id を付け、目次を作る"""
    n = [0]; toc = []
    def h2(m):
        a = m.group(1); i = re.search(r'id="([^"]+)"', a)
        if not i: n[0] += 1; a += f' id="s{n[0]}"'
        s = re.search(r' data-toc="([^"]+)"', a); label = s.group(1) if s else re.sub('<.*?>', '', m.group(2)); a = re.sub(r' data-toc="[^"]+"', '', a)
        toc.append(f'<a href="#{re.search(chr(105)+"d=.([^\"]+)", a).group(1)}">{label}</a>'); return f'<h2{a}>{m.group(2)}</h2>'
    body = re.sub(r'<h2([^>]*)>(.*?)</h2>', h2, body)
    return f'<main id="main" class="cols"><nav class="toc" aria-label="{C[lang]["toc"]}">{"".join(toc)}</nav><div class="text">\n{body}\n</div></main>'

pages = {}
for lang in ('ja', 'en'):
    L = C[lang]; root = '' if lang == 'ja' else '../'
    for k in C['pages']:
        meta, body = load(lang, k); kind = meta['kind']
        if '{{history}}' in body: body = body.replace('{{history}}', history(lang))
        if '{{english}}' in body:   # 日本語の規約類の下に、英語ページの本文をそのまま載せる
            em, eb = load('en', k); eb = re.sub(r'<h2 id="qr">.*?</figure>|<h2>Contact</h2>\s*<p>Zukkicraft.*?</p>$' if k == 'terms' else r'<h2 id="qr">.*?</figure>', '', eb, flags=re.S).strip()
            eb = re.sub(r'<h2[^>]*>(.*?)</h2>', r'<h3>\1</h3>', eb)
            body = body.replace('{{english}}', f'<div lang="en"><h2 id="en" data-toc="English version">{em["heading"]} ({C["en"]["name"]})</h2>\n{eb}</div>')
        if kind == 'zukan': body = '<main id="main" class="zk">\n' + body.replace('{{zukan}}', zukan(lang)) + '\n</main>'
        elif kind == 'read': body = read_page(meta, body, lang)
        else: body = re.sub(r'(</header>)', r'\1\n<main id="main">', body, count=1) + '\n</main>'
        # 英語ページには、日本語の題を縦書きで添える
        wa = f'<span class="tate wa" lang="ja" aria-hidden="true">{load("ja", k)[0]["heading"]}</span>' if lang == 'en' and 'heading' in meta else ''
        if 'heading' in meta: body = f'<header class="head"><img src="{{{{root}}}}img/{meta["image"]}" alt="" width="1280" height="720" fetchpriority="high"><h1>{meta["heading"]}</h1>{wa}</header>\n' + body
        v = {'root': root, 'game': C['game'], 'base': BASE}
        links = ''.join(f'<a href="{rel(p) or "./"}"{" aria-current=\"page\"" if p == k else ""}>{L["nav"][p]}</a>' for p in C['pages'])
        sw = {'ja': f'<b>日本語</b><a href="en/{rel(k)}" lang="en" hreflang="en">English</a>', 'en': f'<a href="../{rel(k)}" lang="ja" hreflang="ja">日本語</a><b>English</b>'}[lang]
        v.update(content=fill(body, v), lang=lang, kind=kind, mana=meta.get('mana', 'fire'), title=html.escape(html.unescape(meta['title'])), description=html.escape(html.unescape(meta['description'])),
            url=BASE + ('' if lang == 'ja' else 'en/') + rel(k), url_ja=BASE + rel(k), url_en=BASE + 'en/' + rel(k), name=L['name'], play=L['play'], skip=L['skip'], credit=L['credit'],
            nav=links, nav_foot=links.replace(' aria-current="page"', ''), lang_switch=f'<span class="lang">{sw}</span>',
            jsonld=f'\n<script type="application/ld+json">{meta["jsonld"]}</script>' if 'jsonld' in meta else '')
        pages[(lang, k)] = fill((SRC/'theme/layout.html').read_text('utf-8'), v)
for (lang, k), t in pages.items(): write(OUT/('' if lang == 'ja' else 'en')/f'{k}.html', t)
for f in ('theme.css', 'theme.js', 'kasumi.svg', 'reimei-latin.woff2'): write(OUT/'theme'/f, (SRC/'theme'/f).read_bytes())
write(OUT/'.htaccess', (SRC/'htaccess.txt').read_bytes())
write(OUT/'sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'  <url><loc>{BASE}{d}{rel(k)}</loc></url>\n' for d in ('', 'en/') for k in C['pages']) + '</urlset>\n')

# 見出しの書体
use = set('レイメイ紡険譚黎明紡げ、あなたの物語この世界の謎') | set(map(chr, range(0x20, 0x7f))) | set('「」、。・ー〜（）！？—’“”')
for t in pages.values():
    for m in re.findall(r'<(h1|h2|h3|time|dt|strong)\b[^>]*>(.*?)</\1>|class="(?:brand|seal|tate wa|wa)"[^>]*>(.*?)</', t, re.S): use |= set(html.unescape(re.sub('<.*?>', '', m[1] + m[2])))
use = ''.join(sorted(c for c in use if c >= ' ')); lst = SRC/'theme/font/glyphs.txt'
stamp = hashlib.sha256((SRC/'theme/font/heading-source.woff2').read_bytes()).hexdigest()[:12] + '\n'   # 書体を差し替えたことも分かるように
old = lst.read_text('utf-8') if lst.exists() else ''
if not (OUT/'theme/reimei.woff2').exists() or not old.startswith(stamp) or set(use) - set(old[len(stamp):]):
    try:
        import brotli
        from fontTools import subset
        from fontTools.ttLib import TTFont
        o = subset.Options(flavor='woff2', layout_features=['*']); o.flavor = 'woff2'; f = subset.load_font(str(SRC/'theme/font/heading-source.woff2'), o)
        s = subset.Subsetter(o); s.populate(text=use); s.subset(f); tmp = SRC/'theme/font/tmp.woff2'; subset.save_font(f, str(tmp), o); write(OUT/'theme/reimei.woff2', tmp.read_bytes()); tmp.unlink()
        lst.write_text(stamp + use, 'utf-8')
    except ImportError: print('注意: 見出しに新しい字があります。pip install fonttools brotli のあと、もう一度実行してください:', ''.join(sorted(set(use) - set(old[len(stamp):]))))
print('変わったファイル:' if changed else '変わったファイルはありません'); print('\n'.join('  site/' + c for c in changed))
