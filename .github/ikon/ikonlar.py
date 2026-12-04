#!/usr/bin/env python3
"""Her sayfaya kendi ana ekran simgesini verir (Aralık 2026).

Kaynak: Tools.html'deki araç listesi. Aracın logo/ SVG'si varsa o, yoksa çizgi simgesi
(ICON) bölüm renginde bir zemin üstüne yerleştirilir. Tools'ta olmayan alt sayfalar
(ör. mikro-dunya/amip/) üst klasörün simgesini alır. Site genel sayfaları erdevelop logosunda kalır.

Çıktı:  ikon/<ad>.png (512), ikon/<ad>-180.png (iOS), ikon/<ad>.webmanifest
        Sayfanın <head>'ine: manifest, apple-touch-icon, apple-mobile-web-app-title (data-ikon ile işaretli)
        oyunlar/ikon/<id>*.png + oyunlar/ikon/<id>.webmanifest (Oyun Bahçesi; oyun açılınca app.js değiştirir)
Çalıştırma: python3 .github/ikon/ikonlar.py   (rsvg-convert ve node gerekir; depo kökünde)
Yeni bir araç eklenince Tools.html'e eklendikten sonra yeniden çalıştırmak yeterli.
"""
import json, os, re, glob, subprocess, hashlib, colorsys, html

KOK = '.'
subprocess.run(['node', '.github/ikon/araclar-oku.mjs'], check=True, stdout=subprocess.DEVNULL)
D = json.load(open('/tmp/ikon-tools.json'))
ICON = D['ICON']

def norm(f):
    return f + 'index.html' if f.endswith('/') else f

T = {}
for x in D['items']:
    if x['f'].startswith('oyunlar/#o/'):
        continue
    T.setdefault(norm(x['f']), x)

OZEL = ['ozelaraclar/', 'ozelaraclar.html', 'hakedis/', 'teklif/', 'cephex/', 'TheLine/', 'Opti.html', 'Profil.html', '_arsiv/',
        'kesif/yirmibir.html', 'kozmos-yonetim.html', 'yonetim/', 'testler/']
# kendi manifesti ve simgesi olan oyunlar: dokunulmaz
KENDI = {'kozmos.html', 'kozmos/index.html', 'GameKingdom10.html', 'organizma.html', 'derin-mavi.html', 'oyunlar/index.html'}
# dil kulüplerinin kendi manifesti var; yalnızca simgesi değişir
DIL = {'ingilizce.html': 'EN', 'fransizca.html': 'FR', 'almanca.html': 'DE'}
TAKMA = {'micro-world/': 'mikro-dunya/'}

RENK = {
 'maas': ('#81c784', '#2e7d32'), 'vergi': ('#4db6ac', '#00695c'), 'calc': ('#64b5f6', '#1565c0'), 'saglik': ('#f48fb1', '#c2185b'),
 'okul': ('#ffb74d', '#e65100'), 'zaman': ('#7986cb', '#283593'), 'device': ('#90a4ae', '#37474f'), 'docs': ('#4fc3f7', '#0277bd'),
 'daily': ('#aed581', '#558b2f'), 'edu': ('#9575cd', '#4527a0'), 'facadeedu': ('#4dd0e1', '#00838f'), 'code': ('#7e57c2', '#311b92'),
 'plang': ('#5c6bc0', '#1a237e'), 'dev': ('#78909c', '#263238'), 'arch': ('#ff8a65', '#bf360c'), 'tech': ('#a1887f', '#4e342e'),
 'cad': ('#e57373', '#b71c1c'), 'facade': ('#4db6ac', '#004d40'), 'mcal': ('#ba68c8', '#6a1b9a'), 'mogren': ('#ce93d8', '#7b1fa2'),
 'mturk': ('#d4a373', '#8d5524'), 'makustik': ('#9fa8da', '#3949ab'), 'lang': ('#ffb74d', '#ef6c00'), 'ai': ('#b39ddb', '#512da8'),
 'bilim': ('#5c6bc0', '#0d1b4a'), 'games': ('#f06292', '#ad1457'),
}

def kaydir(hx, dh, dl=0):
    r, g, b = (int(hx[i:i + 2], 16) / 255 for i in (1, 3, 5))
    h, l, s = colorsys.rgb_to_hls(r, g, b)
    r, g, b = colorsys.hls_to_rgb((h + dh) % 1, min(1, max(0, l + dl)), s)
    return '#%02x%02x%02x' % tuple(round(v * 255) for v in (r, g, b))

