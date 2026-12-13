"""Turn the background drawings in source-art/ into game backgrounds.

Run from the project folder:   python3 tools/prep_backgrounds.py
Makes assets/backgrounds/bg0.jpg ... bg9.jpg (one per comic panel, left to right).
The game colours each panel and multiplies the drawing over it, so the paper
must come out pure white and the lines a little lighter than the characters.
Needs:                         numpy + ffmpeg on PATH.
"""
import os, subprocess
import numpy as np

def box_blur(img, r):
    """Fast separable 2D box blur using cumulative sums."""
    h, w = img.shape
    p = np.pad(img, ((0, 0), (r, r)), mode='edge')
    cs = np.cumsum(np.pad(p, ((0, 0), (1, 0))), axis=1)
    horiz = (cs[:, 2 * r + 1:] - cs[:, :w]) / (2 * r + 1)
    p = np.pad(horiz, ((r, r), (0, 0)), mode='edge')
    cs = np.cumsum(np.pad(p, ((1, 0), (0, 0))), axis=0)
    return (cs[2 * r + 1:, :] - cs[:h, :]) / (2 * r + 1)

os.makedirs('assets/backgrounds', exist_ok=True)
for i in range(10):
    src = f'source-art/background-{i}.png'
    if not os.path.exists(src):
        src = f'source-art/background-{i}.jpg'
    if not os.path.exists(src):
        continue
    raw = subprocess.check_output([
        'ffmpeg', '-v', 'error', '-i', src,
        '-vf', 'scale=1500:843:flags=lanczos',
        '-f', 'rawvideo', '-pix_fmt', 'gray', '-'
    ])
    g = np.frombuffer(raw, dtype=np.uint8).reshape(843, 1500).astype(np.float32)
    paper = box_blur(box_blur(g, 36), 36)                # even out lighting on the paper
    n = np.clip(g / np.maximum(paper, 1.0) * 255.0, 0, 255)
    n = np.clip((n - 70.0) / 165.0, 0.0, 1.0) * 255.0    # paper -> white
    n = 255.0 - (255.0 - n) * 0.85                       # lines 15% lighter
    out = np.clip(n, 0, 255).astype(np.uint8)
    subprocess.run([
        'ffmpeg', '-v', 'error', '-y',
        '-f', 'rawvideo', '-pix_fmt', 'gray', '-s', '1500x843', '-i', '-',
        '-q:v', '5', f'assets/backgrounds/bg{i}.jpg'
    ], input=out.tobytes(), check=True)
    print('bg', i)
