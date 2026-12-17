#!/usr/bin/env python3
"""지면에 쓰는 선 그림(SVG)을 만듭니다.
   - 요일 운동 3동작 인체 도해
   - 동백꽃 4단계 따라 그리기
   - 딱지 접기 4단계
"""
import os, math

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "images")
os.makedirs(OUT, exist_ok=True)

INK = "#3d3428"
SOFT = "#8b8071"
ACC = "#a33d24"
PAPER = "#f7efdd"
PAPER_A = "#f2c79c"
PAPER_B = "#c9ded4"

HEAD = f'<circle cx="100" cy="42" r="17" fill="none" stroke="{INK}" stroke-width="4.5"/>'
HAIR = f'<path d="M84 38 Q100 20 116 38" fill="none" stroke="{INK}" stroke-width="4.5" stroke-linecap="round"/>'
BODY = (f'<path d="M100 59 L100 70" stroke="{INK}" stroke-width="4.5" stroke-linecap="round"/>'
        f'<path d="M74 80 Q100 68 126 80 L122 150 L78 150 Z" fill="none" stroke="{INK}" '
        f'stroke-width="4.5" stroke-linejoin="round"/>')


def chair():
    return (f'<rect x="58" y="70" width="84" height="82" rx="10" fill="none" stroke="{SOFT}" stroke-width="4"/>'
            f'<rect x="44" y="148" width="112" height="12" rx="5" fill="{PAPER}" stroke="{SOFT}" stroke-width="4"/>'
            f'<path d="M54 160 L50 208 M146 160 L150 208" stroke="{SOFT}" stroke-width="4" stroke-linecap="round"/>')


def legs():
    return (f'<path d="M86 150 L80 178 L80 204" fill="none" stroke="{INK}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<path d="M114 150 L120 178 L120 204" fill="none" stroke="{INK}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<path d="M74 204 L86 204 M114 204 L126 204" stroke="{INK}" stroke-width="4.5" stroke-linecap="round"/>')


def svg(body, label, w=200, h=224):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" '
            f'role="img" aria-label="{label}">{body}</svg>')


def arrow(x1, y1, x2, y2, color=ACC, w=3.4, dash="7 6"):
    return (f'<path d="M{x1} {y1} L{x2} {y2}" stroke="{color}" stroke-width="{w}" stroke-linecap="round" '
            f'stroke-dasharray="{dash}" fill="none"/>')


def arc_arrow(cx, cy, r, a0, a1, color=ACC, w=3.4, dash="8 7"):
    """원호 화살표 (각도: 도, 시계방향 증가)"""
    x0 = cx + r * math.cos(math.radians(a0))
    y0 = cy + r * math.sin(math.radians(a0))
    x1 = cx + r * math.cos(math.radians(a1))
    y1 = cy + r * math.sin(math.radians(a1))
    large = 1 if abs(a1 - a0) > 180 else 0
    sweep = 1 if a1 > a0 else 0
    return (f'<path d="M{x0:.1f} {y0:.1f} A{r} {r} 0 {large} {sweep} {x1:.1f} {y1:.1f}" fill="none" '
            f'stroke="{color}" stroke-width="{w}" stroke-dasharray="{dash}" stroke-linecap="round"/>')


def head_tip(x, y, color=ACC):
    """화살촉(작은 삼각형)"""
    return f'<circle cx="{x}" cy="{y}" r="4.6" fill="{color}"/>'


# ── ① 양팔 벌려 크게 돌리기 ──────────────────────────
b = chair() + HEAD + HAIR + BODY + legs()
# 팔: 어깨에서 옆으로
b += (f'<path d="M76 82 L50 72" stroke="{INK}" stroke-width="4.5" stroke-linecap="round"/>'
      f'<path d="M124 82 L150 72" stroke="{INK}" stroke-width="4.5" stroke-linecap="round"/>'
      f'<circle cx="50" cy="72" r="5.5" fill="{INK}"/>'
      f'<circle cx="150" cy="72" r="5.5" fill="{INK}"/>')