def cizgi_svg(x, metin=None):
    a, b = RENK.get(x['g'], ('#90a4ae', '#37474f'))
    n = int(hashlib.md5(x['f'].encode()).hexdigest(), 16)
    dh = ((n % 7) - 3) * 0.018            # aynı bölümdeki sayfalar birbirinden biraz ayrışsın
    a, b = kaydir(a, dh), kaydir(b, dh)
    if metin:
        ic = (f'<text x="45" y="55" text-anchor="middle" font-family="DejaVu Sans,Arial,sans-serif" font-weight="700" '
              f'font-size="30" fill="#fff">{metin}</text>')
    else:
        ic = (f'<g transform="translate(19.4 19.4) scale(1.6)" fill="none" stroke="#fff" color="#fff" stroke-width="1.7" '
              f'stroke-linecap="round" stroke-linejoin="round">{ICON.get(x["i"], ICON.get("calc", ""))}</g>')
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 90" width="512" height="512"><defs>'
            f'<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{a}"/><stop offset="1" stop-color="{b}"/>'
            f'</linearGradient></defs><rect width="90" height="90" fill="url(#g)"/>{ic}</svg>'), b

def png(svg_yolu, ad):
    for w, son in ((512, ''), (180, '-180')):
        cik = f'{ad}{son}.png'
        if svg_yolu.lower().endswith('.png'):
            subprocess.run(['convert', svg_yolu, '-resize', f'{w}x{w}!', cik], check=True)
        else:
            subprocess.run(['rsvg-convert', '-w', str(w), '-h', str(w), svg_yolu, '-o', cik], check=True)
        subprocess.run(['convert', cik, '-strip', '-define', 'png:compression-level=9', cik], check=True)

def url_of(f):
    return '/' + (f[:-10] if f.endswith('index.html') else f)

def baslik(h):
    t = re.search(r'<title[^>]*>([\s\S]*?)</title>', h, re.I)
    t = html.unescape(re.sub(r'\s+', ' ', t.group(1))).strip() if t else 'erdevelop'
    return re.split(r'\s[|–—-]\s', t)[0].strip()

def kisa(t):
    t = re.split(r'[·:(–—]', t)[0].strip()
    if len(t) <= 22: return t
    out = ''
    for w in t.split():
        if len((out + ' ' + w).strip()) > 22: break
        out = (out + ' ' + w).strip()
    return out or t[:14]

def bul(f):
    """Sayfanın simge kaynağı: kendi Tools kaydı ya da üst klasörlerinden birininki."""
    if f in T: return T[f], f
    for k, v in TAKMA.items():
        if f.startswith(k): f2 = v + f[len(k):]; break
    else: f2 = f
    p = os.path.dirname(f2 if not f2.endswith('index.html') else os.path.dirname(f2))
    while p:
        k = p + '/index.html'
        if k in T: return T[k], k
        p = os.path.dirname(p)
    return None, None

os.makedirs('ikon', exist_ok=True)
sayfalar = []
for f in sorted(g[2:] for g in glob.glob('./**/*.html', recursive=True)):
    if any(f == o or f.startswith(o) for o in OZEL) or f.startswith(('node_modules', 'oyunlar/ozgun')) or f in KENDI: continue
    h = open(f, encoding='utf-8').read()
    if re.search(r'http-equiv=["\']refresh', h, re.I) or '</head>' not in h: continue
    x, kaynak = bul(f)
    if not x: continue
    sayfalar.append((f, x, kaynak, h))

uretilen = {}
def simge(x, kaynak):
    """Bir Tools kaydının PNG'lerini bir kez üretir; ad döner."""
    if kaynak in uretilen: return uretilen[kaynak]
    ad = re.sub(r'[^a-z0-9]+', '-', (kaynak[:-11] if kaynak.endswith('/index.html') else kaynak[:-5] if kaynak.endswith('.html') else kaynak).lower()).strip('-') or 'ana'
    tmp = f'/tmp/ikon-{ad}.svg'
    if x.get('logo') and os.path.exists(x['logo']) and x['logo'].lower().endswith('.png'):
        png(x['logo'], f'ikon/{ad}'); uretilen[kaynak] = (ad, '#ffffff'); return uretilen[kaynak]
    if x.get('logo') and os.path.exists(x['logo']):
        svg = open(x['logo'], encoding='utf-8').read()
        tema = (re.findall(r'stop-color="(#[0-9a-fA-F]{6})"', svg) or re.findall(r'fill="(#[0-9a-fA-F]{6})"', svg) or ['#ffffff'])[-1]
    else:
        svg, tema = cizgi_svg(x, DIL.get(kaynak))
    open(tmp, 'w', encoding='utf-8').write(svg)
    png(tmp, f'ikon/{ad}')
    uretilen[kaynak] = (ad, tema)
    return uretilen[kaynak]

