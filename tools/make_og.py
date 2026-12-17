#!/usr/bin/env python3
"""카카오톡·문자로 주소를 보냈을 때 뜨는 미리보기 그림(og.png)을 만듭니다."""
import os
from PIL import Image, ImageDraw, ImageFilter, ImageFont

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "images")
S = 2
SERIF = "/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.ttf"
SANS = "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.ttf"
SANS_B = "/workspace/work/daedong_pdf/fonts/NotoSansCJKkr-Bold.otf"

def f(path, size):
    return ImageFont.truetype(path, size * S)
W, H = 1200 * S, 630 * S
INK = (43, 37, 29)
PAPER = (251, 247, 236)
ACC = (163, 61, 36)
SOFT = (120, 108, 88)

img = Image.new("RGB", (W, H), PAPER)
d = ImageDraw.Draw(img)
for y in range(H):
    t = y / H
    d.line([(0, y), (W, y)], fill=(int(251 - 12 * t), int(247 - 14 * t), int(236 - 18 * t)))

# 위·아래 괘선
d.rectangle([70 * S, 60 * S, W - 70 * S, 66 * S], fill=INK)
d.rectangle([70 * S, H - 70 * S, W - 70 * S, H - 68 * S], fill=(190, 176, 148))

d.text((90 * S, 92 * S), "EVERYDAY POST · 매일 아침 7시", fill=ACC, font=f(SANS, 26))
d.text((86 * S, 132 * S), "에브리데이 포스트", fill=INK, font=f(SERIF, 88))
d.text((94 * S, 286 * S), "세 대 를   잇 는   일 간 지", fill=SOFT, font=f(SANS, 28))

lines = ["운동 · 그림 · 시 낭독 · 오늘의 밥상 · 손금 · 스타일 · 오목 · 낱말 퀴즈",
         "글씨는 크게, 소리로도 듣고, 한 장씩 넘겨 봅니다."]
yy = 400 * S
for ln in lines:
    d.text((92 * S, yy), ln, fill=SOFT, font=f(SANS, 24))
    yy += 52 * S

d.text((92 * S, 514 * S), "tourpd.github.io/senior-daily", fill=ACC, font=f(SANS, 24))

# 오른쪽 동백꽃 장식 (직접 그린 꽃잎 5장)
import math
cx, cy = W - 250 * S, H // 2
for ang in [-90, -18, 54, 126, 198]:
    dx, dy = math.cos(math.radians(ang)), math.sin(math.radians(ang))
    nx, ny = -dy, dx
    L, Wd = 132 * S, 62 * S
    pts = [(cx, cy)]
    for t in [0.15, 0.35, 0.55, 0.75, 0.92]:
        pass
    left = [(cx + dx * L * t + nx * Wd * math.sin(math.pi * t * .95), cy + dy * L * t + ny * Wd * math.sin(math.pi * t * .95)) for t in [i / 12 for i in range(13)]]
    right = [(cx + dx * L * t - nx * Wd * math.sin(math.pi * t * .95), cy + dy * L * t - ny * Wd * math.sin(math.pi * t * .95)) for t in [i / 12 for i in range(12, -1, -1)]]
    d.polygon(left + right, fill=(247, 236, 222), outline=(206, 178, 146))
d.ellipse([cx - 34 * S, cy - 34 * S, cx + 34 * S, cy + 34 * S], fill=(226, 186, 120))
for ang in range(0, 360, 45):
    r = 16 * S
    d.ellipse([cx + 40 * S * math.cos(math.radians(ang)) - 6 * S, cy + 40 * S * math.sin(math.radians(ang)) - 6 * S,
               cx + 40 * S * math.cos(math.radians(ang)) + 6 * S, cy + 40 * S * math.sin(math.radians(ang)) + 6 * S],
              fill=(214, 160, 60))

img = img.filter(ImageFilter.GaussianBlur(0.3 * S))
img.resize((1200, 630), Image.LANCZOS).save(os.path.join(OUT, "og.png"), optimize=True)
print("saved og.png")