# 팔 돌리는 원
b += arc_arrow(50, 72, 22, 40, 320, ACC, 3.2, "7 6")
b += arc_arrow(150, 72, 22, 220, 140, ACC, 3.2, "7 6")
b += head_tip(50 + 22 * math.cos(math.radians(320)), 72 + 22 * math.sin(math.radians(320)))
b += head_tip(150 + 22 * math.cos(math.radians(140)), 72 + 22 * math.sin(math.radians(140)))
open(os.path.join(OUT, "exercise-1.svg"), "w").write(svg(b, "의자에 앉아 양팔을 옆으로 벌리고 크게 돌리는 모습"))

# ── ② 어깨 으쓱했다 내리기 ───────────────────────────
b = chair() + HEAD + HAIR + BODY + legs()
b += (f'<path d="M76 82 L72 112 L74 140" fill="none" stroke="{INK}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>'
      f'<path d="M124 82 L128 112 L126 140" fill="none" stroke="{INK}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>')
# 어깨 올리는 화살표 (양쪽)
for x in (64, 136):
    b += (f'<path d="M{x} 64 L{x} 42" stroke="{ACC}" stroke-width="3.4" stroke-dasharray="7 6" stroke-linecap="round"/>'
          f'<path d="M{x-7} 50 L{x} 40 L{x+7} 50" fill="none" stroke="{ACC}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>')
b += f'<path d="M86 76 Q100 66 114 76" fill="none" stroke="{ACC}" stroke-width="3" stroke-dasharray="5 5"/>'
open(os.path.join(OUT, "exercise-2.svg"), "w").write(svg(b, "의자에 앉아 어깨를 위로 으쓱 올렸다 내리는 모습"))

# ── ③ 팔꿈치 굽혀 가슴 앞으로 모았다 펴기 ────────────
b = chair() + HEAD + HAIR + BODY + legs()
b += (f'<path d="M76 82 L62 110 L88 118" fill="none" stroke="{INK}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>'
      f'<path d="M124 82 L138 110 L112 118" fill="none" stroke="{INK}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>'
      f'<circle cx="88" cy="118" r="5.5" fill="{INK}"/><circle cx="112" cy="118" r="5.5" fill="{INK}"/>')
# 바깥으로 펴는 화살표
b += arrow(84, 126, 54, 122)
b += head_tip(52, 122)
b += f'<path d="M60 114 L50 122 L60 130" fill="none" stroke="{ACC}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>'
b += arrow(116, 126, 146, 122)
b += f'<path d="M140 114 L150 122 L140 130" fill="none" stroke="{ACC}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>'
open(os.path.join(OUT, "exercise-3.svg"), "w").write(svg(b, "의자에 앉아 팔꿈치를 굽혀 가슴 앞에서 모았다가 옆으로 펴는 모습"))


# ══════════════════════════════════════════════════
# 동백꽃 4단계
# ══════════════════════════════════════════════════
def petal(cx, cy, ang, length=46, width=30, stroke=INK, sw=3.2, fill="none"):
    dx, dy = math.cos(math.radians(ang)), math.sin(math.radians(ang))
    nx, ny = -dy, dx
    tipx, tipy = cx + dx * length, cy + dy * length
    c1x, c1y = cx + dx * length * .45 + nx * width, cy + dy * length * .45 + ny * width
    c2x, c2y = cx + dx * length * .45 - nx * width, cy + dy * length * .45 - ny * width
    return (f'<path d="M{cx} {cy} Q{c1x:.1f} {c1y:.1f} {tipx:.1f} {tipy:.1f} '
            f'Q{c2x:.1f} {c2y:.1f} {cx} {cy} Z" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>')


CX, CY = 62, 78
angles = [-90, -18, 54, 126, 198]

# 1단계: 꽃심 동그라미 + 꽃잎 자리 (옅은 안내선)
b = (f'<circle cx="{CX}" cy="{CY}" r="9" fill="none" stroke="{SOFT}" stroke-width="3" stroke-dasharray="4 4"/>')
for a in angles:
    b += petal(CX, CY, a, 42, 26, SOFT, 2.4)
