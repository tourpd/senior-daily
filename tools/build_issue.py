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
DATA = os.path.join(ROOT, "data")
os.makedirs(DATA, exist_ok=True)


def build_one(date_str):
    folder = os.path.join(CONTENT, date_str)
    with open(os.path.join(folder, "meta.json"), encoding="utf-8") as f:
        meta = json.load(f)

    sections = []
    for s in meta.get("sections", []):
        path = os.path.join(folder, s["file"])
        with open(path, encoding="utf-8") as f:
            html = f.read().strip()
        # meta.json 의 코너 항목을 그대로 옮깁니다(file 은 뺍니다).
        # kicker·hero·heroAlt·color 같은 카드용 값이 있으면 함께 실립니다.
        sec = {k: v for k, v in s.items() if k != "file"}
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
    out = os.path.join(DATA, date_str + ".json")
    with open(out, "w", encoding="utf-8") as f:
        json.dump(issue, f, ensure_ascii=False, indent=1)
    print("  ·", os.path.relpath(out, ROOT), f"({os.path.getsize(out)/1024:.0f} KB)")
    return {"date": meta["date"], "weekday": meta["weekday"], "no": meta["no"], "label": meta.get("label", "")}


def main():
    only = sys.argv[1] if len(sys.argv) > 1 else None
    dates = sorted(d for d in os.listdir(CONTENT) if os.path.isdir(os.path.join(CONTENT, d)))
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
