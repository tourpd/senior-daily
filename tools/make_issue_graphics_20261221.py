#!/usr/bin/env python3
"""2026-12-21(제5호) 에브리데이 포스트 — 전 코너 삽화·도표·인포그래픽을 만듭니다.
   공용 도우미(글꼴·종이·카드 등)는 make_issue_graphics_20261220.py 에서 가져옵니다.
"""
import math
import os
import random
import shutil
from PIL import Image, ImageDraw

import make_issue_graphics_20261220 as G
from make_issue_graphics_20261220 import (
    font, F_BLACK, F_XB, F_B, F_R,
    INK, INK_SOFT, INK_FAINT, CREAM, CREAM2, PAPER, LINE,
    CORAL, CORAL_D, CORAL_SOFT, SAGE, SAGE_D, SAGE_SOFT,
    AMBER, AMBER_SOFT, TERRA, TERRA_SOFT, WHITE,
)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "images")
os.makedirs(OUT, exist_ok=True)


# ══════════════════════════════════════════════════════════
# 1) news-20261221-summary.png
# ══════════════════════════════════════════════════════════
def make_news_summary():
    W, H = 1080, 1066
    img = G.new_paper(W, H, seed=20261221)
    d = ImageDraw.Draw(img)

    G.text_center(d, W / 2, 34, "에브리데이 포스트 · 오늘의 소식", font(F_B, 25), CORAL_D)
    G.text_center(d, W / 2, 70, "12월 21일 챙길 것 한눈에", font(F_BLACK, 62), INK)
    G.text_center(d, W / 2, 148, "12월 21일(월) 기준 · 오늘 시작하거나 마감이 가까운 순서입니다", font(F_B, 29), INK_SOFT)
    d.line([(40, 200), (W - 40, 200)], fill=LINE, width=2)

    cx0, cy0 = 40, 216
    cw, ch, gap = 488, 336, 24
    items = [
        dict(num="1", accent=CORAL, soft=CORAL_SOFT,
             when="오늘 12/21(월) 신청 시작",
             title="2027년 농식품바우처",
             big="1인 월 5만 원",
             sub="생계급여 가구 중 임산부·영유아·아동·청년\n2027년 12/10까지 · 내년 1월 1일부터 사용",
             dial="문의 1551-0857"),
        dict(num="2", accent=AMBER, soft=AMBER_SOFT,
             when="12월 31일(목) 18시까지",
             title="소상공인 경영안정 바우처",
             big="최대 25만 원",
             sub="2025년 매출 1억 400만 원 미만 소상공인\n공과금·보험료·연료비 · 사용 2027. 2. 26.",
             dial="문의 1533-0600"),
        dict(num="3", accent=SAGE, soft=SAGE_SOFT,
             when="12/24 · 12/31 마감",
             title="연말 마감 혜택",
             big="열흘 남았습니다",
             sub="노인일자리·생리용품 12/24\n에너지·문화누리·농식품바우처 12/31",
             dial="행정복지센터 · 1544-3388"),
        dict(num="4", accent=TERRA, soft=TERRA_SOFT,
             when="오늘 아침 영하 7도",
             title="한파 · 눈발 · 동파 대비",
             big="낮 3도, 눈발",
             sub="오후 3~4시 눈발 가능 · 일몰 17:17\n계량기함 마른 보온재 · 12/26 영하 11도",
             dial="동파 신고 120 (서울)"),
    ]
    for i, it in enumerate(items):
        col, row = i % 2, i // 2
        x = cx0 + col * (cw + gap)
        y = cy0 + row * (ch + gap)
        G.card(d, [x, y, x + cw, y + ch], fill=WHITE, outline=LINE, radius=24, width=2)
        d.ellipse([x + 22, y + 20, x + 70, y + 68], fill=it["soft"], outline=it["accent"], width=2)
        d.text((x + 46, y + 44), it["num"], font=font(F_BLACK, 26), fill=it["accent"], anchor="mm")
        f_when = G.fit_font(d, it["when"], F_B, 26, cw - 130)
        G.pill(d, x + 82, y + 23, it["when"], f_when, it["accent"], WHITE, padx=14, pady=6)
        d.text((x + 24, y + 82), it["title"], font=G.fit_font(d, it["title"], F_XB, 34, cw - 48), fill=INK)
        f_big = G.fit_font(d, it["big"], F_BLACK, 52, cw - 48, 34)
        d.text((x + 22, y + 130), it["big"], font=f_big, fill=it["accent"])
        # 두 줄이 카드 안에 꼭 들어가도록 글씨 크기를 줄입니다.
        sub_lines = it["sub"].split("\n")
        f_sz = 25
        while f_sz > 18 and max(G.tlen(d, ln, font(F_R, f_sz)) for ln in sub_lines) > cw - 48:
            f_sz -= 1
        f_s = font(F_R, f_sz)
        G.lines_block(d, sub_lines, f_s, x + 24, y + 196, INK_SOFT, 34)
        f_dial = G.fit_font(d, it["dial"], F_XB, 27, cw - 100)
        dw = G.tlen(d, it["dial"], f_dial)
        d.rounded_rectangle([x + 22, y + 272, x + 22 + dw + 36, y + 318], radius=12, fill=it["soft"])
        d.text((x + 40, y + 295), it["dial"], font=f_dial, fill=it["accent"], anchor="lm")

    fy = cy0 + 2 * ch + gap + 24
    d.rounded_rectangle([40, fy, W - 40, fy + 74], radius=20, fill=SAGE_SOFT)
    foot = "신청은 가까운 읍·면·동 행정복지센터 · 복지로(bokjiro.go.kr)"
    f_foot = G.fit_font(d, foot, F_B, 30, W - 120)
    d.text((W / 2, fy + 37), foot, font=f_foot, fill=SAGE_D, anchor="mm")
    f_note = font(F_R, 21)
    d.text((W / 2, fy + 92), "※ 일정과 자격은 지자체·사업마다 다를 수 있으니 신청 전에 전화로 확인하십시오.",
           font=f_note, fill=INK_FAINT, anchor="ma")
    img = img.crop((0, 0, W, fy + 130))
    img.save(os.path.join(OUT, "news-20261221-summary.png"), optimize=True)
    print("  · news-20261221-summary.png", img.size)


