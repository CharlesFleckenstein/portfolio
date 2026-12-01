"""Fetch Terrarium elevation tiles and write assets/js/dem-<key>.js for the home-page map.

World units: 1 unit = 0.012 deg latitude; longitude step = 0.012 / cos(lat0).
World (0,0) is (lat0, lon0); +x is east, +y is south.
"""
import base64, io, math, sys, urllib.request
from pathlib import Path
import numpy as np
from PIL import Image

MAPS = {
    "syr": dict(name="Syracuse", lat0=43.0413, lon0=-76.1416),
    "la": dict(name="Los Angeles", lat0=34.1220, lon0=-118.3062),
}
X0, X1, Y0, Y1, PER = -7, 15, -6, 13, 18
Z = 12
TILES = Path(sys.argv[1] if len(sys.argv) > 1 else "/tmp/dem-tiles")
OUT = Path(__file__).resolve().parent.parent / "assets" / "js"

def tile_xy(lat, lon, z):
    n = 2 ** z
    return (lon + 180) / 360 * n, (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n

def get_tile(z, x, y):
    f = TILES / f"{z}-{x}-{y}.png"
    if not f.exists():
        TILES.mkdir(parents=True, exist_ok=True)
        req = urllib.request.Request(f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png", headers={"User-Agent": "topo-sample/1.0"})
        f.write_bytes(urllib.request.urlopen(req, timeout=30).read())
    a = np.asarray(Image.open(f).convert("RGB"), dtype=np.float64)
    return a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768

def build(key, lat0, lon0, name):
    dlat, dlon = 0.012, 0.012 / math.cos(math.radians(lat0))
    xs = np.linspace(X0, X1, (X1 - X0) * PER + 1)
    ys = np.linspace(Y0, Y1, (Y1 - Y0) * PER + 1)
    lons, lats = lon0 + xs * dlon, lat0 - ys * dlat
    tx0, ty0 = tile_xy(lats.max(), lons.min(), Z)
    tx1, ty1 = tile_xy(lats.min(), lons.max(), Z)
    ix0, iy0, ix1, iy1 = int(tx0), int(ty0), int(tx1), int(ty1)
    mosaic = np.vstack([np.hstack([get_tile(Z, x, y) for x in range(ix0, ix1 + 1)]) for y in range(iy0, iy1 + 1)])
    LON, LAT = np.meshgrid(lons, lats)
    px = ((LON + 180) / 360 * 2 ** Z - ix0) * 256
    py = ((1 - np.arcsinh(np.tan(np.radians(LAT))) / np.pi) / 2 * 2 ** Z - iy0) * 256
    x0f, y0f = np.floor(px).astype(int), np.floor(py).astype(int)
    fx, fy = px - x0f, py - y0f
    m = lambda yy, xx: mosaic[np.clip(yy, 0, mosaic.shape[0] - 1), np.clip(xx, 0, mosaic.shape[1] - 1)]
    elev = (m(y0f, x0f) * (1 - fx) + m(y0f, x0f + 1) * fx) * (1 - fy) + (m(y0f + 1, x0f) * (1 - fx) + m(y0f + 1, x0f + 1) * fx) * fy
    k = np.exp(-0.5 * (np.arange(-3, 4) / 1.0) ** 2); k /= k.sum()
    pad = np.pad(elev, 3, mode="edge")
    pad = np.apply_along_axis(lambda r: np.convolve(r, k, "same"), 1, pad)
    pad = np.apply_along_axis(lambda c: np.convolve(c, k, "same"), 0, pad)
    ft = pad[3:-3, 3:-3] * 3.28084
    q = np.clip(np.round(ft * 4), -32768, 32767).astype("<i2")
    b64 = base64.b64encode(q.tobytes()).decode()
    js = (f"window.DEM = window.DEM || {{}};\nwindow.DEM.{key} = {{ name: '{name}', lat0: {lat0}, lon0: {lon0}, dlat: {dlat}, dlon: {dlon:.6f}, "
          f"x0: {X0}, y0: {Y0}, per: {PER}, cols: {len(xs)}, rows: {len(ys)}, scale: 4, data: '{b64}' }};\n")
    (OUT / f"dem-{key}.js").write_text(js)
    print(key, q.shape, f"{ft.min():.0f}-{ft.max():.0f} ft", f"{len(js)/1024:.0f} KB")

for key, m in MAPS.items():
    build(key, **m)
