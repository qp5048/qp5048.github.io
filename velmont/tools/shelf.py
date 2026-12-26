"""Renders the turning pictures of the shelf: ../shelf/<watch>.webp, 29 views from -84 to 84 degrees.

    python velmont/tools/shelf.py <path to the model folder> <watch 0-5>
"""
import os, sys, tempfile, subprocess
from math import cos, radians

root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
model = os.path.abspath(sys.argv[1])
os.environ['VELMONT'] = sys.argv[2]
work = tempfile.mkdtemp()
subprocess.run(['cmd', '/c', 'mklink', '/J', os.path.join(work, 'dist'), root], check=True, stdout=subprocess.DEVNULL)
os.chdir(work)
sys.path.insert(0, model)
from render import *

SIDE, COLS, VIEWS, STEP, ZOOM = 360, 6, 29, 6, 1.45
strap = [0, 3, 1, 3, 2, 0][index]


def view(az, width, pan, size=SIDE * 3):
    fb = ctx.simple_framebuffer((size, size), components=4); fb.use(); fb.clear()
    turn = sm(.03, .94, 1 - cos(az))
    width = (width + 1.6 * turn) / ZOOM
    R = rz(-.39) @ ry(az - .36) @ rx(-.04)
    for name, value in [('camera', (2 / width, 2 / width, 9)), ('style', index), ('strap', strap), ('apart', 0)]:
        pr[name].value = value
    pr['R'].write(R.T.astype('f').tobytes())
    for i in [9 if strap == 3 else 8, 0, 1, 2, 3, 4, 5, 6, 7]:
        start, count = groups[i]
        t = R @ np.array([0, 0, turn * 1.52])
        pr['trans'].value = (t[0] + pan[0] * (1 - turn), t[1] + pan[1] * (1 - turn), t[2])
        if count: vao.render(gl.TRIANGLES, vertices=count, first=start)
    im = Image.frombytes('RGBA', fb.size, fb.read(components=4)).transpose(Image.Transpose.FLIP_TOP_BOTTOM); fb.release()
    return im.resize((SIDE, SIDE), Image.Resampling.LANCZOS)


sheet = Image.new('RGB', (SIDE * COLS, SIDE * -(-VIEWS // COLS)), '#1f1c18')
for n in range(VIEWS):
    im = view(radians((n - VIEWS // 2) * STEP), 4.2, (-.2317, .116))
    sheet.paste(im, (n % COLS * SIDE, n // COLS * SIDE), im)
os.makedirs(os.path.join(root, 'shelf'), exist_ok=True)
sheet.save(os.path.join(root, 'shelf', sys.argv[2] + '.webp'), quality=72, method=6)
os.rmdir(os.path.join(work, 'dist'))
