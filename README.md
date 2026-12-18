# 에브리데이 포스트 (Everyday Post)

매일 아침 7시 · 세대를 잇는 일간지 (v2 · 카드 덱)

50대 이상 어른을 위한 매일 아침 인터넷 신문 「에브리데이 포스트」입니다. 설치도, 회원가입도, 돈도 들지 않습니다.
정적 사이트(GitHub Pages)라 서버·호스팅 비용이 0원입니다.

- 주소: **https://tourpd.github.io/senior-daily/**
- 발행: 매일 오전 7시 (새 호가 `data/` 에 쌓입니다)
- 지난 호: 상단 오른쪽 **‘지난 호’** 목록에서 날짜로 이동
- 넘기기: 화면을 **좌우로 쓱**, 또는 아래 **◀ 이전 / 다음 ▶**, 키보드 ←/→, 위 코너 칩

## 지면 구성 (한 호 = 열일곱 장, 한 화면에 한 장)

| 번호 | 코너 | 파일 | 내용 |
|---|---|---|---|
| 00 | 오늘의 마음 한 줄 | (meta.quote, `quote.i18n`) | 명언 + 짧은 해설, 창간사는 ‘자세히 보기’ · 다섯 개 국어 · 그림 `images/hero-quote.webp`은 30대 여자 선생님 캐릭터 |
| 01 | 세 줄 미리 감사 일기 | 13-gratitude.html | 세 줄 입력(말로 쓰기) · 날짜별 저장(localStorage) · 감사 카드 PNG 저장·보내기 |
| 02 | 오늘의 소식 | 14-news.html | 나라 방침·혜택 3건(기한·신청처·출처) + 국내·해외 따뜻한 소식 3건 |
| 03 | 🇰🇷 K-컬처 & K-힐링 (칩: K-컬처) | 17-kculture.html | **다섯 개 국어** · 네 탭: 왜 지금 한국인가(K-의료·한의학) / 시니어 건강·피부 / 서울 밖 힐링 코스·촬영지×전통시장 / 0원 글로벌 문의 창구 |
| 04 | 📜 오늘의 역사 | 03-history.html | 날짜별 국내·해외·인류사 3~4건 · 연도 배지·제목·‘오늘 우리에게’ 해설 · `images/hero-history.webp` (30대 역사 선생님) |
| 05 | 오늘의 명화 큐레이터 | 11-art.html | 명화 1점 + 큐레이터 해설 3줄 · 40초 음성 · 8점 돌아가며 · **그림을 누르면 전체 화면 확대(라이트박스, 1×→2×→3× · 두 번 누르기 · 손가락 벌리기 · 밀어 보기)** |
| 06 | 오늘의 꽃꽂이 | 12-flower.html | 계절 꽃 네 가지 + 네 단계 순서 도해 · 음성 · 5가지 돌아가며 |
| 07 | 요일별 맞춤 운동 | 01-exercise.html | AI 체조 강사 + 유튜브 자리(`youtubeId`) + 30초 타이머 3동작 |
| 08 | 배워보세요 | 02-learn.html | 동백꽃 4단계 그리기 · 4개국어 듣기 |
| 09 | 젊은 세대 이해하기 (칩: 세대이해) | 15-slang.html | 요즘 노는 법·유행 3가지(네컷사진·러닝크루·톡 문화) + 신조어 2개(뜻·손주 예문·말 거는 법) + 퀴즈 2문제 · `_shared/slang.json` 에서 날마다 회전 |
| 10 | 귀로 듣는 책 | 03-listen.html | 시 낭독 · 옛이야기 낭독 (MP3) |
| 11 | 오늘은 뭐 먹을까? | 04-food.html | AI 셰프의 1인분 건강 밥상 · 장보기 복사 · 키트 자리 |
| 12 | 오늘의 스타일 코디 | 09-style.html | 내 사진 + 나들이·모임·겨울 룩 3가지, 저장 |
| 13 | 내 사진, 그 시절로 | 05-photo.html | 사진 1~2장 + 글귀 → 옛날 사진/엽서 (Canvas) |
| 14 | 오목 한판 | 10-omok.html | **오목 전용 전체화면 바둑판**(`position:fixed; inset:0; z-index:999`, 판이 화면 가로 98vw) · 모바일 기본 **13×13 큰 판** / 데스크톱 기본 15×15 정식판을 상단에서 한 번에 전환 · 터치 미리보기 돌(누르고 끌어 맞춘 뒤 떼면 착수) · 1.5배 확대 토글 · AI 대국, 승률·급수(18급→1급→초단) 저장 · `layout:"board"` |
| 15 | 두뇌 놀이터 | 06-playground.html | **오늘의 학습지 / 내 급수 도전** 2트랙 · 네 탭: 가로세로 낱말 · 칠교놀이(8문제) · 산수·수 논리 · 기억력 꼬리물기 + 두뇌 퀴즈·딱지접기 · `layout:"board"` |
| 16 | 반려동물 · 반려식물 | 16-companion.html | 요일별 기본(월·목 강아지 / 화·금 고양이 / 수·토·일 식물) · 접종·심장사상충 계산기(localStorage) · 우리 집 환경에 맞는 식물 찾기 |