# ══════════════════════════════════════════════════════════
# 2) news-20261221-market.png
# ══════════════════════════════════════════════════════════
def make_news_market():
    W, H = 1080, 560
    img = G.new_paper(W, H, seed=20261221)
    d = ImageDraw.Draw(img)

    G.draw_awning(d, 60, 24, 250) if hasattr(G, "draw_awning") else None
    if not hasattr(G, "draw_awning"):
        n = 8
        x0, y0, w = 60, 24, 250
        sw = w / n
        for i in range(n):
            c = (CORAL, "#fff6e6")[i % 2]
            d.rectangle([x0 + i * sw, y0, x0 + (i + 1) * sw, y0 + 46], fill=c)
            d.pieslice([x0 + i * sw, y0 + 46 - sw / 2, x0 + (i + 1) * sw, y0 + 46 + sw / 2], 0, 180, fill=c)
    d.rectangle([72, 106, 298, 116], fill=SAGE_D)

    d.text((340, 22), "양평 양수리전통시장", font=font(F_BLACK, 52), fill=SAGE_D)
    d.text((340, 88), "월요일 1일 나들이 코스 · 오늘은 1·6일장이 서는 날", font=font(F_B, 27), fill=INK_SOFT)

    chips = ["1·6일장 (21일 장날)", "양수역 1번 출구 도보 10분", "상설 203점포", "문의 031-775-3110"]
    f_chip = font(F_B, 21)
    x, y = 40, 142
    for c in chips:
        tw = G.tlen(d, c, f_chip) + 28
        d.rounded_rectangle([x, y, x + tw, y + 36], radius=18, fill=SAGE_SOFT, outline="#cfe0d3")
        d.text((x + 14, y + 18), c, font=f_chip, fill=SAGE_D, anchor="lm")
        x += tw + 10
    d.line([(40, 196), (W - 40, 196)], fill=LINE, width=2)

    steps = [
        ("10:00", "양수역 도착", "경의중앙선 1번 출구에서 도보 10분"),
        ("10:20", "1·6일장 구경", "연잎핫도그·연근·버섯·제철 과일"),
        ("11:30", "추어탕 점심", "양수리추어탕 · 양수리 고기집"),
        ("12:40", "두물머리 산책", "400년 느티나무 · 강변 · 무료 24시간"),
        ("14:00", "귀가", "오늘 세미원은 월요일 휴관"),
    ]
    n = len(steps)
    left, right = 44, W - 44
    colw = (right - left) / n
    line_y = 300
    d.line([(left + colw / 2, line_y), (right - colw / 2, line_y)], fill="#d9c7a6", width=8)
    ax = right - colw / 2
    d.polygon([(ax + 8, line_y), (ax - 14, line_y - 12), (ax - 14, line_y + 12)], fill="#d9c7a6")

    f_time = font(F_BLACK, 34)
    f_head = font(F_XB, 25)
    f_desc = font(F_R, 22)
    for i, (tm, head, desc) in enumerate(steps):
        cx = left + colw * (i + 0.5)
        color = [CORAL, SAGE, AMBER, TERRA, SAGE_D][i]
        d.ellipse([cx - 36, line_y - 36, cx + 36, line_y + 36], fill=WHITE, outline=color, width=5)
        d.text((cx, line_y), str(i + 1), font=font(F_BLACK, 30), fill=color, anchor="mm")
        d.text((cx, line_y - 96), tm, font=f_time, fill=color, anchor="ma")
        hl = G.wrap(d, head, f_head, colw - 14)
        G.lines_block(d, hl[:2], f_head, cx - (colw - 14) / 2, line_y + 50, INK, 32, "center", colw - 14)
        dl = G.wrap(d, desc, f_desc, colw - 16)
        G.lines_block(d, dl[:3], f_desc, cx - (colw - 16) / 2, line_y + 50 + 32 * len(hl[:2]) + 4,
                      INK_SOFT, 28, "center", colw - 16)

    d.rounded_rectangle([40, H - 66, W - 40, H - 16], radius=16, fill=CORAL_SOFT)
    go = "오늘 일산 아침 영하 7도 → 낮 3도 · 오후 3~4시 눈발 가능 · 해 지기 전(17:17)에 돌아오십시오."
    f_go = G.fit_font(d, go, F_B, 25, W - 110)
    d.text((W / 2, H - 41), go, font=f_go, fill=CORAL_D, anchor="mm")
    img.save(os.path.join(OUT, "news-20261221-market.png"), optimize=True)
    print("  · news-20261221-market.png", img.size)


# ══════════════════════════════════════════════════════════
# 3) news-20261221-warm.png
# ══════════════════════════════════════════════════════════
def make_news_warm():
    W, H = 1080, 430
    img = G.new_paper(W, H, CORAL_SOFT, seed=20261221)
    d = ImageDraw.Draw(img)

    G.text_center(d, W / 2, 30, "오늘의 따뜻한 소식 세 가지", font(F_BLACK, 46), CORAL_D)
    G.text_center(d, W / 2, 90, "한파가 이어지는 월요일 아침, 이웃의 겨울을 먼저 챙기는 손길들", font(F_B, 26), INK_SOFT)
    d.line([(40, 134), (W - 40, 134)], fill="#f0cdbd", width=2)

    cw, ch, gap = 320, 232, 20
    x0, y0 = 40, 154
    cards = [
        dict(icon="coal", color=CORAL, soft="#fff4ef",
             head="롯데건설 연탄나눔",
             big="연탄 2,000장",
             sub="서울 남태령 전원마을 · 임직원 60여 명 · 라면 80박스"),
        dict(icon="coin", color=SAGE, soft="#f2f8f3",
             head="92세 어르신 성금",
             big="1,000만 원",
             sub="용인 보정동 이희경 어르신 · 12월 14일 기탁"),
        dict(icon="coal", color=AMBER, soft="#fff8e8",
             head="아산 연탄나눔",
             big="연탄 2,000장",
             sub="온양4동 · 자원봉사센터·노인종합복지관 함께"),
    ]
    for i, c in enumerate(cards):
        x = x0 + i * (cw + gap)
        G.card(d, [x, y0, x + cw, y0 + ch], fill=WHITE, outline=LINE, radius=22, width=2)
        cx, cy = x + 64, y0 + 62
        d.ellipse([cx - 44, cy - 44, cx + 44, cy + 44], fill=c["soft"], outline=c["color"], width=2)
        if c["icon"] == "coal":
            G.draw_coal(d, cx, cy + 2, 33)
        else:
            G.draw_coinbag(d, cx, cy + 2, 32)
        d.text((x + 120, y0 + 30), c["head"], font=G.fit_font(d, c["head"], F_B, 24, cw - 136), fill=c["color"])
        d.text((x + 120, y0 + 62), c["big"], font=G.fit_font(d, c["big"], F_BLACK, 34, cw - 136), fill=INK)
        sl = G.wrap(d, c["sub"], font(F_R, 22), cw - 36)
        G.lines_block(d, sl[:3], font(F_R, 22), x + 20, y0 + 128, INK_SOFT, 30)

    d.text((W / 2, H - 30), "출처 — 동아일보(12. 21.) · 뉴시스(12. 20.) · 대세투데이뉴스(12. 21.)",
           font=font(F_R, 20), fill=INK_FAINT, anchor="ma")
    img.save(os.path.join(OUT, "news-20261221-warm.png"), optimize=True)
    print("  · news-20261221-warm.png", img.size)


