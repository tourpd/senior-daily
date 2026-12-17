#!/usr/bin/env python3
"""1970~80년대 옛 동네 배경 그림을 그려 images/ 에 저장합니다.
   (저작권 걱정 없는 자체 제작 일러스트 — ‘내 사진 추억 합성’ 놀이용)"""
from PIL import Image, ImageDraw, ImageFilter
import random, os, math

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "images")
os.makedirs(OUT, exist_ok=True)
S = 2
W, H = 1000 * S, 700 * S

ROOF  = (110, 88, 68)
ROOF_D= (94, 74, 57)
WALL  = (235, 219, 187)
WALL_D= (214, 196, 162)
WOOD  = (128, 99, 72)
GREEN = (118, 116, 74)


def lerp(a, b, t):
    return a + (b - a) * t


def canvas(top, bottom):
    img = Image.new("RGB", (W, H), bottom)
    d = ImageDraw.Draw(img)
    for y in range(H):
        t = y / H
        d.line([(0, y), (W, y)], fill=tuple(int(top[i] + (bottom[i] - top[i]) * t) for i in range(3)))
    return img, d


def grain(img, n=15000, amp=6):
    px = img.load()
    for _ in range(n):
        x, y = random.randrange(W), random.randrange(H)
        r, g, b = px[x, y]
        k = random.randint(-amp, amp)
        px[x, y] = (max(0, min(255, r + k)), max(0, min(255, g + k)), max(0, min(255, b + k)))
    return img