어르신 친화 기능: 글자 크기 3단계(보통/크게/아주 크게, 브라우저에 기억),
오늘의 출석 도장(연속 출석일수), 코너마다 **링크 복사 / 친구에게 보내기**,
게임·체험 카드는 좁은 화면에서 그림을 접어 조작판에 자리를 내줍니다.
모바일(≤640px)에서 오목 카드를 열면(해시 `#omok`·코너 칩·넘기기) 상·하단 막대까지 가리는 전용 전체화면 바둑판이 바로 열립니다(✕ 나가기로 카드로 복귀).

**모바일 지면 규칙(≤899px)** — 카드 한 장이 그림·본문·공유줄까지 통째로 위아래로 움직입니다.
그림(`.card__hero`, 220~240px, `object-position: center 16%`로 얼굴·머리 우선)이 글과 함께 위로 올라가 읽는 자리가 화면 전체로 넓어지고,
좌우로 밀어 넘기기와 조작판(`layout:"board"`, 오목·놀이터)의 화면 가득 배치는 그대로입니다.
상단 브랜드·도구(언어·글자 크기·출석·ⓘ) 줄은 360px 폭에서도 한 줄에 겹치지 않게 서고,
그보다 좁으면 브랜드를 깎는 대신 도구 줄이 아래로 내려갑니다.

## 다섯 개 국어 (한국어 · English · 日本語 · 中文 · Español)

상단 오른쪽 **🌏 언어** 단추에서 고릅니다. 고른 언어는 브라우저에 기억되고(`localStorage`),
주소에 `?lang=en` 처럼 붙여 바로 보낼 수도 있습니다(`ko` · `en` · `ja` · `zh` · `es`).

| 무엇이 바뀌나 | 어디에 있나 |
|---|---|
| 사이트 제목·부제, 위쪽 단추, 코너 칩 17개, 이전/다음·링크 복사·친구에게 보내기, 출석·지난 호 | `assets/i18n.js` (`UI`, `SECTIONS`) |
| 명언(본문·해설·출처) | 그 호 `meta.json` 의 `quote.i18n` |
| K-컬처 네 탭 전 문항 | `content/_shared/kculture.json` (언어별 본문) |
| 두뇌 놀이터·오목 조작 레이블 | `assets/i18n.js` (`OMOK`, `BRAIN`) |
| 그 밖의 코너 본문 | 한국어 그대로 + 카드 위에 한 줄 안내("This section is in Korean …") |

- 서버·번역 API 없이 **정적 사전**만 씁니다(0원). 언어를 더하려면 `assets/i18n.js` 의 `LANGS` 와 각 사전에 같은 키를 넣고, `tools/verify.sh` 의 `check_i18n` 이 키가 빠짐없이 같은지 확인합니다.
- 언어를 바꾸면 읽던 자리(몇 번째 장)를 그대로 두고 다시 그립니다(`setLang`).

## 🌏 0원 글로벌 문의 창구 (K-컬처 네 번째 탭)

외국 독자가 이름·국가·언어·관심 분야·이메일/연락처를 남기면 Google Sheet 에 쌓입니다.

- 시트: `에브리데이포스트_글로벌문의_DB` (탭 `문의`, 열 `created_at … updated_at`)
- 웹앱: `tools/apps_script_inquiry.gs` (Apps Script 웹앱, `실행=나`, `액세스=모든 사용자`)
- 주소는 `assets/inquiry.js` 의 `window.EP_INQUIRY.endpoint` 한 곳에만 있습니다. 주소를 바꾸면 이 파일만 고치면 됩니다.
- 같은 이메일로 다시 보내면 새 줄을 만들지 않고 그 줄을 고칩니다(`action:"update"`). 스팸은 숨은 칸(honeypot)과 동의 체크로 거릅니다.
- 알림 메일을 끄려면 `apps_script_inquiry.gs` 의 `NOTIFY_TO` 를 빈 문자열로 두고 다시 배포합니다.
- 문의는 **정보 안내**일 뿐 진료 예약 대행이 아니라는 문구가 폼 아래에 늘 붙습니다.

## 📲 홈 화면에 깔기 (PWA)

휴대폰 홈 화면에 신문 아이콘을 놓고 앱처럼 여는 기능입니다. 설치비·회원가입 없이 됩니다.

