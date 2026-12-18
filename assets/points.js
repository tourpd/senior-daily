/* 에브리데이 포스트 · 포인트 지갑 · 자사몰 교환 · 사연 마당 · 라디오 퀴즈 서버 설정
   ─────────────────────────────────────────────────────────────────────
   아래 endpoint 는 구글 Apps Script 웹앱(0원)입니다. 응답은 구글 시트
   「에브리데이포스트_포인트_DB」의 회원DB·적립내역·교환신청·사연마당·사연공감·라디오퀴즈·퀴즈응모 탭에 쌓입니다.
   - 실행: 나(tourpd70@gmail.com) / 액세스: 모든 사용자
   - 코드 원본: 저장소 `tools/apps_script_points.gs`
   웹앱을 다시 배포해 주소가 바뀌면 이 파일 endpoint 한 줄만 고치면 됩니다. */
window.EP_POINTS = {
  endpoint: 'https://script.google.com/macros/s/AKfycbykr62wdtjHjqijGxF8aqkUxU76xw8-80Ap69g876QXrhdpss7kM8RqtEWvvfF_zUaW/exec',
  sheetId: '1ZHOOvO3-9Os4b5BN3dTsLggLLvzmaUn_8zI9b0MWsu4',
  sheetUrl: 'https://docs.google.com/spreadsheets/d/1ZHOOvO3-9Os4b5BN3dTsLggLLvzmaUn_8zI9b0MWsu4/edit',
  mallUrl: 'https://kaftv24.cafe24.com'
};
