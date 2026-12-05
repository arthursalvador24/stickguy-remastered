"""Put a project's own world into its web/main.js (a copy of sachet's premium-light main.js).
usage: python splice_world.py <project dir> <base helpers.js>
Replaces the world section (from the SET A header to the clouds block) with <base> + <project>/world_src.js and the
per-frame worldState block with <project>/world_state.js. Keeps main.js.orig the first time. Re-runnable."""
import os, sys
proj, base = sys.argv[1], sys.argv[2]
mj = os.path.join(proj, 'web', 'main.js'); orig = mj + '.orig'
if not os.path.exists(orig):
    open(orig, 'w', encoding='utf-8').write(open(mj, encoding='utf-8').read())
s = open(orig, encoding='utf-8').read()
A = "// === SET A: FLOODED STREET + CARLA'S HOUSE (x = 0) ==="
B = "// ---------- clouds (painted billboards far away) ----------"
C = "// ---------- per-frame world (sachet) ----------"
D = "function drawActors(list, cam) {"
for k in (A, B, C, D):
    assert s.count(k) == 1, k
world = open(base, encoding='utf-8').read() + '\n' + open(os.path.join(proj, 'world_src.js'), encoding='utf-8').read() + '\n'
state = open(os.path.join(proj, 'world_state.js'), encoding='utf-8').read() + '\n'
i, j = s.index(A), s.index(B)
s = s[:i] + world + s[j:]
i, j = s.index(C), s.index(D)
s = s[:i] + state + s[j:]
open(mj, 'w', encoding='utf-8').write(s)
print('spliced', mj, len(s.splitlines()), 'lines')
