#!/usr/bin/env python3
"""site/en/ (英語版の5ページ) を作る。  使い方: python3 tools/site/build_en.py
- index / guide の英文はこのファイルの中にある。
- privacy / terms は、日本語ページの <div lang="en" id="en"> の英文をそのまま使う(英文の元は1か所)。
- zukan は site/zukan.html の文字を辞書 Z で置き換える。訳のない日本語が残ったらエラーで止まる。
日本語ページを直したら、ここも直して実行し直す。"""
import re, sys, html
from pathlib import Path
S = Path(__file__).resolve().parents[2] / 'site'
E = S / 'en'; E.mkdir(exist_ok=True)
BASE = 'https://www.doitmyself.net/reimei/'
GAME = 'https://reimei.doitmyself.net/'
CSS = re.search(r'style\.css\?v=\d+', (S/'index.html').read_text('utf-8')).group(0)
PAGES = [('index', './', 'The Game'), ('guide', 'guide.html', 'How to Play'), ('zukan', 'zukan.html', 'Bestiary'),
         ('privacy', 'privacy.html', 'Privacy Policy'), ('terms', 'terms.html', 'Terms of Use')]
def fn(k): return '' if k == 'index' else k + '.html'
def bar(cur, cls):
    links = ''.join(f'<a href="{h}"{" aria-current=page" if k == cur else ""}>{t}</a>' for k, h, t in PAGES)
    return (f'<{"div" if cls == "top" else "nav"} class="{cls}"><a class="brand" href="./"><img src="../img/icon.png?v=2" alt="" width="36" height="36">Reimei Chronicle</a>'
            f'{links}<a href="{GAME}">Play</a><span class="lang"><a href="../{fn(cur)}" lang="ja" hreflang="ja">日本語</a><b>English</b></span></{"div" if cls == "top" else "nav"}>')
def alts(k):
    return (f'<link rel="canonical" href="{BASE}en/{fn(k)}">\n<link rel="alternate" hreflang="ja" href="{BASE}{fn(k)}">\n'
            f'<link rel="alternate" hreflang="en" href="{BASE}en/{fn(k)}">\n<link rel="alternate" hreflang="x-default" href="{BASE}{fn(k)}">')
