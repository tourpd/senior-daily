#!/usr/bin/env python3
"""2026-12-19(제3호) 에브리데이 포스트 — 전 코너 삽화·도표·인포그래픽을 만듭니다.

  만드는 파일 (모두 images/ 안에 저장)
    news-20261219-summary.png      연말 혜택 한눈에 보기 (4가지 혜택 카드 도표, 1080px)
    news-20261219-market.png       인천 신포국제시장 1일 나들이 코스
    news-20261219-warm.png         오늘의 따뜻한 소식 세 가지
    history-20261219-timeline.png  12월 19일 4대 사건 타임라인
    history-20261219-yun.jpg       윤봉길 의사 초상 (퍼블릭 도메인 원본을 복사)
    history-20261219-apollo.jpg    아폴로 17호 '블루 마블' (퍼블릭 도메인 · 800px)
    learn-20261219-candle.png      오늘의 고전 영어 명대사 — 촛불 삽화
    food-20261219-steps.png        버섯 달걀죽 10분 조리 순서
    gratitude-20261219-guide.png   세 줄 미리 감사 일기 — 이렇게 씁니다
    slang-20261219-trends.png      요즘 젊은이들은 이렇게 놀아요 (3가지)
    companion-20261219-winter.png  겨울 화분 돌보기 3가지
    listen-20261219-seosi.png      오늘의 시 · 윤동주 「서시」 삽화 카드
    kculture-20261219-overview.png K-컬처 & K-힐링 네 가지 이야기

  글꼴: 나눔고딕(Regular/Bold/ExtraBold) · 검은고딕(BlackHanSans)
  사용: python3 tools/make_issue_graphics_20261219.py
"""
import math
import os
import random
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "images")
os.makedirs(OUT, exist_ok=True)

FONT_DIRS = [
    "/workspace/assets/fonts",
    "/workspace/work/fonts",
    os.path.expanduser("~/workspace/assets/fonts"),
    os.path.expanduser("~/workspace/work/fonts"),
]


def _font_path(name):
    for d in FONT_DIRS:
        p = os.path.join(d, name)
        if os.path.exists(p):
            return p
    raise SystemExit("글꼴을 찾지 못했습니다: " + name)


F_BLACK = _font_path("BlackHanSans.ttf")
F_XB = _font_path("NanumGothic-ExtraBold.ttf")
F_B = _font_path("NanumGothic-Bold.ttf")
F_R = _font_path("NanumGothic-Regular.ttf")

_cache = {}


def font(path, size):
    key = (path, size)
    if key not in _cache:
        _cache[key] = ImageFont.truetype(path, size)
    return _cache[key]


# ── 색 (assets/style.css 와 같은 따뜻한 종이·코랄·그린) ──
INK = "#2a231b"
INK_SOFT = "#5f5546"
INK_FAINT = "#8b8072"
CREAM = "#fffdf8"
CREAM2 = "#fff8ec"
PAPER = "#fdf6e9"
LINE = "#ecdcc0"
CORAL = "#e0563c"
CORAL_D = "#c7462c"
CORAL_SOFT = "#fdeee8"
SAGE = "#3f7159"
SAGE_D = "#2f5b46"
SAGE_SOFT = "#eaf3ec"
AMBER = "#c47c12"
AMBER_SOFT = "#fdf1d8"
TERRA = "#a8482a"
TERRA_SOFT = "#fbe9df"
WHITE = "#ffffff"


# ── 그리기 도우미 ──────────────────────────────────────
def new_paper(w, h, bg=CREAM2):
    img = Image.new("RGB", (w, h), bg)
    d = ImageDraw.Draw(img)
    # 아주 옅은 종이 무늬 점
    rnd = random.Random(20261219)
    for _ in range(int(w * h / 9000)):
        x = rnd.randrange(w)
        y = rnd.randrange(h)
        c = rnd.choice(["#f6ecd8", "#fbf3e4", "#f3e7d2"])
        d.point((x, y), fill=c)
    return img


def tlen(d, text, f):
    return d.textlength(text, font=f)


def wrap(d, text, f, maxw):
    """한글은 띄어쓰기에서 줄을 바꾸고, 한 낱말이 너무 길면 글자에서 자릅니다.
    글 안에 \n 을 넣으면 그 자리에서 꼭 줄을 바꿉니다."""
    lines = []
    for part in text.split("\n"):
        line = ""
        for tok in part.split(" "):
            cand = tok if not line else line + " " + tok
            if tlen(d, cand, f) <= maxw:
                line = cand
                continue
            if line:
                lines.append(line)
                line = ""
            if tlen(d, tok, f) <= maxw:
                line = tok
            else:
                cur = ""
                for ch in tok:
                    if tlen(d, cur + ch, f) <= maxw:
                        cur += ch
                    else:
                        if cur:
                            lines.append(cur)
                        cur = ch
                line = cur
        if line or not part:
            lines.append(line)
    return lines


def fit_font(d, text, path, size, maxw, minsize=14):
    """maxw 안에 들어오도록 글자 크기를 줄입니다."""
    s = size
    while s > minsize and tlen(d, text, font(path, s)) > maxw:
        s -= 1
    return font(path, s)


def text_center(d, cx, y, text, f, fill):
    d.text((cx, y), text, font=f, fill=fill, anchor="ma")


def lines_block(d, lines, f, x, y, fill, lh, align="left", boxw=None):
    for ln in lines:
        if align == "center":
            tw = tlen(d, ln, f)
            d.text((x + (boxw - tw) / 2, y), ln, font=f, fill=fill)
        elif align == "right":
            tw = tlen(d, ln, f)
            d.text((x + boxw - tw, y), ln, font=f, fill=fill)
        else:
            d.text((x, y), ln, font=f, fill=fill)
        y += lh
    return y


def pill(d, x, y, text, f, fill, fg=WHITE, padx=16, pady=7, center=False):
    tw = tlen(d, text, f)
    asc, desc = f.getmetrics()
    h = asc + desc + pady * 2
    w = tw + padx * 2
    if center:
        x = x - w / 2
    d.rounded_rectangle([x, y, x + w, y + h], radius=h / 2, fill=fill)
    d.text((x + w / 2, y + h / 2), text, font=f, fill=fg, anchor="mm")
    return w, h


