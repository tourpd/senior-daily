#!/usr/bin/env python3
"""2026-12-25(제9호, 금요일·성탄절) 에브리데이 포스트 — 전 코너 삽화·도표·인포그래픽 생성."""
import math
import os
import random
from PIL import Image, ImageDraw

import make_issue_graphics_20261220 as G
from make_issue_graphics_20261220 import (
    font, F_BLACK, F_XB, F_B, F_R,
    INK, INK_SOFT, INK_FAINT, CREAM, CREAM2, PAPER, LINE,
    CORAL, CORAL_D, CORAL_SOFT, SAGE, SAGE_D, SAGE_SOFT,
    AMBER, AMBER_SOFT, TERRA, TERRA_SOFT, WHITE,
)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG = os.path.join(ROOT, "images")
os.makedirs(IMG, exist_ok=True)


def header(d, w, badge, title, subtitle, badge_bg=CORAL):
    G.pill(d, 48, 36, badge, font(F_B, 22), badge_bg, WHITE, padx=18, pady=7)
    d.text((48, 86), title, font=G.fit_font(d, title, F_BLACK, 44, w - 96), fill=INK)
    d.text((48, 144), subtitle, font=G.fit_font(d, subtitle, F_R, 23, w - 96), fill=INK_SOFT)
    d.line((48, 184, w - 48, 184), fill=LINE, width=2)


def make_news_summary():
    w, h = 1080, 1066
    im = G.new_paper(w, h, CREAM2, seed=20261225)
    d = ImageDraw.Draw(im)
    header(d, w, "2026. 12. 25. (금) · 성탄절", "오늘 챙길 것 네 가지",
           "호우·우박 복구비 133억 · 고성 가공장비 · 구미 축산 스마트 · 전주 야시장")

    items = [
        ("1", "12.5~6 호우·우박 복구비", CORAL, CORAL_SOFT,
         "복구비 133억 원 확정",
         ["· 피해액 129억 · 20개 시·군·구 4,412㏊",
          "· 특별재난지역 여부와 관계없이 동일 지급",
          "· 국세 최대 9개월 연장 · 지방세 최대 1년 유예"]),
        ("2", "강원 고성군 가공장비", AMBER, AMBER_SOFT,
         "총 5,000만 원 · 90% 보조",
         ["· 자부담 10% · HACCP 대상·5년 이상 우선",
          "· 신청 1/8(금)~1/22(금) · 농업기술센터",
          "· 문의 033-680-3948"]),
        ("3", "구미시 축산 스마트 시범", SAGE_D, SAGE_SOFT,
         "3개 사업 · 13개소 모집",
         ["· 모돈 2 · 한우 TMR 1 · 번식·고온기 10",
          "· 신청 1/8(금)~1/22(금) 18시 마감",
          "· 읍면동 농업인상담소 방문 · 054-480-4283"]),
        ("4", "오늘 저녁 전주 야시장", TERRA, TERRA_SOFT,
         "전주 남부시장 (금·토)",
         ["· 상설 09:30~23:00 · 야시장 17시~",
          "· 청년몰 2층 11~23시 · 월 휴무",
          "· 경기전 도보 9분 · 65세 이상 무료"]),
    ]

    for idx, (num, tag, col, soft, big, lines) in enumerate(items):
        r, c = divmod(idx, 2)
        x0 = 48 + c * 504
        y0 = 220 + r * 380
        x1, y1 = x0 + 480, y0 + 350
        G.card(d, (x0, y0, x1, y1), fill=WHITE, outline=LINE, radius=28, width=2)
        d.rounded_rectangle((x0 + 22, y0 + 22, x0 + 78, y0 + 78), radius=18, fill=col)
        G.text_center(d, x0 + 50, y0 + 32, num, font(F_BLACK, 32), WHITE)
        G.pill(d, x0 + 94, y0 + 28, tag, font(F_B, 21), soft, col, padx=14, pady=6)
        d.text((x0 + 26, y0 + 106), big, font=G.fit_font(d, big, F_XB, 31, 428), fill=INK)
        d.line((x0 + 26, y0 + 158, x1 - 26, y0 + 158), fill=soft, width=4)
        ly = y0 + 178
        for ln in lines:
            d.text((x0 + 26, ly), ln, font=G.fit_font(d, ln, F_R, 22, 428), fill=INK_SOFT)
            ly += 44

    G.card(d, (48, 972, w - 48, 1030), fill=SAGE_SOFT, outline=SAGE, radius=18, width=2)
    G.text_center(d, w // 2, 987, "문의: 고성군 033-680-3948 · 구미시 054-480-4283 · 전주 남부시장 063-284-1344 · 경기전 063-281-2788",
                  font(F_B, 19), SAGE_D)
    im.save(os.path.join(IMG, "news-20261225-summary.png"))


