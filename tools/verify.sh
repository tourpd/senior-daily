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
case "$body" in
  *'"id": "game2048"'*) echo "$(printf '%-58s' '아미65 2048 코너 데이터')" "OK" ;;
  *'"id":"game2048"'*) echo "$(printf '%-58s' '아미65 2048 코너 데이터')" "OK" ;;
  *) echo "$(printf '%-58s' '아미65 2048 코너 데이터')" "MISSING" ;;
esac
case "$body" in
  *'rankList'*) echo "$(printf '%-58s' '아미65 2048 TOP 30 랭킹 판')" "OK" ;;
  *) echo "$(printf '%-58s' '아미65 2048 TOP 30 랭킹 판')" "MISSING" ;;
esac
case "$body" in
  *'런칭 4주 한정'*) echo "$(printf '%-58s' '아미65 2048 런칭 4주 이벤트 배너')" "OK" ;;
  *) echo "$(printf '%-58s' '아미65 2048 런칭 4주 이벤트 배너')" "MISSING" ;;
esac
case "$body" in
  *'아미65 500ml'*) echo "$(printf '%-58s' '256 아미65 500ml 진화 타일')" "OK" ;;
  *) echo "$(printf '%-58s' '256 아미65 500ml 진화 타일')" "MISSING" ;;
esac
case "$body" in
  *'"id": "history"'*) echo "$(printf '%-58s' '오늘의 역사 코너 데이터')" "OK" ;;
  *'"id":"history"'*) echo "$(printf '%-58s' '오늘의 역사 코너 데이터')" "OK" ;;
  *) echo "$(printf '%-58s' '오늘의 역사 코너 데이터')" "MISSING" ;;
esac
case "$body" in
  *'history__year'*) echo "$(printf '%-58s' '오늘의 역사 연도 배지')" "OK" ;;
  *) echo "$(printf '%-58s' '오늘의 역사 연도 배지')" "MISSING" ;;
esac
case "$body" in
  *'data-storyboard'*) echo "$(printf '%-58s' '오늘의 소식 · 독자 사연 마당 칸')" "OK" ;;
  *) echo "$(printf '%-58s' '오늘의 소식 · 독자 사연 마당 칸')" "MISSING" ;;
esac
case "$body" in
  *'한국농수산TV 선물'*) echo "$(printf '%-58s' '사연 마당 · 실물 선물 약속 없음')" "STILL THERE" ;;
  *) echo "$(printf '%-58s' '사연 마당 · 실물 선물 약속 없음')" "OK" ;;
esac

case "$body" in
  *'"id": "flower"'*|*'"id":"flower"'*|*flowerCorner*) echo "$(printf '%-58s' '꽃꽂이 코너 제거됨')" "STILL THERE" ;;
  *) echo "$(printf '%-58s' '꽃꽂이 코너 제거됨')" "OK" ;;
esac
check "$BASE/assets/i18n.js" "5개 국어 사전"
check "$BASE/assets/game2048.js" "아미65 2048 스크립트"
check "$BASE/images/hero-2048.webp" "아미65 2048 카드 그림"
check "$BASE/images/ami65-bottle-140.webp" "아미65 실물 병 그림"
g2048js=$(curl -s -L --max-time 25 "$BASE/assets/game2048.js")
for pair in 'ranking_2048_list|아미65 2048 랭킹 조회(TOP 30)' 'ranking_2048_submit|아미65 2048 랭킹 제출' '런칭 4주 한정|런칭 4주 이벤트 배너 문구'; do
  pat=${pair%%|*}; label=${pair##*|}
  case "$g2048js" in
    *"$pat"*) echo "$(printf '%-52s' "game2048.js · $label")" "OK" ;;
    *) echo "$(printf '%-52s' "game2048.js · $label")" "MISSING" ;;
  esac
done
check "$BASE/assets/inquiry.js" "글로벌 문의 접수처 설정"
check "$BASE/assets/points.js" "포인트 지갑·사연·라디오 퀴즈 서버 설정"
i18n=$(curl -s -L --max-time 25 "$BASE/assets/i18n.js")
for pair in 'bannerTitle|출석 배너 문구' 'sbLead|사연 마당 문구' 'qTitle|라디오 퀴즈 문구' 'mallBtn|자사몰 교환 단추'; do
  pat=${pair%%|*}; label=${pair##*|}
  case "$i18n" in
    *"\"$pat\""*) echo "$(printf '%-52s' "i18n · $label")" "OK" ;;
    *) echo "$(printf '%-52s' "i18n · $label")" "MISSING" ;;
  esac
