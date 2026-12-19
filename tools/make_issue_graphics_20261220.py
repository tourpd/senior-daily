#!/usr/bin/env python3
"""2026-12-20(제4호) 에브리데이 포스트 — 전 코너 삽화·도표·인포그래픽을 만듭니다.

  만드는 파일 (모두 images/ 안에 저장)
    news-20261220-summary.png     12월 20일 챙길 것 네 가지 (D-2 유기농업자재·D-4 노인일자리·D-11 에너지바우처·한파 동파 대비)
    news-20261220-market.png      양평 용문천년시장 5·10일장 1일 나들이 코스
    news-20261220-warm.png        오늘의 따뜻한 소식 세 가지 (대전 연탄나눔·동대문 동전 봉투·롯데마트 끝전기부)
    history-20261220-timeline.png 12월 20일 4대 사건 타임라인 (1940·1950·1990·1999)
    history-20261220-anthem.png   1940 대한민국 임시정부, 안익태 '한국 애국가' 사용 허가 (삽화)
    history-20261220-kiddiecar.png 1950 유모차 공수작전 (삽화)
    history-20261220-web.png      1990 세계 첫 웹사이트 공개 (삽화)
    history-20261220-macau.png    1999 마카오 반환 (삽화)
    learn-20261220-shelley.png    오늘의 고전 영어 명대사 — 겨울과 봄 (삽화)
    food-20261220-steps.png       굴 두부국 10분 조리 순서
    gratitude-20261220-guide.png  세 줄 미리 감사 일기 — 이렇게 씁니다 (일요일판)
    slang-20261220-trends.png     요즘 젊은이들은 이렇게 놀아요 (원데이 클래스·등산·전시회)
    companion-20261220-winter.png 겨울 화분, 일요일 돌보기 3가지

  글꼴: 나눔고딕(Regular/Bold/ExtraBold) · 검은고딕(BlackHanSans)
  사용: python3 tools/make_issue_graphics_20261220.py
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
def new_paper(w, h, bg=CREAM2, seed=20261220):
    img = Image.new("RGB", (w, h), bg)
    d = ImageDraw.Draw(img)
    rnd = random.Random(seed)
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
    글 안에 \\n 을 넣으면 그 자리에서 꼭 줄을 바꿉니다."""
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


def star(d, cx, cy, r, fill):
    pts = []
    for k in range(10):
        ang = math.radians(-90 + k * 36)
        rr = r if k % 2 == 0 else r * 0.42
        pts.append((cx + rr * math.cos(ang), cy + rr * math.sin(ang)))
    d.polygon(pts, fill=fill)


# ══════════════════════════════════════════════════════════
# 1) news-20261220-summary.png — 12월 20일 챙길 것 네 가지
# ══════════════════════════════════════════════════════════
def make_news_summary():
    W, H = 1080, 1060
    img = new_paper(W, H)
    d = ImageDraw.Draw(img)

    f_kick = font(F_B, 25)
    f_title = font(F_BLACK, 62)
    f_sub = font(F_B, 29)
    text_center(d, W / 2, 34, "에브리데이 포스트 · 오늘의 소식", f_kick, CORAL_D)
    text_center(d, W / 2, 70, "12월 20일 챙길 것 한눈에", f_title, INK)
    text_center(d, W / 2, 148, "12월 20일(일) 기준 · 마감이 가까운 순서입니다", f_sub, INK_SOFT)
    d.line([(40, 200), (W - 40, 200)], fill=LINE, width=2)

    cx0, cy0 = 40, 216
    cw, ch, gap = 488, 336, 24

    items = [
        dict(num="1", accent=CORAL, soft=CORAL_SOFT,
             when="12월 22일(화)까지",
             title="2027년 유기농업자재 지원 (익산)",
             big="자부담 50% 정도",
             sub="녹비작물 종자·유기농업자재 구입비,\n토양검정·시비처방 컨설팅",
             dial="문의 익산시 063-859-5751"),
        dict(num="2", accent=AMBER, soft=AMBER_SOFT,
             when="12월 24일(목)까지",
             title="2027년 노인일자리",
             big="130만 개",
             sub="월 29만~77만 원 · 점수 순 선발\n주민등록등본·통장 사본을 챙겨 가세요",
             dial="문의 1544-3388"),
        dict(num="3", accent=SAGE, soft=SAGE_SOFT,
             when="12월 31일(목)까지",
             title="에너지바우처 신청",
             big="최대 70만 1,300원",
             sub="1인 29만 5,200원부터\n1961년 이전 출생 · 12월 말 접수 중단",
             dial="문의 1600-3190"),
        dict(num="4", accent=TERRA, soft=TERRA_SOFT,
             when="오늘부터 바로",
             title="한파 · 수도 동파 대비",
             big="계량기함 보온",
             sub="영하 10도 이하 이틀이면 물 조금 흘리기\n얼면 미지근한 물·헤어드라이어로 서서히",
             dial="동파 신고 120 (서울) · 지자체 상수도"),
    ]

    for i, it in enumerate(items):
        col, row = i % 2, i // 2
        x = cx0 + col * (cw + gap)
        y = cy0 + row * (ch + gap)
        card(d, [x, y, x + cw, y + ch], fill=WHITE, outline=LINE, radius=24, width=2)
        d.ellipse([x + 22, y + 20, x + 70, y + 68], fill=it["soft"], outline=it["accent"], width=2)
        d.text((x + 46, y + 44), it["num"], font=font(F_BLACK, 26), fill=it["accent"], anchor="mm")
        f_when = fit_font(d, it["when"], F_B, 26, cw - 130)
        pill(d, x + 82, y + 23, it["when"], f_when, it["accent"], WHITE, padx=14, pady=6)
        d.text((x + 24, y + 82), it["title"], font=fit_font(d, it["title"], F_XB, 34, cw - 48), fill=INK)
        f_big = fit_font(d, it["big"], F_BLACK, 52, cw - 48, 34)
        d.text((x + 22, y + 130), it["big"], font=f_big, fill=it["accent"])
        f_s = font(F_R, 26)
        sl = wrap(d, it["sub"], f_s, cw - 48)
        lines_block(d, sl[:2], f_s, x + 24, y + 196, INK_SOFT, 35)
        f_dial = fit_font(d, it["dial"], F_XB, 27, cw - 100)
        dw = tlen(d, it["dial"], f_dial)
        d.rounded_rectangle([x + 22, y + 272, x + 22 + dw + 36, y + 318], radius=12, fill=it["soft"])
        d.text((x + 40, y + 295), it["dial"], font=f_dial, fill=it["accent"], anchor="lm")

    fy = cy0 + 2 * ch + gap + 24
    d.rounded_rectangle([40, fy, W - 40, fy + 74], radius=20, fill=SAGE_SOFT)
    foot = "신청은 가까운 읍·면·동 행정복지센터 · 복지로(bokjiro.go.kr)"
    f_foot = fit_font(d, foot, F_B, 30, W - 120)
    d.text((W / 2, fy + 37), foot, font=f_foot, fill=SAGE_D, anchor="mm")
    f_note = font(F_R, 21)
    d.text((W / 2, fy + 92), "※ 일정과 자격은 지자체·사업마다 다를 수 있으니 신청 전에 전화로 확인하십시오.",
           font=f_note, fill=INK_FAINT, anchor="ma")

    H2 = fy + 130
    img = img.crop((0, 0, W, H2))
    img.save(os.path.join(OUT, "news-20261220-summary.png"), optimize=True)
    print("  · news-20261220-summary.png", img.size)


