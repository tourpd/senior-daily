#!/usr/bin/env bash
# 발행 뒤 라이브 상태를 확인합니다.
#   사용법: bash tools/verify.sh [날짜]
set -uo pipefail
DATE="${1:-$(date +%F)}"
BASE="https://tourpd.github.io/senior-daily"

check() {  # $1=url  $2=설명
  code=$(curl -s -o /dev/null -w '%{http_code}' -L --max-time 25 "$1")
  size=$(curl -s -o /dev/null -w '%{size_download}' -L --max-time 25 "$1")
  printf '%-58s %s  (%s bytes)\n' "$2" "$code" "$size"
}

echo "== 에브리데이 포스트 라이브 점검 ($DATE)"
check "$BASE/" "첫 화면"
check "$BASE/data/issues.json" "지난 호 목록"
check "$BASE/data/$DATE.json" "오늘 호 지면 데이터"
check "$BASE/assets/style.css" "스타일"
check "$BASE/assets/app.js" "스크립트"
check "$BASE/audio/$DATE-poem.mp3" "시 낭독 MP3"
check "$BASE/audio/$DATE-story.mp3" "옛이야기 낭독 MP3"
check "$BASE/audio/$DATE-hello-ko.mp3" "한국어 한 마디"
check "$BASE/audio/$DATE-hello-en.mp3" "영어 한 마디"
check "$BASE/audio/$DATE-hello-zh.mp3" "중국어 한 마디"
check "$BASE/audio/$DATE-hello-ja.mp3" "일본어 한 마디"
check "$BASE/images/bg-alley.png" "배경 그림(골목)"
check "$BASE/images/bg-village.png" "배경 그림(시골)"
check "$BASE/images/exercise-1.svg" "운동 도해"
check "$BASE/images/og.png" "미리보기 그림"
check "$BASE/images/hero-quote.webp" "명언 카드 그림"
check "$BASE/images/coach.webp" "AI 체조 강사"
check "$BASE/images/chef.webp" "AI 셰프"
check "$BASE/images/comic-p1.webp" "4컷 만화 1칸"
check "$BASE/images/sample-palm.webp" "손금 샘플"
check "$BASE/images/style-outing.webp" "스타일 룩"
echo
echo "· 오늘 호 주소: $BASE/?date=$DATE"
