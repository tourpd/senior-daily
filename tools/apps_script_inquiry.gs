/**
 * 에브리데이 포스트 — 글로벌 문의 접수 서버 (Google Apps Script · 0원)
 * ───────────────────────────────────────────────────────────────
 * 저장처: 구글 시트 「에브리데이포스트_글로벌문의_DB」 › `문의` 탭
 *   A created_at | B name | C country | D lang | E interest | F email | G phone
 *   H message | I source | J status | K consent | L ua | M updated_at
 *
 * 배포 방법(웹 편집기에서)
 *   1) 이 파일 내용 전체를 Code.gs 에 붙여넣기
 *   2) 배포 → 새 배포 → 유형 '웹 앱'
 *      · 설명: 에브리데이 포스트 글로벌 문의
 *      · 다음 사용자로 실행: 나
 *      · 액세스 권한: 모든 사용자
 *   3) 권한 승인(스프레드시트 + 메일 발송) → 배포 → 웹 앱 주소(/exec) 복사
 *   4) 사이트 `assets/inquiry.js` 의 endpoint 에 그 주소를 넣고 푸시
 *
 * 시험: 브라우저에서 <주소>?health=1 을 열면 {"ok":true,"rows":n} 이 보입니다.
 */

var SHEET_ID = '1ILoG77SDQuQTV0OF6cKbxZM5SImTWJroQxk-EPy4CeY';
var SHEET_NAME = '문의';
var NOTIFY_TO = 'tourpd70@gmail.com';   // 새 문의가 오면 이 메일로 알림(끄려면 '')
var MAX_ROWS = 5000;                     // 이보다 많으면 오래된 줄부터 정리

function doGet(e) {
  var p = (e && e.parameter) || {};
  if (p.health || p.ping) {
    return out({ ok: true, rows: countRows(), sheet: SHEET_ID, at: now_() });
  }
  return out({ ok: true, service: 'everyday-post-inquiry', hint: 'POST JSON to this URL' });
}

function doPost(e) {
  try {
    var raw = (e && e.postData && e.postData.contents) || '';
    var d = {};
    try { d = JSON.parse(raw); } catch (err) {
      // 폼 형식(application/x-www-form-urlencoded)으로 와도 받습니다.
      d = (e && e.parameter) || {};
    }

    // 봇 차단(허니팟) — 사람에게는 보이지 않는 칸입니다.
    if (String(d.hp || '').trim()) return out({ ok: true, skipped: 'bot' });

    var name = cut_(d.name, 60);
    var country = cut_(d.country, 60);
    var lang = cut_(d.lang, 8);
    var interest = cut_(d.interest, 80);
    var email = cut_(d.email, 120).toLowerCase();
    var phone = cut_(d.phone, 40);
    var message = cut_(d.message, 500);
    var source = cut_(d.source, 80) || 'everyday-post/kculture';
    var ua = cut_(d.ua, 180);
    var consent = (d.consent === true || d.consent === 'true' || d.consent === 'Y' || d.consent === 'on');

    if (!name) return out({ ok: false, error: 'name_required' });
    if (!email && !phone) return out({ ok: false, error: 'contact_required' });
    if (email && !/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(email)) return out({ ok: false, error: 'email_invalid' });
    if (!consent) return out({ ok: false, error: 'consent_required' });

    var sheet = sheet_();
    var lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      var at = now_();
      var found = findRow_(sheet, email, phone);
      if (found > 0) {
        // 같은 사람이 다시 보내면 새 줄을 만들지 않고 갱신합니다.
        sheet.getRange(found, 1, 1, 13).setNumberFormat('@');
        sheet.getRange(found, 2, 1, 12).setValues([[
          name, country, lang, interest, email, phone, message, source, 'active', 'Y', ua, at
        ]]);
        return out({ ok: true, action: 'update', row: found });
      }
      // '+82 10…' 처럼 +·= 로 시작하는 값을 수식으로 읽지 않도록 글자 서식으로 넣습니다.
      var row = sheet.getLastRow() + 1;
      sheet.getRange(row, 1, 1, 13).setNumberFormat('@');
      sheet.getRange(row, 1, 1, 13).setValues([[
        at, name, country, lang, interest, email, phone, message, source, 'new', 'Y', ua, at
      ]]);
      trim_(sheet);
      notify_(name, country, lang, interest, email, phone, message, at);
      return out({ ok: true, action: 'create', row: row });
    } finally {
      lock.releaseLock();
    }
  } catch (err) {
    return out({ ok: false, error: 'server', detail: String(err && err.message || err) });
  }
}

/* ── 도우미 ─────────────────────────────────────────────── */

function out(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function now_() {
  return Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd HH:mm:ss');
}

function cut_(v, n) {
  return String(v === undefined || v === null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);
}

function sheet_() {
  var ss = SpreadsheetApp.openById(SHEET_ID);
  var sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(['created_at', 'name', 'country', 'lang', 'interest', 'email', 'phone',
      'message', 'source', 'status', 'consent', 'ua', 'updated_at']);
  }
  return sh;
}

function countRows() {
  var sh = sheet_();
  return Math.max(0, sh.getLastRow() - 1);
}

function findRow_(sh, email, phone) {
  var last = sh.getLastRow();
  if (last < 2) return 0;
  var vals = sh.getRange(2, 6, last - 1, 2).getValues(); // F(email) G(phone)
  for (var i = vals.length - 1; i >= 0; i--) {
    var e = String(vals[i][0] || '').toLowerCase();
    var p = String(vals[i][1] || '').replace(/[^0-9]/g, '');
    if (email && e === email) return i + 2;
    if (!email && phone && p && p === phone.replace(/[^0-9]/g, '')) return i + 2;
  }
  return 0;
}

function trim_(sh) {
  var rows = sh.getLastRow() - 1;
  if (rows <= MAX_ROWS) return;
  sh.deleteRows(2, rows - MAX_ROWS);
}

function notify_(name, country, lang, interest, email, phone, message, at) {
  if (!NOTIFY_TO) return;
  try {
    var subject = '[에브리데이 포스트] 새 문의 — ' + name + (country ? ' (' + country + ')' : '');
    var body = [
      '새 글로벌 문의가 접수되었습니다.',
      '',
      '시각: ' + at + ' (KST)',
      '이름: ' + name,
      '국가: ' + (country || '-'),
      '언어: ' + (lang || '-'),
      '관심: ' + (interest || '-'),
      '이메일: ' + (email || '-'),
      '연락처: ' + (phone || '-'),
      '남긴 말: ' + (message || '-'),
      '',
      '시트: https://docs.google.com/spreadsheets/d/' + SHEET_ID + '/edit'
    ].join('\n');
    MailApp.sendEmail(NOTIFY_TO, subject, body);
  } catch (err) {
    // 메일 권한이 없어도 접수는 그대로 둡니다.
  }
}
