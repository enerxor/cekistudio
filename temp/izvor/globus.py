"""Slike za globus: rubovi (udaljenost do obale ili granice), države (broj države po točki), reljef i svjetla gradova.
Izvor je Natural Earth (javno dobro). python globus.py <mapa s podacima> ../g"""
import json, sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import distance_transform_edt as edt, gaussian_filter
Image.MAX_IMAGE_PIXELS = None
ul, iz = sys.argv[1:3]
W, H, S = 4096, 2048, 2
f = json.load(open(f'{ul}/ne_50m_admin_0_countries.geojson'))['features']
f.sort(key=lambda x: -x['properties']['POP_EST'])
f = [x for x in f if x['properties']['NAME'] != 'Antarctica'][:250]
ids = Image.new('L', (W * S, H * S)); d = ImageDraw.Draw(ids); imena = ['']
xy = lambda r: [((x + 180) / 360 * W * S, (90 - y) / 180 * H * S) for x, y in r]
def crtaj(x, n):
    g = x['geometry']
    for p in (g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]):
        d.polygon(xy(p[0]), fill=n)
        for r in p[1:]: d.polygon(xy(r), fill=0)
for n, x in enumerate(f, 1): imena.append(x['properties']['NAME_EN']); crtaj(x, n)
# države unutar druge (Lesoto, San Marino) crtaju se još jednom, jer rupa veće briše manju
for n, x in enumerate(f, 1):
    if x['properties']['NAME'] in ('Lesotho', 'San Marino', 'Vatican'): crtaj(x, n)
a = np.asarray(ids); kopno = a > 0
ant = Image.new('L', ids.size); d = ImageDraw.Draw(ant)
for x in json.load(open(f'{ul}/ne_50m_admin_0_countries.geojson'))['features']:
    if x['properties']['NAME'] == 'Antarctica':
        for p in x['geometry']['coordinates']: d.polygon(xy(p[0]), fill=1)
led = np.asarray(ant) > 0; b = a.copy(); b[led] = 255
rub = np.zeros(b.shape, bool)
rub[:, 1:] |= b[:, 1:] != b[:, :-1]; rub[1:] |= b[1:] != b[:-1]
u = edt(~rub) / S; k = b > 0
p = np.clip(128 + np.where(k, u, -u) * 14, 0, 255).astype('uint8')
Image.fromarray(p).resize((W, H), Image.BOX).save(f'{iz}/rub.webp', quality=90, method=6)
Image.fromarray(np.where(b == 255, 0, b)[::S, ::S].astype('uint8')).save(f'{iz}/drzave.webp', lossless=True, quality=100, method=6)
r = Image.open(f'{ul}/sr/SR_50M.tif').convert('L').resize((W // 2, H // 2), Image.LANCZOS)
r.save(f'{iz}/reljef.webp', quality=80, method=6)
g = np.zeros((H, W), 'float32')
for x in json.load(open(f'{ul}/ne_10m_populated_places_simple.geojson'))['features']:
    lo, la = x['geometry']['coordinates'][:2]; n = max(x['properties']['pop_max'], 3000)
    i, j = int((lo + 180) / 360 * W) % W, min(H - 1, int((90 - la) / 180 * H)); m = (n / 1e6) ** .45
    g[j, i] += m; q = np.random.default_rng(i * j + 1)
    for _ in range(int(14 * m)):  # predgrađa, da veliki grad ne bude jedna točka
        e = q.normal(0, 2.2 * m ** .5, 2); g[(j + int(e[1])) % H, (i + int(e[0])) % W] += .35 * m ** .3
g = gaussian_filter(g, .8) * 4 + gaussian_filter(g, 4) * 6
Image.fromarray((np.clip(g, 0, 1) ** .6 * 255).astype('uint8')).resize((W // 2, H // 2), Image.BOX).save(f'{iz}/svjetla.webp', quality=70, method=6)
json.dump(imena, open(f'{iz}/drzave.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(imena))
