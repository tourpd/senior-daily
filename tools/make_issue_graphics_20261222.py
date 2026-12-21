#!/usr/bin/env python3
"""2026-12-22(제6호) 에브리데이 포스트 — 전 코너 삽화·도표·인포그래픽을 만듭니다.
   공용 도우미(글꼴·종이·카드 등)는 make_issue_graphics_20261220.py 에서 가져옵니다.

  만드는 파일 (images/):
    news-20261222-summary.png      오늘 챙길 것 네 가지 (동지·한파 / 국가건강검진 / 연말 마감 / 2027 농사 지원)
    news-20261222-market.png       정선아리랑시장 2·7일장 1일 나들이 코스
    news-20261222-warm.png         오늘의 따뜻한 소식 세 가지 (포스코 100억 / 파마리서치 연탄 1만 장 / 정읍 대한노인회)
    history-20261222-timeline.png  12월 22일 4대 사건 타임라인 (1808·1902·1977·1980)
    history-20261222-beethoven.png 1808 베토벤 교향곡 5번·6번 초연 (삽화)
    history-20261222-hawaii.png    1902 하와이 이민 1진 제물포 출발 (삽화)
    history-20261222-export.png    1977 수출 100억 달러 달성 (삽화)
    history-20261222-colortv.png   1980 컬러 방송 시작 (삽화)
    learn-20261222-dickens.png     오늘의 고전 영어 명대사 — 크리스마스 캐럴
    food-20261222-steps.png        동지 팥죽 10분 조리 순서
    gratitude-20261222-guide.png   동지 아침 세 줄 미리 감사 일기
    slang-20261222-trends.png      요즘 젊은이들은 이렇게 놀아요 (웃긴 옷·경도·사우나)
    companion-20261222-cat.png     겨울 고양이, 화요일 돌보기 3가지
    listen-20261222-dickinson.png  오늘의 시 — 에밀리 디킨슨 「희망은 깃털 달린 것」
    exercise-hip-1~3.svg           허벅지·엉덩이 대근육 운동 3동작
    draw-paljuk-1~4.svg            동지 팥죽 따라 그리기 4단계
    kculture-20261222-overview.png (기존 개요 도표 복사)

  사용: python3 tools/make_issue_graphics_20261222.py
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
# 1) news-20261222-summary.png
# ══════════════════════════════════════════════════════════
def make_news_summary():
    W, H = 1080, 1066
    img = G.new_paper(W, H, seed=20261222)
    d = ImageDraw.Draw(img)

    G.text_center(d, W / 2, 34, "에브리데이 포스트 · 오늘의 소식", font(F_B, 25), CORAL_D)
    G.text_center(d, W / 2, 70, "12월 22일 챙길 것 한눈에", font(F_BLACK, 62), INK)
    G.text_center(d, W / 2, 148, "12월 22일(화) 동지 · 오늘부터 마감이 가까운 순서입니다", font(F_B, 28), INK_SOFT)
    d.line([(40, 200), (W - 40, 200)], fill=LINE, width=2)

    cx0, cy0 = 40, 216
    cw, ch, gap = 488, 336, 24
    items = [
        dict(num="1", accent=CORAL, soft=CORAL_SOFT,
             when="오늘 12/22(화) 05:50 동지",
             title="동지와 한파 예고",
             big="아침 -2도, 낮 6도",
             sub="가장 긴 밤 지나 낮이 길어집니다\n26일 아침 -13도 · 27일 눈 가능",
             dial="기상청 131"),
        dict(num="2", accent=SAGE, soft=SAGE_SOFT,
             when="12월 31일(목)까지",
             title="2026년 국가건강검진",
             big="본인 부담 없이",
             sub="만 20세 이상 짝수년도 출생자\n지난해 미수검자도 추가 신청 가능",
             dial="문의 1577-1000"),
        dict(num="3", accent=AMBER, soft=AMBER_SOFT,
             when="12/24 · 12/25 · 12/31 마감",
             title="연말 마감 혜택",
             big="아흐레 남았습니다",
             sub="노인일자리 12/24 · 하남시 이·미용·목욕비 12/25\n에너지바우처·문화누리카드 12/31",
             dial="행정복지센터 · 1544-3388"),
        dict(num="4", accent=TERRA, soft=TERRA_SOFT,
             when="12/28 ~ 1/29 접수",
             title="2027년 농사 지원사업",
             big="삼척 245억, 진주 70억",
             sub="장흥 해양수산 151억 ~1/5\n벼 보급종 ~1/29 · 공동영농 ~1/14",
             dial="읍·면 행정복지센터"),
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
    foot = "신청·문의 — 읍·면·동 행정복지센터 · 국민건강보험공단 1577-1000 · 기상청 131"
    f_foot = G.fit_font(d, foot, F_B, 29, W - 120)
    d.text((W / 2, fy + 37), foot, font=f_foot, fill=SAGE_D, anchor="mm")
    f_note = font(F_R, 21)
    d.text((W / 2, fy + 92), "※ 일정과 자격은 기관·지자체마다 다를 수 있으니 신청 전에 전화로 확인하십시오.",
           font=f_note, fill=INK_FAINT, anchor="ma")
    img = img.crop((0, 0, W, fy + 130))
    img.save(os.path.join(OUT, "news-20261222-summary.png"), optimize=True)
    print("  · news-20261222-summary.png", img.size)


# ══════════════════════════════════════════════════════════
# 2) news-20261222-market.png
# ══════════════════════════════════════════════════════════
def make_news_market():
    W, H = 1080, 560
    img = G.new_paper(W, H, seed=20261222)
    d = ImageDraw.Draw(img)

    G.draw_awning(d, 60, 24, 250)
    d.rectangle([72, 106, 298, 116], fill=SAGE_D)

    d.text((340, 22), "정선아리랑시장", font=G.fit_font(d, "정선아리랑시장", F_BLACK, 50, W - 380), fill=SAGE_D)
    d.text((340, 88), "정선 5일장 2·7일장 · 화요일 1일 나들이 코스", font=font(F_B, 27), fill=INK_SOFT)

    chips = ["2·7일장 (22일 장날)", "정선읍 5일장길 40", "09:00~18:00", "문의 033-563-6200"]
    f_chip = font(F_B, 21)
    x, y = 40, 142
    for c in chips:
        tw = G.tlen(d, c, f_chip) + 28
        d.rounded_rectangle([x, y, x + tw, y + 36], radius=18, fill=SAGE_SOFT, outline="#cfe0d3")
        d.text((x + 14, y + 18), c, font=f_chip, fill=SAGE_D, anchor="lm")
        x += tw + 10
    d.line([(40, 196), (W - 40, 196)], fill=LINE, width=2)

    steps = [
        ("09:30", "시장 도착", "조양강변 공영주차장 105면 · 도보 3~5분"),
        ("10:00", "2·7일장 구경", "곤드레·산나물·황기·더덕 · 메밀전병"),
        ("11:30", "점심", "곤드레밥 · 콧등치기국수 · 수수부꾸미"),
        ("12:30", "아라리촌·역암", "차 3분(1.4km) · 무료 · 09:00~17:00"),
        ("14:00", "귀가", "병방치 스카이워크는 화요일 휴무"),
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
    go = "오늘 일산 아침 영하 2도 → 낮 6도 · 해 지기 전(17:18)에 돌아오십시오 · 병방치 스카이워크는 화요일 휴무."
    f_go = G.fit_font(d, go, F_B, 25, W - 110)
    d.text((W / 2, H - 41), go, font=f_go, fill=CORAL_D, anchor="mm")
    img.save(os.path.join(OUT, "news-20261222-market.png"), optimize=True)
    print("  · news-20261222-market.png", img.size)


# ══════════════════════════════════════════════════════════
# 3) news-20261222-warm.png
# ══════════════════════════════════════════════════════════
def make_news_warm():
    W, H = 1080, 430
    img = G.new_paper(W, H, CORAL_SOFT, seed=20261222)
    d = ImageDraw.Draw(img)

    G.text_center(d, W / 2, 30, "오늘의 따뜻한 소식 세 가지", font(F_BLACK, 46), CORAL_D)
    G.text_center(d, W / 2, 90, "가장 긴 밤을 앞둔 화요일 아침, 이웃의 겨울을 먼저 챙기는 손길들", font(F_B, 26), INK_SOFT)
    d.line([(40, 134), (W - 40, 134)], fill="#f0cdbd", width=2)

    cw, ch, gap = 320, 232, 20
    x0, y0 = 40, 154
    cards = [
        dict(icon="coin", color=CORAL, soft="#fff4ef",
             head="포스코그룹 연말 성금",
             big="100억 원",
             sub="사회복지공동모금회 · 1999년부터 누적 2,220억 원 · 그룹 9개사"),
        dict(icon="coal", color=SAGE, soft="#f2f8f3",
             head="파마리서치 연탄나눔",
             big="연탄 1만 장",
             sub="성금 2,000만 원 + 연탄 1,000만 원 상당 · 신규 입사자 105명"),
        dict(icon="coin", color=AMBER, soft="#fff8e8",
             head="정읍 대한노인회 성금",
             big="1,369만 8,000원",
             sub="경로당·노인대학에서 모은 성금 · 12월 21일 기탁"),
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

    d.text((W / 2, H - 30), "출처 — 서울신문(12. 22.) · 문화일보(12. 21.) · 프레시안(12. 21.) · 전북도민일보(12. 21.)",
           font=font(F_R, 20), fill=INK_FAINT, anchor="ma")
    img.save(os.path.join(OUT, "news-20261222-warm.png"), optimize=True)
    print("  · news-20261222-warm.png", img.size)


# ══════════════════════════════════════════════════════════
# 4) history-20261222-timeline.png
# ══════════════════════════════════════════════════════════
def make_history_timeline():
    W, H = 1080, 540
    img = G.new_paper(W, H, seed=20261222)
    d = ImageDraw.Draw(img)

    G.text_center(d, W / 2, 26, "12월 22일, 오늘의 역사", font(F_BLACK, 56), INK)
    G.text_center(d, W / 2, 98, "같은 날에 겹친 네 사건 — 1808 → 1902 → 1977 → 1980", font(F_B, 27), INK_SOFT)

    y_line = 250
    d.line([(60, y_line), (W - 60, y_line)], fill="#dcc8a4", width=8)
    d.polygon([(W - 44, y_line), (W - 72, y_line - 14), (W - 72, y_line + 14)], fill="#dcc8a4")

    nodes = [
        dict(x=155, year="1808", color=CORAL, tag="세계·문화", l1="베토벤 교향곡 초연", l2="5번 ‘운명’·6번 ‘전원’"),
        dict(x=412, year="1902", color=SAGE, tag="대한민국", l1="하와이 이민 1진", l2="제물포 출발 121명"),
        dict(x=668, year="1977", color=AMBER, tag="대한민국", l1="수출 100억 달러", l2="1억 달러 이후 13년"),
        dict(x=925, year="1980", color=TERRA, tag="대한민국·문화", l1="컬러 방송 시작", l2="KBS 2TV·MBC"),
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
    img.save(os.path.join(OUT, "history-20261222-timeline.png"), optimize=True)
    print("  · history-20261222-timeline.png", img.size)


# ══════════════════════════════════════════════════════════
# 5) 역사 삽화 4장 (600×360)
# ══════════════════════════════════════════════════════════
def make_history_beethoven():
    W, H = 600, 360
    img = G.new_paper(W, H, "#241814", seed=1808)
    d = ImageDraw.Draw(img)

    # 위쪽 제목 띠 (어두운 붉은빛)
    d.rectangle([0, 0, W, 122], fill="#7a2e22")
    d.line([(0, 122), (W, 122)], fill="#c9a44a", width=3)
    # 무대 바닥
    d.rectangle([0, 270, W, H], fill="#a9834f")
    d.rectangle([0, 270, W, 282], fill="#7d5b38")
    # 양옆 막
    d.polygon([(0, 122), (64, 122), (104, 270), (0, 270)], fill="#9c3a2a")
    d.polygon([(W, 122), (W - 64, 122), (W - 104, 270), (W, 270)], fill="#9c3a2a")
    # 샹들리에 촛불
    for cx in (236, 278, 320):
        d.line([(cx, 122), (cx, 142)], fill="#6b5a45", width=3)
        d.rectangle([cx - 4, 142, cx + 4, 160], fill="#fff3c4", outline="#c9a44a")
        d.ellipse([cx - 6, 130, cx + 6, 146], fill="#f6c14e")
    # 피아노 (왼쪽)
    d.rounded_rectangle([60, 250, 168, 288], radius=6, fill="#3b2c22")
    d.rectangle([60, 288, 76, 336], fill="#2a1f18")
    d.rectangle([152, 288, 168, 336], fill="#2a1f18")
    d.rectangle([72, 266, 156, 274], fill=WHITE)
    # 지휘하는 베토벤 (실루엣)
    cx, cy = 394, 190
    d.ellipse([cx - 20, cy - 54, cx + 20, cy - 14], fill="#12100e")
    d.rounded_rectangle([cx - 30, cy - 14, cx + 30, cy + 58], radius=12, fill="#12100e")
    d.line([(cx + 20, cy + 4), (cx + 62, cy - 26)], fill="#12100e", width=6)
    d.line([(cx + 58, cy - 30), (cx + 80, cy - 44)], fill="#f6e3a1", width=3)
    d.line([(cx - 12, cy + 58), (cx - 16, cy + 132)], fill="#12100e", width=7)
    d.line([(cx + 12, cy + 58), (cx + 16, cy + 132)], fill="#12100e", width=7)
    d.ellipse([cx - 26, cy + 128, cx - 8, cy + 136], fill="#12100e")
    d.ellipse([cx + 6, cy + 128, cx + 24, cy + 136], fill="#12100e")
    # 음표
    for nx, ny in ((158, 196), (188, 178), (500, 196), (528, 216)):
        d.ellipse([nx - 7, ny - 5, nx + 7, ny + 9], fill="#f6c14e")
        d.line([(nx + 6, ny), (nx + 6, ny - 26)], fill="#f6c14e", width=3)
        d.line([(nx + 6, ny - 26), (nx + 18, ny - 22)], fill="#f6c14e", width=3)

    d.text((26, 16), "1808년 12월 22일", font=font(F_BLACK, 30), fill="#f6e3a1")
    d.text((26, 56), "베토벤 교향곡 5번·6번 초연", font=font(F_XB, 25), fill="#fffdf8")
    d.text((26, 92), "빈 테아터 안 데어 빈 · 네 시간이 넘는 연주회", font=font(F_B, 18), fill="#e6d7c2")
    d.text((W - 24, H - 24), "삽화: 에브리데이 포스트", font=font(F_R, 16), fill="#f0e6d2", anchor="ra")
    img.save(os.path.join(OUT, "history-20261222-beethoven.png"), optimize=True)
    print("  · history-20261222-beethoven.png", img.size)


def make_history_hawaii():
    W, H = 600, 360
    img = G.new_paper(W, H, "#e9f1f2", seed=1902)
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([8, 8, W - 8, H - 8], radius=18, outline="#c9dce0", width=3)

    # 하늘·바다
    d.rectangle([10, 10, W - 10, 190], fill="#dceaf2")
    d.rectangle([10, 190, W - 10, H - 10], fill="#6f9fb8")
    for yy in (214, 238, 262):
        d.line([(20, yy), (W - 20, yy)], fill="#8bb4c8", width=3)
    # 배 (증기선)
    bx, by = 175, 168
    d.polygon([(bx, by), (bx + 250, by), (bx + 225, by + 38), (bx + 26, by + 38)], fill="#2f4b5e")
    d.rectangle([bx + 60, by - 46, bx + 188, by], fill="#f4efe2", outline="#2f4b5e", width=3)
    d.rectangle([bx + 78, by - 32, bx + 100, by - 14], fill="#87b6cc")
    d.rectangle([bx + 112, by - 32, bx + 134, by - 14], fill="#87b6cc")
    d.rectangle([bx + 146, by - 32, bx + 168, by - 14], fill="#87b6cc")
    d.rectangle([bx + 130, by - 78, bx + 152, by - 46], fill="#b64a35")
    # 연기
    for k, (sx, sy, sr) in enumerate(((166, -92, 14), (182, -114, 18), (206, -134, 22))):
        d.ellipse([bx + sx - sr, by + sy - sr, bx + sx + sr, by + sy + sr], fill="#efe9dc")
    # 부두와 사람들
    d.rectangle([10, 302, 160, 318], fill="#8a6a45")
    for px in (40, 62, 84, 106, 128):
        d.ellipse([px - 6, 270, px + 6, 282], fill="#3d3428")
        d.polygon([(px - 8, 282), (px + 8, 282), (px + 10, 302), (px - 10, 302)], fill="#3d3428")
    # 짐가방
    d.rounded_rectangle([136, 286, 158, 302], radius=4, fill="#c98b5b", outline="#7a5634", width=2)

    d.rounded_rectangle([20, 14, 472, 124], radius=14, fill="#f7fbfc", outline="#c9dce0", width=2)
    d.text((32, 22), "1902년 12월 22일", font=font(F_BLACK, 28), fill="#2f5b46")
    d.text((32, 62), "하와이 이민 1진 121명, 제물포 출발", font=G.fit_font(d, "하와이 이민 1진 121명, 제물포 출발", F_XB, 22, 424), fill=INK)
    d.text((32, 96), "나가사키 19명 탈락 → 갤릭호 102명 → 하와이 상륙 86명", font=G.fit_font(d, "나가사키 19명 탈락 → 갤릭호 102명 → 하와이 상륙 86명", F_B, 16, 424), fill=INK_SOFT)
    d.text((W - 24, H - 22), "삽화: 에브리데이 포스트", font=font(F_R, 15), fill="#f4efe2", anchor="ra")
    img.save(os.path.join(OUT, "history-20261222-hawaii.png"), optimize=True)
    print("  · history-20261222-hawaii.png", img.size)


def make_history_export():
    W, H = 600, 360
    img = G.new_paper(W, H, "#fdf3dd", seed=1977)
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([8, 8, W - 8, H - 8], radius=18, outline="#e3cfae", width=3)

    # 축포 (confetti)
    rnd = random.Random(1977)
    for _ in range(70):
        x, y = rnd.randrange(20, W - 20), rnd.randrange(222, 252)
        col = rnd.choice([CORAL, AMBER, SAGE, "#3f6ea8"])
        d.rectangle([x, y, x + rnd.choice([4, 6]), y + 3], fill=col)
    # 단상
    d.rectangle([120, 258, 480, 270], fill="#c98b5b")
    d.rectangle([150, 270, 450, 340], fill="#a86b42")
    # 큰 금색 리본
    d.rounded_rectangle([90, 128, 510, 214], radius=20, fill="#fff8e8", outline=AMBER, width=4)
    d.text((W / 2, 171), "100억 달러", font=font(F_BLACK, 68), fill=CORAL_D, anchor="mm")
    d.ellipse([70, 146, 116, 192], fill=AMBER)
    d.ellipse([484, 146, 530, 192], fill=AMBER)
    # 상 받는 사람들 (단상 위)
    for px, col in ((210, "#2f4b5e"), (300, "#3f7159"), (390, "#7a4f8a")):
        d.ellipse([px - 12, 226, px + 12, 250], fill="#e7c9a0")
        d.polygon([(px - 16, 250), (px + 16, 250), (px + 20, 276), (px - 20, 276)], fill=col)
    # 깃발
    for px in (40, 560):
        d.line([(px, 110), (px, 300)], fill="#8a6a45", width=4)
        d.polygon([(px, 110), (px + 34, 120), (px, 130)], fill=CORAL)

    d.text((26, 22), "1977년 12월 22일", font=font(F_BLACK, 30), fill=SAGE_D)
    d.text((26, 64), "수출 100억 달러 달성 · 장충체육관 기념식", font=font(F_XB, 24), fill=INK)
    d.text((26, 98), "오후 4시 100억 1,600만 달러 · 1964년 1억 달러 이후 13년", font=font(F_B, 17), fill=INK_SOFT)
    d.text((W / 2, H - 28), "‘수출 100억 달러의 날’ 기념식 — 삽화: 에브리데이 포스트",
           font=font(F_R, 16), fill=INK_SOFT, anchor="ma")
    img.save(os.path.join(OUT, "history-20261222-export.png"), optimize=True)
    print("  · history-20261222-export.png", img.size)


def make_history_colortv():
    W, H = 600, 360
    img = G.new_paper(W, H, "#f3eee3", seed=1980)
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([8, 8, W - 8, H - 8], radius=18, outline="#d9cfb8", width=3)

    # TV 본체
    d.rounded_rectangle([170, 150, 440, 310], radius=18, fill="#8a6a45", outline="#5f4a32", width=4)
    d.rounded_rectangle([188, 168, 356, 286], radius=10, fill="#1e1b18")
    # 컬러 바
    colors = ["#ffffff", "#f2d24b", "#59c7d6", "#57b65a", "#c35fb0", "#d44a3a", "#4b63c9"]
    x0, y0, bw, bh = 194, 174, 22, 106
    for i, c in enumerate(colors):
        d.rectangle([x0 + i * bw, y0, x0 + (i + 1) * bw, y0 + bh], fill=c)
    d.rectangle([x0, y0 + bh, x0 + 7 * bw, y0 + bh + 8], fill="#2b2b2b")
    # 다이얼·스피커
    d.ellipse([372, 176, 404, 208], fill="#4a3a2a", outline="#2a211b", width=3)
    d.ellipse([372, 216, 404, 248], fill="#4a3a2a", outline="#2a211b", width=3)
    for i in range(4):
        d.line([(370, 260 + i * 8), (424, 260 + i * 8)], fill="#5f4a32", width=3)
    # 안테나
    d.line([(250, 150), (232, 124)], fill="#5f4a32", width=4)
    d.line([(360, 150), (378, 124)], fill="#5f4a32", width=4)
    # 브라운관 빛
    for k in range(3):
        d.arc([180 - k * 12, 160 - k * 12, 450 + k * 12, 300 + k * 12], 200, 340, fill="#f6d36b", width=2)
    # 가족 실루엣 (아래)
    for px, col in ((90, "#2f4b5e"), (130, "#3f7159"), (500, "#7a4f8a"), (540, "#a8482a")):
        d.ellipse([px - 12, 224, px + 12, 248], fill="#e7c9a0")
        d.polygon([(px - 16, 248), (px + 16, 248), (px + 20, 300), (px - 20, 300)], fill=col)

    d.text((26, 22), "1980년 12월 22일", font=font(F_BLACK, 30), fill=SAGE_D)
    d.text((26, 64), "KBS 2TV·MBC 컬러 방송 시작", font=font(F_XB, 24), fill=INK)
    d.text((26, 98), "12월 1일 KBS 1TV 첫 컬러 · 22일 세 채널 모두 컬러", font=font(F_B, 17), fill=INK_SOFT)
    d.text((W / 2, H - 26), "흑백 안방에 색이 들어오다 — 삽화: 에브리데이 포스트",
           font=font(F_R, 16), fill=INK_SOFT, anchor="ma")
    img.save(os.path.join(OUT, "history-20261222-colortv.png"), optimize=True)
    print("  · history-20261222-colortv.png", img.size)


# ══════════════════════════════════════════════════════════
# 6) learn-20261222-dickens.png
# ══════════════════════════════════════════════════════════
def make_learn_dickens():
    W, H = 1080, 460
    img = G.vgrad(W, H, "#fdf1dc", "#f8e4c8")
    d = ImageDraw.Draw(img)

    # 왼쪽 그림: 촛불, 호랑가시나무 잎, 펼친 책
    dx, dy = 60, 300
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
    # 촛불
    lx, ly = 330, dy - 108
    d.rounded_rectangle([lx - 16, ly, lx + 16, ly + 64], radius=6, fill="#fff3c4", outline="#c9a44a", width=3)
    d.rounded_rectangle([lx - 22, ly + 64, lx + 22, ly + 76], radius=5, fill="#b8862b")
    d.ellipse([lx - 10, ly - 26, lx + 10, ly + 2], fill="#f6c14e")
    d.ellipse([lx - 5, ly - 18, lx + 5, ly - 2], fill="#fff3c4")
    for k in range(3):
        d.arc([lx - 56 + k * 10, ly - 44 - k * 8, lx + 56 - k * 10, ly + 48 + k * 8], 200, 340, fill="#f6d36b", width=3)
    # 호랑가시 잎과 빨간 열매
    for ang in (-40, 20, 70):
        ex = 110 + math.cos(math.radians(ang)) * 30
        ey = dy - 64 + math.sin(math.radians(ang)) * 24
        d.ellipse([ex - 16, ey - 8, ex + 16, ey + 8], fill="#3f7159")
    for bx, by in ((118, dy - 58), (138, dy - 44), (100, dy - 40)):
        d.ellipse([bx - 6, by - 6, bx + 6, by + 6], fill=CORAL)

    # 글
    x = 470
    d.text((x, 44), "오늘의 고전 영어 명대사", font=font(F_B, 28), fill=CORAL_D)
    f_en = font(F_B, 42)
    en = "“I will honour Christmas in my heart, and try to keep it all the year.”"
    enl = G.wrap(d, en, f_en, W - x - 44)
    yy = G.lines_block(d, enl, f_en, x, 98, INK, 56)
    d.line([(x, yy + 8), (x + 120, yy + 8)], fill=AMBER, width=4)
    f_ko = font(F_R, 30)
    ko = "크리스마스의 마음을 가슴에 새기고, 일 년 내내 간직하겠습니다."
    G.lines_block(d, G.wrap(d, ko, f_ko, W - x - 44), f_ko, x, yy + 26, INK_SOFT, 42)
    d.text((x, H - 62), "《크리스마스 캐럴》(1843) — 찰스 디킨스",
           font=font(F_B, 24), fill=INK_SOFT)
    img.save(os.path.join(OUT, "learn-20261222-dickens.png"), optimize=True)
    print("  · learn-20261222-dickens.png", img.size)


# ══════════════════════════════════════════════════════════
# 7) food-20261222-steps.png — 동지 팥죽
# ══════════════════════════════════════════════════════════
def make_food_steps():
    W, H = 1080, 520
    img = G.new_paper(W, H, seed=20261222)
    d = ImageDraw.Draw(img)

    d.text((40, 26), "동지 팥죽  10분 조리 순서", font=font(F_BLACK, 48), fill=INK)
    d.text((40, 96), "1인분 · 삶은 팥 한 컵과 찹쌀가루 · 재료비 3~4천 원 안팎", font=font(F_B, 26), fill=INK_SOFT)

    # 오른쪽 위 사발
    bx, by = W - 110, 76
    d.ellipse([bx - 56, by - 4, bx + 56, by + 34], fill="#3b2f26", outline="#241b14", width=3)
    d.ellipse([bx - 52, by, bx + 52, by + 30], fill="#a8482a")
    for sx, sy in ((-22, by + 14), (2, by + 9), (24, by + 16)):
        d.ellipse([bx + sx - 8, by + sy - 6, bx + sx + 8, by + sy + 6], fill="#fff3e4", outline="#d9c7a6")
    d.pieslice([bx - 56, by - 4, bx + 56, by + 98], 0, 180, fill="#3b2f26", outline="#241b14", width=3)
    for i, dx in enumerate((-30, 0, 30)):
        pts = []
        for k in range(10):
            yy = by - 12 - k * 4
            xx = bx + dx + math.sin(k * 1.2 + i) * 6
            pts.append((xx, yy))
        d.line(pts, fill="#b4a693", width=3)

    steps = [
        ("2분", "팥 준비", "삶은 팥은 체에 걸러 껍질을 대강 거르거나 굵게 으깹니다"),
        ("4분", "팥물 끓이기", "물 500ml · 중불에서 끓어오르면 3분 더 · 거품은 걷어 냅니다"),
        ("2분", "새알심·찹쌀", "새알심을 빚어 넣고 찹쌀가루 3큰술을 풀어 넣어 2분"),
        ("1분", "간 맞추기", "소금 한 꼬집으로 간을 보고 설탕은 취향껏 조금"),
        ("1분", "그릇에 담기", "김이 나도록 바로 한 그릇 · 남은 것은 이틀 안에 데워서"),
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
    msg = "팥죽은 끓어오르면 금방 넘칩니다 · 뚜껑을 덮지 말고 불 앞을 비우지 마십시오."
    d.text((W / 2, fy + 27), msg, font=G.fit_font(d, msg, F_B, 26, W - 100), fill=CORAL_D, anchor="mm")
    img.save(os.path.join(OUT, "food-20261222-steps.png"), optimize=True)
    print("  · food-20261222-steps.png", img.size)


# ══════════════════════════════════════════════════════════
# 8) gratitude-20261222-guide.png
# ══════════════════════════════════════════════════════════
def make_gratitude_guide():
    W, H = 1080, 420
    img = G.new_paper(W, H, SAGE_SOFT, seed=20261222)
    d = ImageDraw.Draw(img)
    G.text_center(d, W / 2, 28, "동지 아침, 세 줄 미리 감사 일기", font(F_BLACK, 46), SAGE_D)
    G.text_center(d, W / 2, 90, "가장 긴 밤을 지나 새 아침, 오늘 미리 감사한 일 세 가지를 적어 보십시오", font(F_B, 26), INK_SOFT)
    cards = [
        ("1", "동지 아침에 먼저", "가장 긴 밤을 지나 새 아침을 맞은 오늘, 하루가 움직이기 전에 적습니다.", CORAL),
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
    img.save(os.path.join(OUT, "gratitude-20261222-guide.png"), optimize=True)
    print("  · gratitude-20261222-guide.png", img.size)


# ══════════════════════════════════════════════════════════
# 9) slang-20261222-trends.png
# ══════════════════════════════════════════════════════════
def make_slang_trends():
    W, H = 1080, 440
    img = G.new_paper(W, H, seed=20261222)
    d = ImageDraw.Draw(img)
    G.text_center(d, W / 2, 28, "요즘 젊은이들은 이렇게 놀아요", font(F_BLACK, 46), INK)
    G.text_center(d, W / 2, 90, "연말을 맞아 달라진 세 가지 놀이", font(F_B, 26), INK_SOFT)
    cards = [
        ("1", "웃긴 옷 입기 대회", "네다섯 명이 작게 모여 우스꽝스러운 옷을 입고 품평합니다. 1만 원 안팎의 작은 선물도 교환합니다.", CORAL, CORAL_SOFT),
        ("2", "경도(경찰과 도둑)", "공원에 모여 1시간 반쯤 술래잡기를 하고, ‘재밌었다’는 인사로 헤어집니다.", SAGE, SAGE_SOFT),
        ("3", "사우나·목욕 나들이", "휴대폰을 두고 들어가 아무것도 안 하는 시간을 보냅니다. 찜질방 식혜와 계란도 함께 찾습니다.", AMBER, AMBER_SOFT),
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
    img.save(os.path.join(OUT, "slang-20261222-trends.png"), optimize=True)
    print("  · slang-20261222-trends.png", img.size)


# ══════════════════════════════════════════════════════════
# 10) companion-20261222-cat.png
# ══════════════════════════════════════════════════════════
def draw_cat(d, cx, cy):
    # 고양이 머리
    d.ellipse([cx - 34, cy - 30, cx + 34, cy + 34], fill="#e7c9a0", outline="#8a5a3a", width=3)
    # 귀
    d.polygon([(cx - 32, cy - 14), (cx - 24, cy - 46), (cx - 6, cy - 28)], fill="#c98b5b", outline="#8a5a3a", width=2)
    d.polygon([(cx + 32, cy - 14), (cx + 24, cy - 46), (cx + 6, cy - 28)], fill="#c98b5b", outline="#8a5a3a", width=2)
    # 얼굴
    d.ellipse([cx - 18, cy - 6, cx - 8, cy + 4], fill=INK)
    d.ellipse([cx + 8, cy - 6, cx + 18, cy + 4], fill=INK)
    d.polygon([(cx - 5, cy + 10), (cx + 5, cy + 10), (cx, cy + 16)], fill=CORAL_D)
    d.arc([cx - 14, cy + 14, cx, cy + 26], 0, 120, fill="#8a5a3a", width=2)
    d.arc([cx, cy + 14, cx + 14, cy + 26], 60, 180, fill="#8a5a3a", width=2)
    for dy in (-4, 4, 12):
        d.line([(cx - 46, cy + 10 + dy * 0.4), (cx - 22, cy + 12)], fill="#8a5a3a", width=2)
        d.line([(cx + 22, cy + 12), (cx + 46, cy + 10 + dy * 0.4)], fill="#8a5a3a", width=2)
    # 목도리
    d.rounded_rectangle([cx - 26, cy + 32, cx + 26, cy + 44], radius=6, fill=SAGE)


def make_companion_cat():
    W, H = 1080, 456
    img = G.new_paper(W, H, SAGE_SOFT, seed=20261222)
    d = ImageDraw.Draw(img)
    d.text((40, 26), "겨울 고양이, 화요일 돌보기 3가지", font=font(F_BLACK, 44), fill=SAGE_D)
    d.text((40, 90), "물이 차갑고 방이 건조해지는 겨울, 조금만 살펴 주면 건강하게 겨냅니다", font=font(F_B, 24), fill=INK_SOFT)
    draw_cat(d, W - 110, 112)
    cards = [
        ("1", "물그릇 따뜻하게", "난방기에서 떨어진 따뜻한 자리에 두고 하루 두 번 갈아 줍니다. 젖은 사료 한 숟가락도 좋습니다.", SAGE),
        ("2", "둥글게 말고 숨으면", "따뜻한 자리와 낮은 발판, 푹신한 방석을 마련해 줍니다. 이틀 넘게 안 먹으면 병원에 가십시오.", CORAL),
        ("3", "밤마다 우다다 뛰면", "낮에 10분만 실컷 놀아 주십시오. 미끄러운 바닥에는 매트를 깔아 다치는 일을 막습니다.", AMBER),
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
    d.text((W / 2, H - 42), "물을 눈에 띄게 적게 마시거나 오줌 양이 줄면 동물병원에 가 보십시오",
           font=font(F_B, 23), fill=SAGE_D, anchor="ma")
    img.save(os.path.join(OUT, "companion-20261222-cat.png"), optimize=True)
    print("  · companion-20261222-cat.png", img.size)


# ══════════════════════════════════════════════════════════
# 11) listen-20261222-dickinson.png
# ══════════════════════════════════════════════════════════
def make_listen_dickinson():
    W, H = 1080, 520
    img = G.vgrad(W, H, "#fdf3dc", "#dcebdc")
    d = ImageDraw.Draw(img)

    # 언덕·가지
    d.polygon([(0, 430), (250, 350), (520, 430)], fill="#c7ddca")
    d.polygon([(480, 440), (800, 340), (1080, 430), (1080, 520), (480, 520)], fill="#b0cfb8")
    d.line([(600, 400), (1060, 300)], fill="#6b5a45", width=10)
    d.line([(760, 362), (820, 280)], fill="#6b5a45", width=6)
    d.line([(860, 343), (940, 392)], fill="#6b5a45", width=5)
    # 잎
    for (lx, ly, ang) in ((680, 388, -30), (720, 380, 20), (905, 356, -20), (980, 386, 30)):
        d.ellipse([lx - 22, ly - 8, lx + 22, ly + 8], fill="#3f7159")
    # 작은 새
    bx, by = 810, 250
    d.ellipse([bx - 30, by - 22, bx + 30, by + 20], fill="#e7b75b", outline="#8a5a3a", width=3)
    d.ellipse([bx - 42, by - 16, bx - 14, by + 10], fill="#f2c96f", outline="#8a5a3a", width=3)
    d.polygon([(bx + 28, by - 4), (bx + 54, by + 2), (bx + 28, by + 8)], fill="#e08a3c")
    d.ellipse([bx + 14, by - 12, bx + 22, by - 4], fill=INK)
    d.polygon([(bx - 6, by + 20), (bx - 24, by + 44), (bx + 6, by + 20)], fill="#8a5a3a")
    d.polygon([(bx + 10, by + 20), (bx + 30, by + 42), (bx + 18, by + 18)], fill="#8a5a3a")
    for k in range(3):
        d.arc([bx - 44, by - 62 - k * 10, bx + 44, by + 26 + k * 10], 200, 340, fill=CORAL_D, width=3)
    # 별
    for sx, sy in ((430, 80), (560, 140), (960, 60), (1020, 150), (640, 60)):
        G.star(d, sx, sy, 10, "#f2c14e")

    # 글
    x = 54
    d.text((x, 36), "오늘의 시", font=font(F_B, 26), fill=CORAL_D)
    d.text((x, 76), "에밀리 디킨슨", font=font(F_BLACK, 52), fill=INK)
    d.text((x, 140), "「희망은 깃털 달린 것」", font=font(F_XB, 34), fill=SAGE_D)
    f_v = font(F_B, 28)
    lines = ["희망은 깃털 달린 것이다", "영혼에 내려앉아", "가사 없는 노래를 부르고", "결코 멈추지 않는다"]
    yy = 208
    for ln in lines:
        d.text((x, yy), ln, font=f_v, fill=INK_SOFT)
        yy += 40
    d.text((x, H - 46), "1861년경 쓴 시 · 1891년 유고 시집에 ‘Hope’로 처음 발표 — 삽화: 에브리데이 포스트",
           font=font(F_R, 18), fill=INK_SOFT)
    img.save(os.path.join(OUT, "listen-20261222-dickinson.png"), optimize=True)
    print("  · listen-20261222-dickinson.png", img.size)


# ══════════════════════════════════════════════════════════
# 12) SVG — 운동 3동작 · 팥죽 그리기 4단계
# ══════════════════════════════════════════════════════════
def make_svgs():
    INK_ = "#3d3428"; SOFT = "#8b8071"; ACC = "#a33d24"; PAPER = "#f7efdd"

    def svg(body, label, w=200, h=224):
        return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" '
                f'role="img" aria-label="{label}">{body}</svg>')

    # 1) 의자에서 일어섰다 앉기 (무릎 굽힌 자세 + 위쪽 화살표)
    b = ""
    # 의자 (오른쪽)
    b += f'<rect x="128" y="70" width="12" height="90" rx="5" fill="{PAPER}" stroke="{SOFT}" stroke-width="4"/>'
    b += f'<rect x="98" y="150" width="82" height="12" rx="5" fill="{PAPER}" stroke="{SOFT}" stroke-width="4"/>'
    b += f'<path d="M108 162 L104 208 M170 162 L174 208" stroke="{SOFT}" stroke-width="4" stroke-linecap="round"/>'
    # 사람 (앉기 직전 반쯤 일어선 모습)
    b += f'<circle cx="74" cy="46" r="17" fill="none" stroke="{INK_}" stroke-width="4.5"/>'
    b += f'<path d="M74 63 L74 84" stroke="{INK_}" stroke-width="4.5" stroke-linecap="round"/>'
    b += f'<path d="M62 84 Q84 76 100 88 L108 122 L76 130 Z" fill="none" stroke="{INK_}" stroke-width="4.5" stroke-linejoin="round"/>'
    b += f'<path d="M98 90 L120 104 L132 112" fill="none" stroke="{INK_}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>'
    b += f'<path d="M76 130 L108 132 L112 194 L112 204" fill="none" stroke="{INK_}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>'
    b += f'<path d="M102 204 L126 204" stroke="{INK_}" stroke-width="4.5" stroke-linecap="round"/>'
    # 위쪽 화살표
    b += f'<path d="M42 150 L42 74" fill="none" stroke="{ACC}" stroke-width="4.5" stroke-dasharray="7 6" stroke-linecap="round"/>'
    b += f'<path d="M42 74 L33 88 M42 74 L51 88" fill="none" stroke="{ACC}" stroke-width="4.5" stroke-linecap="round"/>'
    open(os.path.join(OUT, "exercise-hip-1.svg"), "w").write(svg(b, "의자 앞에 서서 의자를 짚고 천천히 앉았다 일어나는 모습"))

    # 2) 의자 짚고 한쪽 다리 뒤로 들기 (옆모습 + 뒤쪽 화살표)
    b = ""
    # 의자 (왼쪽)
    b += f'<rect x="20" y="66" width="12" height="94" rx="5" fill="{PAPER}" stroke="{SOFT}" stroke-width="4"/>'
    b += f'<rect x="20" y="150" width="76" height="12" rx="5" fill="{PAPER}" stroke="{SOFT}" stroke-width="4"/>'
    b += f'<path d="M30 162 L26 208 M82 162 L86 208" stroke="{SOFT}" stroke-width="4" stroke-linecap="round"/>'
    # 사람 (서서 의자를 짚음)
    b += f'<circle cx="126" cy="44" r="17" fill="none" stroke="{INK_}" stroke-width="4.5"/>'
    b += f'<path d="M126 61 L126 82" stroke="{INK_}" stroke-width="4.5" stroke-linecap="round"/>'
    b += f'<path d="M114 82 Q128 74 142 82 L140 132 L112 132 Z" fill="none" stroke="{INK_}" stroke-width="4.5" stroke-linejoin="round"/>'
    b += f'<path d="M114 90 L94 96" fill="none" stroke="{INK_}" stroke-width="4.5" stroke-linecap="round"/>'
    b += f'<circle cx="92" cy="97" r="5" fill="{INK_}"/>'
    # 서 있는 다리
    b += f'<path d="M118 132 L114 196 L114 204" fill="none" stroke="{INK_}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>'
    b += f'<path d="M102 204 L126 204" stroke="{INK_}" stroke-width="4.5" stroke-linecap="round"/>'
    # 뒤로 드는 다리 (강조)
    b += f'<path d="M136 132 L162 146 L170 192" fill="none" stroke="{ACC}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>'
    b += f'<path d="M160 194 L180 190" stroke="{ACC}" stroke-width="5.5" stroke-linecap="round"/>'
    # 뒤쪽 화살표
    b += f'<path d="M144 108 L188 108" fill="none" stroke="{ACC}" stroke-width="4.5" stroke-dasharray="7 6" stroke-linecap="round"/>'
    b += f'<path d="M188 108 L174 100 M188 108 L174 116" fill="none" stroke="{ACC}" stroke-width="4.5" stroke-linecap="round"/>'
    open(os.path.join(OUT, "exercise-hip-2.svg"), "w").write(svg(b, "의자를 짚고 서서 한쪽 다리를 뒤로 곧게 드는 모습"))

    # 3) 의자 짚고 서서 무릎 높이 들기
    b = ""
    # 의자 (왼쪽)
    b += f'<rect x="20" y="66" width="12" height="94" rx="5" fill="{PAPER}" stroke="{SOFT}" stroke-width="4"/>'
    b += f'<rect x="20" y="150" width="76" height="12" rx="5" fill="{PAPER}" stroke="{SOFT}" stroke-width="4"/>'
    b += f'<path d="M30 162 L26 208 M82 162 L86 208" stroke="{SOFT}" stroke-width="4" stroke-linecap="round"/>'
    # 사람
    b += f'<circle cx="120" cy="42" r="17" fill="none" stroke="{INK_}" stroke-width="4.5"/>'
    b += f'<path d="M120 59 L120 80" stroke="{INK_}" stroke-width="4.5" stroke-linecap="round"/>'
    b += f'<path d="M108 80 Q120 72 136 80 L134 130 L108 130 Z" fill="none" stroke="{INK_}" stroke-width="4.5" stroke-linejoin="round"/>'
    b += f'<path d="M108 88 L94 94" fill="none" stroke="{INK_}" stroke-width="4.5" stroke-linecap="round"/>'
    b += f'<circle cx="92" cy="95" r="5" fill="{INK_}"/>'
    # 지지하는 다리
    b += f'<path d="M114 130 L112 196 L112 204" fill="none" stroke="{INK_}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>'
    b += f'<path d="M100 204 L124 204" stroke="{INK_}" stroke-width="4.5" stroke-linecap="round"/>'
    # 드는 무릎 (강조)
    b += f'<path d="M130 130 L160 116 L162 158" fill="none" stroke="{ACC}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>'
    b += f'<path d="M150 162 L180 162" stroke="{ACC}" stroke-width="5.5" stroke-linecap="round"/>'
    # 위쪽 화살표
    b += f'<path d="M160 94 L160 52" fill="none" stroke="{ACC}" stroke-width="4.5" stroke-dasharray="7 6" stroke-linecap="round"/>'
    b += f'<path d="M160 52 L151 66 M160 52 L169 66" fill="none" stroke="{ACC}" stroke-width="4.5" stroke-linecap="round"/>'
    open(os.path.join(OUT, "exercise-hip-3.svg"), "w").write(svg(b, "의자를 짚고 서서 한쪽 무릎을 배 높이로 들어 올리는 모습"))

    # ── 동지 팥죽 그리기 4단계 (200x200)
    def paljuk_svg(step, label):
        c = "#3d3428"; por = "#a8482a"; por2 = "#8a3a22"; rim = "#f7efdd"
        b = ""
        # 그릇 몸통
        b += f'<path d="M44 92 Q50 156 100 162 Q150 156 156 92 Z" fill="{rim}" stroke="{c}" stroke-width="4.5" stroke-linejoin="round"/>'
        b += f'<ellipse cx="100" cy="92" rx="56" ry="17" fill="none" stroke="{c}" stroke-width="4.5"/>'
        b += f'<ellipse cx="100" cy="164" rx="26" ry="6" fill="{rim}" stroke="{c}" stroke-width="4"/>'
        if step >= 2:
            b += f'<ellipse cx="100" cy="96" rx="51" ry="13" fill="{por}" stroke="{por2}" stroke-width="3"/>'
            b += f'<path d="M60 92 Q100 86 140 92" fill="none" stroke="#c96a4a" stroke-width="3" stroke-linecap="round" opacity="0.7"/>'
        if step >= 3:
            for (x, y) in ((80, 94), (100, 88), (120, 96)):
                b += f'<circle cx="{x}" cy="{y}" r="8" fill="#fff8ec" stroke="#b98a5e" stroke-width="2.5"/>'
        if step >= 4:
            for dx in (-18, 0, 18):
                b += f'<path d="M{100 + dx} 78 C{94 + dx} 62 {106 + dx} 52 {100 + dx} 36" fill="none" stroke="#c9b79b" stroke-width="4" stroke-linecap="round"/>'
            # 숟가락
            b += f'<path d="M160 58 L184 128" stroke="{c}" stroke-width="5" stroke-linecap="round"/>'
            b += f'<ellipse cx="158" cy="52" rx="10" ry="14" transform="rotate(-20 158 52)" fill="{rim}" stroke="{c}" stroke-width="4"/>'
        return svg(b, label, 200, 200)

    labels = [
        "1단계 — 위가 넓고 아래가 좁은 사발 모양으로 그릇을 그립니다",
        "2단계 — 그릇 안에 붉은 갈색으로 팥죽을 가득 채웁니다",
        "3단계 — 팥죽 위에 동그란 새알심을 세 개 올립니다",
        "4단계 — 김이 모락모락 피어오르게 그리고 숟가락을 곁들여 완성합니다",
    ]
    for i in range(1, 5):
        open(os.path.join(OUT, f"draw-paljuk-{i}.svg"), "w").write(paljuk_svg(i, labels[i - 1]))
    print("  · exercise-hip-1~3.svg · draw-paljuk-1~4.svg")


def main():
    make_news_summary()
    make_news_market()
    make_news_warm()
    make_history_timeline()
    make_history_beethoven()
    make_history_hawaii()
    make_history_export()
    make_history_colortv()
    make_learn_dickens()
    make_food_steps()
    make_gratitude_guide()
    make_slang_trends()
    make_companion_cat()
    make_listen_dickinson()
    make_svgs()
    src = os.path.join(OUT, "kculture-20261219-overview.png")
    dst = os.path.join(OUT, "kculture-20261222-overview.png")
    if os.path.exists(src):
        shutil.copyfile(src, dst)
        print("  · kculture-20261222-overview.png (복사)")
    print("완료 — images/ 에 저장했습니다.")


if __name__ == "__main__":
    main()
