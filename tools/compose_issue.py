#!/usr/bin/env python3
"""원고 한 장(drafts/<날짜>.json)으로 새 호의 코너 HTML·meta.json·도표를 모두 만듭니다.

       python3 tools/compose_issue.py 2026-12-26
       python3 tools/build_issue.py  2026-12-26

   날마다 쓰는 것은 원고 한 장뿐입니다. 운동·반려 코너는 요일별로 지난 호의 본문을 다시 쓰고,
   추억사진·코디·오목·놀이터는 바로 앞 호를 이어 씁니다.
   소리 파일은 만들지 않습니다(2026-12-25 대표 지시 — 무료 기계 음성 금지).
"""
import datetime, glob, html, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import issue_graphics

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONTENT = os.path.join(ROOT, "content")
WEEK = "월화수목금토일"

# 요일별 운동·반려 코너의 본문을 가져올 호
EXERCISE_SRC = dict(zip(WEEK, ("2026-12-21", "2026-12-22", "2026-12-23", "2026-12-24",
                               "2026-12-25", "2026-12-19", "2026-12-20")))
COMPANION_SRC = dict(zip(WEEK, ("2026-12-21", "2026-12-22", "2026-12-23", "2026-12-21",
                                "2026-12-22", "2026-12-19", "2026-12-20")))
COMPANION_NAME = dict(zip(WEEK, ("강아지", "고양이", "반려식물", "강아지", "고양이", "반려식물", "반려식물")))
# 그림 따라 그리기 — 이름: 본문을 가져올 호
DRAW_SRC = {"camellia": "2026-12-17", "snowman": "2026-12-21", "paljuk": "2026-12-22",
            "tree": "2026-12-23", "snow": "2026-12-24", "bell": "2026-12-25"}


def esc(s):
    return html.escape(str(s), quote=True)


def plain(s):
    return html.unescape(re.sub(r"<[^>]+>", "", str(s)))


def read(date, name):
    with open(os.path.join(CONTENT, date, name), encoding="utf-8") as f:
        return f.read()


def must_sub(pattern, repl, text, what, count=1):
    out, n = re.subn(pattern, lambda _m: repl, text, count=count, flags=re.S)
    if not n:
        raise SystemExit("  ! 틀에서 '%s' 자리를 찾지 못했습니다." % what)
    return out


