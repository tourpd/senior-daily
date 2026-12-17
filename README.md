# 어른들의 놀이터 · 시니어 일간지

50대 이상 어른을 위한 매일 아침 인터넷 신문입니다. 설치도, 회원가입도, 돈도 들지 않습니다.
정적 사이트(GitHub Pages)라 서버·호스팅 비용이 0원입니다.

- 주소: **https://tourpd.github.io/senior-daily/**
- 발행: 매일 오전 7시 (새 호가 `data/` 에 쌓입니다)
- 지난 호: 상단 **‘지난 호’** 목록에서 날짜로 이동

## 지면 구성 (한 호에 다섯 코너)

| 번호 | 코너 | 내용 |
|---|---|---|
| 00 | 오늘의 마음 한 줄 | 명언 한 줄 (지면 맨 위) |
| 01 | 요일별 맞춤 운동 | 월 소근육 · 화 대근육 · 수 뇌 운동 · 목 팔 · 금 다리 · 토·일 스트레칭 |
| 02 | 배워보세요 | 그림 따라 그리기 4단계 · 4개국어 하루 한 마디(듣기) |
| 03 | 귀로 듣는 책 | 오늘의 시 낭독 · 옛이야기 낭독 (MP3) |
| 04 | 오늘은 뭐 먹을까? | 제철 재료 레시피 · 간편식 고르는 요령 |
| 05 | 어른들의 놀이터 | 딱지접기 · 내 사진 추억 합성(Canvas) · 두뇌 퀴즈 |

시니어 친화 기능: 글자 크기 3단계(보통/크게/아주 크게, 브라우저에 기억),
오늘의 출석 도장(연속 출석일수, 브라우저 저장), 코너마다 **링크 복사 / 친구에게 보내기**.

## 폴더

```
index.html            화면의 뼈대 (제호·도구막대·출석 도장)
assets/style.css      지면 디자인
assets/app.js         지면 렌더링·글자크기·출석·타이머·퀴즈·사진 합성
data/issues.json      지난 호 목록 (사이트가 제일 먼저 읽는 파일)
data/YYYY-MM-DD.json  한 호의 지면 데이터 (코너 본문 HTML 포함)
content/YYYY-MM-DD/   그 호의 원본 조각 (meta.json + 01~05.html)
audio/                낭독 MP3
images/               배경 그림·도해 SVG
tools/                제작 도구 (아래)
```

## 한 호 더 만들기

1. `content/<날짜>/` 폴더를 만들어 `meta.json` 과 `01~05.html` 조각을 씁니다.
   (`meta.json` 의 `sections[].file` 이 조각 파일 이름입니다.)
2. `python3 tools/make_audio.py <날짜>` — 낭독 MP3 를 만듭니다 (edge-tts).
3. `python3 tools/build_issue.py` — `data/<날짜>.json` 과 `data/issues.json` 을 다시 만듭니다.
4. `git add -A && git commit -m "<날짜> 제N호" && git push`
5. 1~3분 뒤 `https://tourpd.github.io/senior-daily/` 에 새 호가 뜹니다.

## 다시 그리는 도구

- `python3 tools/make_backgrounds.py` — 옛 골목·시골 마을 배경 PNG (PIL, 저작권 없음)
- `python3 tools/make_illustrations.py` — 운동 3동작·동백꽃 4단계·딱지 4단계 SVG

## 저작권

- 시 「서시」: 윤동주(1917~1945) — 저작재산권 보호기간 만료로 자유 이용
- 「콩쥐팥쥐」: 오래된 전래동화를 이 신문에 맞게 다시 씀
- 음성: edge-tts 인공지능 합성 음성 (Microsoft)
- 배경 그림·도해: 이 저장소에서 직접 그린 것 (자유 이용)