- **어디서 깔리나** — 안드로이드 크롬에서 `beforeinstallprompt` 를 잡으면 첫 장의 **‘📲 홈 화면에 깔기’** 단추 한 번으로 설치 창이 뜹니다.
  아이폰 사파리·카카오톡 같은 앱 안 브라우저·컴퓨터에서는 같은 단추가 **차례 안내 판**을 띄웁니다(`assets/pwa.js` 의 `stepsFor`).
- **단추가 있는 곳** — 첫 장(00 번) 본문 위 띠 · ⓘ 안내 판 맨 위 · 크롬 주소창의 설치 아이콘. 이미 홈 화면 앱으로 열었을 때(`display-mode: standalone` 또는 `navigator.standalone === true`)만 감추고, 일반 브라우저·앱 안 브라우저에서는 첫 장에 늘 보입니다(✕는 지금 화면에서만 잠시 접음).
- **안내 판 문구** — 안드로이드 인앱은 `⋯ → Chrome으로 열기`, 아이폰 인앱은 `⋯ → Safari로 열기 → 공유(□↑) → 홈 화면에 추가`, 아이폰 Safari는 `공유(□↑) → 홈 화면에 추가` 로 나뉩니다. 앱 안 WebView가 `standalone`으로 잘못 보고해도 `inApp()`(UA의 `KAKAOTALK`·`NAVER(inapp`·`; wv)`·`Pickle` 등)을 먼저 확인해 설치된 앱으로 오인하지 않습니다.
- **아이콘** — `python3 tools/make_pwa_icons.py --final` 로 다시 그립니다(산호 원 + 크림색 ‘포’). maskable 판은 안전영역(가운데 80%) 안에 심볼만 들어가게 따로 그립니다.
- **Service Worker 는 network-first** — 화면·자료·CSS·JS를 늘 그물에서 먼저 받아 새 호가 바로 보이고, 그물이 끊겼을 때만 마지막으로 받아 둔 것을 내놓습니다.
  소리 파일(`/audio/`)과 2MB 넘는 파일은 담지 않고, 캐시 이름(`ep-v1-…`)이 바뀌면 지난 판 캐시는 지웁니다. **새 호를 올려도 캐시를 손댈 필요가 없습니다.**
- `tools/verify.sh` 가 `manifest.webmanifest`·`sw.js`·아이콘 5종·첫 화면의 설치 태그를 함께 확인합니다.

## 폴더

```
index.html            화면 뼈대 (브랜드·언어·글자 크기·출석·코너 칩·덱·넘기기)
assets/style.css      디자인 (카드 덱, 코너별 컴포넌트, K-컬처·문의 폼)
assets/app.js         덱·언어·글자크기·출석·타이머·퀴즈·감사일기·신조어·반려·스타일·오목·낱말·사진·K-컬처
assets/i18n.js        다섯 개 국어 사전 (UI·코너 이름·오목·놀이터)
assets/inquiry.js     글로벌 문의 웹앱 주소
assets/pwa.js         홈 화면 설치 도우미 (설치 창·안내 판·Service Worker 등록)
manifest.webmanifest  홈 화면 설치 설정 (이름·아이콘·standalone)
sw.js                 Service Worker (network-first · 오프라인 대비)
icons/                홈 화면 아이콘 (192·512 · maskable · apple-touch 180)
content/_shared/kculture.json · .html   K-컬처 네 탭 본문(5개 국어)과 틀
data/issues.json      지난 호 목록
data/YYYY-MM-DD.json  한 호의 데이터 (코너 HTML 포함, build_issue.py가 만듦)
content/YYYY-MM-DD/   그 호의 원본 (meta.json + 코너 HTML 조각)
audio/                낭독 MP3
images/               캐릭터·코너 그림(webp), 배경·도해
tools/                제작 도구 (apps_script_inquiry.gs 포함)
```

## 한 호 더 만들기

1. `content/<날짜>/` 폴더를 만들고 `meta.json` 과 코너 HTML 조각을 씁니다.
   `meta.json` 의 `sections[]` 순서가 카드 순서입니다. 각 항목:
   `id, num, kicker, title, sub, file, hero, heroAlt, shareText` (+ 선택 `focus: true`, `youtubeId`).
2. `python3 tools/make_audio.py <날짜>` — 낭독 MP3 (edge-tts).
3. `python3 tools/build_issue.py` — `data/<날짜>.json` + `data/issues.json`.
4. `bash tools/deploy.sh "<날짜> 제N호"` — 빌드·커밋·푸시·Pages 확인.
5. 1~3분 뒤 라이브에서 확인.

`meta.json` 의 최상위 `crossword`(낱말판)와 `styleLooks`(코디 3종)는 카드가 직접 읽습니다.
낱말 단서는 `번호+가로/세로` 또는 **낱말 이름** 으로 적으면 됩니다(이름으로 적는 편이 안전).

