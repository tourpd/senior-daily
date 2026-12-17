#!/usr/bin/env python3
"""금요일 다리·무릎 운동 3동작 인체 도해(SVG)를 만듭니다.
   기존 exercise-1~3.svg(팔·어깨)는 지난 호가 쓰고 있어 그대로 두고,
   다리용은 exercise-leg-1~3.svg 로 따로 만듭니다.
   쓰는 법: python3 tools/make_exercise_legs.py
"""
import os, math

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "images")
os.makedirs(OUT, exist_ok=True)

INK = "#3d3428"
SOFT = "#8b8071"
ACC = "#a33d24"
PAPER = "#f7efdd"

HEAD = f'<circle cx="100" cy="42" r="17" fill="none" stroke="{INK}" stroke-width="4.5"/>'
HAIR = f'<path d="M84 38 Q100 20 116 38" fill="none" stroke="{INK}" stroke-width="4.5" stroke-linecap="round"/>'
TORSO = (f'<path d="M100 59 L100 70" stroke="{INK}" stroke-width="4.5" stroke-linecap="round"/>'
         f'<path d="M74 80 Q100 68 126 80 L122 150 L78 150 Z" fill="none" stroke="{INK}" '
         f'stroke-width="4.5" stroke-linejoin="round"/>')


def chair():
    return (f'<rect x="58" y="70" width="84" height="82" rx="10" fill="none" stroke="{SOFT}" stroke-width="4"/>'
            f'<rect x="44" y="148" width="112" height="12" rx="5" fill="{PAPER}" stroke="{SOFT}" stroke-width="4"/>'
            f'<path d="M54 160 L50 208 M146 160 L150 208" stroke="{SOFT}" stroke-width="4" stroke-linecap="round"/>')


def svg(body, label, w=200, h=224):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" '
            f'role="img" aria-label="{label}">{body}</svg>')


def arc_arrow(cx, cy, r, a0, a1, color=ACC, w=3.4, dash="8 7"):
    x0 = cx + r * math.cos(math.radians(a0)); y0 = cy + r * math.sin(math.radians(a0))
    x1 = cx + r * math.cos(math.radians(a1)); y1 = cy + r * math.sin(math.radians(a1))
    large = 1 if abs(a1 - a0) > 180 else 0
    sweep = 1 if a1 > a0 else 0
    return (f'<path d="M{x0:.1f} {y0:.1f} A{r} {r} 0 {large} {sweep} {x1:.1f} {y1:.1f}" fill="none" '
            f'stroke="{color}" stroke-width="{w}" stroke-dasharray="{dash}" stroke-linecap="round"/>')


def tip(x, y, color=ACC):
    return f'<circle cx="{x}" cy="{y}" r="4.6" fill="{color}"/>'


def arms_down():
    return (f'<path d="M78 84 L72 128" stroke="{INK}" stroke-width="4.5" stroke-linecap="round"/>'
            f'<path d="M122 84 L128 128" stroke="{INK}" stroke-width="4.5" stroke-linecap="round"/>'
            f'<circle cx="72" cy="128" r="5" fill="{INK}"/><circle cx="128" cy="128" r="5" fill="{INK}"/>')


# ── ① 앉아서 한쪽 다리 쭉 펴기 ─────────────────────────
b = chair() + HEAD + HAIR + TORSO + arms_down()
# 왼쪽 다리는 굽힌 채로
b += (f'<path d="M86 150 L80 178 L80 204" fill="none" stroke="{INK}" stroke-width="4.5" '
      f'stroke-linecap="round" stroke-linejoin="round"/>')
b += f'<path d="M72 204 L90 204" stroke="{INK}" stroke-width="4.5" stroke-linecap="round"/>'
# 오른쪽 다리를 앞으로 쭉
b += (f'<path d="M116 150 L152 156 L182 166" fill="none" stroke="{ACC}" stroke-width="5.5" '
      f'stroke-linecap="round" stroke-linejoin="round"/>')
b += f'<path d="M176 156 L186 166 L174 172" fill="none" stroke="{ACC}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>'
# 올리는 방향 화살표
b += arc_arrow(116, 150, 56, 84, 16)
b += tip(116 + 56 * math.cos(math.radians(16)), 150 + 56 * math.sin(math.radians(16)))
open(os.path.join(OUT, "exercise-leg-1.svg"), "w").write(
    svg(b, "의자에 앉아 한쪽 다리를 무릎에서 쭉 펴 올리는 모습"))

# ── ② 발목 당겼다 밀기 ────────────────────────────────
b = chair() + HEAD + HAIR + TORSO + arms_down()
b += (f'<path d="M86 150 L80 178 L80 200" fill="none" stroke="{INK}" stroke-width="4.5" '
      f'stroke-linecap="round" stroke-linejoin="round"/>'
      f'<path d="M114 150 L120 178 L120 200" fill="none" stroke="{INK}" stroke-width="4.5" '
      f'stroke-linecap="round" stroke-linejoin="round"/>')
# 발끝을 위로 젖힌 발과 아래로 민 발
b += (f'<path d="M72 200 L90 200 L92 190" fill="none" stroke="{ACC}" stroke-width="5.5" stroke-linecap="round"/>'
      f'<path d="M112 200 L130 200 L126 212" fill="none" stroke="{ACC}" stroke-width="5.5" stroke-linecap="round"/>')
b += arc_arrow(82, 200, 18, 200, 300, ACC, 3.2, "6 5")
b += arc_arrow(122, 200, 18, 340, 40, ACC, 3.2, "6 5")
b += tip(82 + 18 * math.cos(math.radians(300)), 200 + 18 * math.sin(math.radians(300)))
b += tip(122 + 18 * math.cos(math.radians(40)), 200 + 18 * math.sin(math.radians(40)))
open(os.path.join(OUT, "exercise-leg-2.svg"), "w").write(
    svg(b, "의자에 앉아 두 발의 발끝을 위로 젖혔다가 아래로 밀며 발목을 움직이는 모습"))

# ── ③ 앉아서 다리 벌렸다 모으기 ───────────────────────
b = chair() + HEAD + HAIR + TORSO + arms_down()
b += (f'<path d="M86 150 L62 180 L58 204" fill="none" stroke="{ACC}" stroke-width="5.5" '
      f'stroke-linecap="round" stroke-linejoin="round"/>'
      f'<path d="M114 150 L138 180 L142 204" fill="none" stroke="{ACC}" stroke-width="5.5" '
      f'stroke-linecap="round" stroke-linejoin="round"/>')
b += (f'<path d="M50 204 L66 204" stroke="{ACC}" stroke-width="5.5" stroke-linecap="round"/>'
      f'<path d="M134 204 L150 204" stroke="{ACC}" stroke-width="5.5" stroke-linecap="round"/>')
b += arc_arrow(100, 158, 52, 132, 168, ACC, 3.2, "6 5")
b += arc_arrow(100, 158, 52, 48, 12, ACC, 3.2, "6 5")
b += tip(100 + 52 * math.cos(math.radians(168)), 158 + 52 * math.sin(math.radians(168)))
b += tip(100 + 52 * math.cos(math.radians(12)), 158 + 52 * math.sin(math.radians(12)))
open(os.path.join(OUT, "exercise-leg-3.svg"), "w").write(
    svg(b, "의자에 앉아 두 다리를 옆으로 벌렸다가 다시 모으는 모습"))

print("  · images/exercise-leg-1.svg ~ 3.svg 를 만들었습니다.")