b += (f'<text x="66" y="82" font-size="13" fill="{ACC}" font-family="sans-serif">1</text>')
open(os.path.join(OUT, "draw-camellia-1.svg"), "w").write(
    svg(b + f'<text x="96" y="16" font-size="13" fill="{SOFT}" font-family="sans-serif">꽃심 + 꽃잎 자리</text>',
        "동백꽃 그리기 1단계 — 가운데 작은 동그라미와 꽃잎 다섯 자리", 160, 160))

# 2단계: 꽃잎 겹쳐 그리기
b = ""
for a in angles:
    b += petal(CX, CY, a, 48, 30, INK, 3.2, "#fdf3ea")
b += f'<circle cx="{CX}" cy="{CY}" r="10" fill="#fdf3ea" stroke="{INK}" stroke-width="3.2"/>'
open(os.path.join(OUT, "draw-camellia-2.svg"), "w").write(
    svg(b, "동백꽃 그리기 2단계 — 꽃잎 다섯 장을 겹쳐 그리기", 160, 160))

# 3단계: 꽃술
b = ""
for a in angles:
    b += petal(CX, CY, a, 48, 30, INK, 3.2, "#fdf3ea")
b += f'<circle cx="{CX}" cy="{CY}" r="11" fill="#f6e2b8" stroke="{INK}" stroke-width="3"/>'
for i in range(9):
    a = -90 + i * 40
    x = CX + 8 * math.cos(math.radians(a))
    y = CY + 8 * math.sin(math.radians(a))
    x2 = CX + 20 * math.cos(math.radians(a))
    y2 = CY + 20 * math.sin(math.radians(a))
    b += (f'<path d="M{x:.1f} {y:.1f} L{x2:.1f} {y2:.1f}" stroke="{INK}" stroke-width="2.2"/>'
          f'<circle cx="{x2:.1f}" cy="{y2:.1f}" r="3" fill="#d9a13a"/>')
open(os.path.join(OUT, "draw-camellia-3.svg"), "w").write(
    svg(b, "동백꽃 그리기 3단계 — 가운데에 꽃술 그리기", 160, 160))

# 4단계: 잎과 가지
b = ""
b += f'<path d="M{CX-6} 128 Q{CX-4} 150 {CX+2} 158" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>'
for (lx, ly, ang, sc) in [(28, 120, 150, 1.0), (96, 118, 20, 1.0), (44, 146, 200, .85)]:
    dx, dy = math.cos(math.radians(ang)), math.sin(math.radians(ang))
    nx, ny = -dy, dx
    tipx, tipy = lx + dx * 40 * sc, ly + dy * 34 * sc
    c1x, c1y = lx + dx * 40 * sc * .45 + nx * 13 * sc, ly + dy * 34 * sc * .45 + ny * 13 * sc
    c2x, c2y = lx + dx * 40 * sc * .45 - nx * 13 * sc, ly + dy * 34 * sc * .45 - ny * 13 * sc
    b += (f'<path d="M{lx} {ly} Q{c1x:.1f} {c1y:.1f} {tipx:.1f} {tipy:.1f} '
          f'Q{c2x:.1f} {c2y:.1f} {lx} {ly} Z" fill="#e3ecd8" stroke="#3f5c3a" stroke-width="2.6"/>')
    b += f'<path d="M{lx} {ly} L{tipx:.1f} {tipy:.1f}" stroke="#3f5c3a" stroke-width="1.6"/>'
for a in angles:
    b += petal(CX, CY, a, 46, 29, INK, 3.1, "#fdf3ea")
b += f'<circle cx="{CX}" cy="{CY}" r="10" fill="#f6e2b8" stroke="{INK}" stroke-width="2.6"/>'
for i in range(7):
    a = -90 + i * 52
    b += f'<circle cx="{CX + 9 * math.cos(math.radians(a)):.1f}" cy="{CY + 9 * math.sin(math.radians(a)):.1f}" r="2.6" fill="#d9a13a"/>'
