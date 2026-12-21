# 🎮 아미65 2048 랭킹 — 서버(Apps Script) 한 번만 배포하면 끝

에브리데이 포스트의 **아미65 2048** 랭킹은 **포인트 지갑과 같은 구글 시트**
`에브리데이포스트_포인트_DB`(`1ZHOOvO3-9Os4b5BN3dTsLggLLvzmaUn_8zI9b0MWsu4`)의
**`2048랭킹`** 탭과 같은 Apps Script 웹앱(`assets/points.js` 의 endpoint)을 씁니다.

- 시트 탭 `2048랭킹`은 **이미 만들어 두었습니다** (A1:K1 머리글 포함).
- 저장소의 `tools/apps_script_points.gs` 에는 새 액션 두 개가 이미 들어 있습니다:
  - `ranking_2048_list` — 이번 주(월~일) **TOP 30** 조회 (기본·최대 `limit` 30, 전화번호 없음 · 이름 마스킹)
  - `ranking_2048_submit` — 내 최고 점수 올리기 (한 주에 한 사람 한 줄)
- **아직 라이브 웹앱에는 이 두 액션이 배포되지 않았습니다**(현재 배포본은 `unknown_action` 응답).
  그동안 게임은 이 기기에 기록을 임시 보관(`ep2048_rank_local`)하고 화면에
  "서버 랭킹 연동 대기 중"이라고 밝힙니다. 배포가 끝나면 임시 기록을 자동으로 다시 올립니다.

## 배포 순서 (약 2분, 대표 계정 tourpd70@gmail.com)

1. Apps Script 편집기를 연다 →
   https://script.google.com/d/1UAO6rWl4FgphK60FPQBvFA4aFxSthwcn3OFriWolSbunDy-dJHnh3Bk-/edit
2. 편집기의 기존 코드를 모두 지우고, 저장소의 **`tools/apps_script_points.gs` 전체**를 붙여넣고 **저장**(💾).
3. 오른쪽 위 **배포 → 배포 관리** → 지금 쓰는 웹 앱 배포 오른쪽 **✏️ 수정** →
   **버전: 새 버전** → **배포**.
   - 이렇게 하면 주소(`/exec`)가 그대로라 `assets/points.js` 를 고칠 필요가 없습니다.
   - "새 배포"로 만들면 주소가 바뀌므로 꼭 **기존 배포를 수정**하세요.
4. 확인 (1분 뒤):
   - 브라우저에서:
     `https://script.google.com/macros/s/AKfycbykr62wdtjHjqijGxF8aqkUxU76xw8-80Ap69g876QXrhdpss7kM8RqtEWvvfF_zUaW/exec?health=1`
     → `"ranking2048":0` 이 보이면 성공.
   - `...?action=ranking_2048_list` → `{"ok":true,"week":"...","top":[]}` 가 나오면 성공.
5. 에브리데이 포스트 **아미65 2048** 카드에서 한 판 놀고 **내 기록 올리기** → TOP 30에 내 닉네임이 보이고,
   시트 `2048랭킹` 탭에 줄이 생겼는지 확인.

## 저장 구조 (`2048랭킹` 탭)

| 열 | 이름 | 내용 |
|---|---|---|
| A | id | `R2048-YYYYMMDD-HHMMSS-####` |
| B | created_at | 마지막 갱신 시각 |
| C | week | 그 주 월요일 날짜 (`YYYY-MM-DD`) — 주간 기준 |
| D | phone | 휴대폰 번호 (동명이인 구분용, **응답에 절대 포함하지 않음**) |
| E | device | 기기 ID (`seniorDaily.points.viewer` 또는 익명 기기 ID) |
| F | nickname | 사용자가 적은 닉네임 원문 (관리용) |
| G | name_masked | 공개용 이름 (**김*수** 처럼 가운데를 가림) |
| H | score | 점수 |
| I | max_tile | 최고 타일 |
| J | tier | 등급 (입문·초급·중수·고수·달인·명인·전설 — 서버가 타일로 다시 계산) |
| K | achieved_at | 달성 날짜 (`YYYY-MM-DD`) |

- 한 주 = **월요일 0시 ~ 일요일 자정(한국 시간)**. 매주 월요일이 지나면 지난주 줄은 보관만 되고 랭킹에서 빠집니다.
- 한 사람(전화번호 또는 기기 ID)은 그 주에 **한 줄**만 남고, 더 높은 점수가 들어오면 그 줄을 새 점수로 고칩니다.
- 점수는 16 이상 ~ 5,000,000 이하, 최고 타일은 2의 거듭제곱(4 이상)만 받습니다.
