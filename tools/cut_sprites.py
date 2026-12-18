"""Cut character sprites and props out of the pencil sheets in source-art/.

Run from the project folder:   python3 tools/cut_sprites.py
Needs:                         numpy + ffmpeg on PATH.

Each cell of a sheet becomes one transparent PNG in assets/sprites/.
The paper around a drawing becomes transparent; the paper inside the
outline stays white, so characters don't look see-through.
"""
from collections import deque
import os, struct, subprocess, sys, zlib
import numpy as np

OUT = 'assets/sprites'
os.makedirs(OUT, exist_ok=True)

def _write_png(path, rgba):
    h, w, _ = rgba.shape
    raw = b''.join(b'\x00' + rgba[y].tobytes() for y in range(h))
    def chunk(tag, data):
        return struct.pack('>I', len(data)) + tag + data + struct.pack('>I', zlib.crc32(tag + data) & 0xffffffff)
    ihdr = struct.pack('>IIBBBBB', w, h, 8, 6, 0, 0, 0)
    png = b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', ihdr) + chunk(b'IDAT', zlib.compress(raw, 9)) + chunk(b'IEND', b'')
    with open(path, 'wb') as f:
        f.write(png)

def _read_gray(path):
    info = subprocess.check_output([
        'ffprobe', '-v', 'error', '-select_streams', 'v:0',
        '-show_entries', 'stream=width,height', '-of', 'csv=p=0:s=x', path
    ]).decode().strip()
    w, h = map(int, info.split('x'))
    raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', path, '-f', 'rawvideo', '-pix_fmt', 'gray', '-'])
    return np.frombuffer(raw, dtype=np.uint8).reshape(h, w)

