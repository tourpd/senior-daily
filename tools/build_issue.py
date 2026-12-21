#!/usr/bin/env python3
"""content/<날짜>/meta.json + 코너 HTML 조각들을 모아
   data/<날짜>.json (한 호) 과 data/issues.json (지난 호 목록)을 만듭니다.

   쓰는 법:
       python3 tools/build_issue.py            # 모든 호 다시 만들기
       python3 tools/build_issue.py 2026-12-17 # 한 호만
"""
import json, os, sys, glob, datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONTENT = os.path.join(ROOT, "content")
SHARED = os.path.join(CONTENT, "_shared")
DATA = os.path.join(ROOT, "data")
os.makedirs(DATA, exist_ok=True)


def load_shared(name):
    """모든 호가 함께 쓰는 자료(명화첩)를 읽습니다. 없으면 None."""
    path = os.path.join(SHARED, name)
    if not os.path.exists(path):
        return None
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def day_number(date_str):
    d = datetime.date.fromisoformat(date_str)
    return (d - datetime.date(1970, 1, 1)).days


def pick_art(gallery, date_str):
    """그날의 명화 — 날짜가 하루 지날 때마다 다음 그림으로 넘어갑니다."""
    items = (gallery or {}).get("paintings") or []
    if not items:
        return None
    return items[day_number(date_str) % len(items)]


def pick_slang(pool, date_str, count=2):
    """그날의 신조어 — 날마다 두 개씩, 겹치지 않게 돌아가며 고릅니다."""
    words = (pool or {}).get("words") or []
    if not words:
        return []
    n = day_number(date_str)
    out = []
    for i in range(min(count, len(words))):
        out.append(words[(n * count + i) % len(words)])
    return out