done
appjs=$(curl -s -L --max-time 25 "$BASE/assets/app.js")
for pair in 'EP_POINTS|포인트 서버 연동' 'data-pts-banner|표지 출석 배너' 'initStoryBoard|사연 마당 스크립트' 'submitQuiz|라디오 퀴즈 응모' 'ptsAttend|출석 적립'; do
  pat=${pair%%|*}; label=${pair##*|}
  case "$appjs" in
    *"$pat"*) echo "$(printf '%-52s' "app.js · $label")" "OK" ;;
    *) echo "$(printf '%-52s' "app.js · $label")" "MISSING" ;;
  esac
done
check "$BASE/images/hero-kculture.webp" "K-컬처 카드 그림"
check "$BASE/audio/$DATE-poem.mp3" "시 낭독 MP3"
check "$BASE/assets/style.css" "스타일"
check "$BASE/assets/app.js" "스크립트"
check "$BASE/assets/pwa.js" "홈 화면 설치 도우미 스크립트"
check "$BASE/manifest.webmanifest" "홈 화면 설치 설정(manifest)"
check "$BASE/sw.js" "오프라인 도우미(Service Worker)"
check "$BASE/icons/icon-192.png" "홈 화면 아이콘 192"
check "$BASE/icons/icon-512.png" "홈 화면 아이콘 512"
check "$BASE/icons/icon-192-maskable.png" "홈 화면 아이콘 192(마스커블)"
check "$BASE/icons/icon-512-maskable.png" "홈 화면 아이콘 512(마스커블)"
check "$BASE/icons/apple-touch-icon-180.png" "아이폰 홈 화면 아이콘"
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
check "$BASE/images/hero-history.webp" "오늘의 역사 카드 그림"
check "$BASE/images/hero-gratitude.webp" "감사일기 카드 그림"
check "$BASE/images/hero-news.webp" "오늘의 소식 카드 그림"
check "$BASE/images/hero-slang.webp" "손주 신조어 카드 그림"
check "$BASE/images/hero-companion.webp" "반려동물·식물 카드 그림"
check "$BASE/images/style-outing.webp" "스타일 룩"
check "$BASE/images/curator.webp" "명화 큐레이터 얼굴"
check "$BASE/images/art-sunflowers.webp" "명화 1 · 해바라기"
check "$BASE/images/art-starry-night.webp" "명화 2 · 별이 빛나는 밤"
check "$BASE/images/art-impression-sunrise.webp" "명화 3 · 인상·해돋이"
check "$BASE/images/art-water-lilies.webp" "명화 4 · 수련"
check "$BASE/images/art-gleaners.webp" "명화 5 · 이삭 줍는 사람들"
check "$BASE/images/art-ssireum.webp" "명화 6 · 씨름"
check "$BASE/images/art-wolha-jeongin.webp" "명화 7 · 월하정인"
check "$BASE/images/art-two-sisters.webp" "명화 8 · 두 자매"
check "$BASE/audio/art-sunflowers.mp3" "명화 해설 음성"

# 홈 화면 설치(PWA) — 설정 내용과 첫 화면 태그까지 확인
mf=$(curl -s -L --max-time 25 "$BASE/manifest.webmanifest")
for pair in '"name": "에브리데이 포스트"|설치 이름' '"start_url": "/senior-daily/"|시작 주소' '"scope": "/senior-daily/"|설치 범위' '"display": "standalone"|앱처럼 열기' 'icon-192-maskable.png|마스커블 아이콘 연결' 'icon-512.png|큰 아이콘 연결'; do
  pat=${pair%%|*}; label=${pair##*|}
  case "$mf" in
    *"$pat"*) echo "$(printf '%-52s' "manifest · $label")" "OK" ;;
    *) echo "$(printf '%-52s' "manifest · $label")" "MISSING" ;;
  esac
done
html=$(curl -s -L --max-time 25 "$BASE/")
for pair in 'rel="manifest"|manifest 연결' 'apple-touch-icon-180.png|아이폰 아이콘' 'apple-mobile-web-app-capable|아이폰 앱 모드' 'name="theme-color"|테마 색' 'id="homeBtn"|🏠 홈 단추' 'data-install|홈 화면에 깔기 단추' 'assets/pwa.js|설치 도우미 스크립트 연결' 'id="pointsBtn"|🎁 포인트 단추' 'id="pointsModal"|포인트 지갑 모달' 'assets/points.js|포인트 서버 설정 연결'; do
  pat=${pair%%|*}; label=${pair##*|}
  case "$html" in
    *"$pat"*) echo "$(printf '%-52s' "첫 화면 · $label")" "OK" ;;
    *) echo "$(printf '%-52s' "첫 화면 · $label")" "MISSING" ;;
  esac
done

echo
echo "· 오늘 호 주소: $BASE/?date=$DATE"