def _resize_rgba(rgba, scale):
    h, w, _ = rgba.shape
    nw, nh = max(1, int(round(w * scale))), max(1, int(round(h * scale)))
    p = subprocess.run(
        ['ffmpeg', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', f'{w}x{h}', '-i', '-',
         '-vf', f'scale={nw}:{nh}:flags=area', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'],
        input=rgba.tobytes(), stdout=subprocess.PIPE, check=True
    )
    return np.frombuffer(p.stdout, dtype=np.uint8).reshape(nh, nw, 4)

def _dilate(mask, r):
    h, w = mask.shape
    out = np.zeros_like(mask)
    for dy in range(-r, r + 1):
        y0s, y1s = max(0, -dy), min(h, h - dy)
        y0d, y1d = max(0, dy), min(h, h + dy)
        for dx in range(-r, r + 1):
            x0s, x1s = max(0, -dx), min(w, w - dx)
            x0d, x1d = max(0, dx), min(w, w + dx)
            out[y0d:y1d, x0d:x1d] |= mask[y0s:y1s, x0s:x1s]
    return out

def _erode(mask, r):
    return ~_dilate(~mask, r)

def _blur3(arr):
    p = np.pad(arr.astype(np.float32), 1, mode='edge')
    return ((p[:-2, :-2] + 2 * p[:-2, 1:-1] + p[:-2, 2:] +
             2 * p[1:-1, :-2] + 4 * p[1:-1, 1:-1] + 2 * p[1:-1, 2:] +
             p[2:, :-2] + 2 * p[2:, 1:-1] + p[2:, 2:]) / 16.0).astype(np.uint8)

def _floodfill_outside(closed):
    pad = np.pad(closed, 2, mode='constant', constant_values=False)
    ph, pw = pad.shape
    vis = np.zeros((ph, pw), dtype=bool)
    q = deque([(0, 0)])
    vis[0, 0] = True
    while q:
        y, x = q.popleft()
        for ny, nx in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
            if 0 <= ny < ph and 0 <= nx < pw and not vis[ny, nx] and not pad[ny, nx]:
                vis[ny, nx] = True
                q.append((ny, nx))
    return ~vis[2:-2, 2:-2]

def cut(path, xs, ys, names, scale, inset=12, minfrac=0.04, thr=175):
    """xs / ys: pixel positions of the grid lines (including the sheet edges).
    names: {(row, col): 'sprite_name'}. scale: resize factor for the output.
    thr: how dark a pixel must be to count as a pencil line (raise for light drawings)."""
    g = _read_gray(path)
    for (r, c), name in names.items():
        x0, x1 = xs[c] + inset, xs[c + 1] - inset
        y0, y1 = ys[r] + inset, ys[r + 1] - inset
        cell = g[y0:y1, x0:x1]
        dark = cell < thr
        blobs = _dilate(dark, 3)
        h0, w0 = blobs.shape
        lab = np.zeros((h0, w0), dtype=np.int32)
        cur = 0
        areas = {}
        for yy in range(h0):
            for xx in range(w0):
                if blobs[yy, xx] and lab[yy, xx] == 0:
                    cur += 1
                    q = deque([(yy, xx)])
                    lab[yy, xx] = cur
                    cnt = 0
                    while q:
                        cy, cx = q.popleft()
                        cnt += 1
                        for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
                            if 0 <= ny < h0 and 0 <= nx < w0 and blobs[ny, nx] and lab[ny, nx] == 0:
                                lab[ny, nx] = cur
                                q.append((ny, nx))
                    areas[cur] = cnt
        big = max(areas, key=areas.get)
        keep = np.zeros_like(dark)
        for cid, area in areas.items():
            if area > areas[big] * minfrac:
                keep |= (lab == cid) & dark
        closed = _erode(_dilate(keep, 3), 3)
        inside = _dilate(_erode(_floodfill_outside(closed), 1), 1) | keep
        alpha = _blur3(inside.astype(np.uint8) * 255)
        yy, xx = np.where(alpha > 10)
        bx0, bx1, by0, by1 = xx.min(), xx.max() + 1, yy.min(), yy.max() + 1
        tone = (np.clip((cell.astype(np.float32) - 55) / 170.0, 0, 1) ** 1.35 * 255).astype(np.uint8)
        rgba = np.stack([tone, tone, tone, alpha], axis=-1)[by0:by1, bx0:bx1]
        rgba = _resize_rgba(rgba, scale)
        _write_png(f'{OUT}/{name}.png', rgba)
        print(name, rgba.shape[1], 'x', rgba.shape[0])

chars = ['officer', 'sailor', 'kid', 'cadet', 'brute']

# Main sheet: 5 characters x 6 poses (0 = idle, 1-4 = walk, 5 = extra pose)
cut('source-art/characters-sheet.png',
    [0, 453, 906, 1359, 1813, 2266, 2720], [0, 306, 611, 917, 1224, 1530],
    {(r, c): f'{chars[r]}_{c}' for r in range(5) for c in range(6)}, 0.521)

# Actions sheet
cut('source-art/actions-sheet.png',
    [0, 544, 1088, 1632, 2176, 2720], [0, 382, 765, 1147, 1530],
    {(0, 0): 'sailor_jump', (0, 1): 'sailor_flail', (0, 2): 'sailor_windup', (0, 3): 'sailor_punch',
     (0, 4): 'sailor_hurt', (1, 0): 'officer_raise', (1, 1): 'officer_slash', (1, 2): 'officer_hurt',
     (1, 3): 'officer_ko', (2, 0): 'brute_hurt', (2, 1): 'brute_ko', (2, 2): 'cadet_hurt',
     (2, 3): 'kid_hurt', (3, 0): 'sailor_ko', (3, 1): 'cadet_ko'},
    0.436, minfrac=0.005)

# Victory / celebration poses (1x3 grid). kid_wave and cadet_salute are skipped here:
# this sheet draws them in another style, so tools/make_kid_wave.py and
# tools/make_cadet_salute.py build them from kid_0 and cadet_0 instead.
cut('source-art/victory-sheet.jpg',
    [21, 341, 682, 1001], [22, 660],
    {(0, 1): 'sailor_flex'}, 0.29, inset=10, minfrac=0.05, thr=192)

# Hammer enemy / Foreman Ironjaw sheet (2x5 grid: idle, 4-frame walk, raise, slam, exhaust, hurt, ko)
cut('source-art/hammer-sheet.jpg',
    [0, 204, 409, 614, 819, 1024], [0, 288, 576],
    {(0, 0): 'hammer_0', (0, 1): 'hammer_1', (0, 2): 'hammer_2', (0, 3): 'hammer_3', (0, 4): 'hammer_4',
     (1, 0): 'hammer_raise', (1, 1): 'hammer_slam', (1, 2): 'hammer_exhaust', (1, 3): 'hammer_hurt',
     (1, 4): 'hammer_ko'},
    0.72, inset=6, minfrac=0.005, thr=190)

# Rear Admiral boss sheet (2x5 grid: idle, 4-frame walk, raise, slash, exhaust, hurt, ko)
cut('source-art/admiral-sheet.jpg',
    [0, 204, 409, 614, 819, 1024], [0, 288, 576],
    {(0, 0): 'admiral_0', (0, 1): 'admiral_1', (0, 2): 'admiral_2', (0, 3): 'admiral_3', (0, 4): 'admiral_4',
     (1, 0): 'admiral_raise', (1, 1): 'admiral_slash', (1, 2): 'admiral_exhaust', (1, 3): 'admiral_hurt',
     (1, 4): 'admiral_ko'},
    0.72, inset=6, minfrac=0.004, thr=192)

# Heavy Enforcer sheet (2x5 grid: idle, 4-frame walk, windup, lunge, recover, hurt, ko)
cut('source-art/enforcer-sheet.jpg',
    [0, 204, 409, 614, 819, 1024], [0, 288, 576],
    {(0, 0): 'enforcer_0', (0, 1): 'enforcer_1', (0, 2): 'enforcer_2', (0, 3): 'enforcer_3', (0, 4): 'enforcer_4',
     (1, 0): 'enforcer_windup', (1, 1): 'enforcer_lunge', (1, 2): 'enforcer_recover', (1, 3): 'enforcer_hurt',
     (1, 4): 'enforcer_ko'},
    0.72, inset=6, minfrac=0.004, thr=192)

# Unified Garrison Officer sheet (2x5 grid: idle, 4-frame walk, raise, slash, exhaust, hurt, ko)
cut('source-art/officer-sheet.jpg',
    [20, 216, 413, 610, 807, 1004], [19, 288, 555],
    {(0, 0): 'officer_0', (0, 1): 'officer_1', (0, 2): 'officer_2', (0, 3): 'officer_3', (0, 4): 'officer_4',
     (1, 0): 'officer_raise', (1, 1): 'officer_slash', (1, 2): 'officer_exhaust', (1, 3): 'officer_hurt',
     (1, 4): 'officer_ko'},
    0.70, inset=8, minfrac=0.004, thr=192)

# Props (lighter shading, so a lighter threshold); shrunk to the size they're drawn at
cut('source-art/props-sheet.png', [52, 575, 1098, 1621, 2143, 2666], [52, 1475],
    {(0, 0): 'crate', (0, 1): 'barrel', (0, 2): 'flag', (0, 3): 'rope', (0, 4): 'lamp'},
    0.5, inset=16, minfrac=0.2, thr=205)
for name, f in [('lamp', 0.6), ('flag', 0.55), ('rope', 0.7), ('barrel', 0.6), ('crate', 0.75)]:
    p = f'{OUT}/{name}.png'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', p, '-vf', f'scale=round(iw*{f}):round(ih*{f}):flags=area', p + '.tmp.png'], check=True)
    os.replace(p + '.tmp.png', p)

# The waving boy and saluting cadet, built from their idle sprites so the frames match
subprocess.run([sys.executable, 'tools/make_kid_wave.py'], check=True)
subprocess.run([sys.executable, 'tools/make_cadet_salute.py'], check=True)