### 명화 · 꽃꽂이 (모든 호가 함께 쓰는 자료)

`build_issue.py` 가 `content/_shared/art.json` 과 `content/_shared/flowers.json` 을 읽어 모든 호에 실어 보냅니다.
날짜마다 다른 그림·꽃이 걸리도록 **그날의 선택(`artToday`·`flowerToday`)도 빌드할 때 정해집니다.**
새 호를 만들 때 이 두 코너는 손대지 않아도 됩니다.

| 파일 | 무엇 |
|---|---|
| `content/_shared/art.json` | 명화 8점 — 작가·연대·소장처·감상 포인트 3·긴 해설·대본(narration) |
| `content/_shared/flowers.json` | 꽃꽂이 5가지(계절별) — 꽃 재료·화병·4단계·손질법·대본 |
| `content/_shared/slang.json` | 손주 신조어 12가지 — 뜻·손주 예문·손주에게 답하는 말·퀴즈 (날마다 두 개씩) |
| `content/_shared/tangram.json` | 칠교 문제 8가지 — 조각 배치·정답 좌표(`tools/make_tangram_json.py` 가 만듦) |
| `images/art-*.webp` | 저작권이 끝난 명화(퍼블릭 도메인, 위키미디어 공용) |
| `images/flower-*.webp` | 꽃꽂이 완성 사진(`images` CLI 로 생성) |
| `images/flower-step-1~4.svg` | 꽃꽂이 네 단계 도해 |
| `images/curator.webp` · `florist.webp` | AI 큐레이터·플로리스트 얼굴 |
| `audio/art-<slug>.mp3` · `audio/flower-<slug>.mp3` | 해설 음성(날짜와 무관한 고정 이름) |

- 해설 음성은 `python3 tools/make_curation_audio.py --seconds` 로 만듭니다(edge-tts). 없는 것만 만들고, `--all` 이면 전부 다시 만듭니다.
- 그림·꽃을 새로 넣으려면 두 JSON 에 항목을 더하고, 그림은 webp(긴 변 1200px 안팎), 꽃은 1100px 안팎으로 넣은 뒤 음성을 만드시면 됩니다.

## 그림 도구

- `images` CLI — 캐릭터·코너 그림 생성(스킬 `media-generation` 참고). 결과는 webp로 변환해 `images/`에.
- `python3 tools/make_backgrounds.py` — 옛 골목·시골 마을 배경 PNG
- `python3 tools/make_illustrations.py` — 운동 3동작·동백꽃 4단계·딱지 4단계 SVG
- `tools/AI체조강사_영상_제작지시문.md` — 유튜브 체조 쇼츠 제작 지시문

### 칠교 문제 만들기

`content/_shared/tangram.json` 은 `python3 tools/make_tangram_json.py` 가 만듭니다. 문제를 더하려면 그 파일의 `PUZZLES` 에 도형(정수 좌표, 면적 = 조각 면적 합)·쓸 조각·단계·힌트를 적고 다시 실행하면 됩니다. 정답은 `tools/tangram_design.py` 의 정확 덮기 풀이로 찾으므로, 풀 수 없는 도형을 넣으면 《풀지 못했습니다》로 멈춥니다.

## 저작권·개인정보

- 시 「서시」: 윤동주(1917~1945) — 보호기간 만료로 자유 이용 / 「콩쥐팥쥐」는 다시 쓴 글
- 명화: 반 고흐·모네·밀레·르누아르·김홍도·신윤복 등 **저작재산권 보호기간이 지난 그림**만. 그림마다 작가·소장처·출처(위키미디어 공용)를 카드에 적습니다.
- 꽃꽂이 사진·캐릭터 얼굴: `images` CLI 로 새로 만든 그림
- 음성: edge-tts 인공지능 합성 음성
- 사진(스타일·추억사진)과 감사 일기·반려동물 접종 기록은 **브라우저 안에서만** 처리하고(localStorage) 서버로 보내지 않습니다.
- 오늘의 소식은 보건복지부·질병관리청·지자체 보도자료처럼 **실제 확인된 내용만** 싣고 카드에 출처를 밝힙니다.
- K-컬처의 제도 안내(65세 이상 외래 정액제 등)는 **국민건강보험법 시행규칙 별표 3** 기준을 적고, 시설 요금·운영시간은 그 시설이 공개한 값만 씁니다.
- K-컬처에는 **다른 나라·다른 병원과 견주는 문구(비교광고)와 ‘치료 보장·완치’ 문구를 넣지 않습니다.** 진료 예약을 대행하지도 않습니다(카드 안 ⚠️ 문구 고정).
- 광고·상품 링크는 실제 상품이 확인된 것만. 지금은 ‘자리’만 둡니다.
