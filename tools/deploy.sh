#!/usr/bin/env bash
# 저장소가 준비된 뒤 한 번에 밀어 넣고 GitHub Pages를 켭니다.
#   사용법: bash tools/deploy.sh [커밋메시지]
set -euo pipefail
cd "$(dirname "$0")/.."

REPO="tourpd/senior-daily"
MSG="${1:-새 호 발행}"

python3 tools/build_issue.py

if ! git remote get-url origin >/dev/null 2>&1; then
  git remote add origin "https://github.com/${REPO}.git"
fi

git add -A
if ! git diff --cached --quiet; then
  git commit -m "$MSG"
fi
git push -u origin HEAD:main

# GitHub Pages (main / root)
if ! gh api "repos/${REPO}/pages" >/dev/null 2>&1; then
  gh api -X POST "repos/${REPO}/pages" \
    -f "source[branch]=main" -f "source[path]=/" >/dev/null
  echo "· GitHub Pages 를 켰습니다."
else
  echo "· GitHub Pages 는 이미 켜져 있습니다."
fi

echo "· 주소: https://tourpd.github.io/${REPO#*/}/"
