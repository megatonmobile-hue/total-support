"""Relieve atenuado para el mapa: sombreado de Natural Earth / shadedrelief.com (Tom Patterson, dominio público), pasado a Web Mercator, teñido y recortado con la base de provincias y países."""
import json, sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
Image.MAX_IMAGE_PIXELS = None
SRC, GEO, OUT = sys.argv[1:4]
O, E, N, S = -79.0, -33.0, -12.0, -56.5; PX = 40
m = lambda la: np.degrees(np.arcsinh(np.tan(np.radians(la))))
W = int((E - O) * PX); H = int((m(N) - m(S)) * PX)
src = np.asarray(Image.open(SRC).convert('RGB')).astype(np.float32); h, w, _ = src.shape
lo = O + (np.arange(W) + .5) / PX; me = m(N) - (np.arange(H) + .5) / PX; la = np.degrees(np.arctan(np.sinh(np.radians(me))))
yy, xx = np.meshgrid((90 - la) / 180 * h - .5, (lo + 180) / 360 * w - .5, indexing='ij')
im = np.stack([nd.map_coordinates(src[..., c], [yy, xx], order=1) for c in range(3)], -1)
# agua del original (azulada) reemplazada por la tierra más cercana, para no manchar la costa
agua = (im[..., 2] > im[..., 0] + 14) & (im[..., 2] > im[..., 1] + 4); agua = nd.binary_dilation(agua, iterations=2)
i = nd.distance_transform_edt(agua, return_distances=False, return_indices=True); im = im[i[0], i[1]]
# tono: menos saturación, más claro, con un dejo turquesa
g = im.mean(-1, keepdims=True); im = g + (im - g) * .55
suave = nd.gaussian_filter(g[..., 0], 14)[..., None]; im = im + (g - suave) * .55          # un poco más de sombra local
im = 255 - (255 - im) * np.array([.44, .38, .46]); im = np.clip(im, 0, 253)
# máscara con la misma base vectorial del mapa
k = 2; ma = Image.new('L', (W * k, H * k), 0); d = ImageDraw.Draw(ma); geo = json.load(open(GEO))
P = lambda r: [((x - O) * PX * k, float(m(N) - m(y)) * PX * k) for x, y in r]
for f in geo['vec'] + geo['prov']:
    q = f['geometry'] if 'geometry' in f else f; cs = [q['coordinates']] if q['type'] == 'Polygon' else q['coordinates']
    for pol in cs: d.polygon(P(pol[0]), fill=255)
ma = ma.resize((W, H), Image.LANCZOS)
im = Image.fromarray(im.astype(np.uint8)); im.putalpha(ma); im.save(OUT, quality=72, method=6, alpha_quality=80)
print(W, H, [O, N, E, S])
