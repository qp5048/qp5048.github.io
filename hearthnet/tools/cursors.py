"""Hearthnet's mouse pointers: the 1998 desktop arrow, hand, text beam and
"working in the background" arrow, as 1-bit pixel art in SVG data URIs.

Prints the CSS custom properties for css/style.css (:root), and with
--preview writes tools/cursors-preview.png (8x) to look at.
B = black, W = white, . = clear. The hotspot follows each name.
"""
import sys
from urllib.parse import quote

ARROW = """
B
BB
BWB
BWWB
BWWWB
BWWWWB
BWWWWWB
BWWWWWWB
BWWWWWWWB
BWWWWWWWWB
BWWWWWWWWWB
BWWWWWWBBBBB
BWWWBWWB
BWWBBWWB
BWB..BWWB
BB...BWWB
B.....BWWB
......BWWB
.......BB
"""

HAND = """
.....BB
....BWWB
....BWWB
....BWWB
....BWWB
....BWWBBB
....BWWBWWBBB
....BWWBWWBWWBB
BBB.BWWBWWBWWBWB
BWWBBWWWWWWWWBWB
BWWWBWWWWWWWWWWB
.BWWBWWWWWWWWWWB
..BWWWWWWWWWWWWB
..BWWWWWWWWWWWWB
...BWWWWWWWWWWWB
...BWWWWWWWWWWB
....BWWWWWWWWWB
....BWWWWWWWWWB
.....BWWWWWWWB
.....BWWWWWWWB
.....BBBBBBBBB
"""

BEAM = """
BBB.BBB
BWWBWWB
BBBWBBB
..BWB
..BWB
..BWB
..BWB
..BWB
..BWB
..BWB
..BWB
..BWB
..BWB
BBBWBBB
BWWBWWB
BBB.BBB
"""

GLASS = """
BBBBBBBBB
.BWWWWWB
.BWBBBWB
..BWBWB
...BWB
...BWB
..BWWWB
.BWWBWWB
.BWBBBWB
BBBBBBBBB
"""


def grid(art):
    return [row for row in art.strip("\n").split("\n")]


def busy():
    # the arrow with a small hourglass beside it, as Windows showed while a page loaded
    rows = [list(r.ljust(22, ".")) for r in grid(ARROW)] + [list("." * 22) for _ in range(2)]
    for y, r in enumerate(grid(GLASS)):
        for x, c in enumerate(r):
            if c != ".":
                rows[y + 10][x + 12] = c
    return ["".join(r) for r in rows]


def svg(rows):
    w = max(len(r) for r in rows)
    h = len(rows)
    paths = {"B": [], "W": []}
    for y, r in enumerate(rows):
        for x, c in enumerate(r):
            if c in paths:
                paths[c].append(f"M{x} {y}h1v1h-1z")
    body = "".join(f'<path fill="{"#000" if k == "B" else "#fff"}" d="{"".join(v)}"/>' for k, v in paths.items() if v)
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" shape-rendering="crispEdges">{body}</svg>'


CURSORS = {
    "arrow": (grid(ARROW), (0, 0)),
    "hand": (grid(HAND), (5, 1)),
    "beam": (grid(BEAM), (3, 8)),
    "busy": (busy(), (0, 0)),
}

if __name__ == "__main__":
    for name, (rows, (hx, hy)) in CURSORS.items():
        print(f'  --cur-{name}: url("data:image/svg+xml,{quote(svg(rows), safe=" =:/,")}") {hx} {hy};')
    if "--preview" in sys.argv:
        from PIL import Image
        S = 8
        out = Image.new("RGB", (4 * 26 * S, 26 * S), (40, 40, 160))
        for i, (rows, _) in enumerate(CURSORS.values()):
            for y, r in enumerate(rows):
                for x, c in enumerate(r):
                    if c != ".":
                        col = (0, 0, 0) if c == "B" else (255, 255, 255)
                        for dy in range(S):
                            for dx in range(S):
                                out.putpixel(((i * 26 + 2 + x) * S + dx, (2 + y) * S + dy), col)
        out.save("tools/cursors-preview.png")