open(os.path.join(OUT, "draw-camellia-4.svg"), "w").write(
    svg(b, "동백꽃 그리기 4단계 — 잎과 가지를 더해 완성", 160, 160))


# ══════════════════════════════════════════════════
# 딱지 접기 4단계
# ══════════════════════════════════════════════════
def rect(x, y, w, h, fill, stroke=INK, sw=2.6, rx=0):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>'


def poly(pts, fill, stroke=INK, sw=2.6):
    p = " ".join(f"{x:.1f},{y:.1f}" for x, y in pts)
    return f'<polygon points="{p}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" stroke-linejoin="round"/>'


def dash(x1, y1, x2, y2, color=ACC):
    return f'<path d="M{x1} {y1} L{x2} {y2}" stroke="{color}" stroke-width="2.4" stroke-dasharray="5 5" fill="none"/>'


# 1단계 — 긴 띠 두 개
b = rect(18, 46, 46, 68, PAPER_A, rx=3)
b += dash(41, 46, 41, 114)
b += rect(96, 46, 46, 68, PAPER_B, rx=3)
b += dash(119, 46, 119, 114)
b += f'<text x="30" y="140" font-size="12" fill="{SOFT}" font-family="sans-serif">①</text>'
b += f'<text x="108" y="140" font-size="12" fill="{SOFT}" font-family="sans-serif">②</text>'
open(os.path.join(OUT, "fold-ttakji-1.svg"), "w").write(
    svg(b, "딱지 접기 1단계 — 색종이 두 장을 세로로 반 접어 긴 띠 두 개를 만듭니다", 160, 160))

# 2단계 — 십자로 겹치기
b = rect(52, 24, 56, 112, PAPER_A, rx=3)
b += rect(24, 52, 112, 56, PAPER_B, rx=3)
open(os.path.join(OUT, "fold-ttakji-2.svg"), "w").write(
    svg(b, "딱지 접기 2단계 — 두 띠를 십자 모양으로 겹칩니다", 160, 160))

# 3단계 — 네 귀를 삼각형으로 접기
b = rect(52, 40, 56, 80, PAPER_A, rx=2)
b += rect(40, 52, 80, 56, PAPER_B, rx=2)
b += poly([(52, 40), (108, 40), (80, 68)], PAPER_A, INK, 2.2)
b += poly([(52, 120), (108, 120), (80, 92)], PAPER_A, INK, 2.2)
b += poly([(40, 52), (40, 108), (68, 80)], PAPER_B, INK, 2.2)
b += poly([(120, 52), (120, 108), (92, 80)], PAPER_B, INK, 2.2)
b += f'<path d="M80 68 L80 92 M68 80 L92 80" stroke="{SOFT}" stroke-width="1.8" stroke-dasharray="4 4"/>'
open(os.path.join(OUT, "fold-ttakji-3.svg"), "w").write(
    svg(b, "딱지 접기 3단계 — 네 귀를 가운데로 삼각형이 되게 접습니다", 160, 160))

# 4단계 — 완성
b = rect(32, 32, 96, 96, PAPER_B, rx=2)
b += poly([(32, 32), (80, 80), (32, 128)], "none", INK, 2.2)
b += poly([(32, 32), (80, 80), (128, 32)], "none", INK, 2.2)
b += f'<path d="M80 80 L128 32 L128 128 L80 80" fill="{PAPER_A}" stroke="{INK}" stroke-width="2.2" '
b += 'stroke-linejoin="round"/>'
b += f'<path d="M80 80 L128 128" stroke="{SOFT}" stroke-width="1.8" stroke-dasharray="4 4"/>'
b += f'<text x="52" y="152" font-size="12" fill="{SOFT}" font-family="sans-serif">완성!</text>'
open(os.path.join(OUT, "fold-ttakji-4.svg"), "w").write(
    svg(b, "딱지 접기 4단계 — 마지막 삼각형을 틈에 밀어 넣으면 딱지 완성", 160, 160))

print("saved:", sorted(f for f in os.listdir(OUT) if f.endswith(".svg")))
