"""Finds the moving parts inside the watch meshes and writes ../live.json.

The meshes are built by collection.py in the model folder (kept outside this repository).
Building them again in the same order tells us which slice of the index buffer is the hour
hand, which one is a gear wheel and so on; the meshes themselves stay untouched.

    python velmont/tools/live.py <path to the model folder>
"""
import json, math, os, sys

model = os.path.abspath(sys.argv[1])
out = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
sys.path.insert(0, model)
os.chdir(os.path.dirname(model))
import model as base
import collection as col

events = []  # (kind, group, list id, first mesh, last mesh, data)
here = lambda: (base.p, id(base.parts[base.p]), len(base.parts[base.p]))


def spy(module, name, kind, data):
    """Record which meshes a call adds."""
    plain = getattr(module, name)

    def wrapped(*a, **k):
        g, ref, n = here()
        got = plain(*a, **k)
        events.append((kind, g, ref, n, len(base.parts[g]), data(*a, **k)))
        return got
    setattr(module, name, wrapped)


spy(base, 'gear', 'gear', lambda x, y, z, r, k, *a, **q: (x, y, k))
plain_setp = base.setp


def setp(group, m=base.np.eye(3), o=(0, 0, 0)):
    plain_setp(group, m, o)
    events.append(('at', *here()[:2], here()[2], None, math.atan2(m[1][0], m[0][0])))


base.setp = col.setp = setp
plain_sub = col.sub


def sub(x, y, r, angle, mat, hand):
    plain_shape = col.shape

    def shape(*a, **k):
        g, ref, n = here()
        plain_shape(*a, **k)
        events.append(('sub', g, ref, n, len(base.parts[g]), (x, y, angle)))
    col.shape = shape
    plain_sub(x, y, r, angle, mat, hand)
    col.shape = plain_shape


col.sub = sub
result = []
for k in range(6):
    events.clear()
    col.build(k)
    folder = os.path.join(out, str(k)) if k else out
    total, groups = json.load(open(os.path.join(folder, 'parts.json')))
    starts = []
    for g, part in enumerate(base.parts):
        n = groups[g][0]
        row = [n]
        for _, a, b, _ in part:
            n += (a - 1) * (b - 1) * 6
            row.append(n)
        assert n == sum(groups[g]), (k, g, n, groups[g])
        starts.append(row)
    span = lambda g, a, b: [starts[g][a], starts[g][b] - starts[g][a]]
    alive = [e for e in events if id(base.parts[e[1]]) == e[2]]
    w = {}
    # hands: hour, minute, then the seconds hand with the round caps in the middle
    at = [e for e in alive if e[0] == 'at' and e[1] == 5]
    at = [e for e in at if e[3] < len(base.parts[5])]
    if k == 0:
        at = [at[0], at[1], (*at[2][:5], at[3][5])]
    ends = [e[3] for e in at[1:]] + [len(base.parts[5])]
    w['hands'] = [[*span(5, e[3], end), round(-e[5], 4)] for e, end in zip(at, ends)]
    w['subs'] = [[*span(g, a, b), *map(lambda q: round(q, 4), d)] for kind, g, _, a, b, d in alive if kind == 'sub']
    gears = lambda grp: [[*span(g, a, b), round(d[0], 4), round(d[1], 4), d[2]] for kind, g, _, a, b, d in alive if kind == 'gear' and g == grp]
    w['gears'] = gears(2)
    under = [e for e in alive if e[0] == 'gear' and e[1] == 1]
    if under:
        w['rotor'] = span(1, under[-1][4], len(base.parts[1]))
        w['winders'] = gears(1)
    if base.parts[3]:
        # the plate and the outer ring under the wheel stay still: one disk (5 rings) and one band (7)
        w['balance'] = [*span(3, 12, len(base.parts[3])), 0, -.423]
    result.append(w)
    print(k, {n: len(v) for n, v in w.items()}, w['hands'], w['subs'])
json.dump(result, open(os.path.join(out, 'live.json'), 'w'), separators=(',', ':'))