def make_news_market():
    w, h = 1080, 460
    im = G.new_paper(w, h, CREAM2, seed=20261225)
    d = ImageDraw.Draw(im)
    header(d, w, "금·토 야시장 · 오늘 개장", "전주 남부시장 1일 나들이",
           "낮엔 경기전, 저녁엔 야시장 — 천천히 걷는 전주 하루")
    steps = [
        ("10:00", "남부시장 천변주차장", "260대 이상 · 30분 무료\n하루 최대 5,000원", CORAL),
        ("10:10~12:30", "시장 골목·청년몰", "콩나물국밥 · 2층 청년몰\n11~23시 (월 휴무)", AMBER),
        ("13:00~15:00", "경기전·어진박물관", "도보 9분 · 09~18시\n65세 이상 무료", SAGE_D),
        ("17:00~", "한옥마을 야시장", "금·토 저녁 · 22~23시까지\n상인회 063-284-1344", TERRA),
    ]
    for i, (tm, title, body, col) in enumerate(steps):
        x0 = 48 + i * 250
        y0 = 216
        G.card(d, (x0, y0, x0 + 228, y0 + 210), fill=WHITE, outline=LINE, radius=22, width=2)
        G.pill(d, x0 + 18, y0 + 18, tm, font(F_B, 19), col, WHITE, padx=12, pady=5)
        d.text((x0 + 18, y0 + 68), title, font=G.fit_font(d, title, F_XB, 24, 192), fill=INK)
        ly = y0 + 114
        for ln in body.split("\n"):
            d.text((x0 + 18, ly), ln, font=font(F_R, 19), fill=INK_SOFT)
            ly += 30
        if i < 3:
            d.polygon([(x0 + 232, y0 + 96), (x0 + 247, y0 + 106), (x0 + 232, y0 + 116)], fill=CORAL)
    im.save(os.path.join(IMG, "news-20261225-market.png"))


def make_news_warm():
    w, h = 1080, 440
    im = G.new_paper(w, h, CREAM2, seed=20261225)
    d = ImageDraw.Draw(im)
    header(d, w, "오늘의 따뜻한 소식", "성탄 전날, 영주에서 온 두 가지 온기",
           "한우 1,500만 원 상당 기탁 · 연탄 3,000장 나눔")
    cards = [
        ("영주한우타운, 한우 기탁", "1,500만 원 상당 · 등심·모듬구이 227개",
         "장애인·노인 거주시설에 전달\n올해 1월·7월 이어 세 번째 나눔\n“함께 구워 드시도록 정성껏”", CORAL_D, CORAL_SOFT),
        ("전국한우협회 영주시지부", "연탄 3,000장 · 270만 원 상당",
         "저소득층 10가구에 300장씩\n2017년부터 매년 이어 온 온기\n“작은 정성이 따뜻한 위로 되길”", AMBER, AMBER_SOFT),
    ]
    for i, (title, sub, body, col, soft) in enumerate(cards):
        x0 = 48 + i * 504
        y0 = 212
        G.card(d, (x0, y0, x0 + 480, y0 + 198), fill=WHITE, outline=LINE, radius=24, width=2)
        d.rounded_rectangle((x0, y0, x0 + 14, y0 + 198), radius=6, fill=col)
        G.pill(d, x0 + 34, y0 + 20, sub, font(F_B, 18), soft, col, padx=12, pady=5)
        d.text((x0 + 34, y0 + 66), title, font=G.fit_font(d, title, F_XB, 26, 424), fill=INK)
        ly = y0 + 110
        for ln in body.split("\n"):
            d.text((x0 + 34, ly), ln, font=font(F_R, 19), fill=INK_SOFT)
            ly += 27
    im.save(os.path.join(IMG, "news-20261225-warm.png"))


