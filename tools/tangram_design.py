#!/usr/bin/env python3
"""칠교(탱그램) 도형 설계·검증 도구.

- 칠교 일곱 조각을 정수 격자 위(0°/45°/90° 변)에 놓는 해답을 찾습니다.
- 목표 실루엣(정수 좌표 다각형)을 0.5 격자로 채점(raster)해 '정확 덮기'로 풉니다.
  · 모든 변이 x=k, y=k, y=x+k, y=-x+k (k 정수) 이므로
    0.5 격자의 칸 중심(홀수/4 지점)은 어떤 변 위에도 놓이지 않습니다.
    → 칸 중심 포함 판정이 조각과 목표에 대해 완전히 일치합니다.
- 해답을 data/*.json 으로, 미리보기를 PNG 로 뽑습니다.
"""
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "tools", "_tangram_out")
os.makedirs(OUT, exist_ok=True)

# ── 조각 정의 (지역 좌표) ───────────────────────────────────────
# name, vertices, anchor index (잡는 점), 색
PIECES = {
    "big1": {"v": [(0, 0), (4, 0), (2, 2)], "anchor": 0},
    "big2": {"v": [(0, 0), (4, 0), (2, 2)], "anchor": 0},
    "mid": {"v": [(0, 0), (2, 0), (2, 2)], "anchor": 0},
    "small1": {"v": [(0, 0), (2, 0), (1, 1)], "anchor": 0},
    "small2": {"v": [(0, 0), (2, 0), (1, 1)], "anchor": 0},
    "square": {"v": [(0, 0), (1, 1), (0, 2), (-1, 1)], "anchor": 0},
    "para": {"v": [(0, 0), (2, 0), (3, 1), (1, 1)], "anchor": 0},
}
ORDER = ["big1", "big2", "mid", "square", "para", "small1", "small2"]

ROT_STEPS = [0.0, 90.0, 180.0, 270.0]   # 정수 격자를 지키는 회전


def rot_pts(pts, deg):
    a = np.deg2rad(deg)
    c, s = np.cos(a), np.sin(a)
    out = []
    for x, y in pts:
        out.append((round(x * c - y * s, 9), round(x * s + y * c, 9)))
    return out


def poly_area(pts):
    s = 0.0
    n = len(pts)
    for i in range(n):
        x1, y1 = pts[i]
        x2, y2 = pts[(i + 1) % n]
        s += x1 * y2 - x2 * y1
    return abs(s) / 2


# ── 0.5 격자 채점 ─────────────────────────────────────────────
STEP = 0.5


def centers(x0, y0, x1, y1):
    """[x0,x1) × [y0,y1) 안의 0.5칸 중심 좌표 배열."""
    xs = np.arange(x0, x1, STEP) + STEP / 2
    ys = np.arange(y0, y1, STEP) + STEP / 2
    gx, gy = np.meshgrid(xs, ys)
    return gx.ravel(), gy.ravel()


def inside(px, py, poly):
    """다각형 내부 판정 (ray casting). 변 위의 점은 나오지 않도록 격자를 잡았음."""
    n = len(poly)
    res = np.zeros(px.shape, dtype=bool)
    j = n - 1
    for i in range(n):
        xi, yi = poly[i]
        xj, yj = poly[j]
        cond = ((yi > py) != (yj > py)) & (
            px < (xj - xi) * (py - yi) / ((yj - yi) if yj != yi else 1e-12) + xi
        )
        res ^= cond
        j = i
    return res


def cell_mask_bits(poly, bounds, nx, ny):
    """폴리곤이 덮는 0.5칸을 비트 집합(int)으로."""
    x0, y0, x1, y1 = bounds
    px, py = centers(x0, y0, x1, y1)
    m = inside(px, py, poly)
    bits = 0
    idx = np.nonzero(m)[0]
    for k in idx:
        bits |= 1 << int(k)
    return bits


def target_cells(poly):
    x0 = np.floor(min(p[0] for p in poly)) - 1
    y0 = np.floor(min(p[1] for p in poly)) - 1
    x1 = np.ceil(max(p[0] for p in poly)) + 1
    y1 = np.ceil(max(p[1] for p in poly)) + 1
    bounds = (x0, y0, x1, y1)
    nx = int(round((x1 - x0) / STEP))
    ny = int(round((y1 - y0) / STEP))
    return cell_mask_bits(poly, bounds, nx, ny), bounds, nx, ny


