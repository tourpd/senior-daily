#!/usr/bin/env python3
"""칠교 문제(도형 + 해답)를 만들어 content/_shared/tangram.json 으로 저장합니다.

해답은 tools/tangram_design.py 의 정확 덮기 풀이로 찾은 것이라 반드시 풀립니다.
"""
import json
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import tangram_design as T

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "content", "_shared", "tangram.json")
AREA = {"big1": 4, "big2": 4, "mid": 2, "square": 2, "para": 2, "small1": 1, "small2": 1}

COLORS = {
    "big1": "#e0563c", "big2": "#e08a3c", "mid": "#3f7159",
    "square": "#3c6ee0", "para": "#8b5fbf", "small1": "#eda93d", "small2": "#3fa6a0",
}

# 문제 정의 — 이름, 단계(0 입문 1 초급 2 중급 3 고급), 실루엣, 쓸 조각, 미리 놓을 조각 수, 가이드 선
PUZZLES = [
    {"id": "house", "name": "집", "emoji": "🏠", "stage": 0,
     "hint": "지붕은 큰 삼각형 하나입니다. 지붕부터 얹어 보세요.",
     "poly": [(0, 0), (4, 0), (4, 2), (2, 4), (0, 2)],
     "pieces": ["big1", "mid", "square", "para", "small1", "small2"],
     "pre": 2, "guide": True},
    {"id": "box", "name": "네모 상자", "emoji": "📦", "stage": 0,
     "hint": "큰 삼각형 하나를 먼저 놓으면 반은 끝납니다.",
     "poly": [(0, 0), (4, 0), (4, 2), (0, 2)],
     "pieces": ["big1", "mid", "small1", "small2"],
     "pre": 1, "guide": True},
    {"id": "diamond", "name": "마름모", "emoji": "🔷", "stage": 1,
     "hint": "네모 조각은 비스듬히 서서 마름모 가운데를 채웁니다.",
     "poly": [(0, 2), (2, 0), (4, 2), (2, 4)],
     "pieces": ["mid", "square", "para", "small1", "small2"],
     "pre": 0, "guide": True},
    {"id": "boat", "name": "긴 배", "emoji": "⛵", "stage": 1,
     "hint": "요트처럼 길쭉한 모양입니다. 두 큰 삼각형이 돛이 됩니다.",
     "poly": [(0, 0), (8, 0), (6, 2), (2, 2)],
     "pieces": ["big1", "big2", "mid", "small1", "small2"],
     "pre": 0, "guide": True},
    {"id": "mountain", "name": "큰 산", "emoji": "⛰️", "stage": 2,
     "hint": "일곱 조각을 모두 씁니다. 가이드 선이 없으니 아랫변부터 맞춰 보세요.",
     "poly": [(0, 0), (8, 0), (4, 4)],
     "pieces": ["big1", "big2", "mid", "square", "para", "small1", "small2"],
     "pre": 0, "guide": False},
    {"id": "hexagon", "name": "육각형", "emoji": "💠", "stage": 2,
     "hint": "좌우로 뾰족한 육각형입니다. 일곱 조각을 모두 씁니다.",
     "poly": [(0, 2), (2, 0), (4, 0), (6, 2), (4, 4), (2, 4)],
     "pieces": ["big1", "big2", "mid", "square", "para", "small1", "small2"],
     "pre": 0, "guide": False},
    {"id": "square7", "name": "정사각형", "emoji": "🟧", "stage": 3,
     "hint": "칠교의 기본 — 일곱 조각이 모두 들어가는 정사각형입니다.",
     "poly": [(0, 0), (4, 0), (4, 4), (0, 4)],
     "pieces": ["big1", "big2", "mid", "square", "para", "small1", "small2"],
     "pre": 0, "guide": False},
    {"id": "mountain45", "name": "비스듬한 산", "emoji": "🗻", "stage": 3,
     "hint": "큰 산을 45도 기울인 모양입니다. 조각도 45도씩 돌려야 맞습니다.",
     "poly": [(0, 0), (8, 0), (4, 4)], "rotate": 45,
     "pieces": ["big1", "big2", "mid", "square", "para", "small1", "small2"],
     "pre": 0, "guide": False},
]