def make_history_timeline():
    w, h = 1080, 540
    im = G.new_paper(w, h, CREAM2, seed=20261225)
    d = ImageDraw.Draw(im)
    header(d, w, "12월 25일 · 오늘의 역사", "네 장면으로 보는 성탄절의 기록",
           "1898 대한제국 → 1971 대연각호텔 → 1991 소련 → 2021 제임스 웹")
    d.line((100, 320, w - 100, 320), fill=CORAL, width=6)
    pts = [
        ("1898", "독립협회\n강제 해산", "대한제국·고종\n민회 금지 칙어", AMBER),
        ("1971", "대연각호텔\n화재", "163명 사망\n고층 안전 전환", CORAL),
        ("1991", "고르바초프\n사임", "소련 해체\n69년의 마지막", SAGE_D),
        ("2021", "제임스 웹\n발사", "L2로 향한\n6.5m 금빛 거울", "#2E5E8C"),
    ]
    for i, (yr, title, sub, col) in enumerate(pts):
        cx = 150 + i * 260
        d.ellipse((cx - 24, 296, cx + 24, 344), fill=col, outline=WHITE, width=4)
        G.pill(d, cx, 232, yr, font(F_BLACK, 24), col, WHITE, padx=16, pady=6, center=True)
        G.text_center(d, cx, 366, title.split("\n")[0], font(F_XB, 24), INK)
        G.text_center(d, cx, 398, title.split("\n")[1], font(F_XB, 24), INK)
        G.text_center(d, cx, 442, sub.split("\n")[0], font(F_R, 19), INK_SOFT)
        G.text_center(d, cx, 470, sub.split("\n")[1], font(F_R, 19), INK_SOFT)
    im.save(os.path.join(IMG, "history-20261225-timeline.png"))


def make_hist_card(filename, top_col, bot_col, yr, tag, title, caption, draw_fn):
    w, h = 600, 360
    im = G.vgrad(w, h, top_col, bot_col)
    d = ImageDraw.Draw(im)
    draw_fn(d, w, h)
    G.pill(d, 26, 22, f"{yr} · {tag}", font(F_B, 18), (20, 26, 36), WHITE, padx=14, pady=5)
    d.rectangle((0, h - 86, w, h), fill=(18, 22, 30))
    d.text((26, h - 72), title, font=G.fit_font(d, title, F_XB, 25, w - 52), fill=WHITE)
    d.text((26, h - 38), caption, font=font(F_R, 17), fill="#D9D5CC")
    im.save(os.path.join(IMG, filename))