class Issue:
    def __init__(self, date):
        self.date = date
        d = datetime.date.fromisoformat(date)
        self.day = d
        self.wd = WEEK[d.weekday()]
        self.md = "%d월 %d일" % (d.month, d.day)
        with open(os.path.join(ROOT, "drafts", date + ".json"), encoding="utf-8") as f:
            self.d = json.load(f)
        earlier = sorted(x for x in os.listdir(CONTENT) if re.fullmatch(r"\d{4}-\d\d-\d\d", x) and x < date)
        self.prev = earlier[-1]
        self.graphics = []
        self.files = {}

    # ── 도표 ──
    def fig(self, slug, corner, caption, alt, **g):
        path = "images/%s-%s.png" % (slug, self.date.replace("-", ""))
        self.graphics.append(dict(g, path=path))
        return ('<figure class="epfig" data-zoom="1" data-zoom-title="%s" data-zoom-alt="%s" '
                'data-zoom-meta="에브리데이 포스트 · %s · %s">\n'
                '  <img src="%s" alt="%s" width="1080" height="@@%s@@" loading="lazy">\n'
                '  <figcaption>%s — 그림을 누르면 크게 볼 수 있습니다.</figcaption>\n</figure>\n'
                % (esc(caption), esc(alt), corner, self.date, path, esc(alt), path, esc(caption)))

    # ── 코너 ──
    def gratitude(self):
        g = self.d["gratitude"]
        t = read(self.prev, "13-gratitude.html")
        t = must_sub(r'<p class="card-lead">.*?</p>', '<p class="card-lead">%s 하루가 시작되기 전에 '
                     '<b>오늘 미리 감사한 일 세 가지</b>를 적어 보십시오. 손으로 적어도 좋고, <b>말로 하면 글이 됩니다.</b> '
                     '세 줄이면 충분합니다.</p>' % g["greeting"], t, "감사일기 인사")
        fig = self.fig("gratitude", "감사일기", "세 줄 미리 감사 일기 쓰는 법",
                       "세 줄 미리 감사 일기 쓰는 법 — 1 아침에 먼저, 2 세 줄이면 충분, 3 말로 써도 됩니다",
                       kind="cards", badge="아침 습관", title="세 줄 미리 감사 일기 쓰는 법", color="#2E5E46",
                       sub="하루를 열기 전에 따뜻한 마음을 먼저 적습니다", items=[
                           {"title": "아침에 먼저", "lines": ["물 한 잔 마시고", "좋은 일을 떠올려요"]},
                           {"title": "세 줄이면 충분", "lines": ["큰 선물 말고", "작은 고마움 한 줄"]},
                           {"title": "말로 써도 됩니다", "lines": ["단추를 누르고 말하면", "글자로 적힙니다"]}])
        t = must_sub(r'<figure class="epfig".*?</figure>\n?', fig, t, "감사일기 그림")
        for i, line in enumerate(g["lines"], 1):
            t = must_sub(r'(?<=id="gratLine%d" rows="2" placeholder=")[^"]*' % i, esc(line), t, "감사 %d번째 줄" % i)
        lis = "\n".join("      <li>“%s”</li>" % esc(x) for x in g["lines"])
        t = must_sub(r'      <li>“.*”</li>(?=\n)', lis, t, "감사 보기")
        self.files["13-gratitude.html"] = t

    def news(self):
        n = self.d["news"]
        out = ['<p class="card-lead">%s</p>\n' % n["lead"]]
        cap = "%s 챙길 것 한눈에" % self.md
        out.append(self.fig("news-summary", "오늘의 소식", cap,
                            cap + " — " + " / ".join(s["title"] for s in n["summary"]),
                            kind="cards", cols=2, badge=self.stamp(), title="오늘 챙길 것 %s 가지" % "영한두세네"[len(n["summary"])],
                            sub=n["summary_sub"], items=n["summary"]))
        rows = "\n".join(
            '      <tr><th scope="row">%s</th><td data-label="언제까지">%s</td><td data-label="누가">%s</td>'
            '<td data-label="무엇을">%s</td><td data-label="신청·문의">%s</td></tr>' % tuple(r) for r in n["table"])
        out.append('<div class="btable-wrap">\n  <table class="btable">\n    <caption>한눈에 비교 — 오늘 챙길 혜택과 일정</caption>\n'
                   '    <thead><tr><th scope="col">할 일</th><th scope="col">언제까지</th><th scope="col">누가</th>'
                   '<th scope="col">무엇을</th><th scope="col">신청·문의</th></tr></thead>\n    <tbody>\n%s\n    </tbody>\n  </table>\n</div>\n' % rows)
        out.append('<ol class="newslist">')
        for it in n["items"]:
            out.append('  <li class="newsitem">\n    <p class="newsitem__when">%(when)s</p>\n    <p class="newsitem__title">%(title)s</p>\n'
                       '    <p class="newsitem__body">%(body)s</p>\n    <p class="newsitem__how"><b>이렇게 하세요</b> %(how)s</p>\n'
                       '    <p class="newsitem__src">출처 — %(src)s</p>\n  </li>' % it)
        out.append("</ol>\n")
        m = n["market"]
        out.append('<section class="market">\n  <h3 class="market__title">🏪 오늘의 전통시장 1일 나들이 — %s</h3>\n'
                   '  <p class="market__lead">%s</p>\n' % (m["title"], m["lead"]))
        out.append(self.fig("news-market", "전통시장 나들이", "%s 1일 나들이 코스" % plain(m["title"]),
                            "나들이 코스 — " + " → ".join(s["title"] for s in m["course"]), kind="cards",
                            badge=m["badge"], title=m["fig_title"], sub=m["fig_sub"], color="#C27A12", items=m["course"]))
        for it in m["items"]:
            out.append('  <div class="market__item">\n    <p class="market__head">%(head)s</p>\n    <p class="market__body">%(body)s</p>\n'
                       '    <p class="market__how">%(how)s</p>\n    <p class="market__src">출처 — %(src)s</p>\n  </div>' % it)
        out.append("</section>\n")
        w = n["warm"]
        out.append('<section class="warm">\n  <h3 class="warm__title">💝 오늘의 따뜻한 소식</h3>')
        out.append(self.fig("news-warm", "따뜻한 소식", plain(w["title"]), "따뜻한 소식 — " + " / ".join(x["short"] for x in w["items"]),
                            kind="cards", badge="오늘의 따뜻한 소식", title=w["title"], sub=w["sub"],
                            items=[{"title": x["short"], "lines": x["lines"]} for x in w["items"]]))
        out.append('  <ul class="warmlist">')
        for x in w["items"]:
            out.append('    <li><b>%(title)s</b> — %(body)s <span class="muted">(%(src)s)</span></li>' % x)
        out.append('  </ul>\n</section>\n\n<p class="card-hint">지원금과 장날 일정은 사정에 따라 바뀔 수 있습니다. 멀리 움직이시기 전에 '
                   '<b>전화 한 통으로 먼저 확인</b>하시면 헛걸음하지 않습니다.</p>\n\n'
                   '<section class="storyboard" data-storyboard aria-label="독자 따뜻한 사연 마당"></section>\n')
        self.files["14-news.html"] = "\n".join(out)

    def history(self):
        h = self.d["history"]
        cap = "%s, 오늘의 역사" % self.md
        out = ['<p class="card-lead">%s</p>\n' % h["lead"],
               self.fig("history-timeline", "오늘의 역사", cap,
                        cap + " — " + " → ".join("%s %s" % (x["year"], x["short"]) for x in h["items"]),
                        kind="timeline", badge="%s · 오늘의 역사" % self.md, title=h["fig_title"],
                        sub="연도 순서로 보는 오늘의 기록",
                        items=[{"n": x["year"], "title": x["short"], "lines": x["lines"]} for x in h["items"]]),
               '<ol class="history">']
        for x in h["items"]:
            out.append('  <li class="history__item">\n    <div class="history__head">\n      <span class="history__year">%(year)s</span>\n'
                       '      <span class="history__tag">%(tag)s</span>\n      <h3 class="history__title">%(title)s</h3>\n    </div>\n'
                       '    <p class="history__body">%(body)s</p>\n    <p class="history__now"><b>오늘 우리에게</b> — %(now)s</p>\n  </li>' % x)
        out.append("</ol>\n")
        more = "".join("<li>%s</li>" % x for x in h.get("more", []))
        out.append('<details class="more">\n  <summary>자세히 보기 — 사실 확인</summary>\n  <div class="more__body">\n    %s'
                   '<p class="muted">사실 확인 — %s</p>\n  </div>\n</details>\n' % ("<ul>%s</ul>\n    " % more if more else "", h["check"]))
        self.files["03-history.html"] = "\n".join(out)

    def exercise(self):
        t = read(EXERCISE_SRC[self.wd], "01-exercise.html")
        t = t.replace("금요일 성탄절이에요", "금요일이에요").replace("금요일, 성탄절", "금요일").replace("금요일 성탄절,", "금요일,")
        self.files["01-exercise.html"] = t

    def companion(self):
        src = COMPANION_SRC[self.wd]
        t = read(src, "16-companion.html")
        src_wd = WEEK[datetime.date.fromisoformat(src).weekday()]
        t = t.replace("오늘은 <b>%s요일</b>" % src_wd, "오늘은 <b>%s요일</b>" % self.wd).replace("잘 겨냅니다", "잘 지냅니다")
        name = COMPANION_NAME[self.wd]
        panel = {"강아지": "compDog", "고양이": "compCat", "반려식물": "compPlant"}[name]
        body = re.search(r'id="%s".*?</section>' % panel, t, re.S).group(0)
        tips = re.findall(r'comp__tipT">(.*?)</p>\s*<p>(.*?)</p>', body, re.S)[:3]
        cap = "%s 돌보기 3가지" % name
        items = [{"title": plain(a), "lines": [re.split(r"(?<=[.])\s", plain(b))[0]]} for a, b in tips]
        fig = self.fig("companion", "반려동물 · 반려식물", cap, cap + " — " + " / ".join(x["title"] for x in items),
                       kind="cards", badge="%s요일 · %s 날" % (self.wd, name), title=cap, sub="하루 한 번만 살펴 주세요", items=items)
        self.files["16-companion.html"] = must_sub(r'<figure class="epfig".*?</figure>\n?', fig, t, "반려 그림")

    def learn(self):
        q, dr, h = self.d["learn"]["quote"], self.d["learn"]["draw"], self.d["learn"]["hello"]
        src = read(DRAW_SRC[dr["name"]], "02-learn.html")
        strip = re.search(r'<div class="stepstrip".*?\n</div>\n', src, re.S).group(0)
        how = re.search(r'<h3>그림 따라 그리기.*?</h3>', src, re.S).group(0)
        rows = re.search(r'<div class="drawrow">.*?\n    </div>\n', src, re.S).group(0)
        fig = self.fig("learn", "배워보세요", "오늘의 고전 영어 명대사", "오늘의 영어 명대사 — " + q["en"], kind="quote",
                       badge="오늘의 영어 명대사", title=q["title"], sub=q["from"], color="#2E5E46", en=q["en"], ko=q["ko"])
        langs = "\n".join('      <div class="lang"><span class="lang__flag">%s</span><div class="lang__phrase"><strong>%s</strong>'
                          '<span>%s</span></div></div>' % (flag, h[k][0], h[k][1])
                          for k, flag in (("ko", "한국어"), ("en", "English"), ("zh", "中文"), ("ja", "日本語")))
        self.files["02-learn.html"] = (
            '<section class="qten" id="dailyQuote">\n  <p class="qten__kicker">🎬 오늘의 고전 영어 명대사 한 줄</p>\n'
            '  <blockquote class="qten__en">“%s”</blockquote>\n  <p class="qten__ko">“%s”</p>\n  <p class="qten__say">%s</p>\n'
            '  <p class="qten__from">%s</p>\n\n  <div class="qten__rec">\n'
            '    <button class="btn-rec" type="button" id="quoteEnRec">🎙️ 나 혼자 따라 말해보기</button>\n'
            '    <button class="btn-rec btn-rec--mine" type="button" id="quoteEnMine" hidden>▶ 내 목소리 다시 듣기</button>\n'
            '    <span class="qten__rect" id="quoteEnRecT">녹음은 최대 20초입니다 (다 말씀하시면 버튼을 다시 누르세요)</span>\n  </div>\n'
            '  <p class="qten__status" id="quoteEnStatus" aria-live="polite">한글 발음을 보며 천천히 따라 읽어 보십시오.</p>\n'
            '  <audio id="quoteEnMineA" preload="none" hidden></audio>\n'
            '  <p class="card-hint">녹음하신 목소리는 <b>저장하지도, 어디로도 보내지도 않습니다.</b> 이 화면에서 내 귀로만 듣는 연습입니다.</p>\n</section>\n\n'
            '%s\n<p class="card-lead">%s</p>\n\n%s\n<p class="card-hint">오늘의 한 마디는 “%s” — 영어·중국어·일본어로는 <b>자세히 보기</b>에 있습니다.</p>\n\n'
            '<details class="more">\n  <summary>자세히 보기 — 그리는 법과 4개국어</summary>\n  <div class="more__body">\n    %s\n    %s\n'
            '    <h3>오늘의 명대사 이야기</h3>\n    <p>%s</p>\n\n    <h3>4개국어 하루 한 마디 — “%s”</h3>\n    <div class="lang-grid">\n%s\n    </div>\n  </div>\n</details>\n'
            % (q["en"], q["ko"], q["say"], q["from"], fig, dr["lead"], strip, h["ko"][0], how, rows, q["about"], h["ko"][0], langs))

    def slang(self):
        s = self.d["slang"]
        t = read(self.prev, "15-slang.html")
        fig = self.fig("slang", "젊은 세대 이해하기", s["title"], s["title"] + " — " + " / ".join(x["short"] for x in s["items"]),
                       kind="cards", badge="세대 이해", title=s["title"], sub="손주에게 먼저 말 걸기 좋은 세 가지",
                       items=[{"title": x["short"], "lines": x["lines"]} for x in s["items"]])
        cult = ['<section class="culture">\n  <h3 class="culture__title">%s</h3>\n' % s["title"]]
        for i, x in enumerate(s["items"], 1):
            cult.append('  <div class="culture__item">\n    <p class="culture__head"><span class="culture__n">%d</span>%s</p>\n'
                        '    <p class="culture__body">%s</p>\n    <p class="culture__say"><b>이렇게 말 걸어 보세요</b> “%s”</p>\n  </div>\n'
                        % (i, x["title"], x["body"], x["say"]))
        cult.append("</section>\n")
        q = s["quiz"]
        opts = "\n".join('      <li><button class="quiz__opt" type="button" data-key="%d"><span class="mark">%d</span><span>%s</span></button></li>'
                         % (i, i, esc(o)) for i, o in enumerate(q["opts"], 1))
        quiz = ('<div class="quiz" data-quiz\n       data-question="%s"\n       data-answer="%d"\n       data-explain="%s">\n'
                '    <p class="quiz__q"><b>2.</b> %s</p>\n    <ul class="quiz__opts">\n%s\n    </ul>\n    <div class="quiz__result" aria-live="polite"></div>\n  </div>\n</div>\n'
                % (esc(q["q"]), q["answer"], esc(q["explain"]), esc(q["q"]), opts))
        start = t.index('<div class="slang" id="slangCard">')
        t = '<p class="card-lead">%s</p>\n\n%s\n%s\n' % (s["lead"], fig, "\n".join(cult)) + t[start:]
        self.files["15-slang.html"] = must_sub(r'<div class="quiz" data-quiz.*?(?=\n<details)', quiz, t, "세대이해 퀴즈")

    def listen(self):
        p, s = self.d["listen"]["poem"], self.d["listen"]["story"]
        first = "\n".join(p["text"].split("\n\n")[0].split("\n")[:3])
        cap = "오늘의 시 — %s 「%s」" % (p["author"], p["title"])
        fig = self.fig("listen", "오늘의 책", cap, cap, kind="poem", badge="오늘의 시", title=p["title"], sub=p["author"], verse=first)
        self.files["03-listen.html"] = (
            '<p class="card-lead">%s</p>\n\n%s\n<div class="verse">%s</div>\n<p class="small muted">%s</p>\n\n'
            '<div class="note">\n  <p class="note__title">오늘의 한 줄 — 마음에 담아 두기</p>\n  <p>“%s”</p>\n  <p class="small">%s</p>\n</div>\n\n'
            '<details class="more">\n  <summary>자세히 보기 — 고전 이야기 「%s」</summary>\n  <div class="more__body">\n    <h3>%s</h3>\n'
            '    <p class="muted">%s</p>\n    <div class="verse">%s</div>\n  </div>\n</details>\n'
            % (self.d["listen"]["lead"], fig, p["text"], p["credit"], p["line"], p["note"], s["title"], s["title"], s["source"], s["text"]))

    def food(self):
        f = self.d["food"]
        t = read(self.prev, "04-food.html")
        total = sum(int(s["min"]) for s in f["steps"])
        fig = self.fig("food", "오늘은 뭐 먹을까", "%s %d분 조리 순서" % (f["name"], total),
                       f["name"] + " 조리 순서 — " + " → ".join("%s분 %s" % (s["min"], s["title"]) for s in f["steps"]),
                       kind="cards", badge="1인분 %d분 밥상" % total, title=f["name"] + " 조리 순서", sub=f["fig_sub"], color="#C27A12",
                       items=[{"title": s["title"], "tag": "%s분" % s["min"], "lines": [s["short"]]} for s in f["steps"]])
        buy = "[1인분 %s]\n%s" % (f["name"], " · ".join(f["chips"]))
        t = must_sub(r'(?<=<p class="chef__say">).*?(?=</p>)', "“%s”" % f["say"], t, "셰프 말")
        t = must_sub(r'<p class="card-lead">.*?</p>', '<p class="card-lead">%s</p>' % f["lead"], t, "밥상 머리말")
        t = must_sub(r'(?<=aria-label="1인분 재료">).*?(?=</ul>)', "\n" + "\n".join("  <li>%s</li>" % c for c in f["chips"]) + "\n", t, "재료")
        t = must_sub(r'<figure class="epfig".*?</figure>\n?', fig, t, "밥상 그림")
        t = must_sub(r'(?<=data-copy=")[^"]*', esc(buy).replace("\n", "&#10;"), t, "장보기")
        t = must_sub(r'(?<=<ul class="ingredients">).*?(?=</ul>)', "\n" + "\n".join(
            "      <li><span>%s</span><span>%s</span></li>" % tuple(x) for x in f["ingredients"]) + "\n    ", t, "재료표")
        t = must_sub(r'<h3>만드는 법.*?</ol>', "<h3>만드는 법 — %d분</h3>\n    <ol class=\"steps\">\n%s\n    </ol>" % (total, "\n".join(
            "      <li><b>%s (%s분)</b> — %s</li>" % (s["title"], s["min"], s["how"]) for s in f["steps"])), t, "만드는 법")
        t = must_sub(r'(?<=<p class="note__title">꼭 지켜 주세요</p>).*?</ul>', "\n      <ul>\n%s\n      </ul>" % "\n".join(
            "        <li>%s</li>" % w for w in f["warn"]), t, "주의")
        self.files["04-food.html"] = t

    def carried(self):
        for name in ("05-photo.html", "09-style.html", "11-art.html", "17-kculture.html"):
            self.files[name] = read(self.prev, name)
        t = read(self.prev, "10-omok.html")
        self.files["10-omok.html"] = re.sub(r'\n    <p class="muted"><b>제\d+호 주간 시즌.*?</p>', "", t, flags=re.S)
        t = read(self.prev, "06-playground.html")
        i = self.day.weekday()
        opts = [WEEK[(i + k) % 7] + "요일" for k in range(4)]
        quiz = ('<div class="quiz" data-quiz\n             data-question="오늘은 {0}입니다. 오늘부터 100일 뒤는 무슨 요일일까요?"\n'
                '             data-answer="3"\n             data-explain="100일은 7일씩 14주(98일)가 지나고 2일이 남습니다. {0}에서 이틀 뒤는 {2}입니다.">\n'
                '          <p class="quiz__q">오늘은 <strong>{0}</strong>입니다. 오늘부터 <strong>100일 뒤</strong>는 무슨 요일일까요?</p>\n'
                '          <ul class="quiz__opts">\n').format(*opts)
        quiz += "".join('            <li><button class="quiz__opt" type="button" data-key="%d"><span class="mark">%d</span><span>%s</span></button></li>\n'
                        % (k, k, o) for k, o in enumerate(opts, 1)) + "          </ul>"
        t = must_sub(r'<div class="quiz" data-quiz\s+data-question="오늘은 .요일.*?</ul>', quiz, t, "100일 퀴즈")
        self.files["06-playground.html"] = must_sub(r'(?<=id="cwTitle">)[^<]*', esc(self.d["crossword"]["title"]), t, "낱말 제목")

    # ── meta.json ──
    def stamp(self):
        return "%d. %d. %d. (%s)" % (self.day.year, self.day.month, self.day.day, self.wd)

    def meta(self):
        d = self.d
        with open(os.path.join(CONTENT, self.prev, "meta.json"), encoding="utf-8") as f:
            m = json.load(f)
        with open(os.path.join(CONTENT, EXERCISE_SRC[self.wd], "meta.json"), encoding="utf-8") as f:
            ex = next(s for s in json.load(f)["sections"] if s["id"] == "exercise")
        no = m["no"] + 1
        m.update(date=self.date, weekday=self.wd, no=no, label="제%d호" % no, quote=d["quote"], crossword=d["crossword"])
        name = COMPANION_NAME[self.wd]
        subs = {
            "gratitude": {"sub": "아침에 먼저 감사 세 줄 · 말로 써도 됩니다"},
            "news": {"title": "오늘의 소식 — %s요일 챙길 것" % self.wd, "sub": d["news"]["sub"], "shareText": "오늘 챙겨야 할 소식"},
            "history": {"sub": "%s — %s" % (self.md, "·".join(x["short"] for x in d["history"]["items"])),
                        "shareText": "오늘의 역사 — %s, 세계와 우리가 함께 걸어온 길" % self.md},
            "exercise": {k: ex[k].replace(" (성탄절)", "") for k in ("sub", "shareText", "hero", "heroAlt")},
            "learn": {"sub": d["learn"]["sub"], "shareText": "오늘의 영어 명대사, 4개국어 한 마디, 그림 따라 그리기"},
            "slang": {"sub": plain(d["slang"]["title"]) + " + 오늘의 신조어", "shareText": plain(d["slang"]["title"])},
            "listen": {"title": "오늘의 책 · 오늘의 시", "sub": "%s 「%s」 · 고전 「%s」" % (
                d["listen"]["poem"]["author"], d["listen"]["poem"]["title"], d["listen"]["story"]["title"]),
                "shareText": "오늘의 시와 고전 이야기"},
            "food": {"sub": "%s요일 — 1인분 %s" % (self.wd, d["food"]["name"]), "shareText": "1인분 %s 레시피" % d["food"]["name"]},
            "omok": {"sub": "컴퓨터와 한판 · 이기면 급수가 오릅니다"},
            "companion": {"sub": "%s요일은 %s 날 — 겨울 돌보기 세 가지" % (self.wd, name), "shareText": "%s 겨울 돌보기 세 가지" % name},
        }
        for s in m["sections"]:
            s.update(subs.get(s["id"], {}))
        for look in m.get("styleLooks", []):
            look["name"] = look["name"].replace("연말 모임·성탄", "모임")
        self.files["meta.json"] = json.dumps(m, ensure_ascii=False, indent=1) + "\n"

    # ── 점검 ──
    def check(self):
        bad = []
        cw = self.d["crossword"]
        grid, words = cw["grid"], set()
        lines = grid + ["".join(r[c] for r in grid) for c in range(len(grid[0]))]
        for ln in lines:
            words |= {w for w in re.split(r"[. ]", ln) if len(w) > 1}
        if words != set(cw["clues"]):
            bad.append("낱말판과 단서가 다름: %s" % sorted(words ^ set(cw["clues"])))
        if set(self.d["quote"].get("i18n", {})) != {"en", "ja", "zh", "es"}:
            bad.append("명언 번역 4개(en·ja·zh·es)가 모두 있어야 함")
        for name, t in self.files.items():
            if "data-audio" in t or "data-quote-audio" in t:
                bad.append(name + ": 소리 단추가 남아 있음")
            if name.endswith(".html"):
                for img in set(re.findall(r'src="(images/[^"]+)"', t)):
                    if not os.path.exists(os.path.join(ROOT, img)):
                        bad.append("%s: 그림 없음 %s" % (name, img))
                if self.prev in t and name != "17-kculture.html":
                    bad.append(name + ": 앞 호 날짜가 남아 있음")
        # 지난 호와 같은 소식·시·밥상은 다시 싣지 않습니다.
        mine = [plain(x["title"]) for x in self.d["news"]["items"]] + [self.d["food"]["name"], "「%s」" % self.d["listen"]["poem"]["title"]]
        for p in glob.glob(os.path.join(CONTENT, "20*", "*.html")):
            if os.path.basename(os.path.dirname(p)) >= self.date:
                continue
            with open(p, encoding="utf-8") as f:
                old = plain(f.read())
            bad += ["지난 호와 겹침: %s (%s)" % (x, os.path.relpath(p, CONTENT)) for x in mine if x in old]
        if bad:
            raise SystemExit("  ! 원고를 고쳐야 합니다\n    - " + "\n    - ".join(bad))

    def run(self):
        for step in (self.gratitude, self.news, self.history, self.exercise, self.companion, self.learn,
                     self.slang, self.listen, self.food, self.carried, self.meta):
            step()
        sizes = issue_graphics.render(self.graphics)
        for name, t in self.files.items():
            self.files[name] = re.sub(r"@@(.*?)@@", lambda m: str(sizes[m.group(1)][1]), t)
        self.check()
        folder = os.path.join(CONTENT, self.date)
        os.makedirs(folder, exist_ok=True)
        for name, t in self.files.items():
            with open(os.path.join(folder, name), "w", encoding="utf-8") as f:
                f.write(t)
        print("  · %s 제%s호 — 코너 %d개, 도표 %d장" % (self.date, json.loads(self.files["meta.json"])["no"],
                                              len(self.files) - 1, len(sizes)))


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    Issue(sys.argv[1]).run()