# ══════════════════════════════════════════════════════════
# 4) history-20261221-timeline.png
# ══════════════════════════════════════════════════════════
def make_history_timeline():
    W, H = 1080, 540
    img = G.new_paper(W, H, seed=20261221)
    d = ImageDraw.Draw(img)

    G.text_center(d, W / 2, 26, "12월 21일, 오늘의 역사", font(F_BLACK, 56), INK)
    G.text_center(d, W / 2, 98, "같은 날에 겹친 네 사건 — 1913 → 1968 → 1968 → 1991", font(F_B, 27), INK_SOFT)

    y_line = 250
    d.line([(60, y_line), (W - 60, y_line)], fill="#dcc8a4", width=8)
    d.polygon([(W - 44, y_line), (W - 72, y_line - 14), (W - 72, y_line + 14)], fill="#dcc8a4")

    nodes = [
        dict(x=155, year="1913", color=CORAL, tag="세계·문화", l1="첫 크로스워드", l2="뉴욕 월드 · 32개 단서"),
        dict(x=412, year="1968", color=SAGE, tag="대한민국", l1="경인고속도로", l2="서울~인천 18분 시대"),
        dict(x=668, year="1968", color=AMBER, tag="인류·과학", l1="아폴로 8호", l2="인류 첫 달 궤도 비행"),
        dict(x=925, year="1991", color=TERRA, tag="세계", l1="알마아타 선언", l2="11개 공화국 · CIS 창설"),
    ]
    f_l1, f_l2, f_tag = font(F_XB, 27), font(F_B, 22), font(F_B, 21)
    for n in nodes:
        cx = n["x"]
        d.ellipse([cx - 70, y_line - 70, cx + 70, y_line + 70], fill=n["color"])
        d.ellipse([cx - 60, y_line - 60, cx + 60, y_line + 60], outline=WHITE, width=3)
        d.text((cx, y_line), n["year"], font=G.fit_font(d, n["year"], F_BLACK, 44, 108, 30), fill=WHITE, anchor="mm")
        d.text((cx, y_line + 92), n["l1"], font=G.fit_font(d, n["l1"], F_XB, 27, 230), fill=INK, anchor="ma")
        d.text((cx, y_line + 130), n["l2"], font=G.fit_font(d, n["l2"], F_B, 22, 230), fill=INK_SOFT, anchor="ma")
        tw = G.tlen(d, n["tag"], f_tag) + 26
        d.rounded_rectangle([cx - tw / 2, y_line + 170, cx + tw / 2, y_line + 204], radius=17, fill=WHITE,
                            outline=n["color"], width=2)
        d.text((cx, y_line + 187), n["tag"], font=f_tag, fill=n["color"], anchor="mm")
    d.text((W / 2, H - 30), "자세한 이야기는 아래 본문에서 차례로 읽어 보십시오",
           font=font(F_B, 24), fill=INK_FAINT, anchor="ma")
    img.save(os.path.join(OUT, "history-20261221-timeline.png"), optimize=True)
    print("  · history-20261221-timeline.png", img.size)