def make_history_cards():
    def draw_independence(d, w, h):
        # 궁궐 문과 계엄 병정, 칙어
        d.rectangle((0, 268, w, 300), fill="#1C1620")
        # 성문 지붕
        d.polygon([(150, 118), (450, 118), (500, 154), (100, 154)], fill="#3A2E3A")
        d.rectangle((130, 112, 470, 122), fill="#251E28")
        d.rectangle((170, 154, 215, 268), fill="#4A3B3E")
        d.rectangle((385, 154, 430, 268), fill="#4A3B3E")
        d.rectangle((265, 178, 335, 268), fill="#1B1418")
        d.rectangle((215, 154, 265, 178), fill="#3A2E3A")
        d.rectangle((335, 154, 385, 178), fill="#3A2E3A")
        # 횃불
        for x in (120, 480):
            d.line((x, 250, x, 190), fill="#6B5A4A", width=4)
            d.ellipse((x - 9, 172, x + 9, 192), fill="#FFB347")
        # 군중 실루엣
        rng = random.Random(1898)
        for _ in range(30):
            cx = rng.randint(40, 560)
            cy = rng.randint(238, 264)
            r = rng.randint(5, 8)
            d.ellipse((cx - r, cy - r, cx + r, cy + r), fill="#141018")
            d.rectangle((cx - r, cy + r, cx + r, cy + r + 24), fill="#141018")
        # 칙어 두루마리
        d.rectangle((404, 78, 548, 134), fill="#F2E6CC", outline="#A88B5A", width=2)
        for yy in (92, 104, 116):
            d.line((416, yy, 536, yy), fill="#7A6A50", width=3)
        d.ellipse((392, 78, 412, 134), fill="#C9A86A")
        d.ellipse((540, 78, 560, 134), fill="#C9A86A")

    def draw_hotel(d, w, h):
        # 22층 호텔과 불길·연기·헬기
        d.rectangle((196, 70, 372, 300), fill="#2E2630", outline="#5A4A44", width=2)
        for r in range(14):
            for c in range(5):
                wx = 214 + c * 30
                wy = 86 + r * 14
                lit = (r + c) % 3 == 0
                d.rectangle((wx, wy, wx + 16, wy + 8), fill="#FFD479" if (r > 5 and lit) else "#1C1820")
        # 불길
        for fx, fh in [(215, 52), (252, 70), (290, 60), (326, 74), (356, 48)]:
            d.polygon([(fx - 16, 120), (fx, 120 - fh), (fx + 16, 120)], fill="#FF7A3C")
            d.polygon([(fx - 8, 120), (fx, 120 - fh * 0.6), (fx + 8, 120)], fill="#FFD45C")
        # 연기
        for sx, sy, sr in [(230, 62, 26), (280, 44, 32), (330, 56, 24), (260, 24, 30), (310, 16, 26)]:
            d.ellipse((sx - sr, sy - sr, sx + sr, sy + sr), fill="#8A8078")
        # 고가사다리차
        d.rectangle((30, 286, 130, 304), fill="#C7462C")
        d.line((92, 288, 226, 176), fill="#D8CFC0", width=6)
        d.rectangle((216, 164, 248, 184), fill="#F0E6D2")
        # 헬기
        d.ellipse((468, 74, 540, 100), fill="#1C1C22")
        d.line((448, 76, 566, 76), fill="#D8DCE0", width=3)
        d.line((500, 74, 500, 56), fill="#D8DCE0", width=3)
        d.line((466, 88, 448, 84), fill="#1C1C22", width=3)
        # 바닥 소방차
        for tx in (410, 446):
            d.rectangle((tx, 280, tx + 28, 300), fill="#D04A36")

    def draw_ussr(d, w, h):
        # 크렘린과 붉은 국기가 내려가는 겨울 저녁
        rng = random.Random(1991)
        for _ in range(60):
            sx, sy = rng.randint(0, 600), rng.randint(0, 280)
            d.ellipse((sx - 2, sy - 2, sx + 2, sy + 2), fill="#E7ECF5")
        # 성벽
        d.rectangle((0, 240, 600, 300), fill="#2A3142")
        for bx in range(0, 600, 40):
            d.rectangle((bx, 228, bx + 24, 240), fill="#2A3142")
        # 탑
        d.rectangle((282, 96, 318, 300), fill="#363E52")
        d.polygon([(276, 96), (324, 96), (300, 44)], fill="#4A5470")
        d.line((300, 44, 300, 24), fill="#D9534F", width=3)
        d.ellipse((292, 30, 308, 40), fill="#D9534F")
        # 국기 (내려가는 중)
        d.rectangle((298, 60, 302, 130), fill="#B8C0CC")
        d.polygon([(302, 78), (398, 78), (398, 118), (302, 118)], fill="#C0392B")
        # 낫과 망치 자리에 금빛 점
        d.ellipse((332, 88, 352, 108), fill="#F1C40F")
        d.line((340, 84, 346, 112), fill="#F1C40F", width=3)
        # 아래로 내려가는 화살표
        d.line((430, 86, 430, 150), fill="#E8ECF2", width=4)
        d.polygon([(420, 146), (440, 146), (430, 164)], fill="#E8ECF2")
        # 텔레비전
        d.rounded_rectangle((58, 206, 156, 274), radius=8, fill="#1E2536", outline="#9AA6BA", width=2)
        d.rectangle((68, 216, 130, 262), fill="#3A4A66")
        d.ellipse((138, 222, 148, 232), fill="#D9534F")
        d.line((84, 236, 116, 236), fill="#E8ECF2", width=3)
        d.line((84, 246, 108, 246), fill="#E8ECF2", width=3)

    def draw_webb(d, w, h):
        # 아리앙 5호와 금빛 거울, 별
        rng = random.Random(2021)
        for _ in range(70):
            sx, sy = rng.randint(0, 600), rng.randint(0, 220)
            rr = rng.choice([1, 1, 2])
            d.ellipse((sx - rr, sy - rr, sx + rr, sy + rr), fill="#FFFFFF")
        # 지구 지평선
        d.ellipse((-260, 250, 720, 620), fill="#1C3A5C")
        d.arc((-260, 250, 720, 620), 200, 340, fill="#7FB3E0", width=4)
        # 로켓
        d.polygon([(150, 210), (180, 210), (186, 100), (165, 62), (144, 100)], fill="#EAEEF4")
        d.polygon([(144, 150), (124, 210), (150, 210)], fill="#C9D2DE")
        d.polygon([(186, 150), (206, 210), (180, 210)], fill="#C9D2DE")
        d.rectangle((160, 110, 170, 150), fill="#2E5E8C")
        # 불꽃
        d.polygon([(152, 210), (178, 210), (165, 290)], fill="#FF9B3C")
        d.polygon([(158, 210), (172, 210), (165, 262)], fill="#FFE07A")
        # 금빛 거울(육각형 7개)
        def hexagon(cx, cy, r):
            pts = [(cx + r * math.cos(math.radians(60 * k + 30)), cy + r * math.sin(math.radians(60 * k + 30))) for k in range(6)]
            return pts
        centers = [(452, 118), (482, 100), (482, 134), (512, 118), (452, 152), (512, 152), (482, 168)]
        for hx, hy in centers:
            d.polygon(hexagon(hx, hy, 18), fill="#E7B24A", outline="#A86E1C")
        d.line((482, 168, 482, 220), fill="#C9D2DE", width=3)

    make_hist_card("history-20261225-independence.png", "#2A2438", "#6A4A3C",
                   "1898", "대한제국", "독립협회·만민공동회 강제 해산",
                   "한성 계엄 · 고종의 11개 조목 칙어 · 국사편찬위원회", draw_independence)
    make_hist_card("history-20261225-hotel.png", "#241B24", "#6E3A2C",
                   "1971", "대한민국", "서울 대연각호텔 화재 · 163명 사망",
                   "충무로 22층 · 스프링클러 없는 초고층 · 국가기록원", draw_hotel)
    make_hist_card("history-20261225-ussr.png", "#141B2E", "#3C4C68",
                   "1991", "세계", "고르바초프 소련 대통령 사임",
                   "12분 연설 · 크렘린 붉은 깃발 하강 · 다음 날 소련 해체", draw_ussr)
    make_hist_card("history-20261225-webb.png", "#050916", "#172846",
                   "2021", "인류·과학", "제임스 웹 우주망원경 발사",
                   "아리안 5호 · 프랑스령 기아나 쿠루 · NASA", draw_webb)


