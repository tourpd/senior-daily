#!/usr/bin/env python3
"""2026-12-23(제7호) 에브리데이 포스트 — 전 코너 삽화·도표·인포그래픽을 만듭니다.
   공용 도우미(글꼴·종이·카드 등)는 make_issue_graphics_20261220.py 에서 가져옵니다.

  만드는 파일 (images/):
    news-20261223-summary.png      오늘 챙길 것 네 가지
    news-20261223-market.png       평창 진부전통시장 3·8일장 1일 나들이 코스
    news-20261223-warm.png         오늘의 따뜻한 소식 세 가지 (LG / 대전시노인복지관 / 과천시)
    history-20261223-timeline.png  12월 23일 4대 사건 타임라인 (1947·1968·1988·1990)
    history-20261223-transistor.png 1947 벨 연구소 트랜지스터 시연
    history-20261223-pueblo.png    1968 푸에블로호 승무원 귀환
    history-20261223-asiana.png    1988 아시아나항공 첫 취항
    history-20261223-slovenia.png  1990 슬로베니아 독립 국민투표
    learn-20261223-shakespeare.png 오늘의 고전 영어 명대사 — 베니스의 상인
    food-20261223-steps.png        시금치 달걀국 10분 조리 순서
    gratitude-20261223-guide.png   동지 다음 날 아침 세 줄 미리 감사 일기
    slang-20261223-trends.png      요즘 젊은이들은 이렇게 놀아요 (가능성 케이크·재끈·2016)
    companion-20261223-plant.png   겨울 화분, 수요일 돌보기 3가지
    listen-20261223-wordsworth.png 오늘의 시 — 윌리엄 워즈워스 「수선화」
    exercise-brain-1~3.svg         수요일 뇌 운동 3동작
    draw-tree-1~4.svg              크리스마스 트리 따라 그리기 4단계
    kculture-20261223-overview.png (기존 개요 도표 복사)

  사용: python3 tools/make_issue_graphics_20261223.py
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
# 1) news-20261223-summary.png
# ══════════════════════════════════════════════════════════
def make_news_summary():
    W, H = 1080, 1066
    img = G.new_paper(W, H, seed=20261223)
    d = ImageDraw.Draw(img)

    G.text_center(d, W / 2, 34, "에브리데이 포스트 · 오늘의 소식", font(F_B, 25), CORAL_D)
    G.text_center(d, W / 2, 70, "12월 23일 챙길 것 한눈에", font(F_BLACK, 62), INK)
    G.text_center(d, W / 2, 148, "12월 23일(수) · 마감이 가까운 순서입니다", font(F_B, 28), INK_SOFT)
    d.line([(40, 200), (W - 40, 200)], fill=LINE, width=2)

    cx0, cy0 = 40, 216
    cw, ch, gap = 488, 336, 24
    items = [
        dict(num="1", accent=CORAL, soft=CORAL_SOFT,
             when="오늘 12/23(수) — 26일 한파",
             title="수요일 추위·빙판길",
             big="아침 -4~3도, 낮 10도",
             sub="도로 살얼음·오전 안개·강원영동 강풍\n25일 오후부터 찬 공기 · 26일 아침 -15도",
             dial="기상청 131"),
        dict(num="2", accent=AMBER, soft=AMBER_SOFT,
             when="12월 24일(목)까지",
             title="내일 마감 혜택",
             big="태백 연 24만 원",
             sub="태백 목욕·이·미용비 12/24 · 노인일자리 12/24\n국가건강검진·에너지바우처 12/31",
             dial="행정복지센터 · 1544-3388"),
        dict(num="3", accent=SAGE, soft=SAGE_SOFT,
             when="2027년부터",
             title="새로 생기는 혜택",
             big="삼척 60세부터 3.6만 원",
             sub="삼척 대상포진 12만 원 지원 · 저소득 전액\n용인 버스비 연 36만 원 · 수원 효사랑 분기 6만",
             dial="삼척 보건기관 · 수원 031-5191-3263"),
        dict(num="4", accent=TERRA, soft=TERRA_SOFT,
             when="원주 12/21~1/6",
             title="2027년 농사 지원",
             big="반값 농자재 45억",
             sub="원주 반값 농자재 · 마늘·양파 경영체 등록 12/31\n농작물재해보험 12/24 · 유기농자재 12/31",
             dial="읍·면·동 행정복지센터"),
    ]
    for i, it in enumerate(items):
        col, row = i % 2, i // 2
        x = cx0 + col * (cw + gap)
        y = cy0 + row * (ch + gap)
        G.card(d, [x, y, x + cw, y + ch], fill=WHITE, outline=LINE, radius=24, width=2)
        d.ellipse([x + 22, y + 20, x + 70, y + 68], fill=it["soft"], outline=it["accent"], width=2)
        d.text((x + 46, y + 44), it["num"], font=font(F_BLACK, 26), fill=it["accent"], anchor="mm")
        f_when = G.fit_font(d, it["when"], F_B, 25, cw - 130)
        G.pill(d, x + 82, y + 23, it["when"], f_when, it["accent"], WHITE, padx=14, pady=6)
        d.text((x + 24, y + 82), it["title"], font=G.fit_font(d, it["title"], F_XB, 34, cw - 48), fill=INK)
        f_big = G.fit_font(d, it["big"], F_BLACK, 52, cw - 48, 32)
        d.text((x + 22, y + 130), it["big"], font=f_big, fill=it["accent"])
        sub_lines = it["sub"].split("\n")
        f_sz = 25
        while f_sz > 17 and max(G.tlen(d, ln, font(F_R, f_sz)) for ln in sub_lines) > cw - 48:
            f_sz -= 1
        f_s = font(F_R, f_sz)
        G.lines_block(d, sub_lines, f_s, x + 24, y + 196, INK_SOFT, 34)
        f_dial = G.fit_font(d, it["dial"], F_XB, 27, cw - 100)
        dw = G.tlen(d, it["dial"], f_dial)
        d.rounded_rectangle([x + 22, y + 272, x + 22 + dw + 36, y + 318], radius=12, fill=it["soft"])
        d.text((x + 40, y + 295), it["dial"], font=f_dial, fill=it["accent"], anchor="lm")

    fy = cy0 + 2 * ch + gap + 24
    d.rounded_rectangle([40, fy, W - 40, fy + 74], radius=20, fill=SAGE_SOFT)
    foot = "신청·문의 — 읍·면·동 행정복지센터 · 기상청 131 · 국민건강보험공단 1577-1000"
    f_foot = G.fit_font(d, foot, F_B, 29, W - 120)
    d.text((W / 2, fy + 37), foot, font=f_foot, fill=SAGE_D, anchor="mm")
    f_note = font(F_R, 21)
    d.text((W / 2, fy + 92), "※ 일정과 자격은 기관·지자체마다 다를 수 있으니 신청 전에 전화로 확인하십시오.",
           font=f_note, fill=INK_FAINT, anchor="ma")
    img = img.crop((0, 0, W, fy + 130))
    img.save(os.path.join(OUT, "news-20261223-summary.png"), optimize=True)
    print("  · news-20261223-summary.png", img.size)


# ══════════════════════════════════════════════════════════
# 2) news-20261223-market.png
# ══════════════════════════════════════════════════════════
def make_news_market():
    W, H = 1080, 560
    img = G.new_paper(W, H, seed=20261223)
    d = ImageDraw.Draw(img)

    G.draw_awning(d, 60, 24, 250)
    d.rectangle([72, 106, 298, 116], fill=SAGE_D)

    d.text((340, 22), "진부전통시장", font=G.fit_font(d, "진부전통시장", F_BLACK, 50, W - 380), fill=SAGE_D)
    d.text((340, 88), "평창 3·8일장 · 수요일 1일 나들이 코스", font=font(F_B, 27), fill=INK_SOFT)

    chips = ["3·8일장 (23일 장날)", "평창군 진부면 진부새싹길 28-7", "점포 109곳 · 1958년 개장", "문의 033-335-7330"]
    f_chip = font(F_B, 21)
    x, y = 40, 142
    for c in chips:
        tw = G.tlen(d, c, f_chip) + 28
        d.rounded_rectangle([x, y, x + tw, y + 36], radius=18, fill=SAGE_SOFT, outline="#cfe0d3")
        d.text((x + 14, y + 18), c, font=f_chip, fill=SAGE_D, anchor="lm")
        x += tw + 10
    d.line([(40, 196), (W - 40, 196)], fill=LINE, width=2)

    steps = [
        ("09:40", "진부 도착", "시장 주차장 · 진입로 평지"),
        ("10:00", "3·8일장 구경", "순메밀국수·백천 백반·메밀전병"),
        ("11:10", "점심", "오대산정가네순메밀막국수 · 목요일 휴무"),
        ("12:30", "오대산 월정사", "차 20분(13.2km) · 전나무숲 평지"),
        ("15:00", "귀가", "진부역(KTX 강릉선) 차 5분"),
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
    go = "오늘 진부 아침 영하 3도 → 낮 3도 · 눈발 가능(33%) · 일몰 17:11 · 해 지기 전에 돌아오십시오."
    f_go = G.fit_font(d, go, F_B, 25, W - 110)
    d.text((W / 2, H - 41), go, font=f_go, fill=CORAL_D, anchor="mm")
    img.save(os.path.join(OUT, "news-20261223-market.png"), optimize=True)
    print("  · news-20261223-market.png", img.size)


# ══════════════════════════════════════════════════════════
# 3) news-20261223-warm.png
# ══════════════════════════════════════════════════════════
def make_news_warm():
    W, H = 1080, 430
    img = G.new_paper(W, H, CORAL_SOFT, seed=20261223)
    d = ImageDraw.Draw(img)

    G.text_center(d, W / 2, 30, "오늘의 따뜻한 소식 세 가지", font(F_BLACK, 46), CORAL_D)
    G.text_center(d, W / 2, 90, "성탄을 이틀 앞둔 수요일 아침, 이웃의 겨울을 챙기는 손길들", font(F_B, 26), INK_SOFT)
    d.line([(40, 134), (W - 40, 134)], fill="#f0cdbd", width=2)

    cw, ch, gap = 320, 232, 20
    x0, y0 = 40, 154
    cards = [
        dict(icon="coin", color=CORAL, soft="#fff4ef",
             head="LG 연말 성금",
             big="120억 원",
             sub="사회복지공동모금회 · 27년째 누적 2,600억 원 · 계열사 김장·선물"),
        dict(icon="blanket", color=SAGE, soft="#f2f8f3",
             head="대전시노인복지관",
             big="어르신 209명",
             sub="KT&G 후원금 1,000만 원 · 식품키트 200명 · 전기요 9명"),
        dict(icon="coin", color=AMBER, soft="#fff8e8",
             head="과천시 나눔",
             big="영양제 1,000세트",
             sub="JW이종호재단 3,500만 원 상당 · 성금 1,000만 원 기탁 이어져"),
    ]
    for i, c in enumerate(cards):
        x = x0 + i * (cw + gap)
        G.card(d, [x, y0, x + cw, y0 + ch], fill=WHITE, outline=LINE, radius=22, width=2)
        cx, cy = x + 64, y0 + 62
        d.ellipse([cx - 44, cy - 44, cx + 44, cy + 44], fill=c["soft"], outline=c["color"], width=2)
        if c["icon"] == "blanket":
            G.draw_blanket(d, cx, cy + 2, 33)
        else:
            G.draw_coinbag(d, cx, cy + 2, 32)
        d.text((x + 120, y0 + 30), c["head"], font=G.fit_font(d, c["head"], F_B, 24, cw - 136), fill=c["color"])
        d.text((x + 120, y0 + 62), c["big"], font=G.fit_font(d, c["big"], F_BLACK, 34, cw - 136), fill=INK)
        sl = G.wrap(d, c["sub"], font(F_R, 22), cw - 36)
        G.lines_block(d, sl[:3], font(F_R, 22), x + 20, y0 + 128, INK_SOFT, 30)

    d.text((W / 2, H - 30), "출처 — 연합뉴스(12. 22.) · 한국일보(12. 22.) · 더팩트(12. 22.) · 파이낸셜뉴스(12. 22.)",
           font=font(F_R, 20), fill=INK_FAINT, anchor="ma")
    img.save(os.path.join(OUT, "news-20261223-warm.png"), optimize=True)
    print("  · news-20261223-warm.png", img.size)


# ══════════════════════════════════════════════════════════
# 4) history-20261223-timeline.png
# ══════════════════════════════════════════════════════════
def make_history_timeline():
    W, H = 1080, 540
    img = G.new_paper(W, H, seed=20261223)
    d = ImageDraw.Draw(img)

    G.text_center(d, W / 2, 26, "12월 23일, 오늘의 역사", font(F_BLACK, 56), INK)
    G.text_center(d, W / 2, 98, "같은 날에 겹친 네 사건 — 1947 → 1968 → 1988 → 1990", font(F_B, 27), INK_SOFT)

    y_line = 250
    d.line([(60, y_line), (W - 60, y_line)], fill="#dcc8a4", width=8)
    d.polygon([(W - 44, y_line), (W - 72, y_line - 14), (W - 72, y_line + 14)], fill="#dcc8a4")

    nodes = [
        dict(x=155, year="1947", color=CORAL, tag="세계·과학", l1="트랜지스터 시연", l2="벨 연구소 · 소리를 키우다"),
        dict(x=412, year="1968", color=SAGE, tag="대한민국", l1="푸에블로호 귀환", l2="판문점 82명 · 11개월 만"),
        dict(x=668, year="1988", color=AMBER, tag="대한민국", l1="아시아나 첫 취항", l2="김포 · 복수 민항 시대"),
        dict(x=925, year="1990", color=TERRA, tag="세계", l1="슬로베니아 투표", l2="독립 찬성 88.5%"),
    ]
    f_tag = font(F_B, 21)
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
    img.save(os.path.join(OUT, "history-20261223-timeline.png"), optimize=True)
    print("  · history-20261223-timeline.png", img.size)


# ══════════════════════════════════════════════════════════
# 5) 역사 삽화 4장 (600×360)
# ══════════════════════════════════════════════════════════
def make_history_transistor():
    W, H = 600, 360
    img = G.new_paper(W, H, "#1f2a2e", seed=1947)
    d = ImageDraw.Draw(img)

    # 연구실 책상
    d.rectangle([0, 250, W, H], fill="#6b4e33")
    d.rectangle([0, 250, W, 262], fill="#4f3925")
    # 배경 판
    d.rectangle([30, 100, W - 30, 250], fill="#2f4048")
    # 게르마늄 조각
    gx, gy = 250, 196
    d.polygon([(gx, gy), (gx + 110, gy - 18), (gx + 136, gy + 18), (gx + 26, gy + 38)], fill="#9aa8a5", outline="#dbe4e0", width=3)
    # 플라스틱 삼각형과 금 접점
    d.polygon([(gx + 30, gy - 10), (gx + 78, gy - 48), (gx + 98, gy - 6)], fill="#e3c36a", outline="#8a6a2a", width=3)
    d.line([(gx + 48, gy - 22), (gx + 46, gy + 8)], fill="#ffd95e", width=4)
    d.line([(gx + 80, gy - 26), (gx + 84, gy + 12)], fill="#ffd95e", width=4)
    # 전선
    d.line([(gx - 60, gy + 16), (gx + 46, gy + 8)], fill="#d8d0c0", width=4)
    d.line([(gx + 84, gy + 12), (gx + 190, gy + 16)], fill="#d8d0c0", width=4)
    # 마이크 (왼쪽)
    mx, my = 108, 146
    d.rounded_rectangle([mx - 18, my - 34, mx + 18, my + 12], radius=16, fill="#404e56", outline="#9db0b8", width=3)
    d.line([(mx, my + 12), (mx, my + 34)], fill="#9db0b8", width=4)
    d.line([(mx - 20, my + 36), (mx + 20, my + 36)], fill="#9db0b8", width=4)
    # 확성기 (오른쪽)
    sx, sy = 500, 150
    d.polygon([(sx - 30, sy - 18), (sx + 26, sy - 44), (sx + 26, sy + 44), (sx - 30, sy + 18)], fill="#7a8c92", outline="#c7d5da", width=3)
    d.rectangle([sx - 52, sy - 18, sx - 30, sy + 18], fill="#404e56", outline="#c7d5da", width=3)
    # 소리 물결
    for k in range(3):
        d.arc([sx + 34, sy - 30 - k * 8, sx + 86 + k * 12, sy + 30 + k * 8], 300, 60, fill="#f6c14e", width=3)
    for k in range(2):
        d.arc([mx + 26, my - 20 - k * 6, mx + 70 + k * 8, my + 20 + k * 6], 120, 240, fill="#f6c14e", width=3)

    d.rounded_rectangle([20, 14, 580, 108], radius=14, fill="#f7f3e6", outline="#c9d2cc", width=2)
    d.text((32, 20), "1947년 12월 23일", font=font(F_BLACK, 28), fill="#2f5b46")
    d.text((32, 58), "벨 연구소, 트랜지스터를 처음 시연", font=G.fit_font(d, "벨 연구소, 트랜지스터를 처음 시연", F_XB, 22, 520), fill=INK)
    d.text((32, 88), "게르마늄에 금 접점 둘 · 소리를 100배로 키우다", font=G.fit_font(d, "게르마늄에 금 접점 둘 · 소리를 100배로 키우다", F_B, 16, 520), fill=INK_SOFT)
    d.text((W - 24, H - 22), "삽화: 에브리데이 포스트", font=font(F_R, 15), fill="#f0e6d2", anchor="ra")
    img.save(os.path.join(OUT, "history-20261223-transistor.png"), optimize=True)
    print("  · history-20261223-transistor.png", img.size)


def make_history_pueblo():
    W, H = 600, 360
    img = G.new_paper(W, H, "#e6eef2", seed=1968)
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([8, 8, W - 8, H - 8], radius=18, outline="#c9dce0", width=3)

    # 하늘·눈밭
    d.rectangle([10, 10, W - 10, 190], fill="#d9e6ee")
    d.rectangle([10, 190, W - 10, H - 10], fill="#f4f7f7")
    # 강 / 얼음
    d.rectangle([10, 214, W - 10, 252], fill="#b8d2dc")
    # 다리 (돌아올 수 없는 다리)
    d.rectangle([0, 250, W, 272], fill="#8a6a45")
    for xx in range(20, W, 46):
        d.line([(xx, 272), (xx, 320)], fill="#6f5435", width=4)
    d.line([(0, 272), (W, 272)], fill="#5f4a32", width=3)
    # 눈송이
    rnd = random.Random(1968)
    for _ in range(70):
        x, y = rnd.randrange(16, W - 16), rnd.randrange(120, 330)
        r = rnd.choice([1, 2, 2])
        d.ellipse([x - r, y - r, x + r, y + r], fill=WHITE)
    # 건너오는 사람들 (승무원)
    for i, px in enumerate((120, 160, 200, 240, 280, 330)):
        col = ["#2f4b5e", "#3f7159", "#4b5a7a"][i % 3]
        d.ellipse([px - 9, 196, px + 9, 214], fill="#e7c9a0")
        d.polygon([(px - 11, 214), (px + 11, 214), (px + 14, 252), (px - 14, 252)], fill=col)
        d.line([(px - 7, 252), (px - 9, 286)], fill="#2f3640", width=4)
        d.line([(px + 7, 252), (px + 9, 286)], fill="#2f3640", width=4)
        # 모자
        d.rectangle([px - 10, 190, px + 10, 198], fill="#1f2c3a")
    # 쪽지 표지판
    d.line([(470, 196), (470, 286)], fill="#5f4a32", width=5)
    d.rounded_rectangle([432, 156, 508, 198], radius=6, fill="#f7f3e6", outline="#5f4a32", width=2)
    d.text((470, 177), "판문점", font=font(F_B, 15), fill=INK, anchor="mm")

    d.rounded_rectangle([20, 14, 476, 122], radius=14, fill="#f7fbfc", outline="#c9dce0", width=2)
    d.text((32, 22), "1968년 12월 23일", font=font(F_BLACK, 28), fill="#2f5b46")
    d.text((32, 60), "푸에블로호 승무원 82명, 판문점으로", font=G.fit_font(d, "푸에블로호 승무원 82명, 판문점으로", F_XB, 22, 430), fill=INK)
    d.text((32, 94), "11개월 만의 귀환 · 28차례 비밀협상 · 함선은 북한에", font=G.fit_font(d, "11개월 만의 귀환 · 28차례 비밀협상 · 함선은 북한에", F_B, 16, 430), fill=INK_SOFT)
    d.text((W - 24, H - 22), "삽화: 에브리데이 포스트", font=font(F_R, 15), fill=INK_SOFT, anchor="ra")
    img.save(os.path.join(OUT, "history-20261223-pueblo.png"), optimize=True)
    print("  · history-20261223-pueblo.png", img.size)


def make_history_asiana():
    W, H = 600, 360
    img = G.vgrad(W, H, "#dcebf5", "#f6e9cf")
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([8, 8, W - 8, H - 8], radius=18, outline="#cfdce6", width=3)

    # 해
    d.ellipse([460, 60, 540, 140], fill="#f6d36b")
    # 구름
    for cx, cy, r in ((150, 110, 30), (190, 96, 36), (240, 110, 28)):
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=WHITE)
    # 활주로
    d.rectangle([10, 286, W - 10, H - 10], fill="#8b9198")
    d.rectangle([10, 286, W - 10, 294], fill="#6e747a")
    for xx in range(40, W - 30, 70):
        d.rectangle([xx, 324, xx + 36, 330], fill="#f4f1e6")
    # 비행기 (보잉 737-400)
    bx, by = 240, 168
    # 동체
    d.rounded_rectangle([bx - 10, by, bx + 230, by + 44], radius=22, fill="#f7f7f3", outline="#5e6a78", width=3)
    # 기수
    d.polygon([(bx + 230, by), (bx + 276, by + 18), (bx + 230, by + 44)], fill="#f7f7f3", outline="#5e6a78", width=3)
    # 꼬리날개
    d.polygon([(bx - 10, by + 6), (bx - 52, by - 34), (bx - 20, by - 34), (bx + 22, by + 4)], fill="#7a6a5a", outline="#5e6a78", width=3)
    # 날개
    d.polygon([(bx + 70, by + 26), (bx + 150, by + 76), (bx + 206, by + 76), (bx + 168, by + 28)], fill="#d9d5c8", outline="#5e6a78", width=3)
    d.polygon([(bx + 78, by + 22), (bx + 30, by - 20), (bx + 70, by - 20), (bx + 120, by + 22)], fill="#c9c3b4", outline="#5e6a78", width=3)
    # 창문
    for k in range(11):
        d.rounded_rectangle([bx + 34 + k * 18, by + 12, bx + 44 + k * 18, by + 24], radius=4, fill="#6f93ad")
    # 색동 줄 (아시아나 느낌)
    d.line([(bx + 6, by + 34), (bx + 250, by + 30)], fill="#d0563a", width=4)
    d.line([(bx + 6, by + 39), (bx + 232, by + 36)], fill="#e8a43a", width=3)

    d.rounded_rectangle([20, 14, 470, 122], radius=14, fill="#f7fbfc", outline="#cfdce6", width=2)
    d.text((32, 22), "1988년 12월 23일", font=font(F_BLACK, 28), fill="#2f5b46")
    d.text((32, 60), "아시아나항공, 김포에서 첫 비행", font=G.fit_font(d, "아시아나항공, 김포에서 첫 비행", F_XB, 22, 430), fill=INK)
    d.text((32, 94), "서울~부산 하루 3회 · 서울~광주 1회 · 복수 민항 시대", font=G.fit_font(d, "서울~부산 하루 3회 · 서울~광주 1회 · 복수 민항 시대", F_B, 16, 430), fill=INK_SOFT)
    d.text((W - 24, H - 22), "삽화: 에브리데이 포스트", font=font(F_R, 15), fill="#2f3640", anchor="ra")
    img.save(os.path.join(OUT, "history-20261223-asiana.png"), optimize=True)
    print("  · history-20261223-asiana.png", img.size)


def make_history_slovenia():
    W, H = 600, 360
    img = G.new_paper(W, H, "#f4efe4", seed=1990)
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([8, 8, W - 8, H - 8], radius=18, outline="#d9cfb8", width=3)

    # 슬로베니아 국기 (흰·파랑·빨강 + 작은 문장)
    fx, fy = 350, 128
    for i, col in enumerate(("#ffffff", "#3a6fb0", "#d24a3a")):
        d.rectangle([fx, fy + i * 30, fx + 190, fy + (i + 1) * 30], fill=col, outline="#8b8b8b", width=1)
    d.rectangle([fx + 12, fy + 10, fx + 40, fy + 44], fill="#3a6fb0")
    d.ellipse([fx + 18, fy + 16, fx + 34, fy + 32], fill="#f6d36b")
    # 투표함
    bx, by = 90, 190
    d.rounded_rectangle([bx, by, bx + 140, by + 120], radius=8, fill="#c9b28a", outline="#7a5f3a", width=4)
    d.rectangle([bx + 24, by + 6, bx + 116, by + 18], fill="#5f4a32")
    # 용지 넣는 손과 용지
    d.polygon([(bx + 84, by - 52), (bx + 128, by - 40), (bx + 104, by + 10), (bx + 60, by - 2)], fill="#fffdf6", outline="#8b8072", width=2)
    d.line([(bx + 78, by - 26), (bx + 112, by - 17)], fill="#b0a58f", width=2)
    d.ellipse([bx + 104, by - 74, bx + 144, by - 30], fill="#e7c9a0", outline="#8a5a3a", width=2)
    d.line([(bx + 120, by - 40), (bx + 110, by - 12)], fill="#8a5a3a", width=5)
    # 투표하는 사람들 아래
    for i, px in enumerate((300, 356, 412)):
        col = ["#3f7159", "#7a4f8a", "#2f4b5e"][i]
        d.ellipse([px - 13, 252, px + 13, 278], fill="#e7c9a0")
        d.polygon([(px - 17, 278), (px + 17, 278), (px + 20, 330), (px - 20, 330)], fill=col)
    # 체크 표시
    d.line([(452, 256), (468, 276), (500, 234)], fill=SAGE_D, width=8)

    d.rounded_rectangle([20, 14, 470, 122], radius=14, fill="#fbf8f0", outline="#d9cfb8", width=2)
    d.text((32, 22), "1990년 12월 23일", font=font(F_BLACK, 28), fill="#2f5b46")
    d.text((32, 60), "슬로베니아, 독립을 묻는 국민투표", font=G.fit_font(d, "슬로베니아, 독립을 묻는 국민투표", F_XB, 22, 430), fill=INK)
    d.text((32, 94), "투표율 93.2% · 독립 찬성 88.5% · 1991년 6월 25일 선언", font=G.fit_font(d, "투표율 93.2% · 독립 찬성 88.5% · 1991년 6월 25일 선언", F_B, 16, 430), fill=INK_SOFT)
    d.text((W - 24, H - 22), "삽화: 에브리데이 포스트", font=font(F_R, 15), fill=INK_SOFT, anchor="ra")
    img.save(os.path.join(OUT, "history-20261223-slovenia.png"), optimize=True)
    print("  · history-20261223-slovenia.png", img.size)


# ══════════════════════════════════════════════════════════
# 6) learn-20261223-shakespeare.png
# ══════════════════════════════════════════════════════════
def make_learn_shakespeare():
    W, H = 1080, 460
    img = G.vgrad(W, H, "#fdf1dc", "#f6e2c4")
    d = ImageDraw.Draw(img)

    # 왼쪽 그림: 촛불과 펼친 책
    dx, dy = 60, 312
    d.rounded_rectangle([40, dy, 420, dy + 20], radius=8, fill="#a86b42")
    d.rectangle([60, dy + 20, 82, H - 20], fill="#8a5634")
    d.rectangle([380, dy + 20, 402, H - 20], fill="#8a5634")
    # 펼친 책
    d.polygon([(96, dy - 14), (250, dy - 26), (268, dy - 2), (112, dy + 8)], fill=WHITE, outline="#8b8072")
    d.polygon([(250, dy - 26), (388, dy - 12), (372, dy + 8), (268, dy - 2)], fill="#fffaf0", outline="#8b8072")
    d.line([(250, dy - 26), (268, dy - 2)], fill="#b9a586", width=2)
    for k in range(3):
        d.line([(128, dy - 6 + k * 5), (236, dy - 14 + k * 5)], fill="#c9b79b", width=2)
        d.line([(272, dy - 18 + k * 5), (366, dy - 8 + k * 5)], fill="#c9b79b", width=2)
    # 촛대와 촛불
    lx, ly = 330, dy - 112
    d.rounded_rectangle([lx - 16, ly, lx + 16, ly + 66], radius=6, fill="#fff3c4", outline="#c9a44a", width=3)
    d.rounded_rectangle([lx - 24, ly + 66, lx + 24, ly + 80], radius=5, fill="#b8862b")
    d.ellipse([lx - 10, ly - 28, lx + 10, ly + 2], fill="#f6c14e")
    d.ellipse([lx - 5, ly - 18, lx + 5, ly - 2], fill="#fff3c4")
    for k in range(4):
        rr = 42 + k * 22
        d.arc([lx - rr, ly - 22 - rr, lx + rr, ly + 18 + rr], 200, 340, fill="#f6d36b", width=3)
    # 별들
    for sx, sy in ((70, 70), (150, 120), (240, 52), (420, 70)):
        G.star(d, sx, sy, 9, "#f2c14e")

    # 글
    x = 470
    d.text((x, 34), "오늘의 고전 영어 명대사", font=font(F_B, 28), fill=CORAL_D)
    f_en = font(F_B, 38)
    en = "“How far that little candle throws his beams! So shines a good deed in a naughty world.”"
    enl = G.wrap(d, en, f_en, W - x - 44)
    yy = G.lines_block(d, enl, f_en, x, 80, INK, 50)
    d.line([(x, yy + 4), (x + 120, yy + 4)], fill=AMBER, width=4)
    f_ko = font(F_R, 27)
    ko = "저 작은 촛불이 얼마나 멀리까지 빛을 뻗치는지! 착한 일도 이렇게 어두운 세상을 환하게 비춥니다."
    y2 = G.lines_block(d, G.wrap(d, ko, f_ko, W - x - 44), f_ko, x, yy + 20, INK_SOFT, 38)
    d.text((x, min(H - 44, y2 + 14)), "《베니스의 상인》(1596~97) — 윌리엄 셰익스피어, 5막 1장",
           font=font(F_B, 22), fill=INK_SOFT)
    img.save(os.path.join(OUT, "learn-20261223-shakespeare.png"), optimize=True)
    print("  · learn-20261223-shakespeare.png", img.size)


# ══════════════════════════════════════════════════════════
# 7) food-20261223-steps.png — 시금치 달걀국
# ══════════════════════════════════════════════════════════
def make_food_steps():
    W, H = 1080, 520
    img = G.new_paper(W, H, seed=20261223)
    d = ImageDraw.Draw(img)

    d.text((40, 26), "시금치 달걀국  10분 조리 순서", font=font(F_BLACK, 48), fill=INK)
    d.text((40, 96), "1인분 · 시금치 한 줌과 달걀 한 개 · 재료비 2~3천 원 안팎", font=font(F_B, 26), fill=INK_SOFT)

    # 오른쪽 위 냄비
    bx, by = W - 110, 74
    d.ellipse([bx - 58, by - 4, bx + 58, by + 34], fill="#3b2f26", outline="#241b14", width=3)
    d.ellipse([bx - 54, by, bx + 54, by + 30], fill="#cfd98a")
    # 시금치 잎 (초록)
    for sx, sy in ((-26, by + 14), (-8, by + 10), (12, by + 16), (30, by + 12)):
        d.ellipse([bx + sx - 10, by + sy - 5, bx + sx + 10, by + sy + 5], fill="#3f7159")
    # 달걀 (흰 노란)
    d.ellipse([bx - 4, by + 12, bx + 14, by + 24], fill="#fffdf2")
    d.arc([bx - 60, by - 6, bx + 60, by + 90], 0, 180, fill="#3b2f26", width=3)
    d.pieslice([bx - 58, by - 4, bx + 58, by + 96], 0, 180, fill="#3b2f26", outline="#241b14", width=3)
    d.ellipse([bx - 58, by - 4, bx + 58, by + 34], outline="#241b14", width=3)
    for i, dx in enumerate((-30, 0, 30)):
        pts = []
        for k in range(10):
            yy = by - 14 - k * 4
            xx = bx + dx + math.sin(k * 1.2 + i) * 6
            pts.append((xx, yy))
        d.line(pts, fill="#b4a693", width=3)

    steps = [
        ("2분", "시금치 손질", "뿌리와 누런 잎을 떼고 씻어 4cm 길이로 썹니다"),
        ("2분", "물 끓이기", "물 400ml · 다진 마늘 반 작은술 · 중불에서 끓입니다"),
        ("2분", "시금치 넣기", "국간장 1큰술을 넣고 2분 더 끓입니다"),
        ("1분", "달걀 넣기", "풀어 둔 달걀을 천천히 둘러 넣고 한 번 저어 줍니다"),
        ("1분", "마무리", "소금으로 간을 보고 참기름을 둘러 그릇에 담습니다"),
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
    msg = "달걀은 불을 줄이고 천천히 부으면 몽글몽글합니다 · 시금치는 2분이면 충분합니다."
    d.text((W / 2, fy + 27), msg, font=G.fit_font(d, msg, F_B, 26, W - 100), fill=CORAL_D, anchor="mm")
    img.save(os.path.join(OUT, "food-20261223-steps.png"), optimize=True)
    print("  · food-20261223-steps.png", img.size)


# ══════════════════════════════════════════════════════════
# 8) gratitude-20261223-guide.png
# ══════════════════════════════════════════════════════════
def make_gratitude_guide():
    W, H = 1080, 420
    img = G.new_paper(W, H, SAGE_SOFT, seed=20261223)
    d = ImageDraw.Draw(img)
    G.text_center(d, W / 2, 28, "동지 다음 날 아침, 세 줄 미리 감사 일기", font(F_BLACK, 46), SAGE_D)
    G.text_center(d, W / 2, 90, "해가 어제보다 조금 더 길어진 아침, 감사한 일 세 가지를 적어 보십시오", font(F_B, 26), INK_SOFT)
    cards = [
        ("1", "동지 다음 날 아침에 먼저", "가장 긴 밤을 지나 해가 조금씩 길어지는 아침, 하루가 움직이기 전에 적습니다.", CORAL),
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
        d.text((x + 86, y0 + 34), head, font=G.fit_font(d, head, F_XB, 28, cw - 100), fill=INK)
        dl = G.wrap(d, desc, font(F_R, 23), cw - 40)
        G.lines_block(d, dl[:4], font(F_R, 23), x + 20, y0 + 92, INK_SOFT, 31)
    d.text((W / 2, H - 44), "적은 일기는 이 기기 안에만 남습니다 · 어디로도 보내지 않습니다",
           font=font(F_B, 24), fill=SAGE_D, anchor="ma")
    img.save(os.path.join(OUT, "gratitude-20261223-guide.png"), optimize=True)
    print("  · gratitude-20261223-guide.png", img.size)


# ══════════════════════════════════════════════════════════
# 9) slang-20261223-trends.png
# ══════════════════════════════════════════════════════════
def make_slang_trends():
    W, H = 1080, 440
    img = G.new_paper(W, H, seed=20261223)
    d = ImageDraw.Draw(img)
    G.text_center(d, W / 2, 28, "요즘 젊은이들은 이렇게 놀아요", font(F_BLACK, 46), INK)
    G.text_center(d, W / 2, 90, "연말을 맞아 새로 생긴 세 가지 놀이", font(F_B, 26), INK_SOFT)
    cards = [
        ("1", "가능성 케이크", "좋아하는 사람 사진을 케이크에 꽂고, 왜 ‘가능성’이 있는지 웃으며 변호합니다.", CORAL, CORAL_SOFT),
        ("2", "재끈(재밌는 콘텐츠)", "술자리 대신 요가·보드게임·밤샘 게임. 함께 할 거리를 골라 모입니다.", SAGE, SAGE_SOFT),
        ("3", "2016 노스탤지어", "병뚜껑 뒤집기·마네킹 챌린지. “2026년은 새로운 2016년”이라며 10년 전을 다시 꺼냅니다.", AMBER, AMBER_SOFT),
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
        d.text((x + 80, y0 + 22), head, font=G.fit_font(d, head, F_XB, 26, cw - 96), fill=col)
        dl = G.wrap(d, desc, font(F_R, 23), cw - 40)
        G.lines_block(d, dl[:4], font(F_R, 23), x + 20, y0 + 94, INK_SOFT, 31)
    d.rounded_rectangle([40, H - 62, W - 40, H - 14], radius=14, fill=CORAL_SOFT)
    d.text((W / 2, H - 38), "이렇게 말 걸어 보세요 — 본문의 예시 문장을 손주에게 한 번 써 보십시오.",
           font=font(F_B, 25), fill=CORAL_D, anchor="mm")
    img.save(os.path.join(OUT, "slang-20261223-trends.png"), optimize=True)
    print("  · slang-20261223-trends.png", img.size)


# ══════════════════════════════════════════════════════════
# 10) companion-20261223-plant.png
# ══════════════════════════════════════════════════════════
def draw_plant_pot(d, cx, cy):
    # 화분
    d.polygon([(cx - 30, cy + 16), (cx + 30, cy + 16), (cx + 22, cy + 62), (cx - 22, cy + 62)],
              fill="#c9845a", outline="#8a5a3a", width=3)
    d.rectangle([cx - 34, cy + 8, cx + 34, cy + 20], fill="#d99a70", outline="#8a5a3a", width=2)
    # 줄기
    d.line([(cx, cy + 8), (cx, cy - 34)], fill="#3f7159", width=5)
    # 잎
    for ang in (-50, -20, 20, 50):
        a = math.radians(ang)
        ex, ey = cx + math.sin(a) * 48, cy - 34 - math.cos(a) * 32
        d.ellipse([ex - 22, ey - 11, ex + 22, ey + 11], fill="#4f8a6a", outline="#2f5b46", width=2)
    d.ellipse([cx - 18, cy - 78, cx + 18, cy - 52], fill="#5fa27f", outline="#2f5b46", width=2)


def make_companion_plant():
    W, H = 1080, 456
    img = G.new_paper(W, H, SAGE_SOFT, seed=20261223)
    d = ImageDraw.Draw(img)
    d.text((40, 26), "겨울 화분, 수요일 돌보기 3가지", font=font(F_BLACK, 44), fill=SAGE_D)
    d.text((40, 90), "겨울 화분은 물 주기와 볕, 두 가지만 살펴 주면 봄까지 잘 겨냅니다", font=font(F_B, 24), fill=INK_SOFT)
    draw_plant_pot(d, W - 110, 128)
    cards = [
        ("1", "물은 아침에, 흙을 찌르고", "흙을 2~3cm 찌르고 바싹 마랐을 때만 아침에 흠뻑. 밑에 고인 물은 부어 줍니다.", SAGE),
        ("2", "잎 먼지 닦고 시든 잎 정리", "젖은 천으로 잎 앞뒤를 살살 닦고, 노랗게 시든 잎은 정리해 줍니다.", CORAL),
        ("3", "난방기 바람 피하고 돌려 주기", "뜨거운 바람을 피하고 일주일에 한 번 화분을 반 바퀴 돌립니다. 비료는 봄까지.", AMBER),
    ]
    cw, ch, gap = 320, 218, 20
    x0, y0 = 40, 148
    for i, (num, head, desc, col) in enumerate(cards):
        x = x0 + i * (cw + gap)
        G.card(d, [x, y0, x + cw, y0 + ch], fill=WHITE, outline=LINE, radius=22, width=2)
        d.ellipse([x + 20, y0 + 20, x + 68, y0 + 68], fill=col)
        d.text((x + 44, y0 + 44), num, font=font(F_BLACK, 28), fill=WHITE, anchor="mm")
        d.text((x + 80, y0 + 32), head, font=G.fit_font(d, head, F_XB, 25, cw - 94), fill=INK)
        dl = G.wrap(d, desc, font(F_R, 22), cw - 40)
        G.lines_block(d, dl[:4], font(F_R, 22), x + 20, y0 + 88, INK_SOFT, 29)
    d.text((W / 2, H - 42), "잎 끝이 바스라지면 난방기에서 1미터 이상 떨어뜨려 주십시오",
           font=font(F_B, 23), fill=SAGE_D, anchor="ma")
    img.save(os.path.join(OUT, "companion-20261223-plant.png"), optimize=True)
    print("  · companion-20261223-plant.png", img.size)


# ══════════════════════════════════════════════════════════
# 11) listen-20261223-wordsworth.png
# ══════════════════════════════════════════════════════════
def make_listen_wordsworth():
    W, H = 1080, 520
    img = G.vgrad(W, H, "#eaf3f8", "#d8eadb")
    d = ImageDraw.Draw(img)

    # 하늘 구름
    for cx, cy, r in ((660, 90, 30), (704, 76, 38), (756, 92, 28)):
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill="#f7fbfd")
    # 언덕
    d.polygon([(420, 520), (620, 380), (1080, 420), (1080, 520)], fill="#b7d2ba")
    d.polygon([(700, 520), (900, 420), (1080, 460), (1080, 520)], fill="#9cc3a3")
    # 호수
    d.polygon([(560, 430), (1080, 480), (1080, 520), (500, 520)], fill="#9cc2d8")
    for yy, x0, x1 in ((472, 620, 1000), (492, 580, 1040), (508, 540, 1050)):
        d.line([(x0, yy), (x1, yy)], fill="#c2dcea", width=3)
    # 수선화 떼 (긴 줄기)
    rnd = random.Random(1802)
    for i in range(46):
        x = 590 + i * 10 + rnd.randrange(-4, 4)
        y = 400 + (i % 7) * 6 + rnd.randrange(-6, 6)
        d.line([(x, y + 16), (x, y + 44)], fill="#3f7159", width=2)
        d.ellipse([x - 7, y - 6, x + 7, y + 8], fill="#f2c94c", outline="#c47c12", width=1)
        d.ellipse([x - 2, y - 2, x + 2, y + 2], fill="#e08a3c")
    # 나무 아래 그늘
    d.rectangle([1000, 200, 1016, 420], fill="#6b5a45")
    d.ellipse([930, 130, 1070, 250], fill="#5d8f6f")

    # 글
    x = 54
    d.text((x, 36), "오늘의 시", font=font(F_B, 26), fill=CORAL_D)
    d.text((x, 76), "윌리엄 워즈워스", font=font(F_BLACK, 52), fill=INK)
    d.text((x, 140), "「수선화」", font=font(F_XB, 34), fill=SAGE_D)
    f_v = font(F_B, 27)
    lines = ["외로이 구름처럼 떠돌았네", "골짜기와 언덕 위로 높이 떠가는", "구름처럼 — 그때 한꺼번에 보았네,", "황금빛 수선화 떼를"]
    yy = 200
    for ln in lines:
        d.text((x, yy), ln, font=f_v, fill=INK_SOFT)
        yy += 38
    d.text((x, H - 46), "1802년 4월 15일 울스워터 호반 산책 · 1804년작 · 1807년 발표 — 삽화: 에브리데이 포스트",
           font=font(F_R, 18), fill=INK_SOFT)
    img.save(os.path.join(OUT, "listen-20261223-wordsworth.png"), optimize=True)
    print("  · listen-20261223-wordsworth.png", img.size)


# ══════════════════════════════════════════════════════════
# 12) SVG — 수요일 뇌 운동 3동작 · 크리스마스 트리 4단계
# ══════════════════════════════════════════════════════════
def make_svgs():
    INK_ = "#3d3428"; SOFT = "#8b8071"; ACC = "#a33d24"; PAPER = "#f7efdd"; GRN = "#3f7159"; GLD = "#c47c12"

    def svg(body, label, w=200, h=224):
        return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" '
                f'role="img" aria-label="{label}">{body}</svg>')

    # 1) 100에서 7씩 빼며 거꾸로 세기 — 머리 옆 숫자
    b = ""
    b += f'<circle cx="100" cy="74" r="42" fill="{PAPER}" stroke="{INK_}" stroke-width="4.5"/>'
    # 얼굴
    b += f'<circle cx="86" cy="66" r="3.5" fill="{INK_}"/><circle cx="114" cy="66" r="3.5" fill="{INK_}"/>'
    b += f'<path d="M84 88 Q100 100 116 88" fill="none" stroke="{INK_}" stroke-width="4" stroke-linecap="round"/>'
    # 숫자 상자
    for i, (tx, ty, num) in enumerate(((40, 150, "100"), (94, 184, "93"), (148, 150, "86"))):
        b += f'<circle cx="{tx}" cy="{ty}" r="22" fill="{WHITE if False else "#fff8ec"}" stroke="{GLD}" stroke-width="3.5"/>'
        b += f'<text x="{tx}" y="{ty + 6}" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="700" fill="{ACC}">{num}</text>'
        if i < 2:
            nx, ny = ((94, 184), (148, 150))[i]
            b += f'<path d="M{tx + 20} {ty + 6} L{nx - 20} {ny - 8 + 14}" stroke="{ACC}" stroke-width="3" stroke-dasharray="5 4" stroke-linecap="round"/>'
    b += f'<path d="M160 124 L186 160" stroke="{ACC}" stroke-width="3.5" stroke-linecap="round" opacity="0"/>'
    open(os.path.join(OUT, "exercise-brain-1.svg"), "w").write(
        svg(b, "머릿속에 100에서 7씩 빼는 숫자 100, 93, 86이 차례로 적힌 모습"))

    # 2) 어제의 세 가지 기억해 말하기 — 생각 풍선 3개
    b = ""
    b += f'<circle cx="100" cy="60" r="30" fill="{PAPER}" stroke="{INK_}" stroke-width="4.5"/>'
    b += f'<circle cx="90" cy="56" r="3" fill="{INK_}"/><circle cx="110" cy="56" r="3" fill="{INK_}"/>'
    b += f'<path d="M92 72 Q100 79 108 72" fill="none" stroke="{INK_}" stroke-width="3.5" stroke-linecap="round"/>'
    # 몸통
    b += f'<path d="M70 92 Q100 84 130 92 L142 140 L58 140 Z" fill="none" stroke="{INK_}" stroke-width="4" stroke-linejoin="round"/>'
    # 풍선 3개
    bubbles = [(46, 184, "밥"), (100, 198, "사람"), (154, 184, "창")]
    for (cx, cy, txt) in bubbles:
        b += f'<ellipse cx="{cx}" cy="{cy}" rx="26" ry="18" fill="#fff8ec" stroke="{GLD}" stroke-width="3"/>'
        b += f'<text x="{cx}" y="{cy + 5}" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="700" fill="{INK_}">{txt}</text>'
        b += f'<circle cx="{cx - 8}" cy="{cy + 22}" r="3" fill="{GLD}"/><circle cx="{cx - 12}" cy="{cy + 28}" r="2" fill="{GLD}"/>'
    open(os.path.join(OUT, "exercise-brain-2.svg"), "w").write(
        svg(b, "생각 풍선 안에 밥그릇과 사람, 창문이 그려진 기억 떠올리기 모습"))

    # 3) 두 손 교차 (주먹 / 보자기)
    b = ""
    # 왼쪽 손: 주먹
    b += f'<circle cx="58" cy="108" r="30" fill="{PAPER}" stroke="{INK_}" stroke-width="4.5"/>'
    for k in range(3):
        b += f'<path d="M{40 + k * 12} 96 Q{48 + k * 12} 108 {40 + k * 12} 120" fill="none" stroke="{SOFT}" stroke-width="3"/>'
    b += f'<path d="M36 160 L36 176" stroke="{INK_}" stroke-width="4" stroke-linecap="round" opacity="0"/>'
    # 오른쪽 손: 보자기 (펴진 손바닥 + 손가락)
    b += f'<ellipse cx="142" cy="112" rx="30" ry="26" fill="{PAPER}" stroke="{INK_}" stroke-width="4.5"/>'
    for k in range(4):
        fx = 122 + k * 13
        b += f'<path d="M{fx} 92 L{fx + 2} 58" stroke="{INK_}" stroke-width="4.5" stroke-linecap="round"/>'
    b += f'<path d="M118 112 L92 102" stroke="{INK_}" stroke-width="4.5" stroke-linecap="round"/>'
    # 교차 화살표
    b += f'<path d="M62 178 Q100 200 138 178" fill="none" stroke="{ACC}" stroke-width="4.5" stroke-linecap="round"/>'
    b += f'<path d="M138 178 L124 172 M138 178 L126 190" fill="none" stroke="{ACC}" stroke-width="4.5" stroke-linecap="round"/>'
    b += f'<path d="M138 150 Q100 128 62 150" fill="none" stroke="{ACC}" stroke-width="4.5" stroke-linecap="round" opacity="0.9"/>'
    b += f'<path d="M62 150 L76 144 M62 150 L74 162" fill="none" stroke="{ACC}" stroke-width="4.5" stroke-linecap="round"/>'
    open(os.path.join(OUT, "exercise-brain-3.svg"), "w").write(
        svg(b, "한 손은 주먹, 다른 한 손은 보자기를 만든 두 손 모습"))

    # ── 크리스마스 트리 그리기 4단계 (200x200)
    def tree_svg(step, label):
        c = "#3d3428"; green = "#3f7159"; green2 = "#2f5b46"; red = "#c7462c"; gold = "#e0a52a"
        b = ""
        if step >= 2:
            b += f'<rect x="90" y="150" width="20" height="30" rx="3" fill="#8a5a3a" stroke="{c}" stroke-width="4"/>'
        # 위 삼각형
        b += f'<polygon points="100,26 138,96 62,96" fill="{green}" stroke="{c}" stroke-width="4.5" stroke-linejoin="round"/>'
        # 아래 삼각형
        b += f'<polygon points="100,74 158,164 42,164" fill="{green2}" stroke="{c}" stroke-width="4.5" stroke-linejoin="round"/>'
        if step >= 3:
            # 별
            pts = []
            for k in range(10):
                ang = math.radians(-90 + k * 36)
                rr = 14 if k % 2 == 0 else 6
                pts.append(f'{100 + rr * math.cos(ang):.1f},{22 + rr * math.sin(ang):.1f}')
            b += f'<polygon points="{" ".join(pts)}" fill="{gold}" stroke="{c}" stroke-width="3"/>'
            # 공 세 개
            for (bx, by, col) in ((86, 108, red), (118, 122, gold), (76, 144, red)):
                b += f'<circle cx="{bx}" cy="{by}" r="8" fill="{col}" stroke="{c}" stroke-width="2.5"/>'
        if step >= 4:
            # 선물 상자 두 개
            b += f'<rect x="34" y="164" width="36" height="26" rx="3" fill="{red}" stroke="{c}" stroke-width="3.5"/>'
            b += f'<path d="M52 164 L52 190 M34 176 L70 176" stroke="#fff3c4" stroke-width="3"/>'
            b += f'<rect x="124" y="168" width="40" height="24" rx="3" fill="{gold}" stroke="{c}" stroke-width="3.5"/>'
            b += f'<path d="M144 168 L144 192 M124 180 L164 180" stroke="#fff3c4" stroke-width="3"/>'
            # 불빛 점
            for (lx, ly) in ((96, 60), (114, 84), (76, 90), (130, 140), (74, 126), (102, 146)):
                b += f'<circle cx="{lx}" cy="{ly}" r="3.2" fill="#fff3c4"/>'
        return svg(b, label, 200, 200)

    labels = [
        "1단계 — 위가 뾰족한 삼각형 두 개를 겹쳐 나무 전체 모양을 잡습니다",
        "2단계 — 나무 아래에 굵고 짧은 줄기를 그립니다",
        "3단계 — 꼭대기에 별을 얹고 나무 안에 둥근 공 세 개를 그립니다",
        "4단계 — 바닥에 선물 상자 두 개를 놓고 반짝이는 불빛 점을 찍어 완성합니다",
    ]
    for i in range(1, 5):
        open(os.path.join(OUT, f"draw-tree-{i}.svg"), "w").write(tree_svg(i, labels[i - 1]))
    print("  · exercise-brain-1~3.svg · draw-tree-1~4.svg")


def main():
    make_news_summary()
    make_news_market()
    make_news_warm()
    make_history_timeline()
    make_history_transistor()
    make_history_pueblo()
    make_history_asiana()
    make_history_slovenia()
    make_learn_shakespeare()
    make_food_steps()
    make_gratitude_guide()
    make_slang_trends()
    make_companion_plant()
    make_listen_wordsworth()
    make_svgs()
    src = os.path.join(OUT, "kculture-20261219-overview.png")
    dst = os.path.join(OUT, "kculture-20261223-overview.png")
    if os.path.exists(src):
        shutil.copyfile(src, dst)
        print("  · kculture-20261223-overview.png (복사)")
    print("완료 — images/ 에 저장했습니다.")


if __name__ == "__main__":
    main()