ETIKET = re.compile(r'[ \t]*<link[^>]+rel=["\'](?:apple-touch-icon|manifest)["\'][^>]*>[ \t]*\n?|[ \t]*<meta[^>]+name=["\'](?:apple-mobile-web-app-title|apple-mobile-web-app-capable|mobile-web-app-capable)["\'][^>]*>[ \t]*\n?', re.I)
degisen = 0
for f, x, kaynak, h in sayfalar:
    ad, tema = simge(x, kaynak)
    u = url_of(f)
    ust = baslik(h)
    if f in DIL:   # dil kulübünün kendi manifesti: simgeleri güncelle
        mf = f[:-5] + '.webmanifest'
        m = json.load(open(mf, encoding='utf-8'))
        m['icons'] = [{'src': f'/ikon/{ad}.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'any'},
                      {'src': f'/ikon/{ad}.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'}]
        json.dump(m, open(mf, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
        mfurl, kad = '/' + mf, m.get('short_name', kisa(ust))
    else:
        sayfa_ad = re.sub(r'[^a-z0-9]+', '-', u.strip('/').lower().replace('.html', '')).strip('-') or 'ana'
        aday = [re.split(r'[·:(–—]', a)[0].strip() for a in ((x['t'], ust) if kaynak == f and x.get('t') else (ust,))]
        kad = next((a for a in aday if 0 < len(a) <= 15), kisa(min(aday, key=len)))
        tam = ust.split(' · ')[0].strip()
        tm = re.search(r'<meta[^>]+name=["\']theme-color["\'][^>]+content=["\'](#[0-9a-fA-F]{3,6})', h, re.I)
        if tm: tema = tm.group(1)
        man = {'id': u, 'name': tam, 'short_name': kad, 'lang': 'tr',
               'start_url': u, 'scope': u, 'display': 'standalone', 'background_color': '#ffffff', 'theme_color': tema,
               'icons': [{'src': f'/ikon/{ad}.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'any'},
                         {'src': f'/ikon/{ad}.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'}]}
        os.makedirs('ikon/m', exist_ok=True)
        open(f'ikon/m/{sayfa_ad}.webmanifest', 'w', encoding='utf-8').write(json.dumps(man, ensure_ascii=False, indent=1))
        mfurl = f'/ikon/m/{sayfa_ad}.webmanifest'
    blok = (f'<link rel="manifest" href="{mfurl}" data-ikon>\n<link rel="apple-touch-icon" href="/ikon/{ad}-180.png" data-ikon>\n'
            f'<meta name="apple-mobile-web-app-title" content="{html.escape(kad)}" data-ikon>\n<meta name="mobile-web-app-capable" content="yes" data-ikon>\n')
    h2 = ETIKET.sub('', h)
    ikonlar = list(re.finditer(r'<link[^>]+rel=["\']icon["\'][^>]*>\n?', h2, re.I))
    if ikonlar:
        i = ikonlar[-1].end(); h2 = h2[:i] + ('' if h2[i - 1] == '\n' else '\n') + blok + h2[i:]
    else:
        h2 = h2.replace('</head>', blok + '</head>', 1)
    if h2 != h:
        open(f, 'w', encoding='utf-8').write(h2); degisen += 1

# Oyun Bahçesi: her oyuna kendi manifesti ve simgesi
os.makedirs('oyunlar/ikon', exist_ok=True)
oyun = 0
for x in D['items']:
    if not x['f'].startswith('oyunlar/#o/'): continue
    gid = x['f'].split('/')[-1]
    logo = x.get('logo') or f'oyunlar/logo/{gid}.svg'
    if not os.path.exists(logo): continue
    png(logo, f'oyunlar/ikon/{gid}')
    man = {'id': f'/oyunlar/?oyun={gid}', 'name': f"{x['t']} · Oyun Bahçesi", 'short_name': kisa(x['t']), 'lang': 'tr',
           'start_url': f'/oyunlar/?oyun={gid}#o/{gid}', 'scope': '/oyunlar/', 'display': 'standalone', 'orientation': 'portrait',
           'background_color': '#f6f7fb', 'theme_color': '#6c8cff',
           'icons': [{'src': f'/oyunlar/ikon/{gid}.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'any'},
                     {'src': f'/oyunlar/ikon/{gid}.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'}]}
    open(f'oyunlar/ikon/{gid}.webmanifest', 'w', encoding='utf-8').write(json.dumps(man, ensure_ascii=False, indent=1))
    oyun += 1
ids = sorted(os.path.basename(f)[:-12] for f in glob.glob('oyunlar/ikon/*.webmanifest'))
aj = open('oyunlar/assets/app.js', encoding='utf-8').read()
aj2 = re.sub(r"const IKONLU=\[[^\]]*\];", "const IKONLU=[" + ','.join("'%s'" % i for i in ids) + "];", aj, count=1)
if aj2 != aj: open('oyunlar/assets/app.js', 'w', encoding='utf-8').write(aj2)
print(f'sayfa: {len(sayfalar)} (değişen {degisen}), simge: {len(uretilen)}, oyun: {oyun}')