def vgrad(w, h, top, bottom):
    img = Image.new("RGB", (w, h))
    d = ImageDraw.Draw(img)
    t = tuple(int(top[i:i + 2], 16) for i in (1, 3, 5))
    b = tuple(int(bottom[i:i + 2], 16) for i in (1, 3, 5))
    for y in range(h):
        k = y / max(1, h - 1)
        c = tuple(int(t[i] + (b[i] - t[i]) * k) for i in range(3))
        d.line([(0, y), (w, y)], fill=c)
    return img


def card(d, box, fill=WHITE, outline=LINE, radius=24, width=2):
    d.rounded_rectangle(box, radius=radius, fill=fill, outline=outline, width=width)


# ══════════════════════════════════════════════════════════
# 1) news-20261219-summary.png — 연말 혜택 한눈에 보기
# ══════════════════════════════════════════════════════════
def make_news_summary():
    W, H = 1080, 1060
    img = new_paper(W, H)
    d = ImageDraw.Draw(img)

    # 머리
    f_kick = font(F_B, 25)
    f_title = font(F_BLACK, 62)
    f_sub = font(F_B, 29)
    text_center(d, W / 2, 34, "에브리데이 포스트 · 오늘의 소식", f_kick, CORAL_D)
    text_center(d, W / 2, 70, "연말 혜택 한눈에 보기", f_title, INK)
    text_center(d, W / 2, 148, "12월 19일(토) 기준 · 마감이 가까운 순서입니다", f_sub, INK_SOFT)
    d.line([(40, 200), (W - 40, 200)], fill=LINE, width=2)

    cx0, cy0 = 40, 216
    cw, ch, gap = 488, 340, 24

    items = [
        dict(num="1", accent=CORAL, soft=CORAL_SOFT,
             when="12월 24일(목) 마감",
             title="2027년 노인일자리",
             big="130만 개",
             sub="월 29만~77만 원 · 올해보다\n14만 8천 개 늘어",
             dial="문의 1544-3388"),
        dict(num="2", accent=AMBER, soft=AMBER_SOFT,
             when="12월 31일(목) 신청 마감",
             title="에너지바우처 (난방비)",
             big="최대 70만 1,300원",
             sub="등유·LPG·연탄 보일러는\n+14만 7,000원 더 받습니다",
             dial="문의 1600-3190"),
        dict(num="3", accent=SAGE, soft=SAGE_SOFT,
             when="12월 31일(목) 사용 마감",
             title="문화누리카드 잔액",
             big="12월 31일까지",
             sub="안 쓰면 국고로 돌아갑니다\n책·영화·공연·철도에 쓰십시오",
             dial="잔액 확인 1544-3412"),
        dict(num="4", accent=TERRA, soft=TERRA_SOFT,
             when="1월 7일(목) 오후 2시까지",
             title="산림복지서비스이용권",
             big="1인 10만 원",
             sub="추첨 · 결과 1월 20일 발표\n숲체원·자연휴양림 입장·체험·숙박",
             dial="신청 · 산림복지서비스이용권 누리집"),
    ]

    for i, it in enumerate(items):
        col, row = i % 2, i // 2
        x = cx0 + col * (cw + gap)
        y = cy0 + row * (ch + gap)
        card(d, [x, y, x + cw, y + ch], fill=WHITE, outline=LINE, radius=24, width=2)
        # 왼쪽 위 번호 원
        d.ellipse([x + 22, y + 20, x + 70, y + 68], fill=it["soft"], outline=it["accent"], width=2)
        d.text((x + 46, y + 44), it["num"], font=font(F_BLACK, 26), fill=it["accent"], anchor="mm")
        # 기한 띠
        f_when = fit_font(d, it["when"], F_B, 26, cw - 130)
        pill(d, x + 82, y + 23, it["when"], f_when, it["accent"], WHITE, padx=14, pady=6)
        # 제목
        d.text((x + 24, y + 82), it["title"], font=font(F_XB, 34), fill=INK)
        # 큰 숫자
        f_big = fit_font(d, it["big"], F_BLACK, 52, cw - 48, 34)
        d.text((x + 22, y + 130), it["big"], font=f_big, fill=it["accent"])
        # 설명 (두 줄까지)
        f_s = font(F_R, 26)
        sl = wrap(d, it["sub"], f_s, cw - 48)
        lines_block(d, sl[:2], f_s, x + 24, y + 196, INK_SOFT, 35)
        # 전화·신청 띠
        f_dial = fit_font(d, it["dial"], F_XB, 27, cw - 100)
        dw = tlen(d, it["dial"], f_dial)
        d.rounded_rectangle([x + 22, y + 272, x + 22 + dw + 36, y + 318], radius=12, fill=it["soft"])
        d.text((x + 40, y + 295), it["dial"], font=f_dial, fill=it["accent"], anchor="lm")

    # 아래 안내 띠
    fy = cy0 + 2 * ch + gap + 24
    d.rounded_rectangle([40, fy, W - 40, fy + 74], radius=20, fill=SAGE_SOFT)
    foot = "신청은 가까운 읍·면·동 행정복지센터 · 복지로(bokjiro.go.kr)"
    f_foot = fit_font(d, foot, F_B, 30, W - 120)
    d.text((W / 2, fy + 37), foot, font=f_foot, fill=SAGE_D, anchor="mm")
    f_note = font(F_R, 21)
    d.text((W / 2, fy + 92), "※ 지역과 사업에 따라 마감일·대상이 다를 수 있으니 신청 전에 전화로 확인하십시오.",
           font=f_note, fill=INK_FAINT, anchor="ma")

    H2 = fy + 130
    img = img.crop((0, 0, W, H2))
    img.save(os.path.join(OUT, "news-20261219-summary.png"), optimize=True)
    print("  · news-20261219-summary.png", img.size)