# ══════════════════════════════════════════════════════════
# 5) 역사 삽화 4장 (600×360)
# ══════════════════════════════════════════════════════════
def make_history_crossword():
    W, H = 600, 360
    img = G.new_paper(W, H, "#fdf3e3", seed=1913)
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([8, 8, W - 8, H - 8], radius=18, outline="#e3cfae", width=3)

    # 신문 머리
    d.text((34, 24), "THE NEW YORK WORLD", font=font(F_BLACK, 24), fill=INK)
    d.text((W - 30, 30), "1913 · 12 · 21", font=font(F_B, 20), fill=SAGE_D, anchor="ra")
    d.line([(30, 60), (W - 30, 60)], fill="#b9a586", width=2)
    d.text((W / 2, 70), "FUN’s Word-Cross Puzzle", font=font(F_XB, 24), fill=CORAL_D, anchor="ma")

    # 다이아몬드 격자
    cx, cy = 300, 200
    rows = ["  F  ", "  U  ", " FUN ", "  U  ", "  N  "]
    # 실제와 비슷한 다이아몬드 모양의 작은 칸들
    cell = 24
    centers = []
    for r in range(-3, 4):
        n = 7 - abs(r)
        for c in range(n):
            x = cx + (c - (n - 1) / 2) * cell
            y = cy + r * cell * 0.86
            centers.append((x, y))
    for k, (x, y) in enumerate(centers):
        d.rectangle([x - cell / 2 + 1, y - cell / 2 + 1, x + cell / 2 - 1, y + cell / 2 - 1],
                    fill=WHITE, outline="#8b8072", width=2)
        if k % 5 == 0:
            d.text((x - cell / 2 + 3, y - cell / 2 + 1), str(k + 1), font=font(F_B, 9), fill=INK_SOFT)
    # 가운데 가로줄(r=0) 다섯 칸에 CROSS
    mid = centers[len(centers) // 2]
    mid_idx = centers.index(mid)
    row_centers = centers[mid_idx - 3: mid_idx + 4]
    for (x, y), ch in zip(row_centers[1:6], "CROSS"):
        d.text((x, y), ch, font=font(F_XB, 13), fill=CORAL_D, anchor="mm")
    # 단서 목록 (오른쪽 — 줄을 감아 잘리지 않게)
    clues = ["2-3. What bargain hunters enjoy.", "4-5. A written acknowledgment.",
             "10-11. A bird.", "22-23. An animal of prey.", "1-32. To govern.", "33-34. An aromatic plant."]
    f_clue = font(F_R, 12)
    yy = 124
    for c in clues:
        lines = G.wrap(d, c, f_clue, 166)
        yy = G.lines_block(d, lines, f_clue, 398, yy, INK_SOFT, 15) + 4

    d.text((30, H - 42), "아서 윈이 만든 첫 퍼즐 — 뉴욕 월드 ‘Fun’면 · 기념 삽화",
           font=font(F_B, 18), fill=INK_SOFT)
    img.save(os.path.join(OUT, "history-20261221-crossword.png"), optimize=True)
    print("  · history-20261221-crossword.png", img.size)


def make_history_gyeongin():
    W, H = 600, 360
    img = G.new_paper(W, H, "#eef4ea", seed=1968)
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([8, 8, W - 8, H - 8], radius=18, outline="#cfe0d3", width=3)

    # 하늘과 언덕
    d.rectangle([10, 10, W - 10, 190], fill="#dce9f4")
    d.polygon([(10, 200), (150, 130), (300, 200)], fill="#c9ded4")
    d.polygon([(260, 200), (430, 120), (590, 200)], fill="#b7d0c2")

    # 도로
    road_top = 220
    d.polygon([(10, road_top), (W - 10, road_top), (W - 10, H - 10), (10, H - 10)], fill="#6b6f76")
    d.line([(10, road_top + 2), (W - 10, road_top + 2)], fill="#e8e2d4", width=4)
    for x in range(20, W, 60):
        d.rectangle([x, 296, x + 34, 304], fill="#f6e3a1")

    # 옛 버스
    bx, by = 170, 205
    d.rounded_rectangle([bx, by - 42, bx + 200, by + 36], radius=12, fill="#3f7159", outline="#2f5b46", width=3)
    d.rounded_rectangle([bx + 14, by - 30, bx + 90, by - 4], radius=6, fill="#e6f2ee", outline="#2f5b46", width=2)
    d.rounded_rectangle([bx + 102, by - 30, bx + 186, by - 4], radius=6, fill="#e6f2ee", outline="#2f5b46", width=2)
    d.rectangle([bx + 8, by + 4, bx + 192, by + 22], fill="#f6e3a1")
    for wx in (bx + 46, bx + 158):
        d.ellipse([wx - 18, by + 18, wx + 18, by + 54], fill="#2a231b")
        d.ellipse([wx - 8, by + 28, wx + 8, by + 44], fill="#cfd5dc")

    # 개통 테이프
    d.line([(30, 184), (130, 176)], fill=CORAL, width=6)
    d.line([(470, 176), (570, 184)], fill=CORAL, width=6)

    d.text((26, 22), "1968년 12월 21일", font=font(F_BLACK, 30), fill=SAGE_D)
    d.text((26, 64), "한국 첫 고속도로 · 경인고속도로 개통", font=font(F_XB, 25), fill=INK)
    d.text((26, 98), "서울~인천 가좌 23.4km · 4차선 · 1시간 → 18분", font=font(F_B, 20), fill=INK_SOFT)
    d.text((W - 24, H - 30), "경인·경수고속도로 개통 — 삽화: 에브리데이 포스트", font=font(F_R, 17), fill="#e8e2d4", anchor="ra")
    img.save(os.path.join(OUT, "history-20261221-gyeongin.png"), optimize=True)
    print("  · history-20261221-gyeongin.png", img.size)


def make_history_apollo():
    W, H = 600, 360
    img = Image.new("RGB", (W, H), "#0f1b2e")
    d = ImageDraw.Draw(img)
    # 별
    rnd = random.Random(1968)
    for _ in range(140):
        x, y = rnd.randrange(W), rnd.randrange(H)
        r = rnd.choice([1, 1, 1, 2])
        d.ellipse([x - r, y - r, x + r, y + r], fill=rnd.choice(["#ffffff", "#c9d8ef", "#f6e3a1"]))

    # 달 (오른쪽 아래 — 위쪽 글자와 겹치지 않게)
    mx, my, mr = 474, 236, 92
    d.ellipse([mx - mr, my - mr, mx + mr, my + mr], fill="#e8e4d8", outline="#f6f2e6", width=3)
    for dx, dy, rr in [(-40, -30, 22), (20, -50, 14), (45, 20, 30), (-20, 45, 18), (10, 60, 10), (-65, 15, 10)]:
        d.ellipse([mx + dx - rr, my + dy - rr, mx + dx + rr, my + dy + rr], fill="#d1cbbd")
    # 지구 (아래 왼쪽)
    ex, ey, er = 90, 300, 60
    d.ellipse([ex - er, ey - er, ex + er, ey + er], fill="#4f8ac0")
    d.ellipse([ex - 40, ey - 30, ex - 5, ey + 5], fill="#6aa382")
    d.ellipse([ex + 5, ey + 10, ex + 42, ey + 38], fill="#6aa382")

    # 우주선 (가운데)
    sx, sy = 250, 200
    d.polygon([(sx, sy - 60), (sx + 22, sy - 20), (sx + 22, sy + 30), (sx, sy + 45), (sx - 22, sy + 30), (sx - 22, sy - 20)],
              fill="#e8ecf2", outline="#9fb0c6")
    d.polygon([(sx - 22, sy + 20), (sx - 48, sy + 50), (sx - 22, sy + 40)], fill="#c7462c")
    d.polygon([(sx + 22, sy + 20), (sx + 48, sy + 50), (sx + 22, sy + 40)], fill="#c7462c")
    d.ellipse([sx - 8, sy - 30, sx + 8, sy - 14], fill="#7aa6d1")
    # 작은 궤적 (달 아래)
    for k in range(3):
        d.arc([mx - mr - 40 - k * 8, my - mr - 20 - k * 8, mx + mr + 40 + k * 8, my + mr + 20 + k * 8],
              120, 170, fill="#f6e3a1", width=2)

    d.text((26, 22), "1968년 12월 21일 · 아폴로 8호 발사", font=font(F_BLACK, 28), fill="#f6e3a1")
    d.text((26, 62), "인류 최초의 유인 달 궤도 비행", font=font(F_XB, 24), fill="#ffffff")
    d.text((26, 98), "보먼 · 러벨 · 앤더스 — 12월 24일 달 궤도, 27일 귀환", font=font(F_B, 18), fill="#c9d8ef")
    d.text((W - 24, H - 24), "삽화: 에브리데이 포스트", font=font(F_R, 16), fill="#9fb0c6", anchor="ra")
    img.save(os.path.join(OUT, "history-20261221-apollo.png"), optimize=True)
    print("  · history-20261221-apollo.png", img.size)


def make_history_almaata():
    W, H = 600, 360
    img = G.new_paper(W, H, "#f4efe4", seed=1991)
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([8, 8, W - 8, H - 8], radius=18, outline="#d9cfb8", width=3)

    # 회의 탁자
    d.ellipse([160, 190, 440, 300], fill="#c98b5b", outline="#8a5a3a", width=4)
    d.ellipse([210, 215, 390, 276], fill="#e2c19c")

    # 11개 공화국 깃발 (탁자 둘레 — 위쪽 글자와 겹치지 않게)
    cols = [CORAL, SAGE, AMBER, "#3f6ea8", "#8a5a3a", CORAL, SAGE, AMBER, "#3f6ea8", "#7a4f8a", "#3f7159"]
    for i in range(11):
        ang = math.radians(-200 + i * (220 / 10))
        fx = 300 + math.cos(ang) * 200
        fy = 245 + math.sin(ang) * 68
        d.line([(fx, fy), (fx, fy - 34)], fill="#5f4a38", width=3)
        c = cols[i]
        d.polygon([(fx, fy - 34), (fx + 24, fy - 28), (fx, fy - 22)], fill=c)
        d.ellipse([fx - 5, fy - 10, fx + 5, fy], fill="#e2c19c", outline="#5f4a38", width=2)
        d.rounded_rectangle([fx - 9, fy - 2, fx + 9, fy + 16], radius=5, fill=c)

    d.text((26, 22), "1991년 12월 21일", font=font(F_BLACK, 30), fill=SAGE_D)
    d.text((26, 66), "알마아타 선언 — 11개 공화국, 독립국가연합 결성", font=font(F_XB, 23), fill=INK)
    d.text((26, 100), "소련 해체의 마지막 문턱 · 카자흐스탄 알마아타", font=font(F_B, 20), fill=INK_SOFT)
    d.text((W / 2, H - 34), "12월 25일 고르바초프 사임 · 26일 소련 해체 결의",
           font=font(F_B, 18), fill=INK_SOFT, anchor="ma")
    img.save(os.path.join(OUT, "history-20261221-almaata.png"), optimize=True)
    print("  · history-20261221-almaata.png", img.size)


# ══════════════════════════════════════════════════════════
# 6) learn-20261221-franklin.png
# ══════════════════════════════════════════════════════════
def make_learn_franklin():
    W, H = 1080, 460
    img = G.vgrad(W, H, "#fdf1dc", "#f8e4c8")
    d = ImageDraw.Draw(img)

    # 왼쪽 그림: 나무 책상 위 노트·연필·등불
    dx, dy = 60, 300
    d.rounded_rectangle([40, dy, 420, dy + 22], radius=8, fill="#a86b42")
    d.rectangle([60, dy + 22, 82, H - 20], fill="#8a5634")
    d.rectangle([380, dy + 22, 402, H - 20], fill="#8a5634")
    # 노트
    d.polygon([(90, dy - 8), (260, dy - 16), (268, dy + 2), (96, dy + 8)], fill=WHITE, outline="#8b8072")
    d.line([(110, dy - 2), (245, dy - 8)], fill="#c9b79b", width=2)
    # 연필
    d.line([(130, dy - 34), (270, dy - 48)], fill=AMBER, width=8)
    d.polygon([(270, dy - 52), (286, dy - 51), (272, dy - 44)], fill="#e8d3b0")
    # 등불
    lx, ly = 330, dy - 58
    d.rounded_rectangle([lx - 26, ly, lx + 26, ly + 44], radius=8, fill="#f6d36b", outline="#b8862b", width=3)
    d.rounded_rectangle([lx - 32, ly - 8, lx + 32, ly + 4], radius=4, fill="#b8862b")
    d.ellipse([lx - 12, ly + 12, lx + 12, ly + 38], fill="#fff3c4")
    for k in range(3):
        d.arc([lx - 70 + k * 12, ly - 30 - k * 10, lx + 70 - k * 12, ly + 70 + k * 10], 200, 340, fill="#f6d36b", width=3)
    # 완성된 그림(작은 새)
    d.rounded_rectangle([108, dy - 120, 230, dy - 30], radius=8, fill="#fffdf8", outline="#d9c7a6", width=3)
    d.ellipse([150, dy - 96, 194, dy - 62], fill="#6aa382")
    d.polygon([(150, dy - 82), (132, dy - 76), (150, dy - 70)], fill="#6aa382")
    d.ellipse([182, dy - 90, 190, dy - 82], fill=INK)

    # 글
    x = 470
    d.text((x, 44), "오늘의 고전 영어 명대사", font=font(F_B, 28), fill=CORAL_D)
    f_en = font(F_B, 42)
    en = "“Well done is better than well said.”"
    enl = G.wrap(d, en, f_en, W - x - 44)
    yy = G.lines_block(d, enl, f_en, x, 98, INK, 56)
    d.line([(x, yy + 8), (x + 120, yy + 8)], fill=AMBER, width=4)
    f_ko = font(F_R, 32)
    ko = "말로 잘하는 것보다 해내는 것이 낫다."
    G.lines_block(d, G.wrap(d, ko, f_ko, W - x - 44), f_ko, x, yy + 26, INK_SOFT, 44)
    d.text((x, H - 62), "《가난한 리처드의 달력》(1733) — 벤저민 프랭클린",
           font=font(F_B, 24), fill=INK_SOFT)
    img.save(os.path.join(OUT, "learn-20261221-franklin.png"), optimize=True)
    print("  · learn-20261221-franklin.png", img.size)


# ══════════════════════════════════════════════════════════
# 7) food-20261221-steps.png
# ══════════════════════════════════════════════════════════
def make_food_steps():
    W, H = 1080, 520
    img = G.new_paper(W, H, seed=20261221)
    d = ImageDraw.Draw(img)

    d.text((40, 26), "동태 무국  10분 조리 순서", font=font(F_BLACK, 48), fill=INK)
    d.text((40, 96), "1인분 · 동태 한 토막과 무 두 쪽 · 재료비 5천 원 안팎", font=font(F_B, 26), fill=INK_SOFT)

    # 오른쪽 위 냄비
    bx, by = W - 110, 76
    d.ellipse([bx - 56, by - 6, bx + 56, by + 40], fill="#3b2f26", outline="#241b14", width=3)
    d.ellipse([bx - 50, by, bx + 50, by + 28], fill="#d9a85c")
    for dx, col in [(-24, "#f0e6d2"), (4, "#c98b5b"), (28, "#8fbf9a")]:
        d.rounded_rectangle([bx + dx - 10, by + 4, bx + dx + 10, by + 20], radius=3, fill=col)
    d.ellipse([bx - 18, by + 8, bx + 2, by + 20], fill="#f5efe2")
    d.pieslice([bx - 56, by - 6, bx + 56, by + 96], 0, 180, fill="#3b2f26", outline="#241b14", width=3)
    for i, dx in enumerate((-30, 0, 30)):
        pts = []
        for k in range(10):
            yy = by - 16 - k * 4
            xx = bx + dx + math.sin(k * 1.2 + i) * 6
            pts.append((xx, yy))
        d.line(pts, fill="#b4a693", width=3)

    steps = [
        ("2분", "동태 손질", "흐르는 물에 살짝 해동 · 물기 닦고 토막 · 무·대파 썰기"),
        ("1분", "무 볶기", "참기름 1작은술에 무를 센 불로 1분만"),
        ("5분", "물 붓고 끓이기", "물 500ml · 끓어오르면 중불로 4분 · 다진 마늘 1분"),
        ("1분", "동태 넣기", "불을 줄이고 동태를 넣어 1분만 — 살이 하얗게 익으면 끝"),
        ("1분", "간·마무리", "국간장 1큰술 · 대파 · 후추 톡톡"),
    ]
    n = 5
    gap = 16
    cw = (W - 80 - gap * (n - 1)) / n
    ch = 252
    x0, y0 = 40, 158
    colors = [CORAL, AMBER, SAGE, TERRA, SAGE_D]
    f_time, f_head, f_desc = font(F_BLACK, 40), font(F_XB, 25), font(F_R, 22)
    for i, (tm, head, desc) in enumerate(steps):
        x = x0 + i * (cw + gap)
        c = colors[i]
        G.card(d, [x, y0, x + cw, y0 + ch], fill=WHITE, outline=LINE, radius=20, width=2)
        d.rounded_rectangle([x + 16, y0 + 16, x + cw - 16, y0 + 76], radius=14, fill=c)
        d.text((x + cw / 2, y0 + 46), tm, font=f_time, fill=WHITE, anchor="mm")
        hl = G.wrap(d, head, f_head, cw - 28)
        yy = G.lines_block(d, hl[:2], f_head, x + 8, y0 + 92, INK, 32, "center", cw - 16)
        dl = G.wrap(d, desc, f_desc, cw - 28)
        G.lines_block(d, dl[:4], f_desc, x + 10, yy + 8, INK_SOFT, 28, "center", cw - 20)
        d.ellipse([x - 10, y0 - 10, x + 30, y0 + 30], fill=WHITE, outline=c, width=3)
        d.text((x + 10, y0 + 10), str(i + 1), font=font(F_BLACK, 22), fill=c, anchor="mm")

    fy = y0 + ch + 22
    d.rounded_rectangle([40, fy, W - 40, fy + 54], radius=16, fill=CORAL_SOFT)
    msg = "동태는 마지막 1분만 · 불 앞을 비우지 마시고 타이머를 맞춰 두십시오."
    d.text((W / 2, fy + 27), msg, font=G.fit_font(d, msg, F_B, 26, W - 100), fill=CORAL_D, anchor="mm")
    img.save(os.path.join(OUT, "food-20261221-steps.png"), optimize=True)
    print("  · food-20261221-steps.png", img.size)


# ══════════════════════════════════════════════════════════
# 8) gratitude-20261221-guide.png (월요일)
# ══════════════════════════════════════════════════════════
def make_gratitude_guide():
    W, H = 1080, 420
    img = G.new_paper(W, H, SAGE_SOFT, seed=20261221)
    d = ImageDraw.Draw(img)
    G.text_center(d, W / 2, 28, "월요일 아침, 세 줄 미리 감사 일기", font(F_BLACK, 46), SAGE_D)
    G.text_center(d, W / 2, 90, "하루가 시작되기 전에, 오늘 미리 감사한 일 세 가지를 적어 보십시오", font(F_B, 26), INK_SOFT)
    cards = [
        ("1", "아침에 먼저", "월요일 아침, 하루가 본격적으로 움직이기 전에 미리 적습니다.", CORAL),
        ("2", "세 줄이면 충분", "첫째 줄·둘째 줄·셋째 줄에 감사한 일을 하나씩 — 짧아도 괜찮습니다.", SAGE),
        ("3", "말로 써도 됩니다", "‘말로 쓰기’ 단추를 누르고 이야기하면 휴대폰이 글로 받아 적습니다.", AMBER),
    ]
    cw, ch, gap = 320, 200, 20
    x0, y0 = 40, 148
    for i, (num, head, desc, col) in enumerate(cards):
        x = x0 + i * (cw + gap)
        G.card(d, [x, y0, x + cw, y0 + ch], fill=WHITE, outline=LINE, radius=22, width=2)
        d.ellipse([x + 20, y0 + 20, x + 72, y0 + 72], fill=col)
        d.text((x + 46, y0 + 46), num, font=font(F_BLACK, 30), fill=WHITE, anchor="mm")
        d.text((x + 86, y0 + 34), head, font=font(F_XB, 28), fill=INK)
        dl = G.wrap(d, desc, font(F_R, 23), cw - 40)
        G.lines_block(d, dl[:4], font(F_R, 23), x + 20, y0 + 92, INK_SOFT, 31)
    d.text((W / 2, H - 44), "적은 일기는 이 기기 안에만 남습니다 · 어디로도 보내지 않습니다",
           font=font(F_B, 24), fill=SAGE_D, anchor="ma")
    img.save(os.path.join(OUT, "gratitude-20261221-guide.png"), optimize=True)
    print("  · gratitude-20261221-guide.png", img.size)


# ══════════════════════════════════════════════════════════
# 9) slang-20261221-trends.png
# ══════════════════════════════════════════════════════════
def make_slang_trends():
    W, H = 1080, 440
    img = G.new_paper(W, H, seed=20261221)
    d = ImageDraw.Draw(img)
    G.text_center(d, W / 2, 28, "요즘 젊은이들은 이렇게 놀아요", font(F_BLACK, 46), INK)
    G.text_center(d, W / 2, 90, "손주와 대화를 여는 세 가지 열쇠", font(F_B, 26), INK_SOFT)
    cards = [
        ("1", "러닝크루", "퇴근 뒤 한강·공원에 모여 30분~1시간 함께 뛰고 흩어집니다. 기록과 단체 사진을 나눕니다.", CORAL, CORAL_SOFT),
        ("2", "무지출 챌린지", "하루나 일주일 동안 불필요한 지출을 하지 않고 아낀 내역을 인증하는 절약 놀이입니다.", SAGE, SAGE_SOFT),
        ("3", "어드민 나이트", "친구끼리 모여 각자 밀린 일(공과금·가계부·서류)을 함께 처리하는 모임입니다.", AMBER, AMBER_SOFT),
    ]
    cw, ch, gap = 320, 216, 20
    x0, y0 = 40, 144
    for i, (num, head, desc, col, soft) in enumerate(cards):
        x = x0 + i * (cw + gap)
        G.card(d, [x, y0, x + cw, y0 + ch], fill=WHITE, outline=LINE, radius=22, width=2)
        d.rounded_rectangle([x, y0, x + cw, y0 + 76], radius=22, fill=soft)
        d.rectangle([x, y0 + 48, x + cw, y0 + 76], fill=soft)
        d.ellipse([x + 20, y0 + 16, x + 66, y0 + 62], fill=col)
        d.text((x + 43, y0 + 39), num, font=font(F_BLACK, 26), fill=WHITE, anchor="mm")
        d.text((x + 80, y0 + 22), head, font=G.fit_font(d, head, F_XB, 28, cw - 96), fill=col)
        dl = G.wrap(d, desc, font(F_R, 24), cw - 40)
        G.lines_block(d, dl[:4], font(F_R, 24), x + 20, y0 + 94, INK_SOFT, 32)
    d.rounded_rectangle([40, H - 62, W - 40, H - 14], radius=14, fill=CORAL_SOFT)
    d.text((W / 2, H - 38), "이렇게 말 걸어 보세요 — 본문의 예시 문장을 손주에게 한 번 써 보십시오.",
           font=font(F_B, 25), fill=CORAL_D, anchor="mm")
    img.save(os.path.join(OUT, "slang-20261221-trends.png"), optimize=True)
    print("  · slang-20261221-trends.png", img.size)


# ══════════════════════════════════════════════════════════
# 10) companion-20261221-dog.png
# ══════════════════════════════════════════════════════════
def draw_dog(d, cx, cy):
    # 강아지 머리
    d.ellipse([cx - 34, cy - 34, cx + 34, cy + 34], fill="#e7c9a0", outline="#8a5a3a", width=3)
    # 귀
    d.ellipse([cx - 46, cy - 40, cx - 22, cy + 4], fill="#c98b5b", outline="#8a5a3a", width=2)
    d.ellipse([cx + 22, cy - 40, cx + 46, cy + 4], fill="#c98b5b", outline="#8a5a3a", width=2)
    # 얼굴
    d.ellipse([cx - 18, cy - 10, cx - 8, cy], fill=INK)
    d.ellipse([cx + 8, cy - 10, cx + 18, cy], fill=INK)
    d.ellipse([cx - 10, cy + 6, cx + 10, cy + 20], fill="#fff8ec", outline="#8a5a3a", width=2)
    d.ellipse([cx - 5, cy + 8, cx + 5, cy + 14], fill=INK)
    d.arc([cx - 14, cy + 12, cx, cy + 26], 0, 120, fill="#8a5a3a", width=2)
    d.arc([cx, cy + 12, cx + 14, cy + 26], 60, 180, fill="#8a5a3a", width=2)
    # 목도리
    d.rounded_rectangle([cx - 26, cy + 32, cx + 26, cy + 44], radius=6, fill=CORAL)


def make_companion_dog():
    W, H = 1080, 456
    img = G.new_paper(W, H, CORAL_SOFT, seed=20261221)
    d = ImageDraw.Draw(img)
    d.text((40, 26), "겨울 강아지, 월요일 돌보기 3가지", font=font(F_BLACK, 44), fill=CORAL_D)
    d.text((40, 90), "눈발이 날리는 겨울 아침, 산책 뒤 조금만 돌봐 주면 건강하게 겨냅니다", font=font(F_B, 24), fill=INK_SOFT)
    draw_dog(d, W - 110, 112)
    cards = [
        ("1", "산책 뒤 발바닥 씻기", "눈길 제설용 소금을 미지근한 물로 헹구고 발가락 사이까지 닦아 줍니다.", CORAL),
        ("2", "영하 5도 이하면 짧게", "소형견·단모종·노령견은 10~15분만. 방한복과 신발을 신기고 얼음판은 피합니다.", SAGE),
        ("3", "따뜻한 물·실내 놀이", "물그릇은 실온으로 옮기고, 난방기 바로 앞은 피합니다. 실내 공놀이 10분.", AMBER),
    ]
    cw, ch, gap = 320, 218, 20
    x0, y0 = 40, 148
    for i, (num, head, desc, col) in enumerate(cards):
        x = x0 + i * (cw + gap)
        G.card(d, [x, y0, x + cw, y0 + ch], fill=WHITE, outline=LINE, radius=22, width=2)
        d.ellipse([x + 20, y0 + 20, x + 68, y0 + 68], fill=col)
        d.text((x + 44, y0 + 44), num, font=font(F_BLACK, 28), fill=WHITE, anchor="mm")
        d.text((x + 82, y0 + 32), head, font=G.fit_font(d, head, F_XB, 26, cw - 96), fill=INK)
        dl = G.wrap(d, desc, font(F_R, 22), cw - 40)
        G.lines_block(d, dl[:4], font(F_R, 22), x + 20, y0 + 88, INK_SOFT, 29)
    d.text((W / 2, H - 42), "추위에 떨거나 다리를 들면 바로 안아서 집으로 돌아오십시오",
           font=font(F_B, 23), fill=CORAL_D, anchor="ma")
    img.save(os.path.join(OUT, "companion-20261221-dog.png"), optimize=True)
    print("  · companion-20261221-dog.png", img.size)


# ══════════════════════════════════════════════════════════
# 11) SVG — 운동 3동작 · 눈사람 그리기 4단계
# ══════════════════════════════════════════════════════════
def make_svgs():
    INK_ = "#3d3428"; SOFT = "#8b8071"; ACC = "#a33d24"; PAPER = "#f7efdd"

    def svg(body, label, w=200, h=224):
        return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" '
                f'role="img" aria-label="{label}">{body}</svg>')

    # ── 1) 주먹 쥐었다 펴기: 손 클로즈업 + 팔 + 위아래 화살표
    b = f'<rect x="30" y="150" width="140" height="14" rx="7" fill="{PAPER}" stroke="{SOFT}" stroke-width="4"/>'
    b += f'<path d="M68 150 L68 118 Q68 108 80 108 L108 108 Q124 108 124 124 L124 150" fill="none" stroke="{INK_}" stroke-width="5" stroke-linejoin="round"/>'
    # 쥔 주먹(왼쪽)
    b += f'<rect x="36" y="58" width="52" height="50" rx="14" fill="none" stroke="{INK_}" stroke-width="5"/>'
    b += f'<path d="M48 70 L76 70 M48 82 L76 82 M48 94 L76 94" stroke="{INK_}" stroke-width="4" stroke-linecap="round"/>'
    # 펴진 손(오른쪽)
    for i in range(4):
        x = 108 + i * 14
        b += f'<path d="M{x} 108 L{x} 46" stroke="{INK_}" stroke-width="6" stroke-linecap="round"/>'
    b += f'<path d="M108 96 Q100 78 110 74 L124 92" fill="none" stroke="{INK_}" stroke-width="5" stroke-linecap="round"/>'
    b += f'<path d="M62 40 L62 20 M62 20 L54 30 M62 20 L70 30" fill="none" stroke="{ACC}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'
    b += f'<path d="M130 122 L130 142 M130 142 L122 132 M130 142 L138 132" fill="none" stroke="{ACC}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'
    open(os.path.join(OUT, "exercise-hand-1.svg"), "w").write(svg(b, "의자에 앉아 주먹을 쥐었다가 손가락을 활짝 펴는 모습"))

    # ── 2) 손목 앞뒤로 굽혔다 펴기 (옆에서 본 손 + 위아래 화살표)
    b = f'<rect x="30" y="150" width="140" height="14" rx="7" fill="{PAPER}" stroke="{SOFT}" stroke-width="4"/>'
    b += f'<rect x="28" y="112" width="78" height="22" rx="11" fill="{PAPER}" stroke="{INK_}" stroke-width="5"/>'
    b += f'<rect x="106" y="98" width="54" height="50" rx="12" fill="{PAPER}" stroke="{INK_}" stroke-width="5"/>'
    for k in range(3):
        b += f'<path d="M128 {106 + k * 13} L156 {106 + k * 13}" stroke="{INK_}" stroke-width="4" stroke-linecap="round"/>'
    b += f'<path d="M133 148 C133 172 133 182 133 196" fill="none" stroke="{ACC}" stroke-width="4" stroke-dasharray="6 5" stroke-linecap="round"/>'
    b += f'<path d="M133 196 L125 184 M133 196 L141 184" fill="none" stroke="{ACC}" stroke-width="4" stroke-linecap="round"/>'
    b += f'<path d="M133 90 C133 66 133 56 133 42" fill="none" stroke="{ACC}" stroke-width="4" stroke-dasharray="6 5" stroke-linecap="round"/>'
    b += f'<path d="M133 42 L125 54 M133 42 L141 54" fill="none" stroke="{ACC}" stroke-width="4" stroke-linecap="round"/>'
    open(os.path.join(OUT, "exercise-hand-2.svg"), "w").write(svg(b, "손을 무릎 위에 올리고 손목을 앞뒤로 천천히 굽혔다 펴는 모습"))

    # ── 3) 손바닥 맞대고 양손 밀기 (두 손바닥 + 옆으로 미는 화살표)
    b = f'<rect x="30" y="176" width="140" height="14" rx="7" fill="{PAPER}" stroke="{SOFT}" stroke-width="4"/>'
    # 왼손
    b += f'<rect x="58" y="70" width="38" height="68" rx="10" fill="{PAPER}" stroke="{INK_}" stroke-width="5"/>'
    b += f'<rect x="70" y="110" width="38" height="56" rx="11" fill="{PAPER}" stroke="{INK_}" stroke-width="5"/>'
    # 오른손
    b += f'<rect x="104" y="70" width="38" height="68" rx="10" fill="{PAPER}" stroke="{INK_}" stroke-width="5"/>'
    b += f'<rect x="92" y="110" width="38" height="56" rx="11" fill="{PAPER}" stroke="{INK_}" stroke-width="5"/>'
    b += f'<path d="M100 72 L100 138" stroke="{ACC}" stroke-width="3" stroke-dasharray="5 4"/>'
    for k in range(3):
        b += f'<path d="M66 {82 + k * 14} L82 {82 + k * 14}" stroke="{INK_}" stroke-width="3.5" stroke-linecap="round"/>'
        b += f'<path d="M118 {82 + k * 14} L134 {82 + k * 14}" stroke="{INK_}" stroke-width="3.5" stroke-linecap="round"/>'
    b += f'<path d="M48 104 L24 104 M24 104 L34 96 M24 104 L34 112" fill="none" stroke="{ACC}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'
    b += f'<path d="M152 104 L176 104 M176 104 L166 96 M176 104 L166 112" fill="none" stroke="{ACC}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'
    open(os.path.join(OUT, "exercise-hand-3.svg"), "w").write(svg(b, "양손 손바닥을 가슴 앞에서 맞대고 천천히 미는 모습"))

    # ── 눈사람 그리기 4단계 (200x200)
    def snow_svg(step, label):
        c = "#3d3428"; snow = "#ffffff"; soft = "#c9ded4"
        b = ""
        # 1: 세 동그라미
        b += f'<circle cx="100" cy="152" r="40" fill="{snow}" stroke="{c}" stroke-width="4"/>'
        b += f'<circle cx="100" cy="100" r="28" fill="{snow}" stroke="{c}" stroke-width="4"/>'
        b += f'<circle cx="100" cy="58" r="20" fill="{snow}" stroke="{c}" stroke-width="4"/>'
        if step >= 2:
            # 양동이 모자
            b += f'<path d="M82 46 L118 46 L112 22 L88 22 Z" fill="#f2c14e" stroke="{c}" stroke-width="4" stroke-linejoin="round"/>'
            b += f'<path d="M80 46 L120 46" stroke="{c}" stroke-width="4" stroke-linecap="round"/>'
            # 눈·코
            b += f'<circle cx="93" cy="54" r="2.5" fill="{c}"/><circle cx="107" cy="54" r="2.5" fill="{c}"/>'
            b += f'<polygon points="100,58 114,62 100,66" fill="#e08a3c" stroke="{c}" stroke-width="2"/>'
            # 단추
            for yy in (94, 108):
                b += f'<circle cx="100" cy="{yy}" r="2.6" fill="{c}"/>'
        if step >= 3:
            # 목도리
            b += f'<path d="M80 76 Q100 86 120 76 L121 86 Q100 96 79 86 Z" fill="#c7462c" stroke="{c}" stroke-width="3.5" stroke-linejoin="round"/>'
            b += f'<path d="M112 86 L116 108" stroke="#c7462c" stroke-width="8" stroke-linecap="round"/>'
            # 나뭇가지 팔
            b += f'<path d="M72 104 L42 88 M54 96 L48 82" stroke="{c}" stroke-width="4" stroke-linecap="round"/>'
            b += f'<path d="M128 104 L158 88 M146 96 L152 82" stroke="{c}" stroke-width="4" stroke-linecap="round"/>'
            # 주황색 단추 3개
            b += f'<circle cx="100" cy="122" r="2.6" fill="{c}"/>'
        if step >= 4:
            # 눈밭
            b += f'<path d="M28 192 Q100 178 172 192" fill="none" stroke="{soft}" stroke-width="5" stroke-linecap="round"/>'
            # 눈송이
            for (x, y) in [(40, 40), (158, 32), (166, 66), (36, 74), (60, 20), (140, 12)]:
                b += f'<path d="M{x-4} {y} L{x+4} {y} M{x} {y-4} L{x} {y+4}" stroke="{soft}" stroke-width="2.5" stroke-linecap="round"/>'
        return svg(b, label, 200, 200)

    labels = [
        "1단계 — 크고 작은 동그라미 세 개를 위아래로 쌓아 눈사람 몸통을 잡습니다",
        "2단계 — 눈사람 머리에 모자를 씌우고 눈과 당근 코를 그립니다",
        "3단계 — 목에 목도리를 두르고 양옆에 나뭇가지 팔을 그립니다",
        "4단계 — 눈사람 아래에 눈밭과 작은 눈송이를 더해 완성합니다",
    ]
    for i in range(1, 5):
        open(os.path.join(OUT, f"draw-snowman-{i}.svg"), "w").write(snow_svg(i, labels[i - 1]))
    print("  · exercise-hand-1~3.svg · draw-snowman-1~4.svg")


