#!/usr/bin/env python3
"""2026-12-24(제8호, 목요일·성탄 이브) 에브리데이 포스트 — 전 코너 삽화·도표·인포그래픽 생성."""
import math
import os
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
IMG = os.path.join(ROOT, "images")
os.makedirs(IMG, exist_ok=True)


def header(d, w, badge, title, subtitle, badge_bg=CORAL):
    G.pill(d, 48, 36, badge, font(F_B, 22), badge_bg, WHITE, padx=18, pady=7)
    d.text((48, 86), title, font=G.fit_font(d, title, F_BLACK, 44, w - 96), fill=INK)
    d.text((48, 144), subtitle, font=G.fit_font(d, subtitle, F_R, 23, w - 96), fill=INK_SOFT)
    d.line((48, 184, w - 48, 184), fill=LINE, width=2)


def make_news_summary():
    w, h = 1080, 1066
    im = G.new_paper(w, h, CREAM2, seed=20261224)
    d = ImageDraw.Draw(im)
    header(d, w, "2026. 12. 24. (목) · 성탄 이브", "오늘 챙길 것 네 가지",
           "한파 대비 · 에너지바우처 D-7 · 서울시 특별지원 · 모란 5일장")

    items = [
        ("1", "성탄 한파 대비", CORAL, CORAL_SOFT,
         "26·27일 아침 최저 -16도",
         ["· 24일 오늘 낮 수안보 1~7도, 점검 적기",
          "· 25일 오후 서해안·전라 눈 3~8cm",
          "· 27일 오후 수도권·강원·충청 눈 추가"]),
        ("2", "에너지바우처 마감", AMBER, AMBER_SOFT,
         "12월 31일(목) 마감 · D-7",
         ["· 1인 295,200원 · 2인 407,500원",
          "· 3인 532,700원 · 4인+ 701,300원",
          "· 기초연금 단독 제외 · 연말 중단 전 신청"]),
        ("3", "서울시 한파 특별지원", SAGE_D, SAGE_SOFT,
         "오늘(24일) 발표 · 한파특보 시",
         ["· 취약계층 난방비 10만 원 추가 추진",
          "· 한파 대피 목욕탕 25곳(수급·차상위)",
          "· 돌봄 어르신 4.4만 명 격일 안부 확인"]),
        ("4", "오늘 서는 오일장", TERRA, TERRA_SOFT,
         "성남 모란민속5일장 (4·9일장)",
         ["· 모란역 5번 출구 도보 1~5분 평지",
          "· 09:00~19:00경 · 장날 시장 주차 불가",
          "· 성남시청 9층 하늘북카페 무료 휴식"]),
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
    G.text_center(d, w // 2, 987, "상담 전화: 에너지바우처 1600-3190  ·  긴급복지 129  ·  서울시 120  ·  기상청 131",
                  font(F_B, 22), SAGE_D)
    im.save(os.path.join(IMG, "news-20261224-summary.png"))


def make_news_market():
    w, h = 1080, 460
    im = G.new_paper(w, h, CREAM2, seed=20261224)
    d = ImageDraw.Draw(im)
    header(d, w, "4·9일장 오늘 개장", "성남 모란민속5일장 1일 나들이",
           "차 없이 지하철로 다녀오는 겨울 평지·실내 코스")
    steps = [
        ("10:00", "모란역 5번 출구", "수인분당선·8호선\n도보 1~5분 평지", CORAL),
        ("10:10~12:00", "모란5일장 구경", "둔촌대로 68 · 09~19시\n점심·겨울 장보기", AMBER),
        ("13:00~15:00", "성남시청 9층 북카페", "무료 실내 전망 휴식\n평일 09:00~22:00", SAGE_D),
        ("15:30", "안전하게 귀가", "일몰 17:16 전 이동\n가방은 몸 앞으로", TERRA),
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
    im.save(os.path.join(IMG, "news-20261224-market.png"))


def make_news_warm():
    w, h = 1080, 440
    im = G.new_paper(w, h, CREAM2, seed=20261224)
    d = ImageDraw.Draw(im)
    header(d, w, "오늘의 따뜻한 소식", "성탄절을 밝히는 두 가지 나눔",
           "이름 없이, 예산 없이도 이어지는 이웃 사랑")
    cards = [
        ("경찰관 23명 ‘블루산타 맵’", "경기 광주·강원 평창·전남 4개 팀",
         "기관 예산 없이 사비로 간식·손편지를\n지역아동센터 4곳에 선물했습니다.\n응원 댓글 1개당 1,000원 추가 기부!", "#2E5E8C", "#E8F1FA"),
        ("경남 ‘익명의 산타’", "10년 누적 기부액 8억여 원",
         "모금함 뒤에 5,723만 7,700원과\n손편지를 두고 조용히 떠났습니다.\n“아이 의료비 힘든 가정에 도움이 되길”", CORAL_D, CORAL_SOFT),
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
    im.save(os.path.join(IMG, "news-20261224-warm.png"))


def make_history_timeline():
    w, h = 1080, 540
    im = G.new_paper(w, h, CREAM2, seed=20261224)
    d = ImageDraw.Draw(im)
    header(d, w, "12월 24일 · 오늘의 역사", "네 장면으로 보는 성탄 이브의 기록",
           "1818 오스트리아 → 1906 미국 → 1950 흥남 → 1968 달 궤도")
    d.line((100, 320, w - 100, 320), fill=CORAL, width=6)
    pts = [
        ("1818", "고요한 밤\n첫 연주", "오베른도르프\n기타 반주", AMBER),
        ("1906", "최초 라디오\n음성 방송", "페센든\n브랜트록", SAGE_D),
        ("1950", "흥남철수\n작전 마무리", "피난민 9만여 명\n크리스마스 기적", CORAL),
        ("1968", "아폴로 8호\n지구돋이", "달 궤도 진입\n10억 명 시청", "#2E5E8C"),
    ]
    for i, (yr, title, sub, col) in enumerate(pts):
        cx = 150 + i * 260
        d.ellipse((cx - 24, 296, cx + 24, 344), fill=col, outline=WHITE, width=4)
        G.pill(d, cx, 232, yr, font(F_BLACK, 24), col, WHITE, padx=16, pady=6, center=True)
        G.text_center(d, cx, 366, title.split("\n")[0], font(F_XB, 24), INK)
        G.text_center(d, cx, 398, title.split("\n")[1], font(F_XB, 24), INK)
        G.text_center(d, cx, 442, sub.split("\n")[0], font(F_R, 19), INK_SOFT)
        G.text_center(d, cx, 470, sub.split("\n")[1], font(F_R, 19), INK_SOFT)
    im.save(os.path.join(IMG, "history-20261224-timeline.png"))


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
    def draw_silent(d, w, h):
        d.ellipse((440, 44, 510, 114), fill="#FFF2C2")
        for x, y, r in [(100, 70, 3), (180, 50, 2), (290, 88, 3), (360, 55, 2), (540, 130, 3)]:
            d.ellipse((x - r, y - r, x + r, y + r), fill="#FFF8DD")
        d.polygon([(0, 280), (140, 190), (290, 270), (450, 175), (600, 265), (600, 360), (0, 360)], fill="#3E4E6E")
        d.rectangle((260, 180, 340, 275), fill="#E8DCC4")
        d.polygon([(250, 180), (300, 108), (350, 180)], fill="#A44A3F")
        d.rectangle((288, 220, 312, 275), fill="#FFD479")
        d.line((300, 86, 300, 110), fill="#FFF2C2", width=4)
        d.line((290, 96, 310, 96), fill="#FFF2C2", width=4)

    def draw_radio(d, w, h):
        d.polygon([(140, 275), (175, 82), (210, 275)], outline="#E5CFA0", width=5)
        d.line((150, 220, 200, 220), fill="#E5CFA0", width=3)
        d.line((160, 165, 190, 165), fill="#E5CFA0", width=3)
        d.ellipse((165, 72, 185, 92), fill="#FFD46B")
        for r in (40, 85, 135, 190):
            d.arc((175 - r, 82 - r, 175 + r, 82 + r), -45, 45, fill="#FFD46B", width=4)
        d.rectangle((0, 240, 600, 300), fill="#1D3D5C")
        d.polygon([(400, 236), (520, 236), (505, 256), (415, 256)], fill="#F0E6D2")
        d.rectangle((446, 208, 474, 236), fill="#D9534F")

    def draw_hungnam(d, w, h):
        d.rectangle((0, 210, 600, 300), fill="#20384D")
        for y in (228, 250, 268):
            d.line((20, y, 580, y), fill="#3E617D", width=2)
        d.polygon([(130, 228), (470, 228), (440, 260), (150, 260)], fill="#3A4752", outline="#E0E4E8", width=2)
        d.rectangle((220, 178, 370, 228), fill="#ECEAE4")
        d.rectangle((280, 146, 314, 178), fill="#C94A3D")
        d.line((240, 140, 240, 178), fill="#B8C2CC", width=4)
        d.line((350, 140, 350, 178), fill="#B8C2CC", width=4)
        for x, y in [(90, 90), (200, 65), (340, 105), (460, 75), (530, 120), (140, 140)]:
            d.ellipse((x - 4, y - 4, x + 4, y + 4), fill="#FFFFFF")

    def draw_apollo(d, w, h):
        for x, y in [(60, 50), (150, 80), (470, 40), (540, 95), (390, 70), (250, 45)]:
            d.ellipse((x - 2, y - 2, x + 2, y + 2), fill="#FFFFFF")
        d.ellipse((255, 76, 345, 166), fill="#2E74B5")
        d.pieslice((255, 76, 345, 166), 110, 290, fill="#102138")
        d.ellipse((280, 96, 315, 122), fill="#6FB36A")
        d.arc((262, 86, 338, 156), -40, 60, fill="#FFFFFF", width=3)
        d.ellipse((-120, 195, 720, 460), fill="#9A9EA6")
        d.ellipse((110, 220, 175, 248), fill="#7A7F88")
        d.ellipse((395, 232, 470, 260), fill="#7A7F88")

    make_hist_card("history-20261224-silentnight.png", "#1E2A4A", "#3B4F78",
                   "1818", "세계·문화", "「고요한 밤, 거룩한 밤」 첫 연주",
                   "오스트리아 오베른도르프 성 니콜라우스 성당 · 모르·그루버", draw_silent)
    make_hist_card("history-20261224-radio.png", "#1B2838", "#2B4C6E",
                   "1906", "세계·과학", "페센든, 세계 최초 라디오 음성 방송",
                   "미국 브랜트록 송신소 · IEEE 이정표 등재", draw_radio)
    make_hist_card("history-20261224-hungnam.png", "#1E3044", "#4A667E",
                   "1950", "대한민국", "흥남철수작전 마무리 · 9만여 명 구조",
                   "메러디스 빅토리호 약 1만 4,000명 거제도 이송", draw_hungnam)
    make_hist_card("history-20261224-apollo8.png", "#090D18", "#18243D",
                   "1968", "인류·과학", "아폴로 8호 달 궤도 진입 · 지구돋이",
                   "보먼·러벨·앤더스 · NASA·NARA 공식 기록", draw_apollo)


def make_learn_dickens():
    w, h = 1080, 460
    im = G.new_paper(w, h, "#FAF1E2", seed=20261224)
    d = ImageDraw.Draw(im)
    header(d, w, "오늘의 영어 명대사", "찰스 디킨스 《크리스마스 캐럴》 (1843)",
           "원어민 발음으로 듣고 천천히 따라 말해 보세요", badge_bg=SAGE_D)
    G.card(d, (48, 210, w - 48, 424), fill=WHITE, outline=SAGE, radius=26, width=3)
    d.text((88, 250), "“I will honour Christmas in my heart,", font=G.fit_font(d, "“I will honour Christmas in my heart,", F_XB, 36, w - 180), fill=INK)
    d.text((88, 298), " and try to keep it all the year.”", font=G.fit_font(d, " and try to keep it all the year.”", F_XB, 36, w - 180), fill=INK)
    d.text((88, 356), "“나는 내 마음속에 성탄을 간직하고, 일 년 내내 그 마음을 지키려 합니다.”", font=G.fit_font(d, "“나는 내 마음속에 성탄을 간직하고, 일 년 내내 그 마음을 지키려 합니다.”", F_R, 24, w - 180), fill=INK_SOFT)
    im.save(os.path.join(IMG, "learn-20261224-dickens.png"))


def make_food_steps():
    w, h = 1080, 520
    im = G.new_paper(w, h, CREAM2, seed=20261224)
    d = ImageDraw.Draw(im)
    header(d, w, "1인분 10분 밥상", "단호박 죽 조리 순서",
           "손질 단호박 150g · 찬밥 반 공기 · 물·우유 각 150ml", badge_bg=AMBER)
    steps = [
        ("1", "3분", "단호박 익히기", "전자레인지 3~4분\n씨 빼고 준비"),
        ("2", "2분", "곱게 으깨기", "포크·숟가락으로\n부드럽게"),
        ("3", "3분", "약불 끓이기", "찬밥·물 150ml\n저어 가며"),
        ("4", "1분", "우유·간하기", "우유 150ml 붓고\n소금 한 꼬집"),
        ("5", "1분", "따뜻하게 담기", "꿀·견과류는\n취향껏 조금"),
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
    im.save(os.path.join(IMG, "food-20261224-steps.png"))


def make_gratitude_guide():
    w, h = 1080, 420
    im = G.new_paper(w, h, CREAM2, seed=20261224)
    d = ImageDraw.Draw(im)
    header(d, w, "성탄 이브 아침 습관", "세 줄 미리 감사 일기 쓰는 법",
           "하루를 열기 전에 따뜻한 마음을 먼저 적습니다", badge_bg=SAGE_D)
    boxes = [
        ("1", "아침에 먼저", "일어나 물 한 잔 마시고\n먼저 좋은 일을 떠올려요", SAGE_D),
        ("2", "세 줄이면 충분", "크고 대단한 일 말고\n작은 안부·따뜻한 방 한 줄", CORAL),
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
    im.save(os.path.join(IMG, "gratitude-20261224-guide.png"))


def make_slang_trends():
    w, h = 1080, 440
    im = G.new_paper(w, h, CREAM2, seed=20261224)
    d = ImageDraw.Draw(im)
    header(d, w, "세대 이해", "요즘 젊은이들의 성탄·연말 풍경",
           "손주에게 먼저 말 걸기 좋은 세 가지 키워드", badge_bg=CORAL)
    boxes = [
        ("1", "포트럭 홈파티", "각자 음식 하나씩 챙겨\n집에서 편하게 나누기", CORAL),
        ("2", "연말 결산 PPT", "올해 잘한 일·사진 모아\n친구끼리 작은 발표회", SAGE_D),
        ("3", "크리스마스 마켓", "따뜻한 음료 들고 걸으며\n트리 장식 하나 고르기", AMBER),
    ]
    for i, (n, t, b, col) in enumerate(boxes):
        x0 = 48 + i * 336
        y0 = 216
        G.card(d, (x0, y0, x0 + 312, y0 + 190), fill=WHITE, outline=LINE, radius=22, width=2)
        G.pill(d, x0 + 22, y0 + 22, f"키워드 {n}", font(F_B, 18), col, WHITE, padx=12, pady=5)
        d.text((x0 + 22, y0 + 68), t, font=G.fit_font(d, t, F_XB, 26, 268), fill=INK)
        ly = y0 + 114
        for ln in b.split("\n"):
            d.text((x0 + 22, ly), ln, font=font(F_R, 20), fill=INK_SOFT)
            ly += 30
    im.save(os.path.join(IMG, "slang-20261224-trends.png"))


def make_companion_dog():
    w, h = 1080, 440
    im = G.new_paper(w, h, CREAM2, seed=20261224)
    d = ImageDraw.Draw(im)
    header(d, w, "목요일 · 강아지 날", "겨울 한파, 강아지 돌보기 3가지",
           "염화칼슘 씻기 · 짧은 산책 · 따뜻한 물과 실내 놀이", badge_bg=TERRA)
    boxes = [
        ("1", "발바닥 꼭 씻기", "미지근한 물로 헹구고\n발가락 사이 물기 닦기", CORAL),
        ("2", "영하 5도 이하 짧게", "소형·노령견은 10~15분\n방한복·빙판길 피하기", SAGE_D),
        ("3", "실내 놀이 10분", "실온 물 하루 2번 교체\n공놀이·노즈워크 추천", AMBER),
    ]
    for i, (n, t, b, col) in enumerate(boxes):
        x0 = 48 + i * 336
        y0 = 216
        G.card(d, (x0, y0, x0 + 312, y0 + 190), fill=WHITE, outline=LINE, radius=22, width=2)
        d.ellipse((x0 + 22, y0 + 24, x0 + 70, y0 + 72), fill=col)
        G.text_center(d, x0 + 46, y0 + 34, n, font(F_BLACK, 26), WHITE)
        d.text((x0 + 84, y0 + 34), t, font=G.fit_font(d, t, F_XB, 23, 210), fill=INK)
        ly = y0 + 98
        for ln in b.split("\n"):
            d.text((x0 + 22, ly), ln, font=font(F_R, 20), fill=INK_SOFT)
            ly += 32
    im.save(os.path.join(IMG, "companion-20261224-dog.png"))


def make_listen_miyazawa():
    w, h = 1080, 520
    im = G.vgrad(w, h, "#253447", "#486073")
    d = ImageDraw.Draw(im)
    import random
    rng = random.Random(20261224)
    for _ in range(42):
        rx = rng.randint(580, 1060)
        ry = rng.randint(20, 320)
        rl = rng.randint(24, 52)
        d.line((rx, ry, rx - 8, ry + rl), fill="#6D8CA4", width=2)
    d.polygon([(0, 390), (260, 290), (580, 360), (880, 275), (1080, 345), (1080, 520), (0, 520)], fill="#1F2D3A")
    d.rectangle((740, 300, 845, 365), fill="#E8DCC4")
    d.polygon([(728, 302), (792, 255), (858, 302)], fill="#8C5A3C")
    d.rectangle((776, 326, 808, 352), fill="#FFD479")
    G.pill(d, 56, 48, "오늘의 시 · 일본 (1931)", font(F_B, 22), CORAL, WHITE, padx=18, pady=7)
    d.text((56, 118), "비에도 지지 않고", font=font(F_BLACK, 54), fill=WHITE)
    d.text((56, 188), "바람에도 지지 않고", font=font(F_B, 34), fill="#EAE6DC")
    d.text((56, 240), "눈에도 여름 더위에도 지지 않는 …", font=font(F_R, 28), fill="#C9D3DC")
    d.text((56, 444), "미야자와 겐지 (1896~1933) · 퍼블릭 도메인", font=font(F_R, 22), fill="#D8DCE0")
    im.save(os.path.join(IMG, "listen-20261224-miyazawa.png"))


def make_svgs():
    def arm_svg(path, label, extra):
        svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 224" role="img" aria-label="{label}">
  <rect width="200" height="224" rx="22" fill="#FBF4E8"/>
  <rect x="64" y="138" width="72" height="58" rx="14" fill="#8FA98B"/>
  <circle cx="100" cy="78" r="24" fill="#F3C7A3" stroke="#5A4636" stroke-width="4"/>
  <path d="M76 74 Q100 46 124 74" fill="#4A3A2E"/>
  <circle cx="92" cy="79" r="2.8" fill="#4A3A2E"/>
  <circle cx="108" cy="79" r="2.8" fill="#4A3A2E"/>
  <path d="M93 90 Q100 96 107 90" fill="none" stroke="#4A3A2E" stroke-width="3" stroke-linecap="round"/>
  {extra}
  <text x="100" y="212" text-anchor="middle" font-size="14" font-family="sans-serif" fill="#5A4636" font-weight="700">{label}</text>
</svg>'''
        open(os.path.join(IMG, path), "w", encoding="utf-8").write(svg)

    arm_svg("exercise-arm-1.svg", "1동작 · 어깨 으쓱",
            '<path d="M62 122 Q100 108 138 122" fill="none" stroke="#D96B52" stroke-width="14" stroke-linecap="round"/>'
            '<path d="M46 116 L46 88 M38 96 L46 88 L54 96" fill="none" stroke="#D96B52" stroke-width="4" stroke-linecap="round"/>'
            '<path d="M154 116 L154 88 M146 96 L154 88 L162 96" fill="none" stroke="#D96B52" stroke-width="4" stroke-linecap="round"/>')
    arm_svg("exercise-arm-2.svg", "2동작 · 팔꿈치 원",
            '<path d="M66 128 L34 112 L74 106" fill="none" stroke="#5A4636" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>'
            '<path d="M134 128 L166 112 L126 106" fill="none" stroke="#5A4636" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>'
            '<circle cx="34" cy="112" r="22" fill="none" stroke="#E09F3E" stroke-width="3.5" stroke-dasharray="6 5"/>'
            '<circle cx="166" cy="112" r="22" fill="none" stroke="#E09F3E" stroke-width="3.5" stroke-dasharray="6 5"/>')
    arm_svg("exercise-arm-3.svg", "3동작 · 수건 기지개",
            '<line x1="56" y1="36" x2="144" y2="36" stroke="#D96B52" stroke-width="10" stroke-linecap="round"/>'
            '<path d="M74 120 L58 38" fill="none" stroke="#5A4636" stroke-width="8" stroke-linecap="round"/>'
            '<path d="M126 120 L142 38" fill="none" stroke="#5A4636" stroke-width="8" stroke-linecap="round"/>')

    def snow_svg(step, label):
        cx, cy = 80, 76
        lines = []
        if step >= 1:
            for ang in (0, 60, 120):
                rad = math.radians(ang)
                x1, y1 = cx + 48 * math.cos(rad), cy + 48 * math.sin(rad)
                x2, y2 = cx - 48 * math.cos(rad), cy - 48 * math.sin(rad)
                lines.append(f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="#4A7CA8" stroke-width="5" stroke-linecap="round"/>')
        if step >= 2:
            for ang in range(0, 360, 60):
                rad = math.radians(ang)
                px, py = cx + 34 * math.cos(rad), cy + 34 * math.sin(rad)
                for da in (-40, 40):
                    r2 = math.radians(ang + da)
                    lines.append(f'<line x1="{px:.1f}" y1="{py:.1f}" x2="{px + 14 * math.cos(r2):.1f}" y2="{py + 14 * math.sin(r2):.1f}" stroke="#4A7CA8" stroke-width="4" stroke-linecap="round"/>')
        if step >= 3:
            for ang in range(0, 360, 60):
                rad = math.radians(ang)
                px, py = cx + 19 * math.cos(rad), cy + 19 * math.sin(rad)
                for da in (-45, 45):
                    r2 = math.radians(ang + da)
                    lines.append(f'<line x1="{px:.1f}" y1="{py:.1f}" x2="{px + 10 * math.cos(r2):.1f}" y2="{py + 10 * math.sin(r2):.1f}" stroke="#6B9CC4" stroke-width="3.2" stroke-linecap="round"/>')
        if step >= 4:
            pts = " ".join(f"{cx + 10 * math.cos(math.radians(a)):.1f},{cy + 10 * math.sin(math.radians(a)):.1f}" for a in range(0, 360, 60))
            lines.append(f'<polygon points="{pts}" fill="#EBF4FA" stroke="#4A7CA8" stroke-width="3"/>')
            for ang in range(0, 360, 60):
                rad = math.radians(ang)
                lines.append(f'<circle cx="{cx + 52 * math.cos(rad):.1f}" cy="{cy + 52 * math.sin(rad):.1f}" r="4.5" fill="#E8A33D"/>')
        svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" role="img" aria-label="{label}">
  <rect width="160" height="160" rx="20" fill="#F2F7FB"/>
  {"".join(lines)}
  <text x="80" y="148" text-anchor="middle" font-size="13" font-family="sans-serif" fill="#3D5A73" font-weight="700">{label}</text>
</svg>'''
        open(os.path.join(IMG, f"draw-snow-{step}.svg"), "w", encoding="utf-8").write(svg)

    for s, lb in [(1, "1단계 중심 선"), (2, "2단계 V자 가지"), (3, "3단계 안쪽 가지"), (4, "4단계 별점")]:
        snow_svg(s, lb)


def main():
    make_news_summary()
    make_news_market()
    make_news_warm()
    make_history_timeline()
    make_history_cards()
    make_learn_dickens()
    make_food_steps()
    make_gratitude_guide()
    make_slang_trends()
    make_companion_dog()
    make_listen_miyazawa()
    make_svgs()
    print("2026-12-24 graphics done.")


if __name__ == "__main__":
    main()
