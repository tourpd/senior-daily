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
body=$(curl -s -L --max-time 25 "$BASE/data/$DATE.json")
case "$body" in
  *tangramPuzzles*) echo "$(printf '%-58s' '두뇌 놀이터 칠교 문제')" "OK" ;;
  *) echo "$(printf '%-58s' '두뇌 놀이터 칠교 문제')" "MISSING" ;;
esac
case "$body" in
  *'"kculture"'*) echo "$(printf '%-58s' 'K-컬처 코너 데이터')" "OK" ;;
  *) echo "$(printf '%-58s' 'K-컬처 코너 데이터')" "MISSING" ;;
esac
case "$body" in
  *'"es"'*) echo "$(printf '%-58s' 'K-컬처 5개 국어')" "OK" ;;
  *) echo "$(printf '%-58s' 'K-컬처 5개 국어')" "MISSING" ;;
esac
check "$BASE/assets/i18n.js" "5개 국어 사전"
check "$BASE/assets/inquiry.js" "글로벌 문의 접수처 설정"
check "$BASE/images/hero-kculture.webp" "K-컬처 카드 그림"
check "$BASE/audio/$DATE-poem.mp3" "시 낭독 MP3"
check "$BASE/assets/style.css" "스타일"
check "$BASE/assets/app.js" "스크립트"
check "$BASE/audio/$DATE-poem.mp3" "시 낭독 MP3"
check "$BASE/audio/$DATE-story.mp3" "옛이야기 낭독 MP3"
check "$BASE/audio/$DATE-hello-ko.mp3" "한국어 한 마디"
check "$BASE/audio/$DATE-hello-en.mp3" "영어 한 마디"
check "$BASE/audio/$DATE-hello-zh.mp3" "중국어 한 마디"
check "$BASE/audio/$DATE-hello-ja.mp3" "일본어 한 마디"
check "$BASE/audio/$DATE-quote-en.mp3" "고전 영어 명대사 음성"
check "$BASE/images/bg-alley.png" "배경 그림(골목)"
check "$BASE/images/bg-village.png" "배경 그림(시골)"
check "$BASE/images/exercise-1.svg" "운동 도해"
check "$BASE/images/og.png" "미리보기 그림"
check "$BASE/images/hero-quote.webp" "명언 카드 그림"
check "$BASE/images/coach.webp" "AI 체조 강사"
check "$BASE/images/chef.webp" "AI 셰프"
check "$BASE/images/comic-p1.webp" "4컷 만화 1칸"
check "$BASE/images/hero-gratitude.webp" "감사일기 카드 그림"
check "$BASE/images/hero-news.webp" "오늘의 소식 카드 그림"
check "$BASE/images/hero-slang.webp" "손주 신조어 카드 그림"
check "$BASE/images/hero-companion.webp" "반려동물·식물 카드 그림"
check "$BASE/images/style-outing.webp" "스타일 룩"
check "$BASE/images/curator.webp" "명화 큐레이터 얼굴"
check "$BASE/images/florist.webp" "꽃꽂이 플로리스트 얼굴"
check "$BASE/images/art-sunflowers.webp" "명화 1 · 해바라기"
check "$BASE/images/art-starry-night.webp" "명화 2 · 별이 빛나는 밤"
check "$BASE/images/art-impression-sunrise.webp" "명화 3 · 인상·해돋이"
check "$BASE/images/art-water-lilies.webp" "명화 4 · 수련"
check "$BASE/images/art-gleaners.webp" "명화 5 · 이삭 줍는 사람들"
check "$BASE/images/art-ssireum.webp" "명화 6 · 씨름"
check "$BASE/images/art-wolha-jeongin.webp" "명화 7 · 월하정인"
check "$BASE/images/art-two-sisters.webp" "명화 8 · 두 자매"
check "$BASE/images/flower-winter-camellia.webp" "꽃꽂이 · 겨울 동백"
check "$BASE/images/flower-winter-narcissus.webp" "꽃꽂이 · 수선화"
check "$BASE/images/flower-spring-tulip.webp" "꽃꽂이 · 봄 튤립"
check "$BASE/images/flower-summer-sunflower.webp" "꽃꽂이 · 여름 해바라기"
check "$BASE/images/flower-autumn-chrysanthemum.webp" "꽃꽂이 · 가을 국화"
check "$BASE/images/flower-step-1.svg" "꽃꽂이 1단계 도해"
check "$BASE/images/flower-step-4.svg" "꽃꽂이 4단계 도해"
check "$BASE/audio/art-sunflowers.mp3" "명화 해설 음성"
check "$BASE/audio/flower-winter-camellia.mp3" "꽃꽂이 해설 음성"
echo
echo "· 오늘 호 주소: $BASE/?date=$DATE"