# ══════════════════════════════════════════════════════════
# 12) listen-20261221-sanyuhwa.png — 오늘의 시 김소월 「산유화」
# ══════════════════════════════════════════════════════════
def make_listen_sanyuhwa():
    W, H = 1080, 520
    img = G.vgrad(W, H, "#fdf3dc", "#dcebdc")
    d = ImageDraw.Draw(img)

    # 겹겹의 산
    d.polygon([(0, 380), (180, 220), (340, 380)], fill="#b9d3c0")
    d.polygon([(220, 400), (470, 180), (700, 400)], fill="#9fc4ad")
    d.polygon([(560, 400), (820, 240), (1080, 390), (1080, 520), (560, 520)], fill="#86b398")
    d.rectangle([0, 396, W, H], fill="#cfe3d0")

    # 꽃 여러 송이
    rnd = random.Random(1925)
    for i in range(28):
        x = 40 + i * 37 + rnd.randrange(-8, 8)
        y = 420 + rnd.randrange(0, 70)
        h = 26 + rnd.randrange(0, 26)
        col = rnd.choice(["#ffffff", "#f6c8c8", "#f2a6a6", "#fff3c4"])
        d.line([(x, y), (x, y - h)], fill="#3f7159", width=3)
        for k in range(5):
            ang = math.radians(k * 72 - 90)
            px, py = x + math.cos(ang) * 7, y - h + math.sin(ang) * 7
            d.ellipse([px - 5, py - 5, px + 5, py + 5], fill=col, outline="#d98f8f", width=1)
        d.ellipse([x - 4, y - h - 4, x + 4, y - h + 4], fill="#f2c14e")

    # 작은 새 (산에서 우는 새)
    bx, by = 760, 150
    d.ellipse([bx - 28, by - 18, bx + 28, by + 18], fill="#6aa382", outline="#2f5b46", width=3)
    d.polygon([(bx - 26, by - 2), (bx - 56, by - 12), (bx - 50, by + 8)], fill="#3f7159")
    d.polygon([(bx + 24, by - 2), (bx + 52, by - 12), (bx + 46, by + 8)], fill="#3f7159")
    d.ellipse([bx + 14, by - 10, bx + 24, by], fill=INK)
    d.polygon([(bx + 26, by - 2), (bx + 40, by + 2), (bx + 26, by + 6)], fill="#e08a3c")
    d.text((bx - 4, by - 52), "짹짹", font=font(F_B, 20), fill=SAGE_D, anchor="ma")

    # 글
    x = 54
    d.text((x, 36), "오늘의 시", font=font(F_B, 26), fill=CORAL_D)
    d.text((x, 76), "김소월 「산유화」", font=font(F_BLACK, 52), fill=INK)
    f_v = font(F_B, 30)
    lines = ["산에는 꽃 피네", "꽃이 피네", "갈 봄 여름 없이", "꽃이 피네"]
    yy = 154
    for ln in lines:
        d.text((x, yy), ln, font=f_v, fill=INK_SOFT)
        yy += 42
    d.text((x, H - 46), "1924년 《영대》 발표 · 1925년 시집 《진달래꽃》 수록 — 삽화: 에브리데이 포스트",
           font=font(F_R, 18), fill=INK_SOFT)
    img.save(os.path.join(OUT, "listen-20261221-sanyuhwa.png"), optimize=True)
    print("  · listen-20261221-sanyuhwa.png", img.size)


def main():
    make_news_summary()
    make_news_market()
    make_news_warm()
    make_history_timeline()
    make_history_crossword()
    make_history_gyeongin()
    make_history_apollo()
    make_history_almaata()
    make_learn_franklin()
    make_food_steps()
    make_gratitude_guide()
    make_slang_trends()
    make_companion_dog()
    make_listen_sanyuhwa()
    make_svgs()
    # K-컬처 개요 도표는 같은 도표를 새 날짜 이름으로 복사합니다.
    src = os.path.join(OUT, "kculture-20261219-overview.png")
    dst = os.path.join(OUT, "kculture-20261221-overview.png")
    if os.path.exists(src):
        shutil.copyfile(src, dst)
        print("  · kculture-20261221-overview.png (복사)")
    print("완료 — images/ 에 저장했습니다.")


if __name__ == "__main__":
    main()