def poly_area(p):
    s = 0.0
    for i in range(len(p)):
        s += p[i][0] * p[(i + 1) % len(p)][1] - p[(i + 1) % len(p)][0] * p[i][1]
    return abs(s) / 2


def rot_points(pts, deg):
    a = math.radians(deg)
    c, s = math.cos(a), math.sin(a)
    return [(x * c - y * s, x * s + y * c) for x, y in pts]


def norm_solution(polys, margin=0.6, size=100.0):
    """조각 폴리곤들을 (0..size) 상자 안에 꽉 차게 옮기고 scale 을 정합니다."""
    xs = [p[0] for poly in polys for p in poly]
    ys = [p[1] for poly in polys for p in poly]
    w = max(xs) - min(xs)
    h = max(ys) - min(ys)
    scale = (size - margin * 2) / max(w, h)
    cx = (max(xs) + min(xs)) / 2
    cy = (max(ys) + min(ys)) / 2

    def T_(p):
        return [round((p[0] - cx) * scale + size / 2, 2),
                round((p[1] - cy) * scale + size / 2, 2)]
    return [[T_(p) for p in poly] for poly in polys], scale


def main():
    out = []
    for spec in PUZZLES:
        poly = spec["poly"]
        if abs(poly_area(poly) - sum(AREA[p] for p in spec["pieces"])) > 1e-9:
            raise SystemExit("면적이 맞지 않습니다: " + spec["id"])
        s = T.Solver(poly, list(spec["pieces"]))
        sol = s.solve()
        if not sol:
            raise SystemExit("풀지 못했습니다: " + spec["id"])
        polys = [list(c["poly"]) for c in sol]
        if spec.get("rotate"):
            polys = [rot_points(p, spec["rotate"]) for p in polys]
        normed, scale = norm_solution(polys)
        pieces = []
        for c, pn in zip(sol, normed):
            shape = T.PIECES[c["piece"]]["v"]
            rv = rot_points(shape, (c["rot"] + spec.get("rotate", 0)) % 360)
            tx = sum(p[0] for p in pn) / len(pn) - scale * sum(p[0] for p in rv) / len(rv)
            ty = sum(p[1] for p in pn) / len(pn) - scale * sum(p[1] for p in rv) / len(rv)
            pieces.append({
                "id": c["piece"],
                "rot": (c["rot"] + spec.get("rotate", 0)) % 360,
                "color": COLORS[c["piece"]],
                "t": [round(tx, 2), round(ty, 2)],
                "pts": [[round(x, 2), round(y, 2)] for x, y in pn],
            })
        out.append({
            "id": spec["id"], "name": spec["name"], "emoji": spec["emoji"],
            "stage": spec["stage"], "hint": spec["hint"],
            "pieces": pieces,
            "pre": min(spec["pre"], max(0, len(pieces) - 1)),
            "guide": spec["guide"],
            "unit": round(scale, 3),
        })
        print("  ·", spec["id"], len(pieces), "조각, scale", round(scale, 1), flush=True)

    data = {
        "note": "칠교놀이 문제 — pieces[].pts 는 100×100 판 위 최종 좌표입니다.",
        "pieceShapes": {
            "big1": [[0, 0], [4, 0], [2, 2]],
            "big2": [[0, 0], [4, 0], [2, 2]],
            "mid": [[0, 0], [2, 0], [2, 2]],
            "square": [[0, 0], [1, 1], [0, 2], [-1, 1]],
            "para": [[0, 0], [2, 0], [3, 1], [1, 1]],
            "small1": [[0, 0], [2, 0], [1, 1]],
            "small2": [[0, 0], [2, 0], [1, 1]],
        },
        "puzzles": out,
    }
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
    print("→", OUT, len(out), "문제")


if __name__ == "__main__":
    main()