def make_learn_coolidge():
    w, h = 1080, 460
    im = G.new_paper(w, h, "#FAF1E2", seed=20261225)
    d = ImageDraw.Draw(im)
    header(d, w, "오늘의 영어 명대사", "캘빈 쿨리지, 1927년 성탄 메시지",
           "원어민 발음으로 듣고 천천히 따라 말해 보세요", badge_bg=SAGE_D)
    G.card(d, (48, 200, w - 48, 430), fill=WHITE, outline=SAGE, radius=26, width=3)
    lines = [
        "“Christmas is not a time or a season,",
        " but a state of mind. To cherish peace",
        " and good will, to be plenteous in mercy,",
        " is to have the real spirit of Christmas.”",
    ]
    y = 230
    for ln in lines:
        d.text((88, y), ln, font=G.fit_font(d, ln, F_XB, 30, w - 180), fill=INK)
        y += 40
    d.text((88, 392), "“크리스마스는 하루나 계절이 아니라 마음의 상태입니다.”", font=G.fit_font(d, "“크리스마스는 하루나 계절이 아니라 마음의 상태입니다.”", F_R, 23, w - 180), fill=INK_SOFT)
    im.save(os.path.join(IMG, "learn-20261225-coolidge.png"))


def make_food_steps():
    w, h = 1080, 520
    im = G.new_paper(w, h, CREAM2, seed=20261225)
    d = ImageDraw.Draw(im)
    header(d, w, "1인분 10분 밥상", "두부 스테이크 조리 순서",
           "두부 150g · 버섯 100g · 양파 ¼개 · 간장 1큰술", badge_bg=AMBER)
    steps = [
        ("1", "2분", "두부 물기 빼기", "키친타월로 꾹꾹\n눌러 두 등분"),
        ("2", "3분", "양면 바삭 굽기", "중불 · 올리브유\n1큰술 둘러"),
        ("3", "2분", "버섯·양파 볶기", "간장 1큰술\n마늘 반 작은술"),
        ("4", "1분", "소스 한번 끓이기", "물 2큰술 넣어\n자작하게"),
        ("5", "2분", "담아 마무리", "쪽파·참깨·방울\n토마토 올리기"),
    ]
    for i, (n, tm, t, b) in enumerate(steps):
        x0 = 48 + i * 199
        y0 = 222
        G.card(d, (x0, y0, x0 + 184, y0 + 250), fill=WHITE, outline=LINE, radius=22, width=2)
        d.ellipse((x0 + 18, y0 + 18, x0 + 62, y0 + 62), fill=AMBER)
        G.text_center(d, x0 + 40, y0 + 27, n, font(F_BLACK, 24), WHITE)
        G.pill(d, x0 + 76, y0 + 24, tm, font(F_B, 18), AMBER_SOFT, TERRA, padx=12, pady=5)
        d.text((x0 + 18, y0 + 88), t, font=G.fit_font(d, t, F_XB, 23, 148), fill=INK)
        ly = y0 + 136
        for ln in b.split("\n"):
            d.text((x0 + 18, ly), ln, font=font(F_R, 18), fill=INK_SOFT)
            ly += 28
    im.save(os.path.join(IMG, "food-20261225-steps.png"))


