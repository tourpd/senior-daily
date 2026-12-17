# 에브리데이 포스트 (Everyday Post)

매일 아침 7시 · 세대를 잇는 일간지 (v2 · 카드 덱)

50대 이상 어른을 위한 매일 아침 인터넷 신문 「에브리데이 포스트」입니다. 설치도, 회원가입도, 돈도 들지 않습니다.
정적 사이트(GitHub Pages)라 서버·호스팅 비용이 0원입니다.

- 주소: **https://tourpd.github.io/senior-daily/**
- 발행: 매일 오전 7시 (새 호가 `data/` 에 쌓입니다)
- 지난 호: 상단 오른쪽 **‘지난 호’** 목록에서 날짜로 이동
- 넘기기: 화면을 **좌우로 쓱**, 또는 아래 **◀ 이전 / 다음 ▶**, 키보드 ←/→, 위 코너 칩

## 지면 구성 (한 호 = 열여섯 장, 한 화면에 한 장)

| 번호 | 코너 | 파일 | 내용 |
|---|---|---|---|
| 00 | 오늘의 마음 한 줄 | (meta.quote) | 명언 + 짧은 해설, 창간사는 ‘자세히 보기’ |
| 01 | 세 줄 미리 감사 일기 | 13-gratitude.html | 세 줄 입력(말로 쓰기) · 날짜별 저장(localStorage) · 감사 카드 PNG 저장·보내기 |
| 02 | 오늘의 소식 | 14-news.html | 나라 방침·혜택 3건(기한·신청처·출처) + 국내·해외 따뜻한 소식 3건 |
| 03 | 추억의 4컷 만화 | 03-comic.html | 어르신 일상 4컷 + 말풍선 |
| 04 | 오늘의 명화 큐레이터 | 11-art.html | 명화 1점 + 큐레이터 해설 3줄 · 40초 음성 · 8점 돌아가며 |
| 05 | 오늘의 꽃꽂이 | 12-flower.html | 계절 꽃 네 가지 + 네 단계 순서 도해 · 음성 · 5가지 돌아가며 |
| 06 | 요일별 맞춤 운동 | 01-exercise.html | AI 체조 강사 + 유튜브 자리(`youtubeId`) + 30초 타이머 3동작 |
| 07 | 배워보세요 | 02-learn.html | 동백꽃 4단계 그리기 · 4개국어 듣기 |
| 08 | 젊은 세대 이해하기 (칩: 세대이해) | 15-slang.html | 요즘 노는 법·유행 3가지(네컷사진·러닝크루·톡 문화) + 신조어 2개(뜻·손주 예문·말 거는 법) + 퀴즈 2문제 · `_shared/slang.json` 에서 날마다 회전 |
| 09 | 귀로 듣는 책 | 03-listen.html | 시 낭독 · 옛이야기 낭독 (MP3) |
| 10 | 오늘은 뭐 먹을까? | 04-food.html | AI 셰프의 1인분 건강 밥상 · 장보기 복사 · 키트 자리 |
| 11 | 오늘의 스타일 코디 | 09-style.html | 내 사진 + 나들이·모임·겨울 룩 3가지, 저장 |
| 12 | 내 사진, 그 시절로 | 05-photo.html | 사진 1~2장 + 글귀 → 옛날 사진/엽서 (Canvas) |
| 13 | 오목 한판 | 10-omok.html | 15×15 AI 대국, 승률·급수(18급→1급→초단) 저장 |
| 14 | 두뇌 놀이터 | 06-playground.html | **오늘의 학습지 / 내 급수 도전** 2트랙 · 네 탭: 가로세로 낱말 · 칠교놀이(8문제) · 산수·수 논리 · 기억력 꼬리물기 + 두뇌 퀴즈·딱지접기 |
| 15 | 반려동물 · 반려식물 | 16-companion.html | 요일별 기본(월·목 강아지 / 화·금 고양이 / 수·토·일 식물) · 접종·심장사상충 계산기(localStorage) · 우리 집 환경에 맞는 식물 찾기 |

어르신 친화 기능: 글자 크기 3단계(보통/크게/아주 크게, 브라우저에 기억),
오늘의 출석 도장(연속 출석일수), 코너마다 **링크 복사 / 친구에게 보내기**,
게임·체험 카드는 좁은 화면에서 그림을 접어 조작판에 자리를 내줍니다.

## 폴더

```
index.html            화면 뼈대 (브랜드·글자 크기·출석·코너 칩·덱·넘기기)
assets/style.css      디자인 (카드 덱, 코너별 컴포넌트)
assets/app.js         덱·글자크기·출석·타이머·퀴즈·감사일기·신조어·반려·스타일·오목·낱말·사진
data/issues.json      지난 호 목록
data/YYYY-MM-DD.json  한 호의 데이터 (코너 HTML 포함, build_issue.py가 만듦)
content/YYYY-MM-DD/   그 호의 원본 (meta.json + 코너 HTML 조각)
audio/                낭독 MP3
images/               캐릭터·코너 그림(webp), 배경·도해
tools/                제작 도구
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
- 광고·상품 링크는 실제 상품이 확인된 것만. 지금은 ‘자리’만 둡니다.