def vignette(img, strength=0.30):
    mask = Image.new("L", (W, H), 0)
    md = ImageDraw.Draw(mask)
    md.ellipse([-W * .28, -H * .28, W * 1.28, H * 1.28], fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(W // 10))
    return Image.composite(img, Image.blend(img, Image.new("RGB", (W, H), (54, 36, 14)), strength), mask)


def sun(d, cx, cy, r=58):
    d.ellipse([cx - r * S, cy - r * S, cx + r * S, cy + r * S], fill=(247, 224, 180))
    d.ellipse([cx - r * .68 * S, cy - r * .68 * S, cx + r * .68 * S, cy + r * .68 * S], fill=(252, 240, 208))


def hills(d):
    d.polygon([(-20, H * .44), (W * .11, H * .25), (W * .25, H * .42), (W * .39, H * .24),
               (W * .53, H * .41), (W * .67, H * .26), (W * .81, H * .42), (W * 1.02, H * .28),
               (W * 1.02, H * .66), (-20, H * .66)], fill=(213, 189, 152))
    d.polygon([(-20, H * .49), (W * .15, H * .37), (W * .31, H * .50), (W * .47, H * .39),
               (W * .63, H * .51), (W * .79, H * .41), (W * 1.02, H * .52), (W * 1.02, H * .66), (-20, H * .66)],
              fill=(199, 173, 134))


def thatch_house(d, cx, base_y, w, wall_h, roof_h, wall=(232, 216, 184), roof=(160, 138, 96), door=(132, 108, 80)):
    """초가집: 흙벽 + 둥근 초가지붕"""
    x0 = cx - w / 2
    d.rectangle([x0, base_y - wall_h, x0 + w, base_y], fill=wall)
    d.rectangle([x0, base_y - wall_h, x0 + w, base_y - wall_h + 8 * S], fill=(206, 188, 154))
    # 문
    dw = w * .26
    d.rectangle([cx - dw / 2, base_y - wall_h * .74, cx + dw / 2, base_y], fill=door)
    d.rectangle([cx - dw / 2, base_y - wall_h * .74, cx + dw / 2, base_y - wall_h * .74 + 6 * S], fill=(150, 124, 92))
    # 지붕(둥근 초가)
    pts = []
    for i in range(25):
        t = i / 24
        x = x0 - w * .09 + (w * 1.18) * t
        y = base_y - wall_h - roof_h * (math.sin(math.pi * t) ** .62)
        pts.append((x, y))
    pts += [(x0 + w * 1.09, base_y - wall_h + 9 * S), (x0 - w * .09, base_y - wall_h + 9 * S)]
    d.polygon(pts, fill=roof)
    d.polygon([(x0 - w * .09, base_y - wall_h + 9 * S), (x0 + w * 1.09, base_y - wall_h + 9 * S),
               (x0 + w * 1.06, base_y - wall_h + 17 * S), (x0 - w * .06, base_y - wall_h + 17 * S)],
              fill=(142, 122, 86))
    # 지붕 결
    for i in range(1, 9):
        t = i / 9
        bx = x0 - w * .06 + (w * 1.12) * t
        ax = cx + (bx - cx) * .18
        d.line([(bx, base_y - wall_h + 10 * S), (ax, base_y - wall_h - roof_h * .92)], fill=(146, 126, 88), width=2 * S)


def bare_tree(d, x, y, h=180, trunk=(104, 82, 60)):
    d.line([(x, y), (x + 3 * S, y - h * S)], fill=trunk, width=13 * S)
    for dx, dy, w in [(-.44, -.52, 9), (.42, -.58, 9), (-.28, -.72, 7), (.26, -.78, 7), (-.07, -.92, 6)]:
        d.line([(x + 3 * S, y - h * .42 * S), (x + dx * h * S, y + dy * h * S)], fill=trunk, width=w * S)


def leafy_tree(d, x, y, r=64, leaf=GREEN):
    d.rectangle([x - 8 * S, y - r * 1.4, x + 8 * S, y], fill=WOOD)
    for dx, dy, rr in [(-.55, -.9, .6), (.55, -.95, .62), (0, -1.3, .74), (-.1, -.68, .58)]:
        d.ellipse([x + dx * r * S - rr * r * S, y + dy * r * S - rr * r * S,
                   x + dx * r * S + rr * r * S, y + dy * r * S + rr * r * S], fill=leaf)


# ══════════════════════════════════════════════════════
# ① 옛 골목 — 1978년 겨울 오후 (원근으로 뻗은 담장)
# ══════════════════════════════════════════════════════
random.seed(31)
img, d = canvas((224, 201, 166), (247, 235, 208))
sun(d, W * .79, H * .12, 56)
hills(d)

VX, VY = W * .52, H * .645            # 골목이 사라지는 점

# ── 바닥 ──
d.polygon([(W * .435, VY), (W * .615, VY), (W * 1.08, H * 1.04), (-W * .08, H * 1.04)],
          fill=(208, 183, 143))
for _ in range(120):                   # 바닥 얼룩
    cy = random.uniform(VY, H)
    t = (cy - VY) / (H - VY)
    cx = random.uniform(-W * .05, W * 1.05)
    rw = random.uniform(20, 70) * S * (.35 + t)
    d.ellipse([cx - rw, cy - rw * .16, cx + rw, cy + rw * .16], fill=(199, 173, 132))
for _ in range(60):                    # 눈 자국 (가장자리 위주)
    cy = random.uniform(VY, H)
    t = (cy - VY) / (H - VY)
    side = random.choice([-1, 1])
    cx = VX + side * random.uniform(W * .10, W * .55) * (.3 + t)
    rw = random.uniform(16, 46) * S * (.3 + t)
    d.ellipse([cx - rw, cy - rw * .22, cx + rw, cy + rw * .22], fill=(243, 236, 219))
# 발자국
for i in range(16):
    t = i / 16
    fy = lerp(VY + 20 * S, H * .99, t)
    fx = lerp(VX, W * .44, t) + (12 * S * (1 - t)) * (1 if i % 2 else -1)
    r = lerp(3, 11, t) * S
    d.ellipse([fx - r, fy - r * 1.5, fx + r, fy + r * 1.5], fill=(190, 164, 126))

# ── 왼쪽 담장 ──
def wall_side(near_x, far_x, near_top, far_top, tilted=True):
    ny_bottom, fy_bottom = H * 1.04, VY + H * .012
    d.polygon([(near_x, ny_bottom), (far_x, fy_bottom), (far_x, far_top), (near_x, near_top)], fill=WALL)
    # 밑동(흙)
    d.polygon([(near_x, ny_bottom), (far_x, fy_bottom),
               (far_x, fy_bottom - 12 * S * .18), (near_x, ny_bottom - 22 * S)], fill=(196, 172, 132))
    # 기와지붕
    th_near, th_far = 96 * S, 9 * S
    d.polygon([(near_x, near_top), (far_x, far_top),
               (far_x, far_top - th_far), (near_x, near_top - th_near)], fill=ROOF)
    # 처마 그늘
    d.polygon([(near_x, near_top), (far_x, far_top),
               (far_x, far_top + 7 * S), (near_x, near_top + 15 * S)], fill=ROOF_D)
    # 용마루
    d.line([(near_x, near_top - th_near), (far_x, far_top - th_far)], fill=(88, 68, 51), width=6 * S)
    # 기와 골
    for i in range(1, 26):
        u = 1 - (1 - i / 26) ** 1.75
        x = lerp(near_x, far_x, u)
        y = lerp(near_top, far_top, u)
        th = lerp(th_near, th_far, u)
        d.line([(x, y + 4 * S), (x, y - th + 5 * S)], fill=(96, 76, 58), width=max(2, int(4 * S * (1 - u * .7))))
    return ny_bottom, fy_bottom, near_top, far_top


ln_b, lf_b, ln_t, lf_t = wall_side(-W * .06, VX - W * .085, H * .27, VY - H * .075)
wall_side(W * 1.06, VX + W * .085, H * .31, VY - H * .058)

# ── 왼쪽 대문 (원근 사다리꼴) ──
tx0, tx1 = W * .015, W * .105
def wall_y(x, which):
    u = (x + W * .06) / ((VX - W * .085) + W * .06)
    if which == 'b':
        return lerp(H * 1.04, VY + H * .012, u)
    return lerp(H * .27, VY - H * .075, u)

d.polygon([(tx0, wall_y(tx0, 'b')), (tx1, wall_y(tx1, 'b')),
           (tx1, lerp(wall_y(tx1, 'b'), wall_y(tx1, 't'), .60)),
           (tx0, lerp(wall_y(tx0, 'b'), wall_y(tx0, 't'), .60))], fill=(100, 78, 57))
d.line([(lerp(tx0, tx1, .5), wall_y(lerp(tx0, tx1, .5), 'b')),
        (lerp(tx0, tx1, .5), lerp(wall_y(lerp(tx0, tx1, .5), 'b'), wall_y(lerp(tx0, tx1, .5), 't'), .60))],
       fill=(78, 60, 44), width=4 * S)

# ── 오른쪽 담장의 한지 창 (하나만, 크게) ──
x0, x1 = W * .735, W * .845
y_b = H * .755
y_t = H * .655
d.polygon([(x0, y_b), (x1, y_b - 8 * S), (x1, y_t - 8 * S), (x0, y_t)], fill=(214, 196, 162))
for k in range(1, 4):
    xx = lerp(x0, x1, k / 4)
    d.line([(xx, y_b - 2 * S), (xx, y_t - 6 * S)], fill=(158, 132, 98), width=3 * S)
d.line([(x0, (y_b + y_t) / 2), (x1, (y_b + y_t) / 2 - 4 * S)], fill=(158, 132, 98), width=3 * S)

# ── 골목 끝 먼 집 · 나무 ──
thatch_house(d, VX - W * .005, VY + H * .004, W * .058, 26 * S, 22 * S,
             wall=(224, 205, 172), roof=(168, 146, 106), door=(150, 126, 96))
leafy_tree(d, VX + W * .075, VY + H * .006, r=26, leaf=(150, 142, 96))
leafy_tree(d, VX - W * .095, VY + H * .006, r=22, leaf=(156, 148, 100))

# ── 담장 뒤 나무 ──
leafy_tree(d, W * .02, H * .62, r=62, leaf=(124, 120, 76))
leafy_tree(d, W * .97, H * .60, r=58, leaf=(130, 124, 80))

# ── 전봇대 · 전선 ──
px = W * .905
d.rectangle([px, H * .10, px + 14 * S, H * .62], fill=WOOD)
for cy in (H * .16, H * .235):
    d.rectangle([px - 40 * S, cy, px + 54 * S, cy + 9 * S], fill=WOOD)
for cy, sag in [(H * .165, 46 * S), (H * .175, 74 * S), (H * .24, 40 * S)]:
    d.line([(px - 38 * S, cy), (W * .55, cy + sag), (W * .18, cy + sag * 1.5)],
           fill=(116, 94, 70), width=3 * S)
    d.line([(px + 52 * S, cy), (W, cy + sag * .5)], fill=(116, 94, 70), width=3 * S)

img = img.filter(ImageFilter.GaussianBlur(4.5 * S))          # 옛 사진처럼 살짝 흐리게
haze = Image.new("RGB", (W, H), (246, 226, 188))
img = Image.blend(img, haze, .10)
img = vignette(grain(img, 15000, 5), .32)
img.resize((1000, 700), Image.LANCZOS).save(os.path.join(OUT, "bg-alley.png"), optimize=True)

# ══════════════════════════════════════════════════════
# ② 시골 마을 — 1975년 늦가을
# ══════════════════════════════════════════════════════
random.seed(47)
img, d = canvas((226, 218, 190), (246, 238, 212))
sun(d, W * .16, H * .10, 50)
hills(d)

HZ = H * .615                       # 지평선
VX2 = W * .56

# 들판
d.rectangle([0, HZ, W, H], fill=(208, 191, 146))
for i in range(40):                  # 이랑 (지평선으로 모이게)
    t = i / 40
    bx = lerp(-W * .55, W * 1.55, t)
    d.polygon([(VX2 + (bx - VX2) * .03, HZ), (VX2 + (bx - VX2) * .03 + 4 * S, HZ),
               (bx + 10 * S, H * 1.03), (bx - 10 * S, H * 1.03)], fill=(199, 181, 137))
for _ in range(520):                 # 마른 풀
    x = random.randrange(W)
    y = random.randrange(int(HZ), H)
    d.line([(x, y), (x + random.randint(-6, 6) * S, y - random.randint(6, 22) * S)],
           fill=(188, 170, 122), width=2 * S)
# 눈 자국
for _ in range(70):
    cx = random.uniform(0, W)
    cy = random.uniform(HZ, H)
    t = (cy - HZ) / (H - HZ)
    rw = random.uniform(14, 52) * S * (.35 + t)
    d.ellipse([cx - rw, cy - rw * .18, cx + rw, cy + rw * .18], fill=(242, 236, 218))

# 먼 마을
for fx in [.20, .245, .285, .325, .365, .405, .45, .49, .53]:
    thatch_house(d, W * fx, HZ + 3 * S, W * .042, 17 * S, 15 * S,
                 wall=(224, 206, 174), roof=(170, 148, 108), door=(158, 134, 102))

# 돌담 (왼쪽에서 지평선 쪽으로)
d.polygon([(-W * .04, H * .95), (W * .30, HZ + H * .03), (W * .30, HZ + H * .05),
           (-W * .04, H * .975)], fill=(192, 172, 134))
for i in range(18):
    t = i / 18
    y = lerp(H * .95, HZ + H * .035, t)
    d.ellipse([lerp(-W * .03, W * .29, t), y - 9 * S * (1 - t * .6),
               lerp(-W * .03, W * .29, t) + 34 * S * (1 - t * .6), y + 6 * S], fill=(202, 182, 144))

# 앞쪽 초가집 두 채
thatch_house(d, W * .22, H * .90, W * .26, 138 * S, 118 * S)
thatch_house(d, W * .70, H * .94, W * .20, 112 * S, 96 * S)

# 연기
d.ellipse([W * .225, H * .90 - 138 * S - 118 * S - 30 * S, W * .225 + 30 * S, H * .90 - 138 * S - 118 * S + 4 * S],
          fill=(240, 233, 214))

# 앙상한 나무
bare_tree(d, W * .90, H * .86, h=196)
bare_tree(d, W * .80, H * .80, h=132, trunk=(112, 90, 66))

# 흙길 (좁게, 멀리로)
d.polygon([(W * .52, HZ + H * .02), (W * .575, HZ + H * .02), (W * .62, H * 1.03), (W * .44, H * 1.03)],
          fill=(213, 195, 154))
d.polygon([(W * .535, HZ + H * .02), (W * .56, HZ + H * .02), (W * .57, H * 1.03), (W * .50, H * 1.03)],
          fill=(205, 187, 146))

# 까치
for cx, cy in [(.63, .10), (.66, .125), (.69, .095)]:
    x, y = W * cx, H * cy
    d.arc([x - 13 * S, y - 7 * S, x + 1 * S, y + 7 * S], 200, 340, fill=(98, 82, 62), width=3 * S)
    d.arc([x - 1 * S, y - 7 * S, x + 13 * S, y + 7 * S], 200, 340, fill=(98, 82, 62), width=3 * S)

img = img.filter(ImageFilter.GaussianBlur(4.5 * S))
haze = Image.new("RGB", (W, H), (246, 230, 196))
img = Image.blend(img, haze, .10)
img = vignette(grain(img, 15000, 5), .30)
img.resize((1000, 700), Image.LANCZOS).save(os.path.join(OUT, "bg-village.png"), optimize=True)

print("saved:", sorted(os.listdir(OUT)))