def make_gratitude_guide():
    w, h = 1080, 420
    im = G.new_paper(w, h, CREAM2, seed=20261225)
    d = ImageDraw.Draw(im)
    header(d, w, "성탄절 아침 습관", "세 줄 미리 감사 일기 쓰는 법",
           "하루를 열기 전에 따뜻한 마음을 먼저 적습니다", badge_bg=SAGE_D)
    boxes = [
        ("1", "아침에 먼저", "일어나 물 한 잔 마시고\n먼저 좋은 일을 떠올려요", SAGE_D),
        ("2", "세 줄이면 충분", "큰 선물 말고 작은 친절\n따뜻한 안부 한 줄", CORAL),
        ("3", "말로 써도 OK", "단추를 누르고 말씀하시면\n글자로 받아 적습니다", AMBER),
    ]
    for i, (n, t, b, col) in enumerate(boxes):
        x0 = 48 + i * 336
        y0 = 216
        G.card(d, (x0, y0, x0 + 312, y0 + 170), fill=WHITE, outline=LINE, radius=22, width=2)
        d.ellipse((x0 + 22, y0 + 24, x0 + 70, y0 + 72), fill=col)
        G.text_center(d, x0 + 46, y0 + 34, n, font(F_BLACK, 26), WHITE)
        d.text((x0 + 86, y0 + 34), t, font=font(F_XB, 25), fill=INK)
        ly = y0 + 92
        for ln in b.split("\n"):
            d.text((x0 + 22, ly), ln, font=font(F_R, 20), fill=INK_SOFT)
            ly += 30
    im.save(os.path.join(IMG, "gratitude-20261225-guide.png"))


