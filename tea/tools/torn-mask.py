"""Torn-paper edge as a 9-slice mask: tea/assets/paper/torn.png

Phones and Safari draw the scraps' torn edges with this mask (-webkit-mask-box-image, round)
instead of the SVG turbulence filters, which WebKit renders on the CPU and very slowly.
The edge profile is periodic over the middle slice, so the tiles meet without a seam.

Run: py tea/tools/torn-mask.py
"""
import math, random, pathlib
from PIL import Image

SIZE, B = 72, 16            # image size and slice width (CSS uses the same 16)
MID = SIZE - 2 * B          # repeating middle slice
OUT = pathlib.Path(__file__).resolve().parents[1] / "assets" / "paper" / "torn.png"

def profile(seed):
    """depth of the tear at each pixel along an edge, periodic over MID"""
    rnd = random.Random(seed)
    waves = [(rnd.uniform(0, 6.283), k, rnd.uniform(.4, 1) / k ** .8) for k in range(1, 9)]
    teeth = [rnd.uniform(-1, 1) for _ in range(MID)]
    def d(i):
        t = (i - B) % MID
        w = sum(a * math.sin(2 * math.pi * k * t / MID + p) for p, k, a in waves)
        return 6.5 + 2.6 * w + 1.3 * teeth[int(t)]
    return [max(1.5, min(B - 2, d(i))) for i in range(SIZE)]

top, bottom, left, right = (profile(s) for s in (3, 11, 23, 37))
img = Image.new("L", (SIZE, SIZE), 0)
px = img.load()
for y in range(SIZE):
    for x in range(SIZE):
        # soft edge: one pixel of falloff so the fibres are not jagged steps
        e = min(y - top[x], SIZE - 1 - y - bottom[x], x - left[y], SIZE - 1 - x - right[y])
        px[x, y] = int(255 * max(0.0, min(1.0, e + .5)))
OUT.parent.mkdir(parents=True, exist_ok=True)
rgba = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
rgba.putalpha(img)
rgba.save(OUT, optimize=True)
print(OUT, OUT.stat().st_size, "bytes")