# ══════════════════════════════════════════════════════════
# 2) news-20261219-market.png — 신포국제시장 1일 코스
# ══════════════════════════════════════════════════════════
def draw_awning(d, x, y, w, colors=(CORAL, "#fff6e6")):
    """시장 차양막 그림 (가로 w, 높이 약 70)"""
    n = 8
    sw = w / n
    for i in range(n):
        c = colors[i % 2]
        d.rectangle([x + i * sw, y, x + (i + 1) * sw, y + 46], fill=c)
    for i in range(n):
        c = colors[i % 2]
        d.pieslice([x + i * sw, y + 46 - sw / 2, x + (i + 1) * sw, y + 46 + sw / 2], 0, 180, fill=c)
    d.line([(x, y), (x + w, y)], fill="#c98b6b", width=3)
    d.line([(x, y + 46), (x + w, y + 46)], fill="#c98b6b", width=2)


def make_news_market():
    W, H = 1080, 560
    img = new_paper(W, H)
    d = ImageDraw.Draw(img)

    # 위쪽: 차양막 + 제목
    draw_awning(d, 60, 24, 250)
    d.rectangle([72, 106, 298, 116], fill=SAGE_D)

    d.text((340, 22), "인천 신포국제시장", font=font(F_BLACK, 52), fill=SAGE_D)
    d.text((340, 88), "토요일 1일 나들이 코스 · 매일 여는 상설시장", font=font(F_B, 27), fill=INK_SOFT)

    # 작은 정보 칩 (한 줄, 전체 너비)
    chips = ["1883년 개항 어물전", "신포역 4번 출구 도보 3분", "점포 150~176곳", "문의 032-764-0415"]
    f_chip = font(F_B, 21)
    x = 40
    y = 142
    for c in chips:
        tw = tlen(d, c, f_chip) + 28
        d.rounded_rectangle([x, y, x + tw, y + 36], radius=18, fill=SAGE_SOFT, outline="#cfe0d3")
        d.text((x + 14, y + 18), c, font=f_chip, fill=SAGE_D, anchor="lm")
        x += tw + 10

    # 구분선
    d.line([(40, 196), (W - 40, 196)], fill=LINE, width=2)

    # 코스 5단계
    steps = [
        ("10:00", "신포역 도착", "4번 출구에서 평지 도보 3분"),
        ("10:10", "시장 골목", "닭강정·공갈빵 먼저 사 두기"),
        ("11:30", "떡갈비 점심", "카마 11:30 개점 · 통오징어찌개"),
        ("12:40", "개항장 거리", "차이나타운·짜장면박물관 · 차 5분"),
        ("14:00", "개항박물관", "관람 뒤 15:30 귀가"),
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
        hl = wrap(d, head, f_head, colw - 14)
        lines_block(d, hl[:2], f_head, cx - (colw - 14) / 2, line_y + 50, INK, 32, "center", colw - 14)
        dl = wrap(d, desc, f_desc, colw - 16)
        lines_block(d, dl[:3], f_desc, cx - (colw - 16) / 2, line_y + 50 + 32 * len(hl[:2]) + 4,
                    INK_SOFT, 28, "center", colw - 16)

    # 아래 한 줄
    d.rounded_rectangle([40, H - 66, W - 40, H - 16], radius=16, fill=CORAL_SOFT)
    go = "오늘은 영하권 추위 — 모자·목도리·장갑을 챙기고 해 지기 전에 돌아오십시오."
    f_go = fit_font(d, go, F_B, 26, W - 110)
    d.text((W / 2, H - 41), go, font=f_go, fill=CORAL_D, anchor="mm")

    img.save(os.path.join(OUT, "news-20261219-market.png"), optimize=True)
    print("  · news-20261219-market.png", img.size)


# ══════════════════════════════════════════════════════════
# 3) news-20261219-warm.png — 오늘의 따뜻한 소식 세 가지
# ══════════════════════════════════════════════════════════
def draw_bowl(d, cx, cy, r):
    # 팥죽 그릇
    d.ellipse([cx - r, cy - r * .42, cx + r, cy + r * .12], fill="#f3e3cf", outline="#c9a98a", width=3)
    d.ellipse([cx - r * .86, cy - r * .34, cx + r * .86, cy + r * .04], fill="#8f2f2a")
    for dx, dy in [(-.35, -.12), (.05, -.2), (.38, -.1), (-.05, -.03)]:
        d.ellipse([cx + dx * r - 7, cy + dy * r - 5, cx + dx * r + 7, cy + dy * r + 5], fill="#f6e7d2")
    d.pieslice([cx - r, cy - r * .42, cx + r, cy + r * .85], 0, 180, fill="#e9d6bd", outline="#c9a98a", width=3)
    d.ellipse([cx - r * .42, cy + r * .68, cx + r * .42, cy + r * .9], fill="#d9c1a3")
    # 김 (물결 세 줄)
    for i, dx in enumerate((-.45, 0, .45)):
        x = cx + dx * r
        pts = []
        for k in range(0, 12):
            yy = cy - r * .55 - k * 4
            xx = x + math.sin(k * 1.1 + i) * 7
            pts.append((xx, yy))
        d.line(pts, fill="#b4a693", width=3)


def draw_envelope(d, cx, cy, r):
    w, h = r * 1.7, r * 1.15
    x0, y0 = cx - w / 2, cy - h / 2
    d.rounded_rectangle([x0, y0, x0 + w, y0 + h], radius=14, fill="#fff3e2", outline=CORAL, width=4)
    d.line([(x0 + 6, y0 + 8), (cx, cy + h * .08), (x0 + w - 6, y0 + 8)], fill=CORAL, width=4)
    # 하트
    hr = r * .26
    hy = y0 + h * .44
    d.ellipse([cx - hr, hy - hr, cx, hy], fill=CORAL_D)
    d.ellipse([cx, hy - hr, cx + hr, hy], fill=CORAL_D)
    d.polygon([(cx - hr * .95, hy - hr * .2), (cx + hr * .95, hy - hr * .2), (cx, hy + hr * 1.15)], fill=CORAL_D)


def draw_kettle(d, cx, cy, r):
    # 빨간 자선냄비
    d.pieslice([cx - r * .78, cy - r * .78, cx + r * .78, cy + r * .5], 180, 360, fill="#cf3b2c")
    d.rectangle([cx - r * .78, cy - r * .14, cx + r * .78, cy + r * .42], fill="#cf3b2c")
    d.rounded_rectangle([cx - r * .86, cy + r * .34, cx + r * .86, cy + r * .52], radius=8, fill="#9e2a20")
    d.ellipse([cx - r * .2, cy - r * .92, cx + r * .2, cy - r * .6], fill="#e8b04a")
    d.line([(cx - r * .5, cy + r * .52), (cx - r * .62, cy + r * .95)], fill="#6f5a45", width=5)
    d.line([(cx + r * .5, cy + r * .52), (cx + r * .62, cy + r * .95)], fill="#6f5a45", width=5)
    # 종
    d.ellipse([cx - r * .42, cy - r * .26, cx + r * .42, cy + r * .26], fill="#f7c65c")
    d.ellipse([cx - r * .1, cy + r * .22, cx + r * .1, cy + r * .36], fill="#8a5a2b")
    d.line([(cx - r * .9, cy - r * .65), (cx - r * .55, cy - r * .8)], fill="#6f5a45", width=4)


def make_news_warm():
    W, H = 1080, 430
    img = new_paper(W, H, CORAL_SOFT)
    d = ImageDraw.Draw(img)

    text_center(d, W / 2, 30, "오늘의 따뜻한 소식 세 가지", font(F_BLACK, 46), CORAL_D)
    text_center(d, W / 2, 90, "한파가 시작되는 날, 이웃의 찬 바람을 먼저 막아 주는 손길들", font(F_B, 26), INK_SOFT)
    d.line([(40, 134), (W - 40, 134)], fill="#f0cdbd", width=2)

    cw, ch, gap = 320, 232, 20
    x0, y0 = 40, 154
    cards = [
        dict(icon="bowl", color=CORAL, soft="#fff4ef",
             head="동지팥죽 나눔",
             big="경로당 22곳",
             sub="울주군 청량읍 주민협의회 20여 명 · 새알심 직접 빚어 대접"),
        dict(icon="env", color=SAGE, soft="#f2f8f3",
             head="4년째 이웃돕기",
             big="성금 120만 원",
             sub="천안 신부디이스트 경로당 · 2023년부터 이어 온 나눔"),
        dict(icon="kettle", color=AMBER, soft="#fff8e8",
             head="이름 없는 기부",
             big="300만 원",
             sub="대구 자선냄비 흰 봉투 · 구세군 모금 98년째, 12월 31일까지"),
    ]
    for i, c in enumerate(cards):
        x = x0 + i * (cw + gap)
        card(d, [x, y0, x + cw, y0 + ch], fill=WHITE, outline=LINE, radius=22, width=2)
        # 아이콘 원
        cx, cy = x + 64, y0 + 62
        d.ellipse([cx - 44, cy - 44, cx + 44, cy + 44], fill=c["soft"], outline=c["color"], width=2)
        if c["icon"] == "bowl":
            draw_bowl(d, cx, cy + 4, 34)
        elif c["icon"] == "env":
            draw_envelope(d, cx, cy, 34)
        else:
            draw_kettle(d, cx, cy + 2, 34)
        d.text((x + 120, y0 + 30), c["head"], font=font(F_B, 24), fill=c["color"])
        d.text((x + 120, y0 + 62), c["big"], font=fit_font(d, c["big"], F_BLACK, 34, cw - 136), fill=INK)
        sl = wrap(d, c["sub"], font(F_R, 22), cw - 36)
        lines_block(d, sl[:3], font(F_R, 22), x + 20, y0 + 128, INK_SOFT, 30)

    d.text((W / 2, H - 30), "출처 — 연합뉴스 · 대세투데이뉴스 · 한국큐뉴스 (2026. 12. 18.)",
           font=font(F_R, 20), fill=INK_FAINT, anchor="ma")

    img.save(os.path.join(OUT, "news-20261219-warm.png"), optimize=True)
    print("  · news-20261219-warm.png", img.size)


# ══════════════════════════════════════════════════════════
# 4) history-20261219-timeline.png — 12월 19일 4대 사건
# ══════════════════════════════════════════════════════════
def make_history_timeline():
    W, H = 1080, 540
    img = new_paper(W, H)
    d = ImageDraw.Draw(img)

    text_center(d, W / 2, 26, "12월 19일, 오늘의 역사", font(F_BLACK, 56), INK)
    text_center(d, W / 2, 98, "같은 날에 겹친 네 사건 — 1932 → 1972 → 1984 → 2002", font(F_B, 27), INK_SOFT)

    y_line = 250
    d.line([(60, y_line), (W - 60, y_line)], fill="#dcc8a4", width=8)
    d.polygon([(W - 44, y_line), (W - 72, y_line - 14), (W - 72, y_line + 14)], fill="#dcc8a4")

    nodes = [
        dict(x=155, year="1932", color=CORAL, tag="대한민국", l1="윤봉길 의사", l2="가나자와에서 순국"),
        dict(x=412, year="1972", color=SAGE, tag="인류·과학", l1="아폴로 17호", l2="달에서 돌아오다"),
        dict(x=668, year="1984", color=AMBER, tag="세계", l1="중영 공동선언", l2="홍콩 반환에 서명"),
        dict(x=925, year="2002", color=TERRA, tag="대한민국", l1="제16대 대선", l2="노무현 후보 당선"),
    ]
    f_year = font(F_BLACK, 44)
    f_l1 = font(F_XB, 28)
    f_l2 = font(F_B, 24)
    f_tag = font(F_B, 21)
    for n in nodes:
        cx = n["x"]
        d.ellipse([cx - 70, y_line - 70, cx + 70, y_line + 70], fill=n["color"])
        d.ellipse([cx - 60, y_line - 60, cx + 60, y_line + 60], outline=WHITE, width=3)
        d.text((cx, y_line), n["year"], font=fit_font(d, n["year"], F_BLACK, 44, 108, 30), fill=WHITE, anchor="mm")
        d.text((cx, y_line + 92), n["l1"], font=f_l1, fill=INK, anchor="ma")
        d.text((cx, y_line + 130), n["l2"], font=f_l2, fill=INK_SOFT, anchor="ma")
        # 꼬리표
        tw = tlen(d, n["tag"], f_tag) + 26
        d.rounded_rectangle([cx - tw / 2, y_line + 170, cx + tw / 2, y_line + 204], radius=17, fill=WHITE,
                            outline=n["color"], width=2)
        d.text((cx, y_line + 187), n["tag"], font=f_tag, fill=n["color"], anchor="mm")

    d.text((W / 2, H - 30), "자세한 이야기는 아래 본문에서 차례로 읽어 보십시오",
           font=font(F_B, 24), fill=INK_FAINT, anchor="ma")

    img.save(os.path.join(OUT, "history-20261219-timeline.png"), optimize=True)
    print("  · history-20261219-timeline.png", img.size)


# ══════════════════════════════════════════════════════════
# 5) learn-20261219-candle.png — 고전 영어 명대사 촛불 삽화
# ══════════════════════════════════════════════════════════
def make_learn_candle():
    W, H = 1080, 460
    img = vgrad(W, H, "#151b36", "#2c2540")
    rnd = random.Random(7)
    d = ImageDraw.Draw(img)
    for _ in range(120):
        x, y = rnd.randrange(0, W), rnd.randrange(0, H - 120)
        r = rnd.choice([1, 1, 2, 2, 3])
        c = rnd.choice(["#cfd6ee", "#8f98bb", "#f5e6b8"])
        d.ellipse([x - r, y - r, x + r, y + r], fill=c)

    # 촛불 빛 번짐
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    fx, fy = 190, 196
    for r, a in [(330, 26), (230, 40), (150, 70), (90, 110)]:
        gd.ellipse([fx - r, fy - r, fx + r, fy + r], fill=(255, 190, 90, a))
    glow = glow.filter(ImageFilter.GaussianBlur(34))
    img = Image.alpha_composite(img.convert("RGBA"), glow)
    d = ImageDraw.Draw(img)

    # 촛대
    d.rounded_rectangle([150, 390, 230, 412], radius=10, fill="#6b5334")
    d.rounded_rectangle([166, 360, 214, 392], radius=8, fill="#8a6a3e")
    # 촛불 몸통
    d.rounded_rectangle([165, 230, 215, 368], radius=14, fill="#fff2cf")
    d.rounded_rectangle([175, 230, 186, 280], radius=8, fill="#fff9e6")
    # 심지
    d.line([(190, 230), (190, 214)], fill="#3a2b1a", width=4)
    # 불꽃
    d.ellipse([fx - 22, fy - 40, fx + 22, fy + 44], fill="#ffb347")
    d.ellipse([fx - 12, fy - 20, fx + 12, fy + 36], fill="#fff0a8")
    d.ellipse([fx - 5, fy + 2, fx + 5, fy + 30], fill="#ffffff")

    # 글
    x = 380
    d.text((x, 44), "오늘의 고전 영어 명대사", font=font(F_B, 28), fill="#f6c36a")
    f_en = font(F_B, 40)
    en = "“How far that little candle throws his beams!”"
    enl = wrap(d, en, f_en, W - x - 50)
    yy = lines_block(d, enl, f_en, x, 100, WHITE, 54)
    d.line([(x, yy + 10), (x + 120, yy + 10)], fill="#f6c36a", width=4)
    f_ko = font(F_R, 29)
    ko = "작은 촛불 하나가 얼마나 멀리까지 빛을 뻗치는가! 선한 일은 어두운 세상에서 이렇게 빛난다."
    lines_block(d, wrap(d, ko, f_ko, W - x - 50), f_ko, x, yy + 30, "#e8e3f4", 42)
    d.text((x, H - 62), "《베니스의 상인》 제5막 1장 — 밤에 집으로 돌아온 포샤의 말",
           font=font(F_B, 24), fill="#c5bdda")

    img.convert("RGB").save(os.path.join(OUT, "learn-20261219-candle.png"), optimize=True)
    print("  · learn-20261219-candle.png", img.size)


# ══════════════════════════════════════════════════════════
# 6) food-20261219-steps.png — 버섯 달걀죽 10분 조리 순서
# ══════════════════════════════════════════════════════════
def make_food_steps():
    W, H = 1080, 520
    img = new_paper(W, H)
    d = ImageDraw.Draw(img)

    d.text((40, 26), "버섯 달걀죽  10분 조리 순서", font=font(F_BLACK, 48), fill=INK)
    d.text((40, 96), "1인분 · 찬밥 한 공기면 됩니다 · 재료비 3천 원 안팎", font=font(F_B, 26), fill=INK_SOFT)

    # 오른쪽 위 그릇 그림
    bx, by = W - 110, 76
    d.ellipse([bx - 56, by - 6, bx + 56, by + 40], fill="#f2e4cf", outline="#c9a98a", width=3)
    d.ellipse([bx - 50, by, bx + 50, by + 28], fill="#e8c877")
    for dx in (-22, 6, 28):
        d.ellipse([bx + dx - 9, by + 6, bx + dx + 9, by + 22], fill="#a9763e")
    d.pieslice([bx - 56, by - 6, bx + 56, by + 96], 0, 180, fill="#ead7bd", outline="#c9a98a", width=3)
    for i, dx in enumerate((-30, 0, 30)):
        pts = []
        for k in range(10):
            yy = by - 16 - k * 4
            xx = bx + dx + math.sin(k * 1.2 + i) * 6
            pts.append((xx, yy))
        d.line(pts, fill="#b4a693", width=3)

    steps = [
        ("2분", "버섯·대파 썰기", "버섯은 밑동을 떼고 얇게, 대파는 송송"),
        ("1분", "버섯·찬밥 볶기", "참기름 1작은술에 센 불로 1분만"),
        ("5분", "물 500ml 끓이기", "끓어오르면 중불로 줄여 바닥을 긁으며"),
        ("1분", "달걀 천천히 붓기", "불을 줄인 뒤 풀어 둔 달걀을 둥글게"),
        ("1분", "간 맞추고 마무리", "국간장 1큰술 · 대파 · 참깨와 김가루"),
    ]
    n = 5
    gap = 16
    cw = (W - 80 - gap * (n - 1)) / n
    ch = 252
    x0, y0 = 40, 158
    colors = [CORAL, AMBER, SAGE, TERRA, SAGE_D]
    f_time = font(F_BLACK, 40)
    f_head = font(F_XB, 25)
    f_desc = font(F_R, 22)
    for i, (tm, head, desc) in enumerate(steps):
        x = x0 + i * (cw + gap)
        c = colors[i]
        card(d, [x, y0, x + cw, y0 + ch], fill=WHITE, outline=LINE, radius=20, width=2)
        # 위 띠
        d.rounded_rectangle([x + 16, y0 + 16, x + cw - 16, y0 + 76], radius=14, fill=c)
        d.text((x + cw / 2, y0 + 46), tm, font=f_time, fill=WHITE, anchor="mm")
        # 단계 이름
        hl = wrap(d, head, f_head, cw - 28)
        yy = lines_block(d, hl[:2], f_head, x + 8, y0 + 92, INK, 32, "center", cw - 16)
        # 설명
        dl = wrap(d, desc, f_desc, cw - 28)
        lines_block(d, dl[:4], f_desc, x + 10, yy + 8, INK_SOFT, 28, "center", cw - 20)
        # 단계 번호 작은 원
        d.ellipse([x - 10, y0 - 10, x + 30, y0 + 30], fill=WHITE, outline=c, width=3)
        d.text((x + 10, y0 + 10), str(i + 1), font=font(F_BLACK, 22), fill=c, anchor="mm")

    # 아래 안내
    fy = y0 + ch + 22
    d.rounded_rectangle([40, fy, W - 40, fy + 54], radius=16, fill=CORAL_SOFT)
    d.text((W / 2, fy + 27), "불 앞을 비우지 마시고 휴대폰 타이머를 5분에 맞춰 두십시오.",
           font=font(F_B, 26), fill=CORAL_D, anchor="mm")

    img.save(os.path.join(OUT, "food-20261219-steps.png"), optimize=True)
    print("  · food-20261219-steps.png", img.size)


# ══════════════════════════════════════════════════════════
# 7) gratitude-20261219-guide.png — 세 줄 감사 일기 안내
# ══════════════════════════════════════════════════════════
def make_gratitude_guide():
    W, H = 1080, 420
    img = new_paper(W, H, SAGE_SOFT)
    d = ImageDraw.Draw(img)

    text_center(d, W / 2, 28, "세 줄 미리 감사 일기, 이렇게 씁니다", font(F_BLACK, 46), SAGE_D)
    text_center(d, W / 2, 90, "하루가 시작되기 전에, 오늘 미리 감사한 일 세 가지를 적어 보십시오", font(F_B, 26), INK_SOFT)

    cards = [
        ("1", "아침에 먼저", "하루가 시작되기 전에, 미리 감사한 일을 떠올려 적습니다.", CORAL),
        ("2", "세 줄이면 충분", "첫째 줄·둘째 줄·셋째 줄에 감사한 일을 하나씩 — 짧아도 괜찮습니다.", SAGE),
        ("3", "말로 써도 됩니다", "‘말로 쓰기’ 단추를 누르고 이야기하면 휴대폰이 글로 받아 적습니다.", AMBER),
    ]
    cw, ch, gap = 320, 200, 20
    x0, y0 = 40, 148
    for i, (num, head, desc, col) in enumerate(cards):
        x = x0 + i * (cw + gap)
        card(d, [x, y0, x + cw, y0 + ch], fill=WHITE, outline=LINE, radius=22, width=2)
        d.ellipse([x + 20, y0 + 20, x + 72, y0 + 72], fill=col)
        d.text((x + 46, y0 + 46), num, font=font(F_BLACK, 30), fill=WHITE, anchor="mm")
        d.text((x + 86, y0 + 34), head, font=font(F_XB, 28), fill=INK)
        dl = wrap(d, desc, font(F_R, 23), cw - 40)
        lines_block(d, dl[:4], font(F_R, 23), x + 20, y0 + 92, INK_SOFT, 31)

    d.text((W / 2, H - 44), "적은 일기는 이 기기 안에만 남습니다 · 어디로도 보내지 않습니다",
           font=font(F_B, 24), fill=SAGE_D, anchor="ma")

    img.save(os.path.join(OUT, "gratitude-20261219-guide.png"), optimize=True)
    print("  · gratitude-20261219-guide.png", img.size)


# ══════════════════════════════════════════════════════════
# 8) slang-20261219-trends.png — 요즘 젊은이 세 가지 놀이
# ══════════════════════════════════════════════════════════
def make_slang_trends():
    W, H = 1080, 440
    img = new_paper(W, H)
    d = ImageDraw.Draw(img)

    text_center(d, W / 2, 28, "요즘 젊은이들은 이렇게 놀아요", font(F_BLACK, 46), INK)
    text_center(d, W / 2, 90, "손주와 대화를 여는 세 가지 열쇠", font(F_B, 26), INK_SOFT)

    cards = [
        ("1", "팝업스토어", "이번 주만, 오늘만 문을 여는 한정 매장. 줄 서서 들어가 사진을 찍습니다.", CORAL, CORAL_SOFT),
        ("2", "소모임", "걷기·독서·사진처럼 취미 하나로 동네 사람끼리 작게 모입니다.", SAGE, SAGE_SOFT),
        ("3", "크리스마스 마켓", "12월 도심의 트리와 불빛·성탄 장터. 추운 날엔 낮에 다녀오십시오.", AMBER, AMBER_SOFT),
    ]
    cw, ch, gap = 320, 216, 20
    x0, y0 = 40, 144
    for i, (num, head, desc, col, soft) in enumerate(cards):
        x = x0 + i * (cw + gap)
        card(d, [x, y0, x + cw, y0 + ch], fill=WHITE, outline=LINE, radius=22, width=2)
        d.rounded_rectangle([x, y0, x + cw, y0 + 76], radius=22, fill=soft)
        d.rectangle([x, y0 + 48, x + cw, y0 + 76], fill=soft)
        d.ellipse([x + 20, y0 + 16, x + 66, y0 + 62], fill=col)
        d.text((x + 43, y0 + 39), num, font=font(F_BLACK, 26), fill=WHITE, anchor="mm")
        d.text((x + 80, y0 + 22), head, font=fit_font(d, head, F_XB, 28, cw - 96), fill=col)
        dl = wrap(d, desc, font(F_R, 24), cw - 40)
        lines_block(d, dl[:4], font(F_R, 24), x + 20, y0 + 94, INK_SOFT, 32)

    d.rounded_rectangle([40, H - 62, W - 40, H - 14], radius=14, fill=CORAL_SOFT)
    d.text((W / 2, H - 38), "이렇게 말 걸어 보세요 — 본문의 예시 문장을 손주에게 한 번 써 보십시오.",
           font=font(F_B, 25), fill=CORAL_D, anchor="mm")

    img.save(os.path.join(OUT, "slang-20261219-trends.png"), optimize=True)
    print("  · slang-20261219-trends.png", img.size)


# ══════════════════════════════════════════════════════════
# 9) companion-20261219-winter.png — 겨울 화분 돌보기 3가지
# ══════════════════════════════════════════════════════════
def draw_plant(d, cx, cy):
    # 화분
    d.polygon([(cx - 40, cy + 20), (cx + 40, cy + 20), (cx + 30, cy + 78), (cx - 30, cy + 78)], fill="#cf8a5a")
    d.rectangle([cx - 46, cy + 12, cx + 46, cy + 26], fill="#b9764a")
    d.arc([cx - 30, cy + 62, cx + 30, cy + 92], 0, 180, fill="#a5643c", width=4)
    # 줄기
    d.line([(cx, cy + 14), (cx, cy - 46)], fill="#3f7159", width=5)
    # 잎 (타원을 돌려 그리기)
    def leaf(px, py, ang, rx, ry, col):
        pts = []
        for k in range(31):
            t = 2 * math.pi * k / 30
            ex, ey = rx * math.cos(t), ry * math.sin(t)
            a = math.radians(ang)
            pts.append((px + ex * math.cos(a) - ey * math.sin(a), py + ex * math.sin(a) + ey * math.cos(a)))
        d.polygon(pts, fill=col)
        d.line([(px - rx * .8 * math.cos(math.radians(ang)), py - rx * .8 * math.sin(math.radians(ang))),
                (px + rx * .8 * math.cos(math.radians(ang)), py + rx * .8 * math.sin(math.radians(ang)))],
               fill="#2f5b46", width=2)
    leaf(cx - 30, cy - 42, -25, 34, 16, "#4f8a6c")
    leaf(cx + 30, cy - 52, 25, 34, 16, "#3f7159")
    leaf(cx - 14, cy - 78, -55, 30, 14, "#6aa382")
    leaf(cx + 18, cy - 88, 60, 30, 14, "#4f8a6c")
    leaf(cx, cy - 96, -90, 30, 14, "#3f7159")


def make_companion_winter():
    W, H = 1080, 440
    img = new_paper(W, H, SAGE_SOFT)
    d = ImageDraw.Draw(img)

    d.text((40, 26), "겨울 화분, 토요일 반려식물 돌보기 3가지", font=font(F_BLACK, 44), fill=SAGE_D)
    d.text((40, 90), "물 주기만 조심하면 잘 겨냅니다", font=font(F_B, 25), fill=INK_SOFT)
    # 화분 그림 (오른쪽 위)
    draw_plant(d, W - 110, 78)

    cards = [
        ("1", "잎 끝이 마르면", "공기가 건조하다는 신호 — 난방기에서 1m 이상 떨어뜨리고 물그릇을 곁에", CORAL),
        ("2", "물은 흙을 찌르고", "흙을 2~3cm 찔러 바싹 말랐을 때만 흠뻑 · 하루 두었다 눅은 물로", SAGE),
        ("3", "볕은 짧게라도 꼭", "남향 창가에 두고 · 잎을 닦아 주면 볕을 더 잘 받습니다", AMBER),
    ]
    cw, ch, gap = 320, 200, 20
    x0, y0 = 40, 148
    for i, (num, head, desc, col) in enumerate(cards):
        x = x0 + i * (cw + gap)
        card(d, [x, y0, x + cw, y0 + ch], fill=WHITE, outline=LINE, radius=22, width=2)
        d.ellipse([x + 20, y0 + 20, x + 68, y0 + 68], fill=col)
        d.text((x + 44, y0 + 44), num, font=font(F_BLACK, 28), fill=WHITE, anchor="mm")
        d.text((x + 82, y0 + 32), head, font=font(F_XB, 27), fill=INK)
        dl = wrap(d, desc, font(F_R, 23), cw - 40)
        lines_block(d, dl[:4], font(F_R, 23), x + 20, y0 + 90, INK_SOFT, 31)

    d.text((W / 2, H - 42), "식물마다 다를 수 있으니 잎 상태를 보며 조절하십시오",
           font=font(F_B, 23), fill=SAGE_D, anchor="ma")

    img.save(os.path.join(OUT, "companion-20261219-winter.png"), optimize=True)
    print("  · companion-20261219-winter.png", img.size)


# ══════════════════════════════════════════════════════════
# 10) listen-20261219-seosi.png — 윤동주 「서시」 삽화 카드
# ══════════════════════════════════════════════════════════
def make_listen_seosi():
    W, H = 1080, 520
    img = vgrad(W, H, "#101a33", "#27305a")
    rnd = random.Random(1219)
    d = ImageDraw.Draw(img)
    # 별
    for _ in range(230):
        x, y = rnd.randrange(0, W), rnd.randrange(0, H - 150)
        r = rnd.choice([1, 1, 1, 2, 2, 3])
        c = rnd.choice(["#ffffff", "#d7e2ff", "#fff2c4", "#9fb4e8"])
        d.ellipse([x - r, y - r, x + r, y + r], fill=c)
    # 흐르는 바람결(별이 바람에 스치운다)
    for i, (yy, x0, ln) in enumerate([(120, 620, 360), (190, 700, 300), (260, 560, 420)]):
        pts = []
        for k in range(60):
            xx = x0 + ln * k / 59
            pts.append((xx, yy + math.sin(k / 6.0 + i) * 14))
        d.line(pts, fill="#6f7fb0", width=2)

    # 달
    d.ellipse([870, 50, 990, 170], fill="#f6e8bd")
    d.ellipse([900, 42, 1020, 162], fill="#12203d")

    # 언덕 실루엣
    hill = [(0, H)]
    for x in range(0, W + 1, 20):
        y = H - 110 - 40 * math.sin(x / 170.0) - 18 * math.sin(x / 60.0 + 1)
        hill.append((x, y))
    hill.append((W, H))
    d.polygon(hill, fill="#0c1326")

    # 글
    x = 80
    d.text((x, 54), "오늘의 시", font=font(F_B, 28), fill="#f6c36a")
    d.text((x, 92), "서시", font=font(F_BLACK, 88), fill=WHITE)
    d.text((x + 230, 150), "윤동주", font=font(F_B, 34), fill="#cbd6f2")
    verse = ["죽는 날까지 하늘을 우러러", "한 점 부끄럼이 없기를 …", "오늘 밤에도 별이 바람에 스치운다."]
    yy = 230
    f_v = font(F_R, 38)
    for i, ln in enumerate(verse):
        col = "#ffffff" if i < 2 else "#cbd6f2"
        d.text((x, yy), ln, font=f_v, fill=col)
        yy += 58
    d.line([(x, 410), (x + 120, 410)], fill="#f6c36a", width=4)
    d.text((x, 426), "약 30초 낭독 · 아래 단추를 눌러 소리로 들어 보세요", font=font(F_B, 24), fill="#cbd6f2")

    img.save(os.path.join(OUT, "listen-20261219-seosi.png"), optimize=True)
    print("  · listen-20261219-seosi.png", img.size)


# ══════════════════════════════════════════════════════════
# 11) kculture-20261219-overview.png — K-컬처 네 가지 이야기
# ══════════════════════════════════════════════════════════
def make_kculture_overview():
    W, H = 1080, 390
    img = new_paper(W, H)
    d = ImageDraw.Draw(img)

    text_center(d, W / 2, 24, "K-컬처 & K-힐링, 네 가지 이야기", font(F_BLACK, 46), INK)
    text_center(d, W / 2, 86, "아래 탭을 눌러 골라 보세요 · 다섯 개 국어로 읽을 수 있습니다", font(F_B, 25), INK_SOFT)

    cards = [
        ("1", "왜 지금 한국인가", "K-의료·한의학 · 65세 이상 외래 정액제", CORAL, CORAL_SOFT),
        ("2", "건강·피부", "일상 속 건강 관리 · 피부와 생활 습관", SAGE, SAGE_SOFT),
        ("3", "힐링 코스", "서울 밖 온천·한옥·전통시장 나들이", AMBER, AMBER_SOFT),
        ("4", "문의 창구", "0원 글로벌 문의 — 정보 안내", TERRA, TERRA_SOFT),
    ]
    cw, ch, gap = 232, 176, 16
    x0, y0 = 40, 140
    for i, (num, head, desc, col, soft) in enumerate(cards):
        x = x0 + i * (cw + gap)
        card(d, [x, y0, x + cw, y0 + ch], fill=WHITE, outline=LINE, radius=20, width=2)
        d.rounded_rectangle([x, y0, x + cw, y0 + 12], radius=6, fill=col)
        d.rectangle([x, y0 + 6, x + cw, y0 + 12], fill=col)
        d.ellipse([x + 18, y0 + 26, x + 60, y0 + 68], fill=soft, outline=col, width=2)
        d.text((x + 39, y0 + 47), num, font=font(F_BLACK, 24), fill=col, anchor="mm")
        d.text((x + 72, y0 + 34), head, font=fit_font(d, head, F_XB, 25, cw - 86), fill=INK)
        dl = wrap(d, desc, font(F_R, 21), cw - 32)
        lines_block(d, dl[:3], font(F_R, 21), x + 16, y0 + 88, INK_SOFT, 29)

    d.text((W / 2, H - 50), "진료 예약을 대행하지 않습니다 · 시설 요금과 운영시간은 공개된 값만 안내합니다",
           font=font(F_R, 21), fill=INK_FAINT, anchor="ma")

    img.save(os.path.join(OUT, "kculture-20261219-overview.png"), optimize=True)
    print("  · kculture-20261219-overview.png", img.size)


# ══════════════════════════════════════════════════════════
# 12) 역사 사진 복사·다듬기 (퍼블릭 도메인 · 위키미디어 공용 / NASA)
# ══════════════════════════════════════════════════════════
def copy_history_photos(src_dir):
    from PIL import Image as _Image
    # 윤봉길 의사 초상 (원본 479×686)
    yun_src = os.path.join(src_dir, "yun_portrait.jpg")
    if os.path.exists(yun_src):
        im = _Image.open(yun_src).convert("RGB")
        im.save(os.path.join(OUT, "history-20261219-yun.jpg"), quality=90, optimize=True)
        print("  · history-20261219-yun.jpg", im.size)
    # 아폴로 17호 '블루 마블' — 800px 정사각형
    ap_src = os.path.join(src_dir, "blue_marble.jpg")
    if os.path.exists(ap_src):
        im = _Image.open(ap_src).convert("RGB")
        im = im.resize((800, 800), _Image.LANCZOS)
        im.save(os.path.join(OUT, "history-20261219-apollo.jpg"), quality=86, optimize=True)
        print("  · history-20261219-apollo.jpg", im.size)


def main():
    make_news_summary()
    make_news_market()
    make_news_warm()
    make_history_timeline()
    make_learn_candle()
    make_food_steps()
    make_gratitude_guide()
    make_slang_trends()
    make_companion_winter()
    make_listen_seosi()
    make_kculture_overview()
    copy_history_photos("/workspace/tmp/ep_20261219")
    print("완료 — images/ 에 저장했습니다.")


if __name__ == "__main__":
    main()