def make_slang_trends():
    w, h = 1080, 440
    im = G.new_paper(w, h, CREAM2, seed=20261225)
    d = ImageDraw.Draw(im)
    header(d, w, "세대 이해", "요즘 젊은이들의 성탄절 보내는 법",
           "손주에게 먼저 말 걸기 좋은 세 가지 키워드", badge_bg=CORAL)
    boxes = [
        ("1", "성탄 팝업 도장깨기", "성수·명동 성탄 팝업을\n하루 두세 곳 돌며 사진·굿즈", CORAL),
        ("2", "홈시네마 정주행", "집에서 성탄 영화·드라마\n몰아 보며 담요·배달음식", SAGE_D),
        ("3", "2027 캘린더 교환", "새해 달력·다이어리를\n미리 사서 선물로 나누기", AMBER),
    ]
    for i, (n, t, b, col) in enumerate(boxes):
        x0 = 48 + i * 336
        y0 = 216
        G.card(d, (x0, y0, x0 + 312, y0 + 190), fill=WHITE, outline=LINE, radius=22, width=2)
        G.pill(d, x0 + 22, y0 + 22, f"키워드 {n}", font(F_B, 18), col, WHITE, padx=12, pady=5)
        d.text((x0 + 22, y0 + 68), t, font=G.fit_font(d, t, F_XB, 25, 268), fill=INK)
        ly = y0 + 114
        for ln in b.split("\n"):
            d.text((x0 + 22, ly), ln, font=font(F_R, 20), fill=INK_SOFT)
            ly += 30
    im.save(os.path.join(IMG, "slang-20261225-trends.png"))


def make_companion_cat():
    w, h = 1080, 440
    im = G.new_paper(w, h, CREAM2, seed=20261225)
    d = ImageDraw.Draw(im)
    header(d, w, "금요일 · 고양이 날", "성탄절 고양이, 조심할 것 3가지",
           "트리 장식·백합·초콜릿 · 그리고 겨울 물그릇", badge_bg=TERRA)
    boxes = [
        ("1", "트리 장식·전선 조심", "반짝이·리본 삼키면 위험\n전선은 채·호스로 감싸기", CORAL),
        ("2", "백합·초콜릿은 금지", "백합은 치명적 · 초콜릿\n양파·마늘·건포도도 안 돼요", SAGE_D),
        ("3", "물그릇·따뜻한 자리", "난방기에서 떨어진 곳에\n하루 두 번 갈아 주기", AMBER),
    ]
    for i, (n, t, b, col) in enumerate(boxes):
        x0 = 48 + i * 336
        y0 = 216
        G.card(d, (x0, y0, x0 + 312, y0 + 190), fill=WHITE, outline=LINE, radius=22, width=2)
        d.ellipse((x0 + 22, y0 + 24, x0 + 70, y0 + 72), fill=col)
        G.text_center(d, x0 + 46, y0 + 34, n, font(F_BLACK, 26), WHITE)
        d.text((x0 + 84, y0 + 34), t, font=G.fit_font(d, t, F_XB, 22, 212), fill=INK)
        ly = y0 + 98
        for ln in b.split("\n"):
            d.text((x0 + 22, ly), ln, font=font(F_R, 20), fill=INK_SOFT)
            ly += 32
    im.save(os.path.join(IMG, "companion-20261225-cat.png"))


def make_listen_rossetti():
    w, h = 1080, 520
    im = G.vgrad(w, h, "#1B2A44", "#4C5F7A")
    d = ImageDraw.Draw(im)
    rng = random.Random(20261225)
    for _ in range(70):
        rx, ry = rng.randint(20, 1060), rng.randint(16, 340)
        rr = rng.choice([1, 1, 2, 2, 3])
        d.ellipse((rx - rr, ry - rr, rx + rr, ry + rr), fill="#F4F7FF")
    # 눈송이
    for _ in range(44):
        sx, sy = rng.randint(560, 1060), rng.randint(20, 380)
        d.ellipse((sx - 2, sy - 2, sx + 2, sy + 2), fill="#C8D6E8")
    # 눈 덮인 언덕과 마구간
    d.polygon([(0, 390), (260, 300), (580, 360), (880, 290), (1080, 345), (1080, 520), (0, 520)], fill="#E9EFF7")
    d.rectangle((760, 308, 872, 372), fill="#E8DCC4")
    d.polygon([(746, 310), (816, 254), (886, 310)], fill="#8C5A3C")
    d.rectangle((798, 334, 832, 366), fill="#FFD479")
    # 별 하나 크게
    G.star(d, 640, 120, 26, "#FFE07A")
    G.pill(d, 56, 48, "오늘의 시 · 영국 (1872)", font(F_B, 22), CORAL, WHITE, padx=18, pady=7)
    d.text((56, 118), "깊은 겨울에", font=font(F_BLACK, 54), fill=WHITE)
    d.text((56, 188), "In the bleak midwinter,", font=font(F_B, 32), fill="#EAE6DC")
    d.text((56, 230), "frosty wind made moan …", font=font(F_R, 28), fill="#C9D3DC")
    d.rectangle((0, 438, w, h), fill="#16233B")
    d.text((56, 466), "크리스티나 로제티 (1830~1894) · 퍼블릭 도메인", font=font(F_R, 22), fill="#D8DCE0")
    im.save(os.path.join(IMG, "listen-20261225-rossetti.png"))


