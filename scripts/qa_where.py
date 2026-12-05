"""Where the qa_motion gate fails: prints the frame numbers of dead runs (>= 0.5 s) and hard cuts, using the gate's
own measurements. Usage (kit venv python): qa_where.py <video.mp4> <cache.npz>  (the npz is made on first run).
First made for bangka-ep1 (2026-12-05)."""
import sys, subprocess, os, numpy as np
kit = os.path.join(os.environ.get("STICKGUY_KIT", os.path.join(os.path.expanduser("~"), "stickguy-kit")), "tools", "study"); v = sys.argv[1]; npz = sys.argv[2]
if not os.path.exists(npz): subprocess.run([sys.executable, os.path.join(kit, 'motion.py'), v, npz], check=True)
z = np.load(npz); D = {k: z['data'][:, i] for i, k in enumerate(z['cols'])}
cam = np.maximum(D['glob_mag'], np.abs(D['scale'] - 1) * 90); loc = D['moving_frac']
dead = (cam <= 0.08) & (loc <= 0.01)
i = 0; print("dead runs >= 0.5 s:")
while i < len(dead):
    if dead[i]:
        j = i
        while j < len(dead) and dead[j]: j += 1
        if j - i >= 15: print(f"  f{i}-{j-1}  {(j-i)/30:.2f}s")
        i = j
    else: i += 1
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', v, '-vf', 'scale=36:64:flags=area', '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-'], capture_output=True).stdout
V = np.frombuffer(raw, np.uint8).reshape(-1, 64, 36, 3).astype(np.float32)
H = np.array([np.concatenate([np.histogram(f[..., c], 16, (0, 256))[0] for c in range(3)]) / f[..., 0].size for f in V])
d1 = np.abs(H[1:] - H[:-1]).sum(1); d8 = np.abs(H[8:] - H[:-8]).sum(1); i = 0
print("hard cuts:")
while i < len(d8):
    if d8[i] > 0.9:
        j = i
        while j < len(d8) and d8[j] > 0.9: j += 1
        seg = d1[i:j + 8]
        if seg.max() / max(seg.sum(), 1e-6) > 0.5: print(f"  near f{i + int(seg.argmax())}  (window f{i}-{j+8})  peak {seg.max():.2f}")
        i = j + 8
    else: i += 1
