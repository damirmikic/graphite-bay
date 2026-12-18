"""Build kid_wave.png from kid_0.png so the waving boy matches the rest of
his sprites (same face, sweater and line style).

The old wave was cut from victory-sheet.jpg, which is drawn in a different
style, so the boy visibly swapped between two characters while waving.

Run from the project folder after tools/cut_sprites.py:
    python tools/make_kid_wave.py
"""
import math
from PIL import Image, ImageDraw
import numpy as np

SPR = 'assets/sprites'
ARM_DEG = 25      # raised arm, degrees from straight up toward the viewer's right
ARM_LEN = 38      # shoulder to wrist, in sprite pixels
PAD_TOP, PAD_RIGHT = 40, 30
INK, PAPER = (35, 35, 35, 255), (255, 255, 255, 255)

src = Image.open(f'{SPR}/kid_0.png').convert('RGBA')
W, H = src.size
a = np.array(src)

# 1) Body without the hanging right arm; redraw the sweater edge and halo.
y0, y1 = 44, 87
edge = lambda y: int(round(40 + (y - y0) * 2 / (y1 - y0)))
body = a.copy()
for y in range(38, 110):
    if y <= y1:
        body[y, edge(min(max(y, y0), y1)) + 1:] = 0
    elif y < 107:
        body[y, 43 + 1:] = 0          # old hand beside the hip
for y in range(y0, y1 + 1):
    x = edge(y)
    body[y, x - 1:x + 1] = INK
    body[y, x + 1:x + 4] = PAPER

CW, CH = W + PAD_RIGHT, H + PAD_TOP
body_img = Image.new('RGBA', (CW, CH), (0, 0, 0, 0))
body_img.alpha_composite(Image.fromarray(body), (0, PAD_TOP))

# 2) Raised sleeve: halo and outline go under the body, the hatched fill over it,
#    so the sleeve blends into the shoulder without a seam.
r = math.radians(ARM_DEG)
d = (math.sin(r), -math.cos(r))
shoulder = (41.5, 50 + PAD_TOP)
wrist = (shoulder[0] + ARM_LEN * d[0], shoulder[1] + ARM_LEN * d[1])

def stroke(width):
    m = Image.new('L', (CW, CH), 0)
    g = ImageDraw.Draw(m)
    g.line([shoulder, wrist], fill=255, width=width)
    for p, rad in ((shoulder, width / 2), (wrist, width / 2 - 1)):
        g.ellipse([p[0] - rad, p[1] - rad, p[0] + rad, p[1] + rad], fill=255)
    return m

tex = src.crop((14, 56, 36, 82))          # the sweater's own pencil hatching
tiled = Image.new('RGBA', (CW, CH))
for ty in range(0, CH, tex.height):
    for tx in range(0, CW, tex.width):
        tiled.paste(tex, (tx, ty))

out = Image.new('RGBA', (CW, CH), (0, 0, 0, 0))
out.paste(PAPER, (0, 0), stroke(20))
out.paste(INK, (0, 0), stroke(14))
out.alpha_composite(body_img)
sleeve = Image.new('RGBA', (CW, CH), (0, 0, 0, 0))
sleeve.paste(tiled, (0, 0), stroke(10))

# 3) His own hand from kid_0, turned to point along the raised arm.
hand = src.crop((44, 89, 57, 107)).rotate(180 - ARM_DEG, resample=Image.BICUBIC, expand=True)
sleeve.alpha_composite(hand, (int(wrist[0] + d[0] * 5 - hand.width / 2),
                              int(wrist[1] + d[1] * 5 - hand.height / 2)))
out.alpha_composite(sleeve)

# The game draws sprites centred on x, so pad the left by as much as the arm
# sticks out on the right: the body then stays put when he switches to waving.
bb = out.getbbox()
extra = max(0, bb[2] - W)
final = Image.new('RGBA', (W + 2 * extra, CH - bb[1]), (0, 0, 0, 0))
final.alpha_composite(out.crop((0, bb[1], W + extra, CH)), (extra, 0))
final.save(f'{SPR}/kid_wave.png')
print('kid_wave', final.width, 'x', final.height)