def make_bell_svgs():
    def bell_svg(step, label):
        s = []
        # 1 중심선·밑선 (첫 단계에서만 보여 줍니다)
        if step == 1:
            s.append('<line x1="80" y1="30" x2="80" y2="122" stroke="#C9A86A" stroke-width="3" stroke-dasharray="6 5"/>')
            s.append('<line x1="46" y1="124" x2="114" y2="124" stroke="#C9A86A" stroke-width="3" stroke-dasharray="6 5"/>')
            s.append('<circle cx="80" cy="30" r="4" fill="#C9A86A"/>')
        if step >= 2:
            s.append('<path d="M44 118 Q48 76 80 54 Q112 76 116 118 Z" fill="#FBEBC8" stroke="#A86E1C" stroke-width="4" stroke-linejoin="round"/>')
        if step >= 3:
            s.append('<rect x="38" y="114" width="84" height="14" rx="7" fill="#E7B24A" stroke="#A86E1C" stroke-width="4"/>')
            s.append('<rect x="72" y="44" width="16" height="14" rx="4" fill="#E7B24A" stroke="#A86E1C" stroke-width="4"/>')
            s.append('<circle cx="80" cy="40" r="8" fill="none" stroke="#A86E1C" stroke-width="4"/>')
            s.append('<circle cx="80" cy="136" r="6" fill="#A86E1C"/>')
        if step >= 4:
            # 리본
            s.append('<path d="M80 40 L58 26 L60 46 Z" fill="#D9534F"/>')
            s.append('<path d="M80 40 L102 26 L100 46 Z" fill="#D9534F"/>')
            s.append('<circle cx="80" cy="40" r="5" fill="#B03A2E"/>')
            # 몸통 별과 잎 장식
            s.append('<polygon points="80,76 83,86 93,86 85,92 88,102 80,96 72,102 75,92 67,86 77,86" fill="#E7B24A" stroke="#A86E1C" stroke-width="2"/>')
            s.append('<path d="M56 106 Q62 96 70 102 Q64 112 56 106 Z" fill="#6E9B6A"/>')
            s.append('<path d="M104 106 Q98 96 90 102 Q96 112 104 106 Z" fill="#6E9B6A"/>')
            s.append('<circle cx="52" cy="64" r="3" fill="#E7B24A"/>')
            s.append('<circle cx="108" cy="60" r="3" fill="#E7B24A"/>')
        svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" role="img" aria-label="{label}">
  <rect width="160" height="160" rx="20" fill="#FBF6EC"/>
  {"".join(s)}
  <text x="80" y="148" text-anchor="middle" font-size="13" font-family="sans-serif" fill="#6B4A1C" font-weight="700">{label}</text>
</svg>'''
        open(os.path.join(IMG, f"draw-bell-{step}.svg"), "w", encoding="utf-8").write(svg)

    for st, lb in [(1, "1단계 중심 선"), (2, "2단계 종 몸통"), (3, "3단계 테두리·고리"), (4, "4단계 리본·별")]:
        bell_svg(st, lb)


def main():
    make_news_summary()
    make_news_market()
    make_news_warm()
    make_history_timeline()
    make_history_cards()
    make_learn_coolidge()
    make_food_steps()
    make_gratitude_guide()
    make_slang_trends()
    make_companion_cat()
    make_listen_rossetti()
    make_bell_svgs()
    print("2026-12-25 graphics done.")


if __name__ == "__main__":
    main()
