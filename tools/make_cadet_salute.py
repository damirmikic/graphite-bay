"""Build cadet_salute.png from cadet_0.png so the saluting cadet matches the
rest of his sprites (same face, uniform and line style).

The old salute was cut from victory-sheet.jpg, which is drawn in a different
style, so the cadet turned into another character when he saluted.

Run from the project folder after tools/cut_sprites.py:
    python tools/make_cadet_salute.py
"""
import math
from PIL import Image, ImageDraw
import numpy as np

SPR = 'assets/sprites'
PAD_LEFT = 18
ELBOW = (-4, 40)          # in cadet_0 pixel coordinates (x may go past the left edge)
BROW = (15, 20)           # where the saluting hand meets the forehead
INK, PAPER = (35, 35, 35, 255), (255, 255, 255, 255)

src = Image.open(f'{SPR}/cadet_0.png').convert('RGBA')
W, H = src.size
a = np.array(src)

# 1) Body without the hanging right arm (viewer's left); redraw the coat edge and halo.
y0, y1 = 42, 84
edge = lambda y: int(round(13 + (y - y0) * 3 / (y1 - y0)))
body = a.copy()
for y in range(36, 103):
    body[y, :edge(min(max(y, y0), y1)) if y <= y1 else 15] = 0
for y in range(y0, y1 + 1):
    x = edge(y)
    body[y, x:x + 2] = INK
    body[y, max(0, x - 3):x] = PAPER

CW, CH = W + PAD_LEFT, H
body_img = Image.new('RGBA', (CW, CH), (0, 0, 0, 0))
body_img.alpha_composite(Image.fromarray(body), (PAD_LEFT, 0))
S = (16 + PAD_LEFT, 46)
E = (ELBOW[0] + PAD_LEFT, ELBOW[1])
B = (BROW[0] + PAD_LEFT, BROW[1])

def stroke(pts, w):
    m = Image.new('L', (CW, CH), 0)
    g = ImageDraw.Draw(m)
    g.line(pts, fill=255, width=w)
    for p in pts:
        g.ellipse([p[0] - w / 2 + .5, p[1] - w / 2 + .5, p[0] + w / 2 - .5, p[1] + w / 2 - .5], fill=255)
    return m

tex = src.crop((18, 64, 28, 76))          # the coat's own pencil shading
tiled = Image.new('RGBA', (CW, CH))
for ty in range(0, CH, tex.height):
    for tx in range(0, CW, tex.width):
        tiled.paste(tex, (tx, ty))

# 2) Upper arm: halo and outline under the body, fill over it, so the sleeve
#    joins the shoulder without a seam.
out = Image.new('RGBA', (CW, CH), (0, 0, 0, 0))
out.paste(PAPER, (0, 0), stroke([S, E], 19))
out.paste(INK, (0, 0), stroke([S, E], 15))
out.alpha_composite(body_img)
upper = Image.new('RGBA', (CW, CH), (0, 0, 0, 0))
upper.paste(tiled, (0, 0), stroke([S, E], 11))
out.alpha_composite(upper)

# 3) Forearm in front of the head, up to the brow.
fore = Image.new('RGBA', (CW, CH), (0, 0, 0, 0))
fore.paste(PAPER, (0, 0), stroke([E, B], 15))
fore.paste(INK, (0, 0), stroke([E, B], 13))
fore.paste(tiled, (0, 0), stroke([E, B], 9))
fore.paste(tiled, (0, 0), stroke([E, E], 11))   # smooth the elbow
out.alpha_composite(fore)

# 4) His own hand from cadet_0, flat at the brow.
dx, dy = B[0] - E[0], B[1] - E[1]
n = math.hypot(dx, dy)
hand = src.crop((2, 85, 15, 99)).rotate(math.degrees(math.atan2(-dy, dx)) + 90,
                                        resample=Image.BICUBIC, expand=True)
out.alpha_composite(hand, (int(B[0] + dx / n * 4 - hand.width / 2),
                           int(B[1] + dy / n * 4 - hand.height / 2)))

# The game draws sprites centred on x, so pad the right by as much as the arm
# sticks out on the left: the body then stays put when he salutes.
bb = out.getbbox()
extra = max(0, PAD_LEFT - bb[0])
final = Image.new('RGBA', (W + 2 * extra, CH), (0, 0, 0, 0))
final.alpha_composite(out.crop((PAD_LEFT - extra, 0, CW, CH)), (0, 0))
final.save(f'{SPR}/cadet_salute.png')
print('cadet_salute', final.width, 'x', final.height)