FOOT = '<footer>' + ''.join(f'<a href="{h}">{t}</a>' for _, h, t in PAGES) + '<p>Made by DoItMyself. Contact: <a href="mailto:support@doitmyself.net">support@doitmyself.net</a><br>Voice: VOICEVOX:後鬼 (Goki)</p></footer>'
def page(k, title, desc, body, extra=''):
    t, d = html.escape(title), html.escape(desc)
    (E/f'{k}.html').write_text(f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{t}</title>
<meta name="description" content="{d}">
{alts(k)}
<link rel="icon" type="image/png" sizes="32x32" href="../img/favicon-32.png">
<link rel="icon" type="image/png" sizes="16x16" href="../img/favicon-16.png">
<link rel="icon" type="image/png" sizes="192x192" href="../img/icon.png?v=2">
<link rel="apple-touch-icon" href="../img/apple-touch-icon.png">
<meta name="theme-color" content="#2a2170">
<meta property="og:title" content="{t}">
<meta property="og:description" content="{d}">
<meta property="og:type" content="website">
<meta property="og:locale" content="en_US">
<meta property="og:url" content="{BASE}en/{fn(k)}">
<meta property="og:image" content="{BASE}img/hero.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="../{CSS}">{extra}
</head>
<body>
{bar(k, 'nav')}
{body}
{FOOT}
</body>
</html>
''', 'utf-8')

# ---------- ゲーム紹介 ----------
def scene(img, time, h, p): return f'<section class="scene" style="background-image:url(../img/{img}.jpg)"><div><time>{time}</time><h2>{h}</h2><p>{p}</p></div></section>\n'
PLAY = f'<a class="play" href="{GAME}">Start</a><a class="sub" href="guide.html">How to play</a>'
can = [('A character of your own', 'Choose a hairstyle, eyes and outfit, then change the colors and patterns.'),
 ('Fishing and grilled fish', 'Make a rod, fish in rivers and the sea, and grill your catch over a campfire.'),
 ('Crafting', 'Gather sticks, stones and hides to make bows, arrows and armor.'),
 ('Ruins and caves', "Treasure chests lie hidden there, along with old books that tell this world's secrets."),
 ('Trading with villagers', 'You can haggle, too. A katana from the blacksmith costs around 200 gold.'),
 ('Continue on any device', 'Log in with Google to keep your save in your own Drive (optional).')]
DESC = 'A free 3D browser game set in another world. Take a single sword into endless grassland, through villages, bamboo groves, seas and caves. At night, the oni come out. Nothing to install.'
page('index', 'Reimei Chronicle — a free 3D browser game set in another world', DESC,
 '<header class="scene hero"><div><h1>Reimei<br>Chronicle</h1><p><strong>Spin your story. Unravel the mystery of this world.</strong><br>Take a single sword into endless grassland.<br>When the sun goes down, the oni come out.</p>' + PLAY + '</div></header>\n'
 '<section class="block"><h2>Open your browser and step into another world</h2><p class="lead">Reimei Chronicle is a free 3D adventure game. There is nothing to install and no sign-up. The world keeps growing as you walk, and every new game creates different terrain. A day in the game lasts about 10 minutes, and the scenery and the creatures you meet change from morning to night.</p></section>\n'
 + scene('bamboo', 'Morning', 'Through the bamboo grove', 'A quiet grove where no monsters appear. Cut the bamboo and you may find something inside.')
 + scene('village', 'Midday', 'A stop at a thatched village', 'Villagers chat, farmers work the fields and the blacksmith forges blades. Talk to the village chief and he may have a job for you.')
 + scene('horse', 'Afternoon', 'Tame a horse and ride far', 'Win a horse over with carrots and it will let you ride. There are dolphins in the sea and flying rays in the sky.')
 + scene('crab', 'On the shore', 'Take on a giant crab', 'The giant crabs that walk the beach are tough and hard-shelled. Keep your distance with a bow, or charge in with your sword?')
 + scene('witch', 'Night', 'Sparks, oni and witches', 'Collect the fire sparks that drift only at night and light a campfire. No monsters appear around the flames.')
 + '<section class="block"><h2>More than adventure</h2><dl class="can">\n' + '\n'.join(f'<div><dt>{a}</dt><dd>{b}</dd></div>' for a, b in can) + '\n</dl></section>\n'
 '<section class="scene" style="background-image:url(../img/sunset.jpg)"><div><h2>Set out before the sun goes down</h2><p style="margin-bottom:24px">A computer browser works best. There are also portrait controls for phones. The game opens in Japanese; choose English under 設定 (Settings) on the title screen.</p>' + PLAY + '</div></section>',
 '\n<script type="application/ld+json">{"@context": "https://schema.org", "@type": "VideoGame", "name": "Reimei Chronicle", "alternateName": "レイメイ紡験譚", "url": "' + GAME + '", "image": "' + BASE + 'img/hero.jpg", "description": "A free 3D adventure game set in another world, played in the browser.", "genre": ["Isekai", "Adventure", "3D action"], "gamePlatform": "Web browser", "inLanguage": ["ja", "en"], "applicationCategory": "Game", "offers": {"@type": "Offer", "price": "0", "priceCurrency": "JPY"}}</script>')

# ---------- 遊び方 ----------
def kb(s): return re.sub(r'\[([^\]]+)\]', r'<kbd>\1</kbd>', s)
def tbl(rows): return '<div class="tbl"><table>' + ''.join(f'<tr><th>{a}</th><td>{b}</td></tr>' for a, b in rows) + '</table></div>'
keys = tbl([('Move', '[W][A][S][D] &nbsp;Hold [Shift] to dash'), ('Look around', 'Move the mouse (turns faster near the screen edge). [Q] and [E] also turn'), ('Jump', '[Space] &nbsp;Swims up in water'),
 ('Attack', 'Left click'), ('Special attack', 'Right click or [R] (with a weapon equipped)'), ('Interact, talk', '[F] &nbsp;Open chests, talk, sleep, grill fish and more'), ('Ride, place', '[G] &nbsp;Mount or dismount, place a campfire'),
 ('Switch item', '[1] to [6] &nbsp;Press again to eat food'), ('Sword or bow', '[T]'), ('Bag', '[B] &nbsp;Equipment, crafting and upgrades'), ('Map', '[M] &nbsp;While it is open, [+] and [-] zoom'),
 ('Change view', '[F3] &nbsp;First person, behind, front'), ('Sound on or off', '[N]'), ('Pause', '[Esc]'), ('Save and quit', '[F5]'), ('Force quit', '[F7] &nbsp;Returns to the title without saving')])
craft = tbl([('Campfire', '5 sticks'), ('Bow', '10 sticks + 10 string'), ('Arrows (5)', '4 sticks + 4 stones'), ('Fire arrow (1)', '1 arrow + 25 fire mana'), ('Helmet', '5 hides. Cuts damage to the head by 20%'),
 ('Fur clothes', '10 hides. Cuts damage to the body by 20%'), ('Simple fishing rod', '7 sticks + 7 string'), ('Fishing rod', 'Simple fishing rod + 10 sticks + 10 string. Casts farther'), ('Potion', "5 apples + 10 water mana. You get the recipe from the village chief's witch-hunting quest")])
page('guide', 'How to Play — Reimei Chronicle', 'Controls, your first day, crafting recipes and saving in Reimei Chronicle.', kb(f'''<header class="band" style="background-image:url(../img/village.jpg)"><h1>How to Play</h1></header>
<main class="book"><div class="toc"><a href="#start">Getting started</a><a href="#pc">Computer controls</a><a href="#phone">Phone controls</a><a href="#day">Your first day</a><a href="#craft">Crafting</a><a href="#ride">Rides and trading</a><a href="#save">Saving</a><a href="#trouble">Troubleshooting</a></div>
<h2 id="start">Getting started</h2><ol><li>Open <a href="{GAME}">the game page</a>. The first load takes a little while because of the 3D data.</li><li>To play in English, press 設定 (Settings) on the title screen and choose English. Villager conversations, books and quests also appear in English.</li><li>Choose a gender. You can fine-tune your looks in the Character Creator.</li><li>Press "Start" to begin. You already have a sword.</li></ol>
<h2 id="pc">Computer controls</h2>{keys}<h2 id="phone">Phone controls</h2><p>The first time you open the game on a phone, it uses the portrait controls. You can also switch in "Settings" on the title screen. The <a href="privacy.html#qr">QR code</a> is a handy way to open the game on a phone.</p><ul><li>Walk with the stick at the lower left. Push it far to dash.</li><li>Drag the right side of the screen to look around.</li><li>Attack, jump, interact and special attack are at the lower right. Bag, map, pause and sound are at the upper right.</li></ul>
<h2 id="day">Your first day</h2><p>A day in the game lasts about 10 minutes. Get ready while it is light.</p>
<h3>Day: gather materials</h3><p>Pick up sticks and stones, and hit apple trees to knock down the fruit. Five sticks make a campfire. It also helps to find a village on the map.</p>
<h3>Night: beware of the oni</h3><p>Oni appear at night. Early on, it is safer to light a fire and wait than to fight.</p>
<figure><img src="../img/hero.jpg" alt="The hero facing a red oni with an iron club on the grassland at dusk" width="1920" height="1080" loading="lazy"><figcaption>A red oni appears at dusk.</figcaption></figure>
<h3>Light a campfire</h3><ol><li>Craft a campfire in the bag, hold it in a slot and place it with [G].</li><li>Touch the fire sparks that drift at night to collect fire mana.</li><li>With 50 fire mana, press [F] near the firewood to light it. No monsters appear around it.</li></ol>
<h3>Sleep until morning</h3><p>Go up to a futon in a village house and press [F] to sleep for 7 hours and recover HP. You cannot sleep again right away.</p>
<h2 id="craft">Crafting</h2><p>Craft in the bag, opened with [B].</p>{craft}<h3>Getting stronger</h3><p>Defeating monsters raises your score and earns upgrade points. Spend them in the bag on maximum HP or weapon attack power.</p>
<h2 id="ride">Rides and trading</h2><ul><li><strong>Horse</strong>: give it 1 to 5 carrots to tame it, then ride with [G]. Get too close before that and it will kick you.</li><li><strong>Dolphin and flying ray</strong>: press [G] nearby. Giving a dolphin fish meat may tame it.</li><li><strong>Blacksmith</strong>: buys 5 iron ore for 100 gold. A katana costs around 200 gold. You sometimes find iron ore by breaking rocks with your sword.</li><li><strong>Village chief</strong>: talk to him and he may give you a quest, such as clearing a cave or hunting a witch.</li></ul>
<h2 id="save">Saving</h2><p>Press [F5] to save and return to the title. Choose "Continue" next time to pick up where you left off.</p>
<p class="note">If your HP runs out, the save for that adventure is deleted and you start again in a new world. Your character's looks are kept.</p>
<p>[F7] quits without saving. If you saved earlier with [F5], "Continue" takes you back to that point.</p>
<h3>Play on another device</h3><p>Log in with "Log in with Google to save" on the title screen, and your character and save are stored in your own Google Drive. If you do not log in, they are stored only in the browser on the device you are using.</p>
<ul><li>While you are logged in, a button shows your account picture and "Google connected". Press it and the game asks whether to log out.</li><li>Changes are saved to Drive automatically. Press "Save now" to save right away.</li><li>You can switch accounts in "Settings".</li></ul>
<h3>Enter the same world</h3><p>The title screen shows a world number. Add <code>#seed=number</code> to the end of the game's URL to start in the same world. Scanning the QR code beside the number with a phone opens the same world, too.</p>
<h2 id="trouble">Troubleshooting</h2><ul><li><strong>The game is slow</strong>: close other tabs and apps. The game uses 3D graphics, so it runs slowly on low-powered devices.</li><li><strong>Nothing appears</strong>: check your internet connection and open the page again.</li><li><strong>The login window does not open</strong>: allow pop-ups in your browser.</li><li><strong>You run out of breath underwater</strong>: your breath lasts about 30 seconds. Swim up with [Space].</li></ul>
<p style="text-align:center;margin:3em 0 0"><a class="play" href="{GAME}">Start</a></p></main>'''))

# ---------- プライバシーポリシー・利用規約(日本語ページの英文を使う) ----------
def en_block(k):
    m = re.search(r'<div lang="en" id="en">\s*<h2>.*?</h2>(.*?)</div></main>', (S/f'{k}.html').read_text('utf-8'), re.S)
    return m.group(1).replace('<h3>', '<h2>').replace('</h3>', '</h2>').rstrip()
page('privacy', 'Privacy Policy — Reimei Chronicle', 'Privacy policy of the browser game Reimei Chronicle: what it handles, where it is stored and how Google data is used.',
 '<header class="band" style="background-image:url(../img/witch.jpg)"><h1>Privacy Policy</h1></header>\n<main class="book"><div class="toc"><a href="terms.html">Terms of Use</a><a href="#qr">QR code to open the game</a></div>' + en_block('privacy') +
 f'\n<h2 id="qr">QR code to open the game</h2>\n<figure><img src="../img/qr.svg" alt="QR code for {GAME}" width="180" height="180"><figcaption><a href="{GAME}">{GAME}</a></figcaption></figure></main>')
page('terms', 'Terms of Use — Reimei Chronicle', 'Terms of use of the browser game Reimei Chronicle.',
 '<header class="band" style="background-image:url(../img/witch.jpg)"><h1>Terms of Use</h1></header>\n<main class="book">' + en_block('terms') + '\n<h2>Contact</h2>\n<p>DoItMyself (<a href="mailto:support@doitmyself.net">support@doitmyself.net</a>)</p></main>')

# ---------- 生物図鑑 ----------
Z = dict(l.split('\t') for l in (Path(__file__).with_name('zukan_en.tsv')).read_text('utf-8').splitlines() if l.strip())
JP = re.compile(r'[\u3040-\u30ff\u4e00-\u9fff]')
z = (S/'zukan.html').read_text('utf-8')
imgs = []
z = re.sub(r'data:image[^"]*', lambda m: (imgs.append(m.group(0)), f'@@{len(imgs)-1}@@')[1], z)
z = re.sub(r'<div class="top">.*?</div>', '@@BAR@@', z, flags=re.S)
z = re.sub(r'<title>.*?</title>', '<title>Bestiary — Reimei Chronicle</title>', z)
z = re.sub(r'<meta name="description"[^>]*>', '<meta name="description" content="A bestiary of the 34 creatures in Reimei Chronicle, with their HP, attack, habitat and drops.">', z)
z = re.sub(r'<link rel="canonical"[^>]*>|\n?<link rel="alternate"[^>]*>', '', z)
z = z.replace('</title>', '</title>\n' + alts('zukan'), 1).replace('<html lang="ja">', '<html lang="en">').replace('href="img/', 'href="../img/')
miss = set()
def t(s):
    c = s.strip()
    if not JP.search(c) and c not in Z: return s
    if c not in Z: miss.add(c); return s
    return s.replace(c, Z[c])
head, body = z.split('</head>', 1)
body, script = body.split('<script>', 1)
body = re.sub(r'>([^<]+)<', lambda m: '>' + t(m.group(1)) + '<', body)
body = re.sub(r'(alt|data-n|title)="([^"]*)"', lambda m: f'{m.group(1)}="{html.escape(t(m.group(2)))}"', body)
if miss: sys.exit('訳がありません:\n' + '\n'.join(sorted(miss)))
z = head + '</head>' + body + '<script>' + script
z = z.replace('@@BAR@@', bar('zukan', 'top'))
z = re.sub(r'@@(\d+)@@', lambda m: imgs[int(m.group(1))], z)
(E/'zukan.html').write_text(z, 'utf-8')
print('site/en/ を作りました:', ', '.join(sorted(p.name for p in E.iterdir())))