# ══════════════════════════════════════════════════════════
# 2) news-20261220-market.png — 양평 용문천년시장 5·10일장 코스
# ══════════════════════════════════════════════════════════
def draw_awning(d, x, y, w, colors=(CORAL, "#fff6e6")):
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

    draw_awning(d, 60, 24, 250)
    d.rectangle([72, 106, 298, 116], fill=SAGE_D)

    d.text((340, 22), "양평 용문천년시장", font=font(F_BLACK, 52), fill=SAGE_D)
    d.text((340, 88), "일요일 1일 나들이 코스 · 오늘은 5·10일장이 서는 날", font=font(F_B, 27), fill=INK_SOFT)

    chips = ["5·10일장 (20일 장날)", "용문역 1번 출구 앞", "상설 153점포 · 장날 500여 상점", "문의 0507-1310-6172"]
    f_chip = font(F_B, 21)
    x = 40
    y = 142
    for c in chips:
        tw = tlen(d, c, f_chip) + 28
        d.rounded_rectangle([x, y, x + tw, y + 36], radius=18, fill=SAGE_SOFT, outline="#cfe0d3")
        d.text((x + 14, y + 18), c, font=f_chip, fill=SAGE_D, anchor="lm")
        x += tw + 10

    d.line([(40, 196), (W - 40, 196)], fill=LINE, width=2)

    steps = [
        ("10:00", "용문역 도착", "경의중앙선 1번 출구 코앞"),
        ("10:20", "오일장 구경", "산나물·버섯·과일·장터 먹거리"),
        ("11:30", "버섯국밥 점심", "상생형 공유마켓 거리 · 능이버섯국밥"),
        ("13:00", "천년카페·장보기", "아메리카노 2,500원 · 용문산 농산물"),
        ("14:00", "용문산 은행나무", "버스 15분 + 도보 20분 · 차로 14분"),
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

    d.rounded_rectangle([40, H - 66, W - 40, H - 16], radius=16, fill=CORAL_SOFT)
    go = "오늘 일산 아침 영하 6도(체감 영하 8도) → 낮 3도 · 해 지기 전(17:17)에 돌아오십시오."
    f_go = fit_font(d, go, F_B, 26, W - 110)
    d.text((W / 2, H - 41), go, font=f_go, fill=CORAL_D, anchor="mm")

    img.save(os.path.join(OUT, "news-20261220-market.png"), optimize=True)
    print("  · news-20261220-market.png", img.size)


# ══════════════════════════════════════════════════════════
# 3) news-20261220-warm.png — 오늘의 따뜻한 소식 세 가지
# ══════════════════════════════════════════════════════════
def draw_coal(d, cx, cy, r):
    # 연탄 한 장
    w, h = r * 1.5, r * 1.25
    x0, y0 = cx - w / 2, cy - h / 2
    d.rounded_rectangle([x0, y0 + h * 0.16, x0 + w, y0 + h], radius=10, fill="#5b5148")
    d.ellipse([x0, y0, x0 + w, y0 + h * 0.32], fill="#776b60")
    for i in range(3):
        for j in range(2):
            hx = x0 + w * (0.28 + i * 0.22)
            hy = y0 + h * (0.34 + j * 0.36)
            d.ellipse([hx - 6, hy - 6, hx + 6, hy + 6], fill="#2e2822")
    # 작은 불꽃
    d.ellipse([cx - 9, y0 - 20, cx + 9, y0 + 6], fill="#e0563c")
    d.ellipse([cx - 4, y0 - 9, cx + 4, y0 + 5], fill="#f6c36a")


def draw_coinbag(d, cx, cy, r):
    # 봉투에 담긴 동전
    d.polygon([(cx - r * .9, cy - r * .25), (cx + r * .9, cy - r * .25), (cx + r * .72, cy + r * .75), (cx - r * .72, cy + r * .75)],
              fill="#fff3e2", outline=CORAL, width=4)
    d.line([(cx - r * .55, cy + r * .02), (cx + r * .55, cy + r * .02)], fill=CORAL, width=4)
    for dx, cc in [(-r * .35, "#f2c14e"), (0, "#e8b04a"), (r * .35, "#f2c14e")]:
        d.ellipse([cx + dx - r * .2, cy + r * .18, cx + dx + r * .2, cy + r * .18 + r * .4], fill=cc, outline="#b8862b", width=3)
    # 동그란 테두리 위 손
    d.arc([cx - r * .95, cy - r * .55, cx + r * .95, cy + r * .95], 200, 340, fill=CORAL, width=4)


def draw_blanket(d, cx, cy, r):
    # 접은 이불과 난방키트 상자
    d.rounded_rectangle([cx - r * .85, cy - r * .2, cx + r * .85, cy + r * .7], radius=12, fill="#e7b98c", outline="#b9764a", width=3)
    for k in range(3):
        yy = cy - r * .05 + k * r * .22
        d.line([(cx - r * .7, yy), (cx + r * .7, yy)], fill="#c98b5b", width=3)
    d.arc([cx - r * .35, cy - r * .78, cx + r * .35, cy - r * .1], 180, 360, fill=CORAL_D, width=5)
    d.line([(cx, cy - r * .18), (cx, cy - r * .52)], fill=CORAL_D, width=5)


def make_news_warm():
    W, H = 1080, 430
    img = new_paper(W, H, CORAL_SOFT)
    d = ImageDraw.Draw(img)

    text_center(d, W / 2, 30, "오늘의 따뜻한 소식 세 가지", font(F_BLACK, 46), CORAL_D)
    text_center(d, W / 2, 90, "한파가 이어지는 아침, 이웃의 겨울을 먼저 챙기는 손길들", font(F_B, 26), INK_SOFT)
    d.line([(40, 134), (W - 40, 134)], fill="#f0cdbd", width=2)

    cw, ch, gap = 320, 232, 20
    x0, y0 = 40, 154
    cards = [
        dict(icon="coal", color=CORAL, soft="#fff4ef",
             head="대전 연탄나눔",
             big="연탄 1,200장",
             sub="한마음포럼 봉사단 20여 명 · 소방 헌혈동호회 ‘나누리’ 30주년"),
        dict(icon="coin", color=SAGE, soft="#f2f8f3",
             head="이름 없이 두고 간 정성",
             big="5년 200만 원",
             sub="동대문 80대 주민 동전 봉투 2만 원 · 수급자 부부 5년째 성금"),
        dict(icon="blanket", color=AMBER, soft="#fff8e8",
             head="16년째 끝전기부",
             big="250가구 난방",
             sub="롯데마트 임직원 1,000원 미만 자투리 급여 · 문풍지·이불·도시락"),
    ]
    for i, c in enumerate(cards):
        x = x0 + i * (cw + gap)
        card(d, [x, y0, x + cw, y0 + ch], fill=WHITE, outline=LINE, radius=22, width=2)
        cx, cy = x + 64, y0 + 62
        d.ellipse([cx - 44, cy - 44, cx + 44, cy + 44], fill=c["soft"], outline=c["color"], width=2)
        if c["icon"] == "coal":
            draw_coal(d, cx, cy + 2, 33)
        elif c["icon"] == "coin":
            draw_coinbag(d, cx, cy + 2, 32)
        else:
            draw_blanket(d, cx, cy + 2, 32)
        d.text((x + 120, y0 + 30), c["head"], font=fit_font(d, c["head"], F_B, 24, cw - 136), fill=c["color"])
        d.text((x + 120, y0 + 62), c["big"], font=fit_font(d, c["big"], F_BLACK, 34, cw - 136), fill=INK)
        sl = wrap(d, c["sub"], font(F_R, 22), cw - 36)
        lines_block(d, sl[:3], font(F_R, 22), x + 20, y0 + 128, INK_SOFT, 30)

    d.text((W / 2, H - 30), "출처 — 연합뉴스 · 중앙일보 · 뉴시스 (2026. 12. 18.~20.)",
           font=font(F_R, 20), fill=INK_FAINT, anchor="ma")

    img.save(os.path.join(OUT, "news-20261220-warm.png"), optimize=True)
    print("  · news-20261220-warm.png", img.size)


# ══════════════════════════════════════════════════════════
# 4) history-20261220-timeline.png — 12월 20일 4대 사건
# ══════════════════════════════════════════════════════════
def make_history_timeline():
    W, H = 1080, 540
    img = new_paper(W, H)
    d = ImageDraw.Draw(img)

    text_center(d, W / 2, 26, "12월 20일, 오늘의 역사", font(F_BLACK, 56), INK)
    text_center(d, W / 2, 98, "같은 날에 겹친 네 사건 — 1940 → 1950 → 1990 → 1999", font(F_B, 27), INK_SOFT)

    y_line = 250
    d.line([(60, y_line), (W - 60, y_line)], fill="#dcc8a4", width=8)
    d.polygon([(W - 44, y_line), (W - 72, y_line - 14), (W - 72, y_line + 14)], fill="#dcc8a4")

    nodes = [
        dict(x=155, year="1940", color=CORAL, tag="대한민국", l1="임시정부, 애국가", l2="안익태 곡 사용 허가"),
        dict(x=412, year="1950", color=SAGE, tag="대한민국", l1="유모차 공수작전", l2="고아 1,000여 명 제주로"),
        dict(x=668, year="1990", color=AMBER, tag="인류·과학", l1="세계 첫 웹사이트", l2="팀 버너스리 · CERN"),
        dict(x=925, year="1999", color=TERRA, tag="세계", l1="마카오 반환", l2="442년 통치 끝, 중국으로"),
    ]
    f_l1 = font(F_XB, 27)
    f_l2 = font(F_B, 22)
    f_tag = font(F_B, 21)
    for n in nodes:
        cx = n["x"]
        d.ellipse([cx - 70, y_line - 70, cx + 70, y_line + 70], fill=n["color"])
        d.ellipse([cx - 60, y_line - 60, cx + 60, y_line + 60], outline=WHITE, width=3)
        d.text((cx, y_line), n["year"], font=fit_font(d, n["year"], F_BLACK, 44, 108, 30), fill=WHITE, anchor="mm")
        d.text((cx, y_line + 92), n["l1"], font=fit_font(d, n["l1"], F_XB, 27, 230), fill=INK, anchor="ma")
        d.text((cx, y_line + 130), n["l2"], font=fit_font(d, n["l2"], F_B, 22, 230), fill=INK_SOFT, anchor="ma")
        tw = tlen(d, n["tag"], f_tag) + 26
        d.rounded_rectangle([cx - tw / 2, y_line + 170, cx + tw / 2, y_line + 204], radius=17, fill=WHITE,
                            outline=n["color"], width=2)
        d.text((cx, y_line + 187), n["tag"], font=f_tag, fill=n["color"], anchor="mm")

    d.text((W / 2, H - 30), "자세한 이야기는 아래 본문에서 차례로 읽어 보십시오",
           font=font(F_B, 24), fill=INK_FAINT, anchor="ma")

    img.save(os.path.join(OUT, "history-20261220-timeline.png"), optimize=True)
    print("  · history-20261220-timeline.png", img.size)


# ══════════════════════════════════════════════════════════
# 5) 역사 삽화 4장 (600×360)
# ══════════════════════════════════════════════════════════
def make_history_anthem():
    W, H = 600, 360
    img = new_paper(W, H, "#fdf3e3")
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([8, 8, W - 8, H - 8], radius=18, outline="#e3cfae", width=3)

    # 악보 (오른쪽)
    sx, sy, sw, sh = 250, 44, 300, 160
    d.rounded_rectangle([sx, sy, sx + sw, sy + sh], radius=12, fill=WHITE, outline="#d9c7a6", width=3)
    d.text((sx + sw / 2, sy + 8), "한국 애국가", font=font(F_XB, 26), fill=CORAL_D, anchor="ma")
    for k in range(4):
        yy = sy + 60 + k * 26
        d.line([(sx + 24, yy), (sx + sw - 24, yy)], fill="#b9a586", width=2)
    # 음표 몇 개
    for i, (nx, ny) in enumerate([(80, 86), (112, 112), (150, 78), (186, 120), (222, 94), (258, 122)]):
        ex, ey = sx + nx, sy + ny
        d.ellipse([ex - 8, ey - 6, ex + 8, ey + 6], fill=INK)
        d.line([(ex + 7, ey), (ex + 7, ey - 26)], fill=INK, width=3)

    # 태극기 (왼쪽)
    fx, fy, fw, fh = 44, 70, 170, 113
    d.rectangle([fx, fy, fx + fw, fy + fh], fill=WHITE, outline="#c9b79b", width=2)
    cx, cy, r = fx + fw / 2, fy + fh / 2, 30
    d.pieslice([cx - r, cy - r, cx + r, cy + r], 0, 180, fill="#c7462c")
    d.pieslice([cx - r, cy - r, cx + r, cy + r], 180, 360, fill="#2f5b8f")
    d.ellipse([cx - r / 2, cy - r, cx + r / 2, cy + r], fill="#c7462c") if False else None
    # 작은 태극 형태
    d.pieslice([cx - r / 2, cy - r, cx + r / 2, cy + r], 90, 270, fill="#c7462c")
    d.pieslice([cx - r / 2, cy - r, cx + r / 2, cy + r], 270, 90, fill="#2f5b8f")
    # 네 모서리 건괘 (간단한 막대)
    for (ox, oy, horiz) in [(fx + 22, fy + 22, True), (fx + fw - 22, fy + 22, False),
                            (fx + 22, fy + fh - 22, False), (fx + fw - 22, fy + fh - 22, True)]:
        for k in range(3):
            if horiz:
                d.line([(ox - 14, oy - 8 + k * 7), (ox + 14, oy - 8 + k * 7)], fill=INK, width=4)
            else:
                d.line([(ox - 8 + k * 7, oy - 14), (ox - 8 + k * 7, oy + 14)], fill=INK, width=4)

    d.text((44, 26), "1940 · 12 · 20 국무회의", font=font(F_B, 24), fill=SAGE_D)
    d.text((44, 210), "안익태 작곡 「한국 애국가」", font=font(F_XB, 26), fill=INK)
    d.text((44, 246), "임시정부가 사용을 허가하다", font=font(F_R, 22), fill=INK_SOFT)
    d.text((44, 304), "『대한민국임시정부공보』 제69호(1941. 2. 1.)", font=font(F_R, 18), fill=INK_FAINT)
    img.save(os.path.join(OUT, "history-20261220-anthem.png"), optimize=True)
    print("  · history-20261220-anthem.png", img.size)


def make_history_kiddiecar():
    W, H = 600, 360
    img = vgrad(W, H, "#cfd9e6", "#f4e8d6")
    d = ImageDraw.Draw(img)
    rnd = random.Random(1950)
    for _ in range(160):
        x, y = rnd.randrange(W), rnd.randrange(H - 120)
        r = rnd.choice([1, 1, 2, 2, 3])
        d.ellipse([x - r, y - r, x + r, y + r], fill="#ffffff")

    # 수송기 C-54 (간단한 실루엣)
    px, py = 380, 172
    d.ellipse([px - 120, py - 20, px + 110, py + 22], fill="#5d6f88")
    d.polygon([(px - 120, py), (px - 168, py - 36), (px - 146, py), (px - 168, py + 32)], fill="#5d6f88")
    d.polygon([(px - 30, py - 12), (px + 20, py - 74), (px + 52, py - 70), (px + 22, py - 12)], fill="#4d5e76")
    d.polygon([(px - 30, py + 12), (px + 20, py + 74), (px + 52, py + 70), (px + 22, py + 12)], fill="#4d5e76")
    for wx in (px - 70, px + 30):
        d.ellipse([wx - 18, py - 34, wx + 18, py + 2], fill="#3f4d63")
        d.ellipse([wx - 18, py + 2, wx + 18, py + 38], fill="#3f4d63")
        d.ellipse([wx - 8, py - 22, wx + 8, py - 6], fill="#9fb0c6")
    d.ellipse([px + 86, py - 10, px + 112, py + 8], fill="#dbe6f2")

    # 눈 덮인 땅
    d.rectangle([0, H - 78, W, H], fill="#fffdf8")
    d.arc([-80, H - 120, 260, H - 40], 180, 360, fill="#ffffff", width=4)
    d.arc([280, H - 130, 680, H - 40], 190, 350, fill="#ffffff", width=4)

    # 아이들 손잡고 줄 서는 실루엣
    f = font(F_B, 20)
    hx = 70
    for i in range(7):
        h = 52 + (i % 2) * 8
        col = [CORAL_D, SAGE_D, AMBER, TERRA, CORAL_D, SAGE_D, AMBER][i]
        d.ellipse([hx - 9, H - 78 - h, hx + 9, H - 78 - h + 18], fill=col)
        d.rounded_rectangle([hx - 11, H - 78 - h + 18, hx + 11, H - 78], radius=8, fill=col)
        hx += 30

    d.text((36, 22), "1950년 12월 20일 유모차 공수작전", font=font(F_BLACK, 30), fill="#2f3f56")
    d.text((36, 68), "C-54 수송기 16대, 전쟁고아 1,000여 명을 제주로", font=font(F_B, 21), fill="#3f4d63")
    d.text((36, H - 48), "김포공항 → 제주 · 러셀 블레이즈델 미 공군 군목이 이끌다", font=font(F_R, 19), fill=INK_SOFT)
    img.save(os.path.join(OUT, "history-20261220-kiddiecar.png"), optimize=True)
    print("  · history-20261220-kiddiecar.png", img.size)


def make_history_web():
    W, H = 600, 360
    img = new_paper(W, H, "#f3efe4")
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([8, 8, W - 8, H - 8], radius=18, outline="#d9cfb8", width=3)

    # 옛 컴퓨터 모니터
    mx, my, mw, mh = 130, 74, 340, 196
    d.rounded_rectangle([mx - 18, my - 18, mx + mw + 18, my + mh + 18], radius=16, fill="#d9d2c3", outline="#b3a88f", width=3)
    d.rounded_rectangle([mx, my, mx + mw, my + mh], radius=10, fill="#f8f4e8", outline="#8b8072", width=4)
    d.rectangle([mx + 14, my + 12, mx + mw - 14, my + 46], fill="#e8dfcc")
    d.text((mx + 26, my + 20), "WorldWideWeb — TheProject.html", font=fit_font(d, "WorldWideWeb — TheProject.html", F_B, 20, mw - 56), fill=INK)
    lines = [
        "The WorldWide Web (W3)",
        "is a wide-area hypermedia",
        "information retrieval initiative",
        "aiming to give universal access",
        "to a large universe of documents.",
        "http://info.cern.ch",
    ]
    yy = my + 56
    for i, ln in enumerate(lines):
        if i == 5:
            yy += 4
        d.text((mx + 26, yy), ln, font=font(F_B if i == 5 else F_R, 18), fill=CORAL_D if i == 5 else (INK if i == 0 else INK_SOFT))
        yy += 22

    # 아래 본체
    d.rectangle([mx + 40, my + mh + 18, mx + mw - 40, my + mh + 28], fill="#c5bda9")

    d.text((24, 16), "1990년 12월 20일", font=font(F_BLACK, 28), fill=SAGE_D)
    d.text((W - 24, 20), "CERN, 제네바", font=font(F_B, 20), fill=INK_SOFT, anchor="ra")
    d.text((W / 2, H - 32), "팀 버너스리, 세계 첫 웹사이트 info.cern.ch를 열다",
           font=fit_font(d, "팀 버너스리, 세계 첫 웹사이트 info.cern.ch를 열다", F_B, 20, W - 50), fill=INK, anchor="ma")
    img.save(os.path.join(OUT, "history-20261220-web.png"), optimize=True)
    print("  · history-20261220-web.png", img.size)


def make_history_macau():
    W, H = 600, 360
    img = new_paper(W, H, "#eef3ee")
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([8, 8, W - 8, H - 8], radius=18, outline="#cfe0d3", width=3)

    # 포르투갈 국기
    fx, fy, fw, fh = 60, 100, 200, 130
    d.rectangle([fx, fy, fx + fw * 0.4, fy + fh], fill="#2f6b4f")
    d.rectangle([fx + fw * 0.4, fy, fx + fw, fy + fh], fill="#c7462c")
    d.ellipse([fx + fw * 0.4 - 26, fy + fh / 2 - 26, fx + fw * 0.4 + 26, fy + fh / 2 + 26], fill="#f2c14e", outline="#b8862b", width=3)
    d.rectangle([fx, fy, fx + fw, fy + fh], outline="#c9b79b", width=2)

    # 중국 국기
    gx = 340
    d.rectangle([gx, fy, gx + fw, fy + fh], fill="#d53d2f")
    star(d, gx + 40, fy + 42, 24, "#f6d36b")
    for (sx, sy) in [(gx + 78, fy + 22), (gx + 92, fy + 42), (gx + 92, fy + 68), (gx + 78, fy + 88)]:
        star(d, sx, sy, 8, "#f6d36b")
    d.rectangle([gx, fy, gx + fw, fy + fh], outline="#c9b79b", width=2)

    # 화살표
    ax1, ax2, ay = fx + fw + 14, gx - 14, fy + fh / 2
    d.line([(ax1, ay), (ax2, ay)], fill=INK, width=5)
    d.polygon([(ax2 + 10, ay), (ax2 - 6, ay - 11), (ax2 - 6, ay + 11)], fill=INK)

    d.text((W / 2, 26), "1999년 12월 20일 마카오 반환", font=fit_font(d, "1999년 12월 20일 마카오 반환", F_BLACK, 34, W - 60), fill=SAGE_D, anchor="ma")
    d.text((fx + fw / 2, fy + fh + 14), "포르투갈 (1557~1999)", font=font(F_B, 20), fill=INK_SOFT, anchor="ma")
    d.text((gx + fw / 2, fy + fh + 14), "중화인민공화국", font=font(F_B, 20), fill=INK_SOFT, anchor="ma")
    d.text((W / 2, H - 64), "442년 만의 주권 이양 · 20일 0시, 50년간 ‘일국양제’",
           font=font(F_B, 21), fill=INK, anchor="ma")
    d.text((W / 2, H - 34), "홍콩에 이어 서구 아시아 식민 통치의 막이 내리다",
           font=font(F_R, 19), fill=INK_SOFT, anchor="ma")
    img.save(os.path.join(OUT, "history-20261220-macau.png"), optimize=True)
    print("  · history-20261220-macau.png", img.size)


# ══════════════════════════════════════════════════════════
# 6) learn-20261220-shelley.png — 겨울과 봄 명대사 삽화
# ══════════════════════════════════════════════════════════
def make_learn_shelley():
    W, H = 1080, 460
    img = vgrad(W, H, "#dce9f4", "#fbeee0")
    d = ImageDraw.Draw(img)

    # 겨울 해 (왼쪽 위)
    d.ellipse([60, 60, 190, 190], fill="#fff3c4")
    for k in range(12):
        ang = math.radians(k * 30)
        x1, y1 = 125 + math.cos(ang) * 78, 125 + math.sin(ang) * 78
        x2, y2 = 125 + math.cos(ang) * 100, 125 + math.sin(ang) * 100
        d.line([(x1, y1), (x2, y2)], fill="#f6d36b", width=5)

    # 눈 덮인 땅
    d.rectangle([0, H - 70, W, H], fill="#fffdf8")
    d.arc([-120, H - 150, 360, H - 40], 180, 360, fill="#e8eef5", width=4)
    d.arc([320, H - 160, 860, H - 40], 190, 350, fill="#e8eef5", width=4)

    # 앙상한 나무 (왼쪽 아래)
    def branch(x, y, ang, length, width, depth):
        if depth == 0:
            return
        x2 = x + length * math.cos(math.radians(ang))
        y2 = y + length * math.sin(math.radians(ang))
        d.line([(x, y), (x2, y2)], fill="#5b4636", width=width)
        branch(x2, y2, ang - 24, length * 0.72, max(2, width - 2), depth - 1)
        branch(x2, y2, ang + 24, length * 0.72, max(2, width - 2), depth - 1)

    branch(150, H - 70, -90, 88, 10, 5)

    # 작은 새싹 (가운데 아래)
    sx, sy = 560, H - 74
    d.line([(sx, sy), (sx, sy - 26)], fill="#3f7159", width=5)
    d.ellipse([sx - 22, sy - 40, sx, sy - 20], fill="#6aa382")
    d.ellipse([sx, sy - 40, sx + 22, sy - 20], fill="#4f8a6c")

    # 글
    x = 330
    d.text((x, 44), "오늘의 고전 영어 명대사", font=font(F_B, 28), fill=CORAL_D)
    f_en = font(F_B, 40)
    en = "“If Winter comes, can Spring be far behind?”"
    enl = wrap(d, en, f_en, W - x - 44)
    yy = lines_block(d, enl, f_en, x, 96, INK, 54)
    d.line([(x, yy + 8), (x + 120, yy + 8)], fill=AMBER, width=4)
    f_ko = font(F_R, 30)
    ko = "겨울이 오면 봄이 그리 멀리 있으랴."
    lines_block(d, wrap(d, ko, f_ko, W - x - 44), f_ko, x, yy + 26, INK_SOFT, 42)
    d.text((x, H - 60), "《서풍의 노래》(Ode to the West Wind, 1819) — 퍼시 비시 셸리",
           font=font(F_B, 24), fill=INK_SOFT)

    img.save(os.path.join(OUT, "learn-20261220-shelley.png"), optimize=True)
    print("  · learn-20261220-shelley.png", img.size)


# ══════════════════════════════════════════════════════════
# 7) food-20261220-steps.png — 굴 두부국 10분 조리 순서
# ══════════════════════════════════════════════════════════
def make_food_steps():
    W, H = 1080, 520
    img = new_paper(W, H)
    d = ImageDraw.Draw(img)

    d.text((40, 26), "굴 두부국  10분 조리 순서", font=font(F_BLACK, 48), fill=INK)
    d.text((40, 96), "1인분 · 굴 한 줌과 두부 반 모 · 재료비 5천 원 안팎", font=font(F_B, 26), fill=INK_SOFT)

    # 오른쪽 위 뚝배기 그림
    bx, by = W - 110, 76
    d.ellipse([bx - 56, by - 6, bx + 56, by + 40], fill="#3b2f26", outline="#241b14", width=3)
    d.ellipse([bx - 50, by, bx + 50, by + 28], fill="#d9a85c")
    for dx, col in [(-24, "#efe2c4"), (4, "#d8b579"), (28, "#efe2c4")]:
        d.rounded_rectangle([bx + dx - 10, by + 4, bx + dx + 10, by + 20], radius=3, fill=col)
    d.ellipse([bx - 18, by + 8, bx + 2, by + 20], fill="#8c7a66")
    d.pieslice([bx - 56, by - 6, bx + 56, by + 96], 0, 180, fill="#3b2f26", outline="#241b14", width=3)
    for i, dx in enumerate((-30, 0, 30)):
        pts = []
        for k in range(10):
            yy = by - 16 - k * 4
            xx = bx + dx + math.sin(k * 1.2 + i) * 6
            pts.append((xx, yy))
        d.line(pts, fill="#b4a693", width=3)

    steps = [
        ("2분", "굴 씻고 준비", "굴은 소금물에 흔들어 씻고 두부·무·대파 썰기"),
        ("1분", "무 볶기", "참기름 1작은술에 무를 센 불로 1분만"),
        ("5분", "물 붓고 끓이기", "물 500ml · 끓어오르면 두부 반 모를 넣어 중불"),
        ("1분", "굴 넣기", "약불에서 굴을 넣고 1분만 — 오래 끓이면 질겨집니다"),
        ("1분", "간·마무리", "국간장 1큰술 · 대파 · 후추 톡톡"),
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
        d.rounded_rectangle([x + 16, y0 + 16, x + cw - 16, y0 + 76], radius=14, fill=c)
        d.text((x + cw / 2, y0 + 46), tm, font=f_time, fill=WHITE, anchor="mm")
        hl = wrap(d, head, f_head, cw - 28)
        yy = lines_block(d, hl[:2], f_head, x + 8, y0 + 92, INK, 32, "center", cw - 16)
        dl = wrap(d, desc, f_desc, cw - 28)
        lines_block(d, dl[:4], f_desc, x + 10, yy + 8, INK_SOFT, 28, "center", cw - 20)
        d.ellipse([x - 10, y0 - 10, x + 30, y0 + 30], fill=WHITE, outline=c, width=3)
        d.text((x + 10, y0 + 10), str(i + 1), font=font(F_BLACK, 22), fill=c, anchor="mm")

    fy = y0 + ch + 22
    d.rounded_rectangle([40, fy, W - 40, fy + 54], radius=16, fill=CORAL_SOFT)
    d.text((W / 2, fy + 27), "굴은 마지막에 넣어 1분만 · 불 앞을 비우지 마시고 타이머를 맞춰 두십시오.",
           font=fit_font(d, "굴은 마지막에 넣어 1분만 · 불 앞을 비우지 마시고 타이머를 맞춰 두십시오.", F_B, 26, W - 100),
           fill=CORAL_D, anchor="mm")

    img.save(os.path.join(OUT, "food-20261220-steps.png"), optimize=True)
    print("  · food-20261220-steps.png", img.size)


# ══════════════════════════════════════════════════════════
# 8) gratitude-20261220-guide.png — 세 줄 감사 일기 안내 (일요일)
# ══════════════════════════════════════════════════════════
def make_gratitude_guide():
    W, H = 1080, 420
    img = new_paper(W, H, SAGE_SOFT)
    d = ImageDraw.Draw(img)

    text_center(d, W / 2, 28, "일요일 아침, 세 줄 미리 감사 일기", font(F_BLACK, 46), SAGE_D)
    text_center(d, W / 2, 90, "하루가 시작되기 전에, 오늘 미리 감사한 일 세 가지를 적어 보십시오", font(F_B, 26), INK_SOFT)

    cards = [
        ("1", "아침에 먼저", "일요일 아침, 하루가 본격적으로 움직이기 전에 미리 적습니다.", CORAL),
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

    img.save(os.path.join(OUT, "gratitude-20261220-guide.png"), optimize=True)
    print("  · gratitude-20261220-guide.png", img.size)


# ══════════════════════════════════════════════════════════
# 9) slang-20261220-trends.png — 요즘 젊은이 세 가지 놀이
# ══════════════════════════════════════════════════════════
def make_slang_trends():
    W, H = 1080, 440
    img = new_paper(W, H)
    d = ImageDraw.Draw(img)

    text_center(d, W / 2, 28, "요즘 젊은이들은 이렇게 놀아요", font(F_BLACK, 46), INK)
    text_center(d, W / 2, 90, "손주와 대화를 여는 세 가지 열쇠", font(F_B, 26), INK_SOFT)

    cards = [
        ("1", "원데이 클래스", "도자기·향초·가죽공예를 하루 만에 배워 봅니다. 공방에서 손으로 무언가 만들어 봅니다.", CORAL, CORAL_SOFT),
        ("2", "등산 ‘등린이’", "가벼운 산부터 오르는 젊은 초보 등산객. 등산복과 등산화를 챙겨 주말 아침에 출발합니다.", SAGE, SAGE_SOFT),
        ("3", "전시회 나들이", "미술관·전시회에 가서 사진을 찍고 굿즈를 삽니다. 실내라 겨울에도 인기입니다.", AMBER, AMBER_SOFT),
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

    img.save(os.path.join(OUT, "slang-20261220-trends.png"), optimize=True)
    print("  · slang-20261220-trends.png", img.size)


# ══════════════════════════════════════════════════════════
# 10) companion-20261220-winter.png — 겨울 화분, 일요일 돌보기 3가지
# ══════════════════════════════════════════════════════════
def draw_plant(d, cx, cy):
    d.polygon([(cx - 40, cy + 20), (cx + 40, cy + 20), (cx + 30, cy + 78), (cx - 30, cy + 78)], fill="#cf8a5a")
    d.rectangle([cx - 46, cy + 12, cx + 46, cy + 26], fill="#b9764a")
    d.arc([cx - 30, cy + 62, cx + 30, cy + 92], 0, 180, fill="#a5643c", width=4)
    d.line([(cx, cy + 14), (cx, cy - 46)], fill="#3f7159", width=5)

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

    d.text((40, 26), "겨울 화분, 일요일 반려식물 돌보기 3가지", font=font(F_BLACK, 44), fill=SAGE_D)
    d.text((40, 90), "해가 짧아진 겨울, 조금만 손봐 주면 잘 겨냅니다", font=font(F_B, 25), fill=INK_SOFT)
    draw_plant(d, W - 110, 112)

    cards = [
        ("1", "밤엔 창가에서 안으로", "차가운 창가에서 한 뼘 안쪽으로 옮겨 주면 냉기로 얼는 것을 막습니다.", CORAL),
        ("2", "일주일에 한 번 돌려 주기", "화분을 돌려 주면 잎과 줄기가 고루 볕을 받아 한쪽으로 기울지 않습니다.", SAGE),
        ("3", "비료·분갈이는 봄까지", "겨울에는 느리게 자라니 비료와 분갈이는 따뜻해질 때까지 쉬어 주십시오.", AMBER),
    ]
    cw, ch, gap = 320, 200, 20
    x0, y0 = 40, 148
    for i, (num, head, desc, col) in enumerate(cards):
        x = x0 + i * (cw + gap)
        card(d, [x, y0, x + cw, y0 + ch], fill=WHITE, outline=LINE, radius=22, width=2)
        d.ellipse([x + 20, y0 + 20, x + 68, y0 + 68], fill=col)
        d.text((x + 44, y0 + 44), num, font=font(F_BLACK, 28), fill=WHITE, anchor="mm")
        d.text((x + 82, y0 + 32), head, font=fit_font(d, head, F_XB, 27, cw - 96), fill=INK)
        dl = wrap(d, desc, font(F_R, 23), cw - 40)
        lines_block(d, dl[:4], font(F_R, 23), x + 20, y0 + 90, INK_SOFT, 31)

    d.text((W / 2, H - 42), "식물마다 다를 수 있으니 잎 상태를 보며 조절하십시오",
           font=font(F_B, 23), fill=SAGE_D, anchor="ma")

    img.save(os.path.join(OUT, "companion-20261220-winter.png"), optimize=True)
    print("  · companion-20261220-winter.png", img.size)


def main():
    make_news_summary()
    make_news_market()
    make_news_warm()
    make_history_timeline()
    make_history_anthem()
    make_history_kiddiecar()
    make_history_web()
    make_history_macau()
    make_learn_shelley()
    make_food_steps()
    make_gratitude_guide()
    make_slang_trends()
    make_companion_winter()
    print("완료 — images/ 에 저장했습니다.")


if __name__ == "__main__":
    main()
