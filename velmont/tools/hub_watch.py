"""Renders the Nocturne turning all the way round for the hub: 48 views in one sheet.

    python velmont/tools/hub_watch.py <path to the model folder> <output.png>
"""
import os, sys, tempfile, subprocess
from math import cos, pi

root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
out = os.path.abspath(sys.argv[2])
work = tempfile.mkdtemp()
subprocess.run(['cmd', '/c', 'mklink', '/J', os.path.join(work, 'dist'), root], check=True, stdout=subprocess.DEVNULL)
os.chdir(work)
sys.path.insert(0, os.path.abspath(sys.argv[1]))
from render import *

SIDE, COLS, VIEWS = 380, 8, 48
sheet = Image.new('RGBA', (SIDE * COLS, SIDE * (VIEWS // COLS)))
for n in range(VIEWS):
    a = 2 * pi * n / VIEWS
    turn = sm(.03, .94, 1 - cos(a))
    im = render(SIDE * 3, width=4.2 + 1.6 * turn, az=a - .36, shift=turn * 1.52)
    sheet.paste(im.resize((SIDE, SIDE), Image.Resampling.LANCZOS), (n % COLS * SIDE, n // COLS * SIDE))
sheet.save(out)
os.rmdir(os.path.join(work, 'dist'))
