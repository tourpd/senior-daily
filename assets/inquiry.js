/* 에브리데이 포스트 · 글로벌 문의 접수처
   ─────────────────────────────────────────────────────────────
   아래 endpoint 는 구글 Apps Script 웹앱(0원)입니다. 응답은 구글 시트
   「에브리데이포스트_글로벌문의_DB」의 `문의` 탭에 자동으로 쌓입니다.
   - 실행: 나(tourpd70@gmail.com) / 액세스: 모든 사용자
   - 코드 원본: 저장소 `tools/apps_script_inquiry.gs`
   웹앱을 다시 배포해 주소가 바뀌면 이 파일 한 줄만 고치면 됩니다. */
window.EP_INQUIRY = {
  endpoint: 'https://script.google.com/macros/s/AKfycbz74H_r5C4kj-_x1ameEhQHPyt6rLd8XSnMd-QuZh9_n6EByguWkwHyBfkXeZ-2jAe5/exec',
  sheetId: '1ILoG77SDQuQTV0OF6cKbxZM5SImTWJroQxk-EPy4CeY',
  sheetUrl: 'https://docs.google.com/spreadsheets/d/1ILoG77SDQuQTV0OF6cKbxZM5SImTWJroQxk-EPy4CeY/edit'
};