def placements(piece, bounds, target_bits):
    """그 조각이 목표 안에 들어가는 모든 (회전, 이동) 자리."""
    x0, y0, x1, y1 = bounds
    out = []
    for deg in ROT_STEPS:
        v = rot_pts(PIECES[piece]["v"], deg)
        mnx = min(p[0] for p in v)
        mxx = max(p[0] for p in v)
        mny = min(p[1] for p in v)
        mxy = max(p[1] for p in v)
        tx0 = int(np.floor(x0 - mnx))
        tx1 = int(np.ceil(x1 - mxx)) + 1
        ty0 = int(np.floor(y0 - mny))
        ty1 = int(np.ceil(y1 - mxy)) + 1
        for tx in range(tx0, tx1):
            for ty in range(ty0, ty1):
                poly = [(x + tx, y + ty) for x, y in v]
                if poly_area(poly) < 0.9:
                    continue
                bits = cell_mask_bits(poly, bounds, 0, 0)
                if bits & ~target_bits:      # 목표 밖으로 삐져나감
                    continue
                if bits == 0:
                    continue
                out.append({"piece": piece, "rot": deg, "t": (tx, ty),
                            "poly": poly, "bits": bits,
                            "area": poly_area(poly)})
    # 같은 자리 중복 제거
    seen, uniq = set(), []
    for p in out:
        key = (p["piece"], p["rot"] % 360, p["t"])
        if key in seen:
            continue
        seen.add(key)
        uniq.append(p)
    return uniq


class Solver:
    def __init__(self, poly, names=None):
        self.target, self.bounds, self.nx, self.ny = target_cells(poly)
        self.poly = poly
        self.area = poly_area(poly)
        self.cells = bin(self.target).count("1")
        self.names = names or ORDER
        self.cand = {n: placements(n, self.bounds, self.target) for n in self.names}
        self.sol = None
        self.tries = 0

    def ok_area(self):
        want = sum({"big1": 4, "big2": 4, "mid": 2, "square": 2,
                    "para": 2, "small1": 1, "small2": 1}[n] for n in self.names)
        return abs(self.area - want) < 1e-9

    def solve(self):
        if not self.ok_area():
            return None
        self._dfs(tuple(self.names), self.target, [])
        return self.sol

    def _dfs(self, remaining, covered, acc):
        self.tries += 1
        if self.tries > 2000000:
            return False
        if covered == 0:
            if not remaining:
                self.sol = list(acc)
                return True
            return False
        if not remaining:
            return False
        # 남은 칸 가운데 가장 낮은(비트 번호 작은) 칸 — 반드시 어떤 조각이 덮어야 함
        low = (covered & -covered).bit_length() - 1
        seen_shape = set()
        for k, name in enumerate(remaining):
            shape = tuple(sorted(PIECES[name]["v"]))
            if shape in seen_shape:      # 같은 모양 조각은 한 번만 시도
                continue
            seen_shape.add(shape)
            rest = remaining[:k] + remaining[k + 1:]
            for c in self.cand[name]:
                if not (c["bits"] >> low) & 1:
                    continue
                if c["bits"] & covered != c["bits"]:
                    continue
                acc.append(c)
                if self._dfs(rest, covered & ~c["bits"], acc):
                    return True
                acc.pop()
        return False


COLORS = {
    "big1": "#e0563c", "big2": "#e08a3c", "mid": "#3f7159",
    "square": "#3c6ee0", "para": "#8b5fbf", "small1": "#eda93d", "small2": "#3fa6a0",
}


def draw(poly, sol, path, title, scale=60):
    xs = [p[0] for p in poly]
    ys = [p[1] for p in poly]
    mnx, mxx = min(xs) - 1, max(xs) + 1
    mny, mxy = min(ys) - 1, max(ys) + 1
    W = int((mxx - mnx) * scale)
    H = int((mxy - mny) * scale)
    img = Image.new("RGB", (W, H), "white")
    d = ImageDraw.Draw(img)

    def T(p):
        return ((p[0] - mnx) * scale, H - (p[1] - mny) * scale)

    d.polygon([T(p) for p in poly], fill="#f0ece4", outline="#b9ae9a")
    if sol:
        for c in sol:
            d.polygon([T(p) for p in c["poly"]], fill=COLORS[c["piece"]],
                      outline="white")
    img.save(path)
    return path


TARGETS = {
    # 이름: 실루엣 다각형 (면적 16)
    "house": [(0, 0), (4, 0), (4, 3), (2, 5), (0, 3)],
    "arrow": [(3, 0), (5, 0), (5, 5), (6, 5), (4, 7), (2, 5), (3, 5)],
    "fish": [(0, 2), (2, 0), (6, 0), (6, 4), (2, 4)],
    "cat": [(0, 0), (4, 0), (4, 2), (6, 4), (4, 6), (0, 6), (0, 4), (2, 2)],
    "square": [(0, 0), (4, 0), (4, 4), (0, 4)],
}


def main():
    only = sys.argv[1:] or list(TARGETS)
    report = {}
    for name in only:
        poly = TARGETS[name]
        s = Solver(poly)
        sol = s.solve()
        info = {"area": s.area, "cells": s.cells, "tries": s.tries,
                "solvable": bool(sol)}
        report[name] = info
        print(f"{name:8s} area={s.area:5.2f} cells={s.cells:4d} tries={s.tries:7d} "
              f"solvable={bool(sol)}")
        if sol:
            for c in sol:
                print("   ", c["piece"], c["rot"], c["t"], c["poly"])
            draw(poly, sol, os.path.join(OUT, name + ".png"), name)
    with open(os.path.join(OUT, "report.json"), "w") as f:
        json.dump(report, f, indent=1, ensure_ascii=False)


if __name__ == "__main__":
    main()