def build_one(date_str):
    folder = os.path.join(CONTENT, date_str)
    with open(os.path.join(folder, "meta.json"), encoding="utf-8") as f:
        meta = json.load(f)

    sections = []
    meta_sections = list(meta.get("sections", []))
    inject_tpl = {}   # 자동으로 넣는 코너의 공용 HTML 조각(코너 id → html)

    # ── 🇰🇷 K-컬처 & K-힐링 — 어느 호든 03번에 반드시 싣니다 ──
    # (새 호를 쓸 때 meta.json 에 이 코너를 빼먹어도 자동으로 들어가고,
    #  03번 이후 코너 번호는 하나씩 밀려 순서가 어긋나지 않습니다.)
    if not any(str(s.get("id")) == "kculture" for s in meta_sections):
        tpl = os.path.join(SHARED, "kculture.html")
        if os.path.exists(tpl):
            with open(tpl, encoding="utf-8") as f:
                kc_html = f.read().strip()
        else:
            kc_html = '<div class="kc" id="kculture"></div>'
        inject_tpl["kculture"] = kc_html
        for s in meta_sections:
            try:
                n = int(str(s.get("num") or "99"))
            except ValueError:
                continue
            if n >= 3:
                s["num"] = "%02d" % (n + 1)
        meta_sections.append({
            "id": "kculture", "num": "03", "kicker": "K-컬처",
            "title": "🇰🇷 K-컬처 & K-힐링",
            "sub": "한국 문화 · K-의료·한의학 · 시니어 건강·피부 · 힐링 코스 · 글로벌 문의",
            "shareText": "K-컬처 & K-힐링 — 한국 문화·건강·힐링 코스와 글로벌 문의",
            "hero": "images/hero-kculture.webp",
            "heroAlt": "따뜻한 한옥 마루에 놓인 차 한 잔과 온천 김이 피어오르는 한국 전통 웰니스 그림",
            "file": "17-kculture.html", "_inject": True,
        })
        print("  · K-컬처 코너를 03번에 자동으로 넣었습니다.")

    # ── 🎮 에브리데이 2048 — 어느 호든 15번에 반드시 싣니다 ──
    # (새 호를 쓸 때 meta.json 에 이 코너를 빼먹어도 자동으로 들어가고,
    #  15번 이후 코너 번호는 하나씩 밀려 순서가 어긋나지 않습니다.
    #  게임 본체는 assets/game2048.js, 화면 조각은 content/_shared/game2048.html, 랭킹은 포인트 시트.)
    if not any(str(s.get("id")) == "game2048" for s in meta_sections):
        tpl = os.path.join(SHARED, "game2048.html")
        if os.path.exists(tpl):
            with open(tpl, encoding="utf-8") as f:
                g2048_html = f.read().strip()
        else:
            g2048_html = '<div class="g2048" data-g2048 data-nodrag></div>'
        inject_tpl["game2048"] = g2048_html
        for s in meta_sections:
            try:
                n = int(str(s.get("num") or "99"))
            except ValueError:
                continue
            if n >= 15:
                s["num"] = "%02d" % (n + 1)
        meta_sections.append({
            "id": "game2048", "num": "15", "kicker": "아미65 2048",
            "title": "🧩 아미65 2048",
            "sub": "128+128 → 아미65 500ml! 숫자를 합쳐 아미65로 진화 · 1등~30등 주간 랭킹 · 매주 1등 아미65 5L",
            "shareText": "아미65 2048 — 128+128을 합치면 아미65 500ml! 주간 TOP 30 랭킹과 1등 아미65 5L 선물",
            "hero": "images/hero-2048.webp",
            "heroAlt": "따뜻한 신문 색감의 아미65 2048 숫자 타일 그림",
            "layout": "board",
            "file": "game2048.html", "_inject": True,
        })
        print("  · 아미65 2048 코너를 15번에 자동으로 넣었습니다.")

    # 번호(num) 차례대로 싣습니다. 같은 번호가 두 번 나오면 알려 줍니다.
    nums = [x.get("num") for x in meta_sections]
    dup = sorted({n for n in nums if nums.count(n) > 1})
    if dup:
        print("  ! 번호가 겹치는 코너:", ", ".join(dup))
    meta_sections.sort(key=lambda x: str(x.get("num") or "99"))
    for s in meta_sections:
        path = os.path.join(folder, s["file"])
        if not os.path.exists(path) and s.pop("_inject", False):
            html = inject_tpl.get(str(s.get("id")), "")
            sec = {k: v for k, v in s.items() if k != "file"}
            sec.setdefault("sub", "")
            sec.setdefault("shareText", "")
            sec["html"] = html
            sections.append(sec)
            continue
        if not os.path.exists(path):
            raise SystemExit("  ! 코너 파일이 없습니다: " + s["file"] + " (meta.json 의 id: " + str(s.get("id")) + ")")
        with open(path, encoding="utf-8") as f:
            html = f.read().strip()
        # ── 💌 독자 따뜻한 사연 마당 — 소식(02 news) 카드 끝에 늘 붙습니다 ──
        # (새 호 14-news.html 에 컨테이너를 빼먹어도 자동으로 붙고, 앱의 initStoryBoard 가 채웁니다.)
        if str(s.get("id")) == "news" and "data-storyboard" not in html:
            html += '\n<section class="storyboard" data-storyboard aria-label="독자 따뜻한 사연 마당"></section>'
        # meta.json 의 코너 항목을 그대로 옮깁니다(file 은 뺍니다).
        # kicker·hero·heroAlt·color 같은 카드용 값이 있으면 함께 실립니다.
        sec = {k: v for k, v in s.items() if k not in ("file", "_inject")}
        sec.setdefault("sub", "")
        sec.setdefault("shareText", "")
        sec["html"] = html
        sections.append(sec)

    issue = {
        "date": meta["date"],
        "weekday": meta["weekday"],
        "no": meta["no"],
        "label": meta.get("label", ""),
        "quote": meta.get("quote"),
        "lead": meta.get("lead"),
        "sections": sections,
    }
    # crossword·styleLooks 처럼 카드가 직접 쓰는 값도 함께 실어 보냅니다.
    for k, v in meta.items():
        if k not in issue and k != "sections":
            issue[k] = v

    # ── 명화 큐레이터 (모든 호가 함께 쓰는 자료) ──
    gallery = load_shared("art.json")
    slang = load_shared("slang.json")
    kculture = load_shared("kculture.json")
    if kculture:
        issue["kculture"] = kculture
    today_art = None
    if gallery:
        issue["artGallery"] = gallery
        today_art = pick_art(gallery, date_str)
        if today_art:
            issue["artToday"] = today_art["slug"]
    if slang:
        issue["slangAll"] = slang.get("words") or []
        issue["slangToday"] = pick_slang(slang, date_str)
    tangram = load_shared("tangram.json")
    if tangram:
        issue["tangramPuzzles"] = tangram

    # 카드 맨 위 그림(hero)은 그날 고른 명화로 바꿔 답니다.
    for sec in sections:
        if sec.get("id") == "art" and today_art:
            sec["hero"] = today_art["image"]
            sec["heroAlt"] = today_art.get("alt", sec.get("heroAlt", ""))

    out = os.path.join(DATA, date_str + ".json")
    with open(out, "w", encoding="utf-8") as f:
        json.dump(issue, f, ensure_ascii=False, indent=1)
    print("  ·", os.path.relpath(out, ROOT), f"({os.path.getsize(out)/1024:.0f} KB) — {len(sections)}개 코너")
    return {"date": meta["date"], "weekday": meta["weekday"], "no": meta["no"], "label": meta.get("label", "")}


def main():
    only = sys.argv[1] if len(sys.argv) > 1 else None
    dates = sorted(d for d in os.listdir(CONTENT)
                   if os.path.isdir(os.path.join(CONTENT, d)) and not d.startswith("_"))
    if only:
        dates = [d for d in dates if d == only]

    issues = []
    for d in dates:
        issues.append(build_one(d))

    # 기존 목록에 있던 다른 호도 살려 둡니다.
    idx_path = os.path.join(DATA, "issues.json")
    if os.path.exists(idx_path):
        with open(idx_path, encoding="utf-8") as f:
            old = json.load(f)
        known = {i["date"] for i in issues}
        for i in old.get("issues", []):
            if i["date"] not in known and os.path.exists(os.path.join(DATA, i["date"] + ".json")):
                issues.append(i)

    issues.sort(key=lambda x: x["date"])
    index = {
        "site": "어른들의 놀이터 · 시니어 일간지",
        "publishTime": "07:00",
        "updated": datetime.datetime.now().astimezone().isoformat(timespec="seconds"),
        "issues": issues,
    }
    with open(idx_path, "w", encoding="utf-8") as f:
        json.dump(index, f, ensure_ascii=False, indent=1)
    print("  ·", os.path.relpath(idx_path, ROOT), f"— {len(issues)}개 호")


if __name__ == "__main__":
    main()
