#!/usr/bin/env python3
"""에브리데이 포스트 — 홈 화면(앱) 아이콘을 그립니다.

    python3 tools/make_pwa_icons.py            # 미리보기 (qa-tmp/)
    python3 tools/make_pwa_icons.py --final    # icons/ 에 실제 파일

아이콘은 산호빛 원 안의 크림색 '포' 한 글자입니다. 작게 줄여도(36~48px)
한글 '포'가 또렷하게 읽히도록 굵은 산세리프로 그립니다.

만들어지는 파일 (icons/):
    icon-192.png · icon-512.png                     (purpose any — 여백 있는 아이콘)
    icon-192-maskable.png · icon-512-maskable.png   (purpose maskable — 안전영역 80% 안에 심볼)
    apple-touch-icon-180.png                        (아이폰 홈 화면용 — 모서리는 애플이 깎습니다)
"""
import os
import sys

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ICONS = os.path.join(ROOT, "icons")
PREVIEW = os.path.join(ROOT, "qa-tmp")

FONT_SANS = "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.ttf"

CREAM = (255, 250, 240)
CORAL = (224, 86, 60)
CORAL_TOP = (238, 122, 88)
CORAL_BOTTOM = (188, 64, 40)

S = 1024   # 그리는 크기 — 마지막에 실제 크기로 줄입니다.


def font(size):
    return ImageFont.truetype(FONT_SANS, size)


def background(size):
    """따뜻한 크림 바탕 — 위는 살구빛, 아래는 종이빛. 왼쪽 위에서 빛이 듭니다."""
    col = Image.new("RGB", (1, size), (255, 224, 192))
    px = col.load()
    for y in range(size):
        t = y / max(1, size - 1)
        px[0, y] = (round(255 + (255 - 255) * t),
                    round(224 + (249 - 224) * t),
                    round(192 + (237 - 192) * t))
    img = col.resize((size, size), Image.BICUBIC)

    glow = Image.new("L", (size, size), 0)
    ImageDraw.Draw(glow).ellipse([-size * 0.35, -size * 0.45, size * 0.75, size * 0.55], fill=80)
    glow = glow.filter(ImageFilter.GaussianBlur(size * 0.12))
    return Image.composite(Image.new("RGB", (size, size), (255, 236, 210)), img, glow)


def circle_mask(size, cx, cy, r):
    m = Image.new("L", (size, size), 0)
    ImageDraw.Draw(m).ellipse([cx - r, cy - r, cx + r, cy + r], fill=255)
    return m


def symbol_layer(size, scale=1.0):
    """투명한 바탕 위에 산호빛 원과 크림색 '포'를 그립니다. scale=1 이면 꽉 차게."""
    r = size * 0.365 * scale
    cx = cy = size / 2
    layer = Image.new("RGBA", (size, size), (0, 0, 0, 0))

    # 1) 바닥 그림자
    sh = Image.new("L", (size, size), 0)
    ImageDraw.Draw(sh).ellipse([cx - r, cy - r + size * 0.022, cx + r, cy + r + size * 0.022], fill=255)
    sh = sh.filter(ImageFilter.GaussianBlur(size * 0.022)).point(lambda v: int(v * 0.30))
    layer.paste((120, 62, 34, 255), (0, 0), sh)

    # 2) 원 — 위에서 비추는 산호빛, 아래로 갈수록 조금 깊어집니다.
    disc = Image.new("RGB", (size, size), CORAL_BOTTOM)
    d = ImageDraw.Draw(disc)
    for i in range(64):
        t = i / 63
        rr = r * (1 - t * 0.01)
        d.ellipse([cx - rr, cy - rr + size * 0.014 * t, cx + rr, cy + rr - size * 0.012 * t],
                  fill=(round(CORAL_TOP[0] + (CORAL[0] - CORAL_TOP[0]) * t),
                        round(CORAL_TOP[1] + (CORAL[1] - CORAL_TOP[1]) * t),
                        round(CORAL_TOP[2] + (CORAL[2] - CORAL_TOP[2]) * t)))
    layer.paste(disc, (0, 0), circle_mask(size, cx, cy, r))

    # 3) '포' — 굵은 산세리프, 윤곽선을 같은 색으로 덧그려 더 두껍게.
    d = ImageDraw.Draw(layer)
    d.text((cx, cy + size * 0.008 * scale), "포", font=font(int(size * 0.44 * scale)),
           fill=CREAM, anchor="mm", stroke_width=int(size * 0.016 * scale), stroke_fill=CREAM)
    return layer


def icon(size, scale=1.0, rounded=True):
    img = background(S)
    img = Image.alpha_composite(img.convert("RGBA"), symbol_layer(S, scale))
    out = img.convert("RGB").resize((size, size), Image.LANCZOS)
    if not rounded:
        return out
    mask = Image.new("L", (size * 4, size * 4), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, size * 4 - 1, size * 4 - 1],
                                           radius=int(size * 4 * 0.22), fill=255)
    mask = mask.resize((size, size), Image.LANCZOS)
    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    canvas.paste(out, (0, 0), mask)
    return canvas


def main():
    if "--final" not in sys.argv:
        os.makedirs(PREVIEW, exist_ok=True)
        icon(512).save(os.path.join(PREVIEW, "icon-512.png"))
        icon(512, 0.8, rounded=False).save(os.path.join(PREVIEW, "icon-maskable-512.png"))
        icon(192).save(os.path.join(PREVIEW, "icon-192.png"))
        print("· qa-tmp/ 에 미리보기를 만들었습니다.")
        return

    os.makedirs(ICONS, exist_ok=True)
    icon(192).save(os.path.join(ICONS, "icon-192.png"))
    icon(512).save(os.path.join(ICONS, "icon-512.png"))
    # maskable — 바탕은 꽉 채우고, 심볼은 안전영역(가운데 80%) 안으로.
    icon(192, 0.78, rounded=False).save(os.path.join(ICONS, "icon-192-maskable.png"))
    icon(512, 0.78, rounded=False).save(os.path.join(ICONS, "icon-512-maskable.png"))
    # 아이폰 — 꽉 찬 사각형(애플이 모서리를 깎습니다).
    icon(180, 1.0, rounded=False).save(os.path.join(ICONS, "apple-touch-icon-180.png"))
    print("· icons/ 에 5개 파일을 만들었습니다.")


if __name__ == "__main__":
    main()
