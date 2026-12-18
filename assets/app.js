/* ═══════════════════════════════════════════════════════════
   에브리데이 포스트 · 세대를 잇는 일간지 (v2)
   - 한 화면 = 한 장. 좌우로 넘기는 카드 덱 + 무한 순환.
   - data/issues.json 목록 + data/YYYY-MM-DD.json 지면을 읽어 그립니다.
   - 글자 크기 / 출석 도장 / 띠 / 오목 전적은 이 기기(localStorage)에만.
   ═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var FONT_KEY = 'seniorDaily.fontSize';
  var ATT_KEY = 'seniorDaily.attendance';
  var GRAT_KEY = 'seniorDaily.gratitude';
  var COMP_KEY = 'seniorDaily.companion';
  var OMOK_KEY = 'seniorDaily.omok';
  var OMOK_SIZE_KEY = 'seniorDaily.omokSize';
  var omokCtl = null;
  var lastActiveId = null;
  var WEEK = ['일', '월', '화', '수', '목', '금', '토'];
  var SIZES = ['normal', 'large', 'xlarge'];
  function sizeLabel(size) {
    var k = size === 'large' ? 'fontLarge' : (size === 'xlarge' ? 'fontXLarge' : 'fontNormal');
    return ui(k) || '보통';
  }
  var state = { issues: [], index: -1, issue: null };

  /* ═══ 5개 국어 (i18n) ═════════════════════
     사전은 assets/i18n.js(window.EPI18N). ?lang=en 이 가장 세고, 그다음
     이 기기에 기억해 둔 언어(localStorage), 마지막에 브라우저 언어 순서입니다. */
  var I18N = window.EPI18N || { LANGS: [], UI: {}, SECTIONS: {}, OMOK: {}, BRAIN: {}, has: function () { return false; } };
  var LANG_KEY = 'seniorDaily.lang';
  var LANG = 'ko';

  function detectLang() {
    var q = null;
    try { q = new URLSearchParams(location.search).get('lang'); } catch (e) {}
    if (q && I18N.has(q)) return q;
    try { var s = localStorage.getItem(LANG_KEY); if (s && I18N.has(s)) return s; } catch (e) {}
    var nav = String(navigator.language || 'ko').toLowerCase();
    var tries = ['ko', 'en', 'ja', 'zh', 'es'];
    for (var i = 0; i < tries.length; i++) {
      if (nav.indexOf(tries[i]) === 0) return tries[i];
      if (tries[i] === 'zh' && nav.indexOf('cn') === 0) return 'zh';
    }
    return 'ko';
  }
  function dict(packObj, key) {
    if (!packObj) return undefined;
    var p = packObj[LANG] || packObj.ko || {};
    var v = p[key];
    if (v === undefined) v = (packObj.ko || {})[key];
    return v;
  }
  function ui(key) { var v = dict(I18N.UI, key); return v === undefined ? '' : v; }
  function uiFill(key, vars) {
    var s = ui(key);
    Object.keys(vars || {}).forEach(function (k) { s = s.replace(new RegExp('\\{' + k + '\\}', 'g'), vars[k]); });
    return s;
  }
  function secText(id, field) {
    var s = I18N.SECTIONS[id] || null;
    if (!s) return '';
    var p = s[LANG] || s.ko || {};
    return p[field] || (s.ko || {})[field] || '';
  }
  function omokText(key) { var v = dict(I18N.OMOK, key); return v === undefined ? '' : v; }
  function brainText(key) { var v = dict(I18N.BRAIN, key); return v === undefined ? '' : v; }
  function langOf(code) {
    for (var i = 0; i < I18N.LANGS.length; i++) if (I18N.LANGS[i].code === code) return I18N.LANGS[i];
    return { code: code, name: code, short: code.toUpperCase(), flag: '' };
  }

  /* 정적인 글(data-i18n) 바꿔 끼우기 */
  function applyI18n(root) {
    root = root || document;
    document.documentElement.setAttribute('lang', LANG === 'zh' ? 'zh-CN' : (LANG === 'ko' ? 'ko' : LANG));
    $$('[data-i18n]', root).forEach(function (el) {
      var v = ui(el.dataset.i18n);
      if (v) el.textContent = v;
    });
    $$('[data-i18n-html]', root).forEach(function (el) {
      var v = ui(el.dataset.i18nHtml);
      if (v) el.innerHTML = v;
    });
    $$('[data-i18n-title]', root).forEach(function (el) {
      var v = ui(el.dataset.i18nTitle);
      if (v) el.setAttribute('title', v);
    });
    $$('[data-i18n-aria]', root).forEach(function (el) {
      var v = ui(el.dataset.i18nAria);
      if (v) el.setAttribute('aria-label', v);
    });
    $$('[data-i18n-brain]', root).forEach(function (el) {
      var v = brainText(el.dataset.i18nBrain);
      if (v) el.textContent = v;
    });
    var lg = $('#langNow');
    if (lg) lg.innerHTML = '<span class="lang-flag">' + langOf(LANG).flag + '</span> <span class="lang-word">' + escAttr(langOf(LANG).short) + '</span>';
    $$('#langMenu [data-lang]').forEach(function (b) {
      b.setAttribute('aria-current', String(b.dataset.lang === LANG));
      b.classList.toggle('is-on', b.dataset.lang === LANG);
    });
  }

  function setLang(code, opts) {
    if (!I18N.has(code)) return;
    LANG = code;
    try { localStorage.setItem(LANG_KEY, code); } catch (e) {}
    try {
      var u = new URL(location.href);
      if (code === 'ko') u.searchParams.delete('lang'); else u.searchParams.set('lang', code);
      history.replaceState(null, '', u.toString());
    } catch (e) {}
    applyI18n(document);
    if (state.issue && !(opts && opts.silent)) renderIssue(state.issue, { keepPos: true });
  }

  /* ── 작은 도구들 ─────────────────────────── */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parseYmd(s) { var p = String(s).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function longDate(d) {
    return d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + WEEK[d.getDay()] + '요일';
  }
  function mmss(sec) {
    if (!isFinite(sec) || sec < 0) sec = 0;
    sec = Math.floor(sec);
    return pad(Math.floor(sec / 60)) + ':' + pad(sec % 60);
  }
  function baseUrl() { return location.origin + location.pathname.replace(/index\.html?$/, ''); }
  function escAttr(s) {
    return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  var toastTimer = null;
  function toast(msg, ms) {
    var t = $('#toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, ms || 2600);
  }
  function hashStr(s) {
    var h = 2166136261;
    s = String(s);
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function rngFrom(seed) {
    var s = seed >>> 0;
    return function () { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  }
  function pick(arr, rnd) { return arr[Math.floor(rnd() * arr.length) % arr.length]; }

  /* ═══ 글자 크기 ═══════════════════════════ */
  function applyFont(size) {
    document.documentElement.setAttribute('data-size', size);
    var lab = $('#fontLabel');
    if (lab) lab.textContent = sizeLabel(size);
    try { localStorage.setItem(FONT_KEY, size); } catch (e) {}
  }
  function initFont() {
    var saved = 'normal';
    try { saved = localStorage.getItem(FONT_KEY) || 'normal'; } catch (e) {}
    if (SIZES.indexOf(saved) < 0) saved = 'normal';
    applyFont(saved);
    var btn = $('#fontBtn');
    if (btn) {
      btn.addEventListener('click', function () {
        var now = document.documentElement.getAttribute('data-size') || 'normal';
        var i = SIZES.indexOf(now);
        var next = SIZES[(i + 1) % SIZES.length];
        applyFont(next);
        toast(uiFill('fontToast', { size: sizeLabel(next) }));
      });
    }
  }

  /* ═══ 오늘의 출석 도장 ═════════════════════ */
  function loadAtt() {
    var d = { dates: [], best: 0 };
    try {
      var raw = localStorage.getItem(ATT_KEY);
      if (raw) d = JSON.parse(raw) || d;
    } catch (e) {}
    if (!Array.isArray(d.dates)) d.dates = [];
    return d;
  }
  function streakOf(dates) {
    var set = {};
    dates.forEach(function (x) { set[x] = 1; });
    var d = new Date();
    if (!set[ymd(d)]) d.setDate(d.getDate() - 1);
    var n = 0;
    while (set[ymd(d)]) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function initStamp() {
    var data = loadAtt();
    var today = ymd(new Date());
    if (data.dates.indexOf(today) < 0) data.dates.push(today);
    data.dates = data.dates.filter(function (v) { return /^\d{4}-\d{2}-\d{2}$/.test(v); }).sort().slice(-200);
    var streak = streakOf(data.dates);
    if (streak > (data.best || 0)) data.best = streak;
    try { localStorage.setItem(ATT_KEY, JSON.stringify(data)); } catch (e) {}

    var seal = $('#stampSeal');
    if (seal) seal.textContent = String(streak);
    var text = streak >= 2
      ? uiFill('stampMulti', { n: streak })
      : ui('stampFirst');
    if (data.best > 1) text += ' <span style="color:#8b8072">(' + data.best + ')</span>';
    var t = $('#stampText');
    if (t) t.innerHTML = text;

    var week = $('#stampWeek');
    if (week) {
      week.innerHTML = '';
      var set = {};
      data.dates.forEach(function (x) { set[x] = 1; });
      for (var i = 6; i >= 0; i--) {
        var d = new Date();
        d.setDate(d.getDate() - i);
        var s = document.createElement('span');
        s.textContent = WEEK[d.getDay()];
        s.title = longDate(d);
        if (set[ymd(d)]) s.className = 'on';
        week.appendChild(s);
      }
    }
  }

  /* ═══ 🎁 포인트 지갑 · 출석 · 자사몰 교환 · 사연 마당 · 라디오 퀴즈 ════════
     - 무로그인 체험: 출석·오목·두뇌 놀이터로 모은 포인트는 브라우저(pending)에
       쌓였다가, 처음 이름·전화번호를 등록할 때 웰컴 3,000P와 함께 서버로 합산됩니다.
     - 등록 뒤에는 모든 적립·교환을 Apps Script 웹앱(에브리데이포스트_포인트_DB)이 처리합니다. */
  var PTS_KEY = 'seniorDaily.points';
  var PTS_CFG = window.EP_POINTS || {};
  var PTS_RULES = { attend: 50, attend_streak7: 300, omok_play: 30, omok_win: 100, brain_3: 100, story_submit: 100 };
  var PTS_ITEMS = [
    { id: 'p3000', cost: 3000, nameKey: 'item1', descKey: 'item1Desc' },
    { id: 'p5000', cost: 5000, nameKey: 'item2', descKey: 'item2Desc' },
    { id: 'p10000', cost: 10000, nameKey: 'item3', descKey: 'item3Desc' }
  ];
  var PTS_REASON_KEY = {
    welcome: 'reasonWelcome', attend: 'reasonAttend', attend_streak7: 'reasonAttend7',
    omok_play: 'reasonOmokPlay', omok_win: 'reasonOmokWin', brain_3: 'reasonBrain3',
    story_submit: 'reasonStory', radio_quiz: 'reasonQuiz', redeem: 'reasonRedeem',
    story_popular: 'reasonStory', pending_merge: 'reasonPending'
  };
  var ptsState = null;
  var ptsView = {
    tab: 'wallet', sort: 'popular', stories: [], storyTotal: 0, storyLimit: 10,
    quiz: null, quizLoaded: false, quizLoading: false, quizResult: '', quizResultKind: '',
    busy: false, sbBusy: false
  };
  var ptsBootHash = '';
  var ptsModalOpen = false;

  function pt(key) { var v = dict(I18N.POINTS, key); return v === undefined ? '' : v; }
  function ptFill(key, vars) {
    var s = pt(key);
    Object.keys(vars || {}).forEach(function (k) { s = s.replace(new RegExp('\\{' + k + '\\}', 'g'), vars[k]); });
    return s;
  }
  function ptsNum(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function ptsToday() {
    var d = new Date();
    var t = new Date(d.getTime() + d.getTimezoneOffset() * 60000 + 9 * 3600000);
    return t.getFullYear() + '-' + pad(t.getMonth() + 1) + '-' + pad(t.getDate());
  }
  function ptsNormPhone(v) {
    var s = String(v === undefined || v === null ? '' : v).replace(/[^0-9]/g, '');
    if (s.indexOf('82') === 0 && s.length >= 11 && s.charAt(2) === '1' && s.charAt(3) === '0') s = '0' + s.slice(2);
    if (/^10\d{8}$/.test(s)) s = '0' + s;
    return /^01[016789]\d{7,8}$/.test(s) ? s : '';
  }
  function ptsFmtPhone(p) {
    p = String(p || '');
    return p.length === 11 ? p.slice(0, 3) + '-' + p.slice(3, 7) + '-' + p.slice(7) : p;
  }
  function ptsLoad() {
    var d = {
      phone: '', name: '', balance: 0, streak: 0, best: 0, lastAttend: '',
      today: {}, history: [], redemptions: [], pending: [], viewer: '', syncedAt: 0
    };
    try {
      var raw = localStorage.getItem(PTS_KEY);
      if (raw) {
        var o = JSON.parse(raw) || {};
        Object.keys(d).forEach(function (k) { if (o[k] !== undefined) d[k] = o[k]; });
      }
    } catch (e) {}
    if (!Array.isArray(d.pending)) d.pending = [];
    if (!Array.isArray(d.history)) d.history = [];
    if (!Array.isArray(d.redemptions)) d.redemptions = [];
    if (!d.today || typeof d.today !== 'object') d.today = {};
    if (!d.viewer) d.viewer = 'b-' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
    return d;
  }
  function ptsSave() { try { localStorage.setItem(PTS_KEY, JSON.stringify(ptsState)); } catch (e) {} }
  function ptsPendingTotal() {
    var r = 0;
    (ptsState.pending || []).forEach(function (it) { r += (PTS_RULES[it.reason] || 0); });
    return r;
  }
  function ptsHasPending(date, reason) {
    return (ptsState.pending || []).some(function (it) { return it.date === date && it.reason === reason; });
  }
  function ptsAddPending(date, reason) {
    if (ptsHasPending(date, reason)) return false;
    ptsState.pending.push({ date: date, reason: reason });
    ptsSave();
    return true;
  }
  function ptsBalance() { return ptsState.phone ? (Number(ptsState.balance) || 0) : ptsPendingTotal(); }

  function ptsApi(payload) {
    var ep = (PTS_CFG.endpoint || '');
    if (!ep) return Promise.reject(new Error('no_endpoint'));
    return fetch(ep, {
      method: 'POST',
      body: JSON.stringify(payload),
      redirect: 'follow',
      credentials: 'omit',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' }
    }).then(function (r) { return r.text(); }).then(function (t) {
      var j = null;
      try { j = JSON.parse(t); } catch (e) {}
      if (!j) throw new Error('bad_response');
      return j;
    });
  }

  function ptsApplyState(res) {
    if (!res || !res.ok) return;
    if (typeof res.points === 'number') ptsState.balance = res.points;
    if (typeof res.streak === 'number') ptsState.streak = res.streak;
    if (typeof res.best_streak === 'number') ptsState.best = res.best_streak;
    if (typeof res.last_attend_date === 'string') ptsState.lastAttend = res.last_attend_date;
    if (res.member && res.member.name) ptsState.name = res.member.name;
    if (res.today) ptsState.today = res.today;
    if (res.history) ptsState.history = res.history;
    if (res.redemptions) ptsState.redemptions = res.redemptions;
    ptsState.syncedAt = Date.now();
    ptsSave();
    ptsUpdateUI();
  }

  function ptsRefresh(silent) {
    if (!ptsState || !ptsState.phone) return Promise.resolve();
    var phone = ptsState.phone;
    return ptsApi({ action: 'state', phone: phone }).then(function (res) {
      if (res && res.ok && res.found) ptsApplyState(res);
      else if (res && res.ok && res.found === false) {
        ptsState.phone = ''; ptsState.balance = 0; ptsState.today = {}; ptsState.history = []; ptsState.redemptions = [];
        ptsSave(); ptsUpdateUI();
      }
    }).catch(function () { if (!silent) toast(pt('syncErr')); });
  }

  function ptsUpdatePill() {
    if (!ptsState) return;
    var pill = $('#pointsPill');
    if (pill) pill.textContent = ptsBalance() + 'P';
    var btn = $('#pointsBtn');
    if (btn) btn.setAttribute('aria-label', pt('aria'));
    renderPointsBanner();
  }
  function ptsUpdateUI() {
    ptsUpdatePill();
    if (ptsModalOpen) renderPointsModal();
  }

  /* ── 첫 장(표지) 출석 배너 ─────────────────── */
  function renderPointsBanner() {
    var host = document.querySelector('.card:not(.card--ghost) [data-pts-banner]');
    if (!host || !ptsState) return;
    var today = ptsToday();
    var reg = !!ptsState.phone;
    var done = reg ? !!(ptsState.today && ptsState.today.attend) : ptsHasPending(today, 'attend');
    var n = ptsBalance();
    var sub = '';
    var btn = '';
    if (reg) {
      sub = done ? ptFill('bannerSubDone', { n: ptsNum(n) }) : pt('bannerSub');
      btn = done ? pt('bannerBtnDone') : pt('bannerBtn');
    } else {
      sub = pt('bannerSub');
      if (ptsPendingTotal() > 0) sub += ' · ' + ptFill('bannerGuestFmt', { n: ptsNum(ptsPendingTotal()) });
      btn = done ? pt('bannerBtnGuestDone') : pt('bannerBtn');
    }
    host.innerHTML =
      '<div class="ptsbanner__top">' +
        '<span class="ptsbanner__kicker">' + escAttr(pt('bannerKicker')) + '</span>' +
        '<span class="ptsbanner__bal">' + escAttr(ptsNum(n) + 'P') + '</span>' +
      '</div>' +
      '<p class="ptsbanner__title">' + escAttr(pt('bannerTitle')) + '</p>' +
      '<p class="ptsbanner__sub">' + escAttr(sub) + '</p>' +
      '<div class="ptsbanner__btns">' +
        '<button type="button" class="ptsbanner__go' + (done ? ' is-done' : '') + '" data-pts-attend' + (done ? ' data-done="1"' : '') + '>' + escAttr(btn) + '</button>' +
        '<button type="button" class="ptsbanner__wallet" data-pts-open>' + escAttr(pt('bannerWallet')) + '</button>' +
      '</div>';
  }

  /* ── 적립 (출석·오목·두뇌 놀이터) ─────────────── */
  function ptsAttend() {
    if (!ptsState) ptsState = ptsLoad();
    var today = ptsToday();
    if (!ptsState.phone) {
      if (ptsHasPending(today, 'attend')) {
        toast(pt('attendAlready'), 3200);
        ptsOpenModal('wallet');
        return Promise.resolve({ ok: true, duplicate: true, awarded: 0 });
      }
      ptsAddPending(today, 'attend');
      var st = streakOf(loadAtt().dates);
      var got7 = false;
      if (st > 0 && st % 7 === 0 && !ptsHasPending(today, 'attend_streak7')) {
        ptsAddPending(today, 'attend_streak7');
        got7 = true;
      }
      toast(got7 ? pt('attendToastGuest7') : pt('attendToastGuest'), 3600);
      ptsUpdateUI();
      return Promise.resolve({ ok: true, guest: true, awarded: 50 + (got7 ? 300 : 0) });
    }
    if (ptsView.busy) return Promise.resolve();
    ptsView.busy = true;
    return ptsApi({ action: 'earn', phone: ptsState.phone, date: today, reason: 'attend' }).then(function (res) {
      ptsView.busy = false;
      if (res && res.ok) {
        ptsApplyState(res);
        if (res.awarded > 0) toast(res.bonus > 0 ? pt('attendToast7') : pt('attendToast'), 3600);
        else if (res.duplicate) toast(pt('attendAlready'), 3200);
      } else if (res && res.error === 'not_registered') {
        ptsState.phone = ''; ptsSave(); toast(pt('goRegister'), 3600); ptsUpdateUI();
      } else {
        toast(pt('syncErr'), 3200);
      }
      renderPointsBanner();
      if (ptsModalOpen) renderPointsModal();
      return res;
    }).catch(function () {
      ptsView.busy = false; toast(pt('syncErr'), 3200);
      return { ok: false, error: 'network' };
    });
  }

  function ptsEarn(reason, opts) {
    opts = opts || {};
    if (!ptsState) ptsState = ptsLoad();
    if (PTS_RULES[reason] == null) return Promise.resolve({ ok: false });
    var today = ptsToday();
    if (!ptsState.phone) {
      if (ptsHasPending(today, reason)) return Promise.resolve({ ok: true, guest: true, duplicate: true, awarded: 0 });
      ptsAddPending(today, reason);
      ptsUpdateUI();
      if (!opts.silent) toast(reason === 'omok_win' ? ptFill('omokWinToast', { n: PTS_RULES.omok_win })
        : (reason === 'brain_3' ? pt('brainToast') : ptFill('toastPtsFmt', { n: PTS_RULES[reason] })), 3200);
      return Promise.resolve({ ok: true, guest: true, awarded: PTS_RULES[reason] });
    }
    return ptsApi({ action: 'earn', phone: ptsState.phone, date: today, reason: reason }).then(function (res) {
      if (res && res.ok) {
        ptsApplyState(res);
        if (res.awarded > 0 && !opts.silent) {
          toast(reason === 'omok_win' ? ptFill('omokWinToast', { n: res.awarded })
            : (reason === 'brain_3' ? pt('brainToast') : ptFill('toastPtsFmt', { n: res.awarded })), 3200);
        }
      } else if (res && res.error === 'not_registered') {
        ptsState.phone = ''; ptsSave(); ptsUpdateUI();
      }
      return res;
    }).catch(function () { return { ok: false, error: 'network' }; });
  }

  /* ── 포인트 등록 ───────────────────────────── */
  function ptsMsg(text, kind) {
    var el = document.querySelector('#pointsModal [data-pts-msg]');
    if (!el) return;
    el.textContent = text || '';
    el.className = 'pts-msg' + (kind ? ' is-' + kind : '');
    el.hidden = !text;
  }
  function ptsRegisterFormHtml() {
    return '<form class="pts-form" data-pts-register novalidate>' +
      '<label class="pts-field"><span>' + escAttr(pt('name')) + '</span>' +
        '<input type="text" name="name" maxlength="20" autocomplete="name" placeholder="' + escAttr(pt('namePh')) + '" value="' + escAttr(ptsState.name || '') + '"></label>' +
      '<label class="pts-field"><span>' + escAttr(pt('phone')) + '</span>' +
        '<input type="tel" name="phone" maxlength="20" inputmode="tel" autocomplete="tel" placeholder="' + escAttr(pt('phonePh')) + '" value="' + escAttr(ptsState.phone ? ptsFmtPhone(ptsState.phone) : '') + '"></label>' +
      '<label class="pts-check"><input type="checkbox" name="consent" checked> <span>' + escAttr(pt('consent')) + '</span></label>' +
      '<p class="pts-fine">' + escAttr(pt('consentNote')) + '</p>' +
      '<button type="submit" class="btn-primary pts-submit"' + (ptsView.busy ? ' disabled' : '') + '>' + escAttr(ptsView.busy ? pt('registering') : pt('register')) + '</button>' +
      '<p class="pts-msg" data-pts-msg hidden></p>' +
    '</form>';
  }
  function regErrText(err) {
    if (err === 'consent_required') return pt('needConsent');
    if (err === 'phone_invalid' || err === 'name_required') return pt('needNamePhone');
    return pt('syncErr');
  }
  function ptsRegister(form) {
    var nm = form.querySelector('[name="name"]');
    var ph = form.querySelector('[name="phone"]');
    var cs = form.querySelector('[name="consent"]');
    var name = String(nm && nm.value || '').trim().slice(0, 20);
    var phone = ptsNormPhone(ph && ph.value);
    var consent = !!(cs && cs.checked);
    if (!name || !phone) { ptsMsg(pt('needNamePhone'), 'err'); return; }
    if (!consent) { ptsMsg(pt('needConsent'), 'err'); return; }
    if (ptsView.busy) return;
    ptsView.busy = true;
    var btn = form.querySelector('button[type="submit"]');
    if (btn) { btn.disabled = true; btn.textContent = pt('registering'); }
    ptsMsg(pt('registering'), '');
    ptsApi({ action: 'register', name: name, phone: phone, consent: true, pendingItems: ptsState.pending || [] })
      .then(function (res) {
        ptsView.busy = false;
        if (res && res.ok) {
          ptsState.phone = phone;
          ptsState.name = name;
          ptsState.pending = [];
          ptsSave();
          ptsApplyState(res);
          var got = Number(res.awarded) || 0;
          if (!res.isNew && got === 0) toast(ptFill('regBack', { name: name, n: ptsNum(Number(res.points) || 0) }), 3800);
          else toast(ptFill('regDone', { n: ptsNum(got) }), 3800);
          var sbPhone = document.querySelector('.card:not(.card--ghost) [data-sb-form] [name="phone"]');
          if (sbPhone && !sbPhone.value) sbPhone.value = ptsFmtPhone(phone);
          var sbNick = document.querySelector('.card:not(.card--ghost) [data-sb-form] [name="nickname"]');
          if (sbNick && !sbNick.value) sbNick.value = name;
          renderPointsModal();
        } else {
          ptsMsg(regErrText(res && res.error), 'err');
          if (btn) { btn.disabled = false; btn.textContent = pt('register'); }
        }
      })
      .catch(function () {
        ptsView.busy = false;
        ptsMsg(pt('syncErr'), 'err');
        if (btn) { btn.disabled = false; btn.textContent = pt('register'); }
      });
  }

  /* ── 자사몰 혜택 교환 ───────────────────────── */
  function ptsRedeem(itemId) {
    if (!ptsState) ptsState = ptsLoad();
    var item = null;
    PTS_ITEMS.forEach(function (x) { if (x.id === itemId) item = x; });
    if (!item) return;
    if (!ptsState.phone) { toast(pt('goRegister'), 3600); ptsOpenModal('wallet'); return; }
    var bal = Number(ptsState.balance) || 0;
    if (bal < item.cost) { toast(ptFill('insufficient', { need: ptsNum(item.cost), have: ptsNum(bal) }), 3600); return; }
    if (ptsView.busy) return;
    ptsView.busy = true;
    ptsApi({ action: 'redeem', phone: ptsState.phone, itemId: item.id }).then(function (res) {
      ptsView.busy = false;
      if (res && res.ok) {
        ptsApplyState(res);
        toast(ptFill('redeemDone', { code: res.code || '' }), 4400);
        renderPointsModal();
        var bodyEl = document.querySelector('#ptsBody');
        var codeEl = document.querySelector('#pointsModal .pts-code');
        if (bodyEl && codeEl) bodyEl.scrollTop = bodyEl.scrollTop + (codeEl.getBoundingClientRect().top - bodyEl.getBoundingClientRect().top) - 8;
      } else if (res && res.error === 'insufficient') {
        toast(ptFill('insufficient', { need: ptsNum(res.need || item.cost), have: ptsNum(res.points != null ? res.points : bal) }), 3600);
      } else if (res && res.error === 'not_registered') {
        ptsState.phone = ''; ptsSave(); toast(pt('goRegister'), 3600); ptsUpdateUI();
      } else {
        toast(pt('redeemErr'), 3600);
      }
    }).catch(function () { ptsView.busy = false; toast(pt('syncErr'), 3200); });
  }

  /* ── 7일 출석부 ─────────────────────────────── */
  function ptsWeekHtml() {
    var dates = {};
    if (ptsState.phone) {
      (ptsState.history || []).forEach(function (h) { if (h.reason === 'attend') dates[h.date] = 1; });
      if (ptsState.lastAttend) dates[ptsState.lastAttend] = 1;
    } else {
      loadAtt().dates.forEach(function (d) { dates[d] = 1; });
    }
    var today = ptsToday();
    var cells = '';
    for (var i = 6; i >= 0; i--) {
      var d = parseYmd(today);
      d.setDate(d.getDate() - i);
      var s = ymd(d);
      var on = !!dates[s];
      cells += '<span class="ptsweek__day' + (on ? ' is-on' : '') + (s === today ? ' is-today' : '') + '">' +
        '<i>' + WEEK[d.getDay()] + '</i><b>' + (d.getMonth() + 1) + '/' + d.getDate() + '</b>' +
        (on ? '<em aria-hidden="true">✓</em>' : '') + '</span>';
    }
    return '<div class="ptsweek">' + cells + '</div>';
  }

  /* ── 지갑 탭 HTML ──────────────────────────── */
  function ptsWalletHtml() {
    var h = '';
    var today = ptsToday();
    var reg = !!ptsState.phone;
    var bal = ptsBalance();
    var attended = reg ? !!(ptsState.today && ptsState.today.attend) : ptsHasPending(today, 'attend');

    if (!reg) {
      h += '<section class="pts-card pts-card--guest">' +
        '<h3 class="pts-card__h">' + escAttr(pt('guestTitle')) + '</h3>' +
        '<p class="pts-card__lead">' + escAttr(pt('guestLead')) + '</p>' +
        (ptsPendingTotal() > 0 ? '<p class="pts-pending">' + escAttr(ptFill('pendingLabel', { n: ptsNum(ptsPendingTotal()) })) + '</p>' : '') +
        ptsRegisterFormHtml() +
      '</section>';
    } else {
      h += '<section class="pts-card pts-card--me">' +
        '<p class="pts-card__kicker">' + escAttr(pt('balanceLabel')) + '</p>' +
        '<p class="pts-balance"><b>' + ptsNum(bal) + '</b>P</p>' +
        '<p class="pts-hello">' + escAttr(ptFill('hello', { name: ptsState.name || '', n: ptsNum(bal) })) + '</p>' +
        '<p class="pts-streak">' + escAttr(ptsState.streak > 0 ? ptFill('streakFmt', { n: ptsState.streak }) : pt('streakNone')) +
          (ptsState.best > 1 ? ' · ' + escAttr(ptFill('bestFmt', { n: ptsState.best })) : '') + '</p>' +
        '<button type="button" class="btn-primary pts-attend' + (attended ? ' is-done' : '') + '" data-pts-attend' + (attended ? ' data-done="1"' : '') + '>' +
          escAttr(attended ? pt('attendDone') : pt('attendBtn')) + '</button>' +
      '</section>';
    }

    h += '<button type="button" class="pts-quizlink" data-pts-tab-go="quiz">' + escAttr(pt('qTitle')) + ' →</button>';

    h += '<section class="pts-sec"><h3 class="pts-sec__h">' + escAttr(pt('weekTitle')) + '</h3>' + ptsWeekHtml() + '</section>';

    h += '<section class="pts-sec"><h3 class="pts-sec__h">' + escAttr(pt('earnTitle')) + '</h3><ul class="pts-rules">' +
      ['earn1', 'earn2', 'earn3', 'earn4', 'earn5'].map(function (k) { return '<li>' + escAttr(pt(k)) + '</li>'; }).join('') +
      '</ul></section>';

    h += '<section class="pts-sec"><h3 class="pts-sec__h">' + escAttr(pt('exchangeTitle')) + '</h3>' +
      '<p class="pts-sec__lead">' + escAttr(pt('exchangeLead')) + '</p>';

    var red = reg ? (ptsState.redemptions || [])[0] : null;
    if (red) {
      h += '<div class="pts-code">' +
        '<p class="pts-code__label">' + escAttr(pt('codeTitle')) + '</p>' +
        '<p class="pts-code__num">' + escAttr(red.code) + '</p>' +
        '<p class="pts-code__item">' + escAttr(red.itemName || '') + ' · ' + ptsNum(Number(red.points) || 0) + 'P</p>' +
        '<p class="pts-code__hint">' + escAttr(pt('codeHint')) + '</p>' +
        '<a class="pts-code__mall" href="' + escAttr(PTS_CFG.mallUrl || 'https://kaftv24.cafe24.com') + '" target="_blank" rel="noopener">' + escAttr(pt('mallBtn')) + '</a>' +
      '</div>';
    }

    h += '<div class="pts-items">';
    PTS_ITEMS.forEach(function (it) {
      var can = reg && bal >= it.cost;
      var dis = reg && !can;
      var label = !reg ? pt('redeem') : (can ? pt('redeem') : ptFill('needFmt', { n: ptsNum(it.cost - bal) }));
      h += '<div class="pts-item' + (can ? ' is-can' : '') + '">' +
        '<div class="pts-item__main">' +
          '<p class="pts-item__name">' + escAttr(pt(it.nameKey)) + '</p>' +
          '<p class="pts-item__desc">' + escAttr(pt(it.descKey)) + '</p>' +
          '<p class="pts-item__cost">' + escAttr(ptFill('costFmt', { n: ptsNum(it.cost) })) + '</p>' +
        '</div>' +
        '<button type="button" class="pts-item__btn" data-pts-redeem="' + escAttr(it.id) + '"' + (dis ? ' disabled' : '') + '>' + escAttr(label) + '</button>' +
      '</div>';
    });
    h += '</div></section>';

    h += '<section class="pts-sec"><h3 class="pts-sec__h">' + escAttr(pt('historyTitle')) + '</h3>';
    var hist = reg ? (ptsState.history || []) : [];
    if (!hist.length) {
      h += '<p class="pts-empty">' + escAttr(pt('historyEmpty')) + '</p>';
    } else {
      h += '<ul class="pts-hist">';
      hist.slice(0, 14).forEach(function (row) {
        var rk = PTS_REASON_KEY[row.reason] || 'reasonOther';
        var num = Number(row.points) || 0;
        h += '<li class="pts-hist__row' + (num < 0 ? ' is-minus' : '') + '">' +
          '<span class="pts-hist__date">' + escAttr(String(row.date || '').slice(5)) + '</span>' +
          '<span class="pts-hist__txt">' + escAttr(pt(rk)) + (row.reason === 'redeem' && row.note ? ' · ' + escAttr(String(row.note)) : '') + '</span>' +
          '<b class="pts-hist__pts">' + (num > 0 ? '+' : '') + ptsNum(num) + 'P</b></li>';
      });
      h += '</ul>';
    }
    h += '</section>';

    return h;
  }

  /* ── 라디오 퀴즈 탭 HTML ───────────────────── */
  function loadQuiz(force) {
    if (ptsView.quizLoading) return Promise.resolve();
    if (ptsView.quizLoaded && !force) return Promise.resolve();
    ptsView.quizLoading = true;
    return ptsApi({ action: 'getQuiz' }).then(function (res) {
      ptsView.quizLoading = false;
      ptsView.quizLoaded = true;
      ptsView.quiz = (res && res.ok && res.found) ? res.quiz : null;
      if (ptsModalOpen && ptsView.tab === 'quiz') renderPointsModal();
    }).catch(function () {
      ptsView.quizLoading = false;
      ptsView.quizLoaded = true;
      ptsView.quiz = null;
      if (ptsModalOpen && ptsView.tab === 'quiz') renderPointsModal();
    });
  }
  function quizMsg(text, kind) {
    var el = document.querySelector('#pointsModal [data-quiz-msg]');
    if (!el) return;
    el.textContent = text || '';
    el.className = 'pts-msg' + (kind ? ' is-' + kind : '');
    el.hidden = !text;
  }
  function ptsQuizHtml() {
    var h = '<section class="pts-quiz">' +
      '<h3 class="pts-sec__h">' + escAttr(pt('qTitle')) + '</h3>' +
      '<p class="pts-sec__lead">' + escAttr(pt('qLead')) + '</p>';
    if (!ptsView.quizLoaded) {
      return h + '<p class="pts-empty">' + escAttr(ui('loading')) + '</p></section>';
    }
    if (!ptsView.quiz) {
      return h + '<p class="pts-empty">' + escAttr(pt('qNoQuiz')) + '</p>' +
        '<button type="button" class="pts-quizlink" data-pts-tab-go="wallet">' + escAttr(pt('tabWallet')) + ' →</button></section>';
    }
    var q = ptsView.quiz;
    var reg = !!ptsState.phone;
    h += '<div class="pts-quiz__box">' +
      '<p class="pts-quiz__meta"><span>' + escAttr(pt('qQuestion')) + '</span>' +
        (q.closed ? '<b class="is-closed">' + escAttr(pt('qClosed')) + '</b>'
                  : '<b>' + escAttr(ptFill('qLeft', { n: q.remaining, max: q.maxWinners })) + '</b>') + '</p>' +
      '<p class="pts-quiz__q">' + escAttr(q.question) + '</p>' +
      '<p class="pts-quiz__reward">' + escAttr(ptFill('qReward', { n: q.reward })) + '</p>' +
      '</div>';
    if (!reg) {
      h += '<p class="pts-note">' + escAttr(pt('qNeedReg')) + '</p>' + ptsRegisterFormHtml();
    } else if (q.closed) {
      h += '<p class="pts-empty">' + escAttr(pt('qClosed')) + '</p>';
    } else {
      h += '<form class="pts-form pts-quizform" data-quiz-form novalidate>' +
        '<label class="pts-field"><span>' + escAttr(pt('qAnswer')) + '</span>' +
          '<input type="text" name="answer" maxlength="60" autocomplete="off" placeholder="' + escAttr(pt('qAnswerPh')) + '"></label>' +
        '<p class="pts-fine">' + escAttr((ptsState.name ? ptsState.name + ' · ' : '') + ptsFmtPhone(ptsState.phone)) + '</p>' +
        '<button type="submit" class="btn-primary pts-submit">' + escAttr(pt('qSubmit')) + '</button>' +
        '<p class="pts-msg" data-quiz-msg hidden></p>' +
      '</form>';
    }
    if (ptsView.quizResult) {
      h += '<div class="pts-quiz__result' + (ptsView.quizResultKind === 'ok' ? ' is-ok' : '') + '" data-quiz-result>' + escAttr(ptsView.quizResult) + '</div>';
    }
    h += '<button type="button" class="pts-quizlink" data-pts-tab-go="wallet">🎁 ' + escAttr(pt('bannerWallet')) + ' →</button>';
    h += '</section>';
    return h;
  }
  function submitQuiz(form) {
    var inp = form.querySelector('[name="answer"]');
    var ans = String(inp && inp.value || '').trim();
    if (!ans) { quizMsg(pt('qAnswerRequired'), 'err'); return; }
    if (!ptsState.phone) { quizMsg(pt('qNeedReg'), 'err'); return; }
    if (ptsView.busy) return;
    ptsView.busy = true;
    var btn = form.querySelector('button[type="submit"]');
    if (btn) { btn.disabled = true; btn.textContent = pt('qSubmitting'); }
    quizMsg('', '');
    ptsApi({ action: 'submitQuiz', quizId: (ptsView.quiz && ptsView.quiz.quizId) || '', phone: ptsState.phone, answer: ans, nickname: ptsState.name || '' })
      .then(function (res) {
        ptsView.busy = false;
        if (res && res.ok) {
          if (res.quiz) { ptsView.quiz = res.quiz; ptsView.quizLoaded = true; }
          ptsView.quizResult = res.message || '';
          ptsView.quizResultKind = res.won ? 'ok' : '';
          ptsApplyState(res);
          if (res.won && res.awarded) toast(res.message, 4400);
          renderPointsModal();
        } else {
          var em = (res && res.message) || (res && res.error === 'already_entered' ? pt('qAlready')
            : res && res.error === 'not_registered' ? pt('qNeedReg') : pt('qErr'));
          quizMsg(em, 'err');
          if (btn) { btn.disabled = false; btn.textContent = pt('qSubmit'); }
        }
      })
      .catch(function () {
        ptsView.busy = false; quizMsg(pt('qErr'), 'err');
        if (btn) { btn.disabled = false; btn.textContent = pt('qSubmit'); }
      });
  }

  /* ── 모달 열기 · 닫기 · 그리기 ───────────────── */
  function renderPointsModal() {
    var el = $('#pointsModal');
    if (!el || el.hidden) return;
    if (!ptsState) ptsState = ptsLoad();
    var tEl = el.querySelector('#ptsTitleText');
    if (tEl) tEl.textContent = pt('title');
    var cl = el.querySelector('[data-pts-close-label]');
    if (cl) cl.textContent = pt('close');
    $$('.pts__tab', el).forEach(function (b) {
      var on = b.dataset.ptsTab === ptsView.tab;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      b.textContent = pt(b.dataset.ptsTab === 'quiz' ? 'tabQuiz' : 'tabWallet');
    });
    var body = el.querySelector('#ptsBody');
    if (!body) return;
    body.innerHTML = ptsView.tab === 'quiz' ? ptsQuizHtml() : ptsWalletHtml();
    body.scrollTop = 0;
  }
  function ptsOpenModal(tab) {
    var el = $('#pointsModal');
    if (!el) return;
    if (!ptsState) ptsState = ptsLoad();
    ptsView.tab = (tab === 'quiz') ? 'quiz' : 'wallet';
    if (ptsView.tab === 'quiz') { ptsView.quizResult = ''; ptsView.quizResultKind = ''; }
    el.hidden = false;
    ptsModalOpen = true;
    document.body.classList.add('is-pts-open');
    renderPointsModal();
    var sheet = el.querySelector('.pts__sheet');
    if (sheet) { try { sheet.focus(); } catch (e) {} }
    if (ptsState.phone) ptsRefresh(true);
    if (ptsView.tab === 'quiz') loadQuiz(true);
  }
  function ptsCloseModal() {
    var el = $('#pointsModal');
    if (!el || el.hidden) return;
    el.hidden = true;
    ptsModalOpen = false;
    document.body.classList.remove('is-pts-open');
    if (ptsBootHash === 'points' || ptsBootHash === 'quiz') {
      ptsBootHash = '';
      try {
        var cards = $$('.card:not(.card--ghost)', deck.track || document);
        var i = realIndex();
        if (cards[i] && cards[i].dataset.id && history.replaceState && state.issue) {
          history.replaceState(null, '', baseUrl() + '?date=' + state.issue.date + '#' + cards[i].dataset.id);
        }
      } catch (e) {}
    }
  }
  function ptsSwitchTab(tab) {
    if (tab !== 'wallet' && tab !== 'quiz') return;
    ptsView.tab = tab;
    if (tab === 'quiz') { ptsView.quizResult = ''; ptsView.quizResultKind = ''; loadQuiz(false); }
    renderPointsModal();
  }

  /* ── 💌 독자 따뜻한 사연 마당 (02 오늘의 소식 아래) ── */
  function sbHost() { return document.querySelector('.card:not(.card--ghost) [data-storyboard]'); }
  function sbMsg(text, kind) {
    var el = document.querySelector('.card:not(.card--ghost) [data-sb-msg]');
    if (!el) return;
    el.textContent = text || '';
    el.className = 'storyboard__msg' + (kind ? ' is-' + kind : '');
    el.hidden = !text;
  }
  function initStoryBoard(root) {
    var host = root.querySelector('.card:not(.card--ghost) [data-storyboard]');
    if (!host) return;
    if (!host.dataset.built) {
      host.dataset.built = '1';
      host.innerHTML =
        '<h3 class="storyboard__title">' + escAttr(pt('sbTitle')) + '</h3>' +
        '<p class="storyboard__lead">' + escAttr(pt('sbLead')) + '</p>' +
        '<button type="button" class="storyboard__open" data-sb-toggle aria-expanded="false">' + escAttr(pt('sbOpen')) + '</button>' +
        '<form class="storyboard__form" data-sb-form hidden novalidate>' +
          '<label class="pts-field"><span>' + escAttr(pt('sbNick')) + '</span>' +
            '<input type="text" name="nickname" maxlength="20" placeholder="' + escAttr(pt('sbNickPh')) + '" value="' + escAttr(ptsState.name || '') + '"></label>' +
          '<label class="pts-field"><span>' + escAttr(pt('sbPhone')) + '</span>' +
            '<input type="tel" name="phone" maxlength="20" inputmode="tel" placeholder="' + escAttr(pt('sbPhonePh')) + '" value="' + escAttr(ptsState.phone ? ptsFmtPhone(ptsState.phone) : '') + '"></label>' +
          '<label class="pts-field"><span>' + escAttr(pt('sbTitleLabel')) + '</span>' +
            '<input type="text" name="title" maxlength="40" placeholder="' + escAttr(pt('sbTitlePh')) + '"></label>' +
          '<label class="pts-field"><span>' + escAttr(pt('sbBodyLabel')) + '</span>' +
            '<textarea name="body" rows="4" maxlength="400" placeholder="' + escAttr(pt('sbBodyPh')) + '"></textarea></label>' +
          '<input type="text" name="hp" class="storyboard__hp" tabindex="-1" autocomplete="off" aria-hidden="true">' +
          '<button type="submit" class="btn-primary storyboard__submit">' + escAttr(pt('sbSubmit')) + '</button>' +
          '<p class="storyboard__msg" data-sb-msg hidden></p>' +
          '<p class="storyboard__fine">' + escAttr(pt('sbDisclaimer')) + '</p>' +
        '</form>' +
        '<div class="storyboard__sorts" role="tablist">' +
          '<button type="button" class="storyboard__sort is-on" data-sb-sort="popular">' + escAttr(pt('sbSortPopular')) + '</button>' +
          '<button type="button" class="storyboard__sort" data-sb-sort="recent">' + escAttr(pt('sbSortRecent')) + '</button>' +
        '</div>' +
        '<div class="storyboard__list" data-sb-list></div>' +
        '<button type="button" class="storyboard__more" data-sb-more hidden>' + escAttr(pt('sbMore')) + '</button>';
    }
    sbLoad();
  }
  function sbLoad() {
    var host = sbHost();
    if (!host) return;
    var listEl = host.querySelector('[data-sb-list]');
    if (listEl && !ptsView.stories.length) listEl.innerHTML = '<p class="storyboard__empty">' + escAttr(ui('loading')) + '</p>';
    var viewer = ptsState.phone || ptsState.viewer;
    ptsApi({ action: 'listStories', sort: ptsView.sort, limit: ptsView.storyLimit, viewer: viewer })
      .then(function (res) {
        if (res && res.ok && Array.isArray(res.stories)) {
          ptsView.stories = res.stories;
          ptsView.storyTotal = Number(res.total) || res.stories.length;
        } else {
          ptsView.stories = []; ptsView.storyTotal = 0;
        }
        sbRender();
      })
      .catch(function () { ptsView.stories = []; ptsView.storyTotal = 0; sbRender(); });
  }
  function sbRender() {
    var host = sbHost();
    if (!host) return;
    var listEl = host.querySelector('[data-sb-list]');
    if (!listEl) return;
    if (!ptsView.stories.length) {
      listEl.innerHTML = '<p class="storyboard__empty">' + escAttr(pt('sbEmpty')) + '</p>';
    } else {
      listEl.innerHTML = ptsView.stories.map(function (s) {
        var body = escAttr(s.body || '').replace(/\n/g, '<br>');
        var date = String(s.created_at || '').slice(5, 10).replace('-', '.');
        return '<article class="storycard" data-story-id="' + escAttr(s.id) + '">' +
          '<h4 class="storycard__title">' + escAttr(s.title) + '</h4>' +
          '<p class="storycard__meta"><b>' + escAttr(s.nickname) + '</b> · ' + escAttr(date) + '</p>' +
          '<p class="storycard__body">' + body + '</p>' +
          '<button type="button" class="storycard__like' + (s.liked ? ' is-liked' : '') + '" data-sb-like="' + escAttr(s.id) + '"' + (s.liked ? ' disabled' : '') + ' aria-pressed="' + (s.liked ? 'true' : 'false') + '">' +
            escAttr(s.liked ? pt('sbLiked') : pt('sbLike')) + ' (' + (Number(s.likes) || 0) + ')</button>' +
        '</article>';
      }).join('');
    }
    var more = host.querySelector('[data-sb-more]');
    if (more) more.hidden = ptsView.stories.length >= ptsView.storyTotal || ptsView.stories.length >= 60;
    $$('[data-sb-sort]', host).forEach(function (b) { b.classList.toggle('is-on', b.dataset.sbSort === ptsView.sort); });
  }
  function sbToggle(btn) {
    var host = btn.closest('[data-storyboard]');
    if (!host) return;
    var form = host.querySelector('[data-sb-form]');
    if (!form) return;
    var open = form.hidden;
    form.hidden = !open;
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.textContent = open ? pt('sbClose') : pt('sbOpen');
    if (open) {
      if (ptsState.phone) {
        var ph = form.querySelector('[name="phone"]');
        if (ph && !ph.value) ph.value = ptsFmtPhone(ptsState.phone);
        var nk = form.querySelector('[name="nickname"]');
        if (nk && !nk.value && ptsState.name) nk.value = ptsState.name;
      }
      var f = form.querySelector('[name="nickname"]');
      if (f) { try { f.focus(); } catch (e) {} }
    }
  }
  function sbSubmit(form) {
    if (!ptsState) ptsState = ptsLoad();
    var g = function (n) { var el = form.querySelector('[name="' + n + '"]'); return el ? String(el.value || '').trim() : ''; };
    var nickname = g('nickname').slice(0, 20);
    var phoneRaw = g('phone');
    var phone = ptsNormPhone(phoneRaw);
    var title = g('title').slice(0, 40);
    var body = g('body').slice(0, 400);
    var hp = g('hp');
    if (!phoneRaw) { sbMsg(pt('sbRequired'), 'err'); return; }
    if (!phone) { sbMsg(pt('sbPhoneInvalid'), 'err'); return; }
    if (!nickname || title.length < 2 || body.length < 10) { sbMsg(pt('sbRequired'), 'err'); return; }
    if (ptsView.sbBusy) return;
    ptsView.sbBusy = true;
    var btn = form.querySelector('button[type="submit"]');
    if (btn) { btn.disabled = true; btn.textContent = pt('sbSubmitting'); }
    sbMsg('', '');
    ptsApi({ action: 'submitStory', nickname: nickname, phone: phone, title: title, body: body, hp: hp })
      .then(function (res) {
        ptsView.sbBusy = false;
        if (btn) { btn.disabled = false; btn.textContent = pt('sbSubmit'); }
        if (res && res.ok) {
          if (res.blocked) { sbMsg(pt('sbBlocked'), 'err'); return; }
          if (typeof res.points === 'number') ptsApplyState(res);
          else if (ptsState.phone && ptsState.phone === phone) ptsRefresh(true);
          var ti = form.querySelector('[name="title"]'); if (ti) ti.value = '';
          var bo = form.querySelector('[name="body"]'); if (bo) bo.value = '';
          var msg = res.awarded > 0 ? pt('sbThanks') : pt('sbThanksNoPts');
          sbMsg(msg, 'ok');
          toast(msg, 3600);
          ptsView.sort = 'recent';
          ptsView.storyLimit = 10;
          sbLoad();
        } else {
          sbMsg(pt('sbErr'), 'err');
        }
      })
      .catch(function () {
        ptsView.sbBusy = false;
        if (btn) { btn.disabled = false; btn.textContent = pt('sbSubmit'); }
        sbMsg(pt('sbErr'), 'err');
      });
  }
  function sbLike(id, btn) {
    if (!id || !btn || btn.disabled) return;
    var liker = ptsState.phone || ptsState.viewer;
    btn.disabled = true;
    ptsApi({ action: 'likeStory', storyId: id, liker: liker }).then(function (res) {
      if (res && res.ok) {
        ptsView.stories.forEach(function (s) {
          if (s.id === id) { s.likes = Number(res.likes) || s.likes; s.liked = true; }
        });
        sbRender();
      } else {
        btn.disabled = false; toast(pt('sbErr'), 3000);
      }
    }).catch(function () { btn.disabled = false; toast(pt('sbErr'), 3000); });
  }

  /* ── 한 곳에서 이벤트 받기 ───────────────────── */
  function initPointsUI() {
    if (document.body.dataset.ptsUi) return;
    document.body.dataset.ptsUi = '1';

    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var el;
      if (t.closest('#pointsBtn') || (el = t.closest('[data-pts-open]'))) { e.preventDefault(); ptsOpenModal('wallet'); return; }
      if (t.closest('[data-pts-close]')) { e.preventDefault(); ptsCloseModal(); return; }
      if ((el = t.closest('[data-pts-tab]'))) { e.preventDefault(); ptsSwitchTab(el.dataset.ptsTab); return; }
      if ((el = t.closest('[data-pts-tab-go]'))) { e.preventDefault(); ptsSwitchTab(el.dataset.ptsTabGo); return; }
      if ((el = t.closest('[data-pts-attend]'))) {
        e.preventDefault();
        if (el.dataset.done === '1') { ptsOpenModal('wallet'); return; }
        ptsAttend(); return;
      }
      if ((el = t.closest('[data-pts-redeem]'))) { e.preventDefault(); ptsRedeem(el.dataset.ptsRedeem); return; }
      if ((el = t.closest('[data-sb-toggle]'))) { e.preventDefault(); sbToggle(el); return; }
      if ((el = t.closest('[data-sb-sort]'))) { e.preventDefault(); ptsView.sort = el.dataset.sbSort === 'recent' ? 'recent' : 'popular'; sbLoad(); return; }
      if ((el = t.closest('[data-sb-like]'))) { e.preventDefault(); sbLike(el.dataset.sbLike, el); return; }
      if (t.closest('[data-sb-more]')) { e.preventDefault(); ptsView.storyLimit = Math.min(60, ptsView.storyLimit + 20); sbLoad(); return; }
    });

    document.addEventListener('submit', function (e) {
      var f = e.target;
      if (!f || !f.matches) return;
      if (f.matches('form[data-pts-register]')) { e.preventDefault(); ptsRegister(f); }
      else if (f.matches('form[data-quiz-form]')) { e.preventDefault(); submitQuiz(f); }
      else if (f.matches('form[data-sb-form]')) { e.preventDefault(); sbSubmit(f); }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && ptsModalOpen) { e.preventDefault(); e.stopPropagation(); ptsCloseModal(); }
    }, true);

    window.addEventListener('hashchange', function () {
      var h = (location.hash || '').replace('#', '');
      if (h === 'points' || h === 'quiz') { ptsBootHash = h; ptsOpenModal('quiz'); }
    });
  }

  function ptsBoot() {
    ptsState = ptsLoad();
    ptsSave();
    ptsUpdatePill();
    if (ptsState.phone) ptsRefresh(true);
    if (ptsBootHash === 'points' || ptsBootHash === 'quiz') {
      setTimeout(function () { if (!ptsModalOpen) ptsOpenModal('quiz'); }, 80);
    }
  }

  function initPointsView(root) {
    renderPointsBanner();
    initStoryBoard(root);
  }

  /* ═══ 나눠 보내기 ═════════════════════════ */
  function shareBarHtml(url, title, text) {
    return '<div class="share">' +
      '<button class="share__btn" type="button" data-share="copy" data-url="' + escAttr(url) + '" data-title="' + escAttr(title) + '">' + escAttr(ui('copy')) + '</button>' +
      '<button class="share__btn share__btn--send" type="button" data-share="send" data-url="' + escAttr(url) + '" data-title="' + escAttr(title) + '" data-text="' + escAttr(text || title) + '">' + escAttr(ui('send')) + '</button>' +
      '</div>';
  }
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy') ? resolve() : reject(new Error('copy failed')); }
      catch (e) { reject(e); }
      finally { document.body.removeChild(ta); }
    });
  }
  function bindShareButtons(root) {
    $$('[data-share]', root).forEach(function (btn) {
      if (btn.dataset.bound) return;
      btn.dataset.bound = '1';
      btn.addEventListener('click', function () {
        var mode = btn.dataset.share;
        var url = btn.dataset.url || location.href;
        var title = btn.dataset.title || '에브리데이 포스트';
        var text = btn.dataset.text || title;
        if (mode === 'send' && navigator.share) {
          navigator.share({ title: title, text: text, url: url }).catch(function () {});
          return;
        }
        copyText(text + '\n' + url).then(function () {
          btn.classList.add('is-done');
          var old = btn.textContent;
          btn.textContent = ui('copied');
          toast(mode === 'send' ? ui('sendToast') : ui('copyToast'));
          setTimeout(function () { btn.classList.remove('is-done'); btn.textContent = old; }, 2400);
        }).catch(function () {
          toast(ui('copyFail'), 3600);
        });
      });
    });
    // 복사하기 단추 (재료 목록 등)
    $$('[data-copy]', root).forEach(function (btn) {
      if (btn.dataset.copyBound) return;
      btn.dataset.copyBound = '1';
      btn.addEventListener('click', function () {
        copyText(btn.dataset.copy).then(function () {
          var old = btn.textContent;
          btn.textContent = '✓ 복사했어요';
          toast(btn.dataset.copyDone || '복사했어요. 붙여넣기만 하면 됩니다.');
          setTimeout(function () { btn.textContent = old; }, 2200);
        }).catch(function () { toast('복사가 잘 되지 않았습니다.'); });
      });
    });
  }

  /* ═══ 소리 ════════════════════════════════ */
  function speak(text, lang) {
    if (!('speechSynthesis' in window)) { toast('이 브라우저에서는 소리를 재생할 수 없습니다.'); return; }
    var u = new SpeechSynthesisUtterance(text);
    u.lang = lang || 'ko-KR';
    u.rate = 0.92;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  }
  function bindAudio(root) {
    $$('[data-audio]', root).forEach(function (btn) {
      if (btn.dataset.bound) return;
      btn.dataset.bound = '1';
      var wrap = btn.closest('.player, .lang, .quote, .lab');
      var status = wrap ? wrap.querySelector('.player__status') : null;
      var audio = null;
      var label = btn.innerHTML;

      function setPlaying(on) {
        btn.classList.toggle('is-playing', on);
        if (btn.classList.contains('btn-play')) btn.innerHTML = on ? '❚❚ 멈춤' : label;
        else btn.innerHTML = on ? '<span class="ico">❚❚</span> 잠시 멈춤' : label;
        if (!on && status && status.dataset.played) status.textContent = '다시 들으시려면 위의 단추를 눌러 주세요.';
      }
      function upd() {
        if (status && audio) {
          status.dataset.played = '1';
          status.textContent = (audio.paused ? '멈춤' : '재생 중') + ' · ' + mmss(audio.currentTime) +
            ' / ' + (isFinite(audio.duration) ? mmss(audio.duration) : '--:--');
        }
      }
      btn.addEventListener('click', function () {
        if (!audio) {
          audio = new Audio(btn.dataset.audio);
          audio.preload = 'metadata';
          audio.addEventListener('timeupdate', upd);
          audio.addEventListener('loadedmetadata', upd);
          audio.addEventListener('ended', function () { setPlaying(false); upd(); });
          audio.addEventListener('error', function () {
            setPlaying(false);
            if (btn.dataset.say) speak(btn.dataset.say, btn.dataset.lang);
            else toast('녹음 파일을 불러오지 못했습니다. 잠시 뒤 다시 시도해 주세요.', 3600);
          });
        }
        if (audio.paused) {
          var p = audio.play();
          if (p && p.catch) p.then(function () { setPlaying(true); upd(); }).catch(function () {
            if (btn.dataset.say) speak(btn.dataset.say, btn.dataset.lang);
          });
          else { setPlaying(true); upd(); }
        } else { audio.pause(); setPlaying(false); upd(); }
      });
    });
  }

  /* ═══ 30초 타이머 ═════════════════════════ */
  function beep() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      var ctx = new AC();
      [0, 0.25, 0.5].forEach(function (t) {
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine';
        o.frequency.value = 880;
        g.gain.setValueAtTime(0.0001, ctx.currentTime + t);
        g.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + t + 0.18);
        o.connect(g); g.connect(ctx.destination);
        o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + 0.2);
      });
      setTimeout(function () { ctx.close(); }, 1200);
    } catch (e) {}
  }
  function bindTimers(root) {
    $$('.btn-timer', root).forEach(function (btn) {
      if (btn.dataset.bound) return;
      btn.dataset.bound = '1';
      var wrap = btn.closest('.timer');
      var clock = wrap.querySelector('.timer__clock');
      var fill = wrap.querySelector('.timer__fill');
      var total = parseInt(btn.dataset.seconds, 10) || 30;
      var left = total, id = null;

      function paint() {
        clock.textContent = left + '초';
        fill.style.width = ((total - left) / total * 100) + '%';
      }
      btn.addEventListener('click', function () {
        if (id) { clearInterval(id); id = null; btn.classList.remove('is-running'); btn.textContent = '계속하기'; return; }
        if (left <= 0) left = total;
        clock.classList.remove('is-done');
        btn.classList.add('is-running');
        btn.textContent = '잠시 멈춤';
        paint();
        id = setInterval(function () {
          left--;
          if (left <= 0) {
            clearInterval(id); id = null;
            btn.classList.remove('is-running');
            btn.textContent = '한 번 더';
            clock.classList.add('is-done');
            clock.textContent = '끝!';
            beep();
            left = total;
            setTimeout(paint, 1600);
            return;
          }
          paint();
        }, 1000);
      });
      paint();
    });
  }

  /* ═══ 두뇌 퀴즈 (객관식) ══════════════════ */
  function bindQuiz(root) {
    $$('[data-quiz]', root).forEach(function (quiz) {
      if (quiz.dataset.bound) return;
      quiz.dataset.bound = '1';
      var answer = quiz.dataset.answer;
      var question = quiz.dataset.question || '';
      var explain = quiz.dataset.explain || '';
      var result = quiz.querySelector('.quiz__result');
      var opts = $$('.quiz__opt', quiz);

      opts.forEach(function (o) {
        var lblEl = o.querySelector('span:not(.mark)');
        o.dataset.label = (lblEl ? lblEl.textContent : o.textContent).trim();
        o.querySelector('.mark').textContent = o.dataset.key;
        o.addEventListener('click', function () {
          opts.forEach(function (x) {
            x.disabled = true;
            if (x.dataset.key === answer) { x.classList.add('is-correct'); x.querySelector('.mark').textContent = '○'; }
            else if (x.dataset.key === o.dataset.key) { x.classList.add('is-wrong'); x.querySelector('.mark').textContent = '×'; }
          });
          var ok = o.dataset.key === answer;
          var answerLabel = '';
          opts.forEach(function (x) { if (x.dataset.key === answer) answerLabel = x.dataset.label || ''; });
          result.innerHTML = '<p style="margin:0 0 .4em"><b>' +
            (ok ? '맞았습니다! 참 잘하셨어요.' : '아쉽습니다. 정답은 ' + answerLabel + '입니다.') +
            '</b><br>' + escAttr(explain) + '</p>';
          result.classList.add('show');
          if (ok) toast('정답입니다! 오늘 머리가 젊어졌습니다.');
        });
      });
      if (result && !result.querySelector('.quiz__again')) {
        var again = document.createElement('button');
        again.type = 'button';
        again.className = 'quiz__again';
        again.textContent = '다시 풀어보기';
        again.addEventListener('click', function () {
          result.classList.remove('show');
          result.innerHTML = '';
          opts.forEach(function (x) {
            x.disabled = false;
            x.classList.remove('is-correct', 'is-wrong');
            x.querySelector('.mark').textContent = x.dataset.key;
          });
        });
        // 결과 상자 밖에 두어 결과가 지워져도 남습니다.
        quiz.appendChild(again);
      }
    });
  }

  /* ═══ 내 사진, 그 시절로 한 장 (한 장·두 장) ══ */
  function roundRect(ctx, x, y, w, h, r) {
    r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function initPhotoLab(root) {
    var lab = root.querySelector('#photoLab');
    if (!lab || lab.dataset.inited) return;
    lab.dataset.inited = '1';

    var canvas = lab.querySelector('#labCanvas');
    var ctx = canvas.getContext('2d');
    var W = canvas.width, H = canvas.height;
    var empty = lab.querySelector('#labEmpty');
    var file1 = lab.querySelector('#labFile');
    var file2 = lab.querySelector('#labFile2');
    var scaleInput = lab.querySelector('#labScale');
    var toneInput = lab.querySelector('#labTone');
    var bgSelect = lab.querySelector('#labBg');
    var captionSelect = lab.querySelector('#labCaption');
    var saveBtn = lab.querySelector('#labSave');
    var shareBtn = lab.querySelector('#labSharePhoto');

    var bgImg = new Image();
    var bgReady = false;
    var photos = [null, null];          // {img, proc, tone, x, y}
    var scale = scaleInput ? parseInt(scaleInput.value, 10) : 80;
    var tone = toneInput ? parseInt(toneInput.value, 10) : 72;
    var caption = captionSelect ? captionSelect.value : '그 시절, 우리 동네';

    function hasPhoto() { return !!(photos[0] || photos[1]); }

    function loadBg(src) {
      bgReady = false;
      bgImg = new Image();
      bgImg.onload = function () { bgReady = true; draw(); };
      bgImg.onerror = function () {
        var s = empty && empty.querySelector('small');
        if (s) s.textContent = '배경 그림을 불러오지 못했습니다.';
      };
      bgImg.src = src;
    }

    function processed(p) {
      if (!p || !p.img) return null;
      if (p.proc && p.tone === tone) return p.proc;
      var im = p.img;
      var maxW = 900;
      var s = Math.min(1, maxW / im.naturalWidth);
      var cw = Math.round(im.naturalWidth * s), ch = Math.round(im.naturalHeight * s);
      var c = document.createElement('canvas');
      c.width = cw; c.height = ch;
      var cx = c.getContext('2d');
      cx.drawImage(im, 0, 0, cw, ch);
      var img = cx.getImageData(0, 0, cw, ch);
      var d = img.data;
      var t = tone / 100;
      for (var i = 0; i < d.length; i += 4) {
        var r = d[i], g = d[i + 1], b = d[i + 2];
        var sr = 0.393 * r + 0.769 * g + 0.189 * b;
        var sg = 0.349 * r + 0.686 * g + 0.168 * b;
        var sb = 0.272 * r + 0.534 * g + 0.131 * b;
        sr = sr * 1.04 + 12; sg = sg * 1.0 + 6; sb = sb * 0.9 + 2;
        d[i] = r + (sr - r) * t;
        d[i + 1] = g + (sg - g) * t;
        d[i + 2] = b + (sb - b) * t;
      }
      cx.putImageData(img, 0, 0);
      p.proc = c; p.tone = tone;
      return c;
    }

    function drawOne(p, cx, cy, maxW, rot) {
      var proc = processed(p);
      if (!proc) return;
      var baseH = H * 0.52;
      var ph = baseH * (scale / 80);
      var pw = ph * (p.img.naturalWidth / p.img.naturalHeight);
      if (pw > maxW) { pw = maxW; ph = pw * (p.img.naturalHeight / p.img.naturalWidth); }

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);

      ctx.save();
      ctx.shadowColor = 'rgba(52, 34, 8, .45)';
      ctx.shadowBlur = 26;
      ctx.shadowOffsetY = 12;
      ctx.fillStyle = '#fbf6e8';
      roundRect(ctx, -pw / 2 - 12, -ph / 2 - 12, pw + 24, ph + 30, 6);
      ctx.fill();
      ctx.restore();

      ctx.save();
      roundRect(ctx, -pw / 2, -ph / 2, pw, ph, 3);
      ctx.clip();
      ctx.drawImage(proc, -pw / 2, -ph / 2, pw, ph);
      ctx.restore();
      ctx.restore();
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      if (bgReady) {
        var br = Math.max(W / bgImg.width, H / bgImg.height);
        var bw = bgImg.width * br, bh = bgImg.height * br;
        ctx.drawImage(bgImg, (W - bw) / 2, (H - bh) / 2, bw, bh);
      } else {
        var grad = ctx.createLinearGradient(0, 0, 0, H);
        grad.addColorStop(0, '#e7d6b4'); grad.addColorStop(1, '#cdb994');
        ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
      }

      var a = photos[0], b = photos[1];
      if (a && b) {
        drawOne(a, W * 0.31, H * 0.54, W * 0.38, -1.8 * Math.PI / 180);
        drawOne(b, W * 0.69, H * 0.54, W * 0.38, 1.8 * Math.PI / 180);
      } else if (a) {
        drawOne(a, W * 0.5, H * 0.54, W * 0.62, -1.4 * Math.PI / 180);
      } else if (b) {
        drawOne(b, W * 0.5, H * 0.54, W * 0.62, 1.4 * Math.PI / 180);
      }

      // 비네팅 + 필름 자국
      var vig = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.26, W / 2, H / 2, Math.max(W, H) * 0.72);
      vig.addColorStop(0, 'rgba(70, 45, 10, 0)');
      vig.addColorStop(1, 'rgba(48, 30, 6, .42)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, W, H);
      ctx.save();
      ctx.globalAlpha = 0.05;
      for (var i = 0; i < 90; i++) {
        ctx.fillStyle = i % 2 ? '#fff8e0' : '#4a3414';
        ctx.fillRect(Math.random() * W, Math.random() * H, 2, 2);
      }
      ctx.restore();

      // 글귀
      if (hasPhoto() && caption) {
        ctx.save();
        ctx.font = '30px "Batang", "Nanum Myeongjo", serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(255, 249, 233, .92)';
        ctx.shadowColor = 'rgba(30, 18, 4, .55)';
        ctx.shadowBlur = 12;
        ctx.fillText(caption, W / 2, H - 42);
        ctx.restore();
      }

      // 낙관
      ctx.save();
      ctx.translate(W - 78, H - 62);
      ctx.rotate(-4 * Math.PI / 180);
      ctx.font = 'bold 34px "Batang", serif';
      ctx.fillStyle = 'rgba(196, 90, 40, .72)';
      ctx.textAlign = 'center';
      ctx.fillText('1978', 0, 0);
      ctx.strokeStyle = 'rgba(196, 90, 40, .55)';
      ctx.lineWidth = 3;
      ctx.strokeRect(-62, -44, 124, 62);
      ctx.restore();

      if (empty) empty.style.display = hasPhoto() ? 'none' : 'flex';
    }

    function loadFile(file, slot) {
      if (!file) return;
      if (!/^image\//.test(file.type)) { toast('사진 파일(사진첩의 그림)을 골라 주세요.'); return; }
      var im = new Image();
      im.onload = function () {
        photos[slot] = { img: im, proc: null, tone: -1, x: 0.5, y: 0.5 };
        draw();
        saveBtn.disabled = false;
        if (shareBtn) shareBtn.disabled = false;
        toast(slot === 1 ? '두 번째 사진을 올렸습니다. 두 장이 나란히 놓였습니다.' : '사진을 올렸습니다. 끌어서 위치를 옮겨 보세요.');
      };
      im.onerror = function () { toast('사진을 열지 못했습니다. 다른 사진으로 해보세요.'); };
      im.src = URL.createObjectURL(file);
    }

    if (file1) file1.addEventListener('change', function () { loadFile(file1.files && file1.files[0], 0); });
    if (file2) file2.addEventListener('change', function () { loadFile(file2.files && file2.files[0], 1); });
    if (scaleInput) scaleInput.addEventListener('input', function () { scale = parseInt(scaleInput.value, 10); draw(); });
    if (toneInput) toneInput.addEventListener('input', function () { tone = parseInt(toneInput.value, 10); draw(); });
    if (bgSelect) bgSelect.addEventListener('change', function () { loadBg(bgSelect.value); });
    if (captionSelect) captionSelect.addEventListener('change', function () { caption = captionSelect.value; draw(); });

    // 끌어서 위치 옮기기 (두 장일 때는 누른 쪽 사진)
    var drag = null;
    canvas.addEventListener('pointerdown', function (e) {
      if (!hasPhoto()) return;
      var r = canvas.getBoundingClientRect();
      var rx = (e.clientX - r.left) / r.width;
      var slot = (photos[0] && photos[1]) ? (rx < 0.5 ? 0 : 1) : (photos[0] ? 0 : 1);
      if (!photos[slot]) slot = photos[0] ? 0 : 1;
      drag = { slot: slot, x: e.clientX, y: e.clientY, ox: photos[slot].x, oy: photos[slot].y };
      try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
      canvas.style.cursor = 'grabbing';
    });
    canvas.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var r = canvas.getBoundingClientRect();
      var p = photos[drag.slot];
      if (!p) return;
      p.x = Math.max(0.1, Math.min(0.9, drag.ox + (e.clientX - drag.x) / r.width));
      p.y = Math.max(0.1, Math.min(0.9, drag.oy + (e.clientY - drag.y) / r.height));
      draw();
    });
    function endDrag() { drag = null; canvas.style.cursor = 'grab'; }
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);
    canvas.addEventListener('pointerleave', endDrag);
    canvas.style.cursor = 'grab';

    function fileName() { return '추억사진_' + (state.issue ? state.issue.date : ymd(new Date())) + '.png'; }

    saveBtn.addEventListener('click', function () {
      if (!hasPhoto()) { toast('먼저 사진을 골라 주세요.'); return; }
      canvas.toBlob(function (blob) {
        if (!blob) { toast('저장에 실패했습니다. 다시 시도해 주세요.'); return; }
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = fileName();
        document.body.appendChild(a); a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
        toast('사진을 내려받았습니다. ‘다운로드’ 폴더를 보세요.', 3600);
      }, 'image/png');
    });

    if (shareBtn) {
      shareBtn.addEventListener('click', function () {
        if (!hasPhoto()) { toast('먼저 사진을 골라 주세요.'); return; }
        canvas.toBlob(function (blob) {
          if (!blob) return;
          var file = new File([blob], fileName(), { type: 'image/png' });
          if (navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
            navigator.share({ files: [file], title: '추억 속의 우리', text: '에브리데이 포스트에서 만든 추억 사진이에요.' }).catch(function () {});
          } else {
            saveBtn.click();
            toast('이 브라우저는 바로 보내기를 지원하지 않아 사진으로 저장했습니다. 카카오톡에서 사진첩의 파일을 골라 보내 주세요.', 4600);
          }
        }, 'image/png');
      });
    }

    loadBg(bgSelect ? bgSelect.value : 'images/bg-alley.png');
    draw();
  }

  /* ═══ 오늘의 고전 영어 명대사 ═══════════ */
  function initLearnQuote(root) {
    var box = root.querySelector('#dailyQuote');
    if (!box || box.dataset.inited) return;
    box.dataset.inited = '1';
    var au = root.querySelector('#quoteEnAudio');
    var src = box.dataset.quoteAudio || '';
    var line = box.dataset.quoteSay || '';
    var statusEl = root.querySelector('#quoteEnStatus');
    var playBtn = root.querySelector('#quoteEnPlay');
    var slowBtn = root.querySelector('#quoteEnSlow');
    var recBtn = root.querySelector('#quoteEnRec');
    var mineBtn = root.querySelector('#quoteEnMine');
    var mineAu = root.querySelector('#quoteEnMineA');
    var recT = root.querySelector('#quoteEnRecT');
    var broken = false;
    if (au && src) { try { au.src = src; } catch (e) { broken = true; } }

    function setStatus(t) { if (statusEl) statusEl.textContent = t; }
    function speakOut(rate) {
      if (!('speechSynthesis' in window)) { setStatus('이 브라우저에서는 소리를 들을 수 없습니다.'); return; }
      var u = new SpeechSynthesisUtterance(line);
      u.lang = 'en-US';
      u.rate = rate || 0.95;
      speechSynthesis.cancel();
      speechSynthesis.speak(u);
    }
    function play(rate, label) {
      if (!au || broken || !src) {
        speakOut(rate);
        setStatus(label + ' — 기기 음성으로 들려 드렸습니다.');
        return;
      }
      try { au.playbackRate = rate; } catch (e) {}
      try { au.currentTime = 0; } catch (e) {}
      var p = null;
      try { p = au.play(); } catch (e) { p = null; }
      if (p && p.then) {
        p.then(function () { setStatus(label + ' — 소리로 듣고 계십니다.'); })
         .catch(function () { broken = true; speakOut(rate); setStatus(label + ' — 기기 음성으로 들려 드렸습니다.'); });
      } else if (p) {
        setStatus(label + ' — 소리로 듣고 계십니다.');
      } else {
        broken = true; speakOut(rate); setStatus(label + ' — 기기 음성으로 들려 드렸습니다.');
      }
    }
    if (au) au.addEventListener('error', function () { broken = true; });
    if (playBtn) playBtn.addEventListener('click', function () { play(1, '원어민 발음'); });
    if (slowBtn) slowBtn.addEventListener('click', function () { play(0.75, '천천히 듣기'); });

    // ── 내 목소리 녹음(이 화면에서만, 저장하지 않음) ──
    var rec = null, chunks = [], recTimer = null, recUrl = null;
    var REC_SEC = 20;   // 최대 20초 — 말씀 도중에 끊기지 않게 늘렸습니다. 녹음 중 버튼을 다시 누르면 언제든 바로 끝낼 수 있습니다.
    function stopRec() {
      if (rec && rec.state && rec.state !== 'inactive') { try { rec.stop(); } catch (e) {} }
    }
    function resetRecBtn() {
      if (!recBtn) return;
      recBtn.classList.remove('is-rec');
      recBtn.textContent = recUrl ? '🎙️ 다시 녹음하기' : '🎙️ 나 혼자 따라 말해보기';
    }
    if (recBtn) recBtn.addEventListener('click', function () {
      if (rec && rec.state === 'recording') { stopRec(); return; }
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) {
        if (recT) recT.textContent = '이 브라우저에서는 녹음이 어렵습니다. 소리 내어 세 번 따라 읽어 보세요.';
        return;
      }
      // 고음질 설정(48kHz·모노·잡음 억제) — 기기가 받아 주지 않으면 기본 설정으로 폴백
      var hqAudio = { audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, sampleRate: 48000, channelCount: 1 } };
      navigator.mediaDevices.getUserMedia(hqAudio).catch(function () {
        return navigator.mediaDevices.getUserMedia({ audio: true });
      }).then(function (stream) {
        chunks = [];
        // 지원하는 코덱을 audio/webm;codecs=opus → audio/mp4 → audio/webm 순으로 고르고, 128kbps로 녹음
        var codecs = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm'];
        var micType = '';
        try {
          if (window.MediaRecorder.isTypeSupported) {
            for (var ci = 0; ci < codecs.length; ci++) {
              if (MediaRecorder.isTypeSupported(codecs[ci])) { micType = codecs[ci]; break; }
            }
          }
        } catch (e) {}
        function makeRec(withBitrate) {
          var opts = {};
          if (micType) opts.mimeType = micType;
          if (withBitrate) opts.audioBitsPerSecond = 128000;
          try {
            return (opts.mimeType || withBitrate) ? new MediaRecorder(stream, opts) : new MediaRecorder(stream);
          } catch (e) {
            if (withBitrate) return makeRec(false);   // audioBitsPerSecond 를 받아 주지 않으면 빼고 다시
            return null;
          }
        }
        rec = makeRec(true);
        if (!rec) {
          stream.getTracks().forEach(function (t) { try { t.stop(); } catch (e) {} });
          if (recT) recT.textContent = '이 브라우저에서는 녹음이 어렵습니다. 소리 내어 세 번 따라 읽어 보세요.';
          return;
        }
        rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
        rec.onstop = function () {
          clearInterval(recTimer);
          try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
          if (recUrl) { try { URL.revokeObjectURL(recUrl); } catch (e) {} }
          var blob = new Blob(chunks, { type: (rec && rec.mimeType) || 'audio/webm' });
          recUrl = URL.createObjectURL(blob);
          if (mineAu) {
            mineAu.src = recUrl;
            var mp = mineAu.play();
            if (mp && mp.catch) mp.catch(function () {});
          }
          if (mineBtn) mineBtn.hidden = false;
          rec = null;
          resetRecBtn();
          if (recT) recT.textContent = '방금 녹음한 내 목소리입니다. 원어민 발음과 견주어 보십시오.';
        };
        rec.start();
        recBtn.classList.add('is-rec');
        recBtn.textContent = '● 녹음 중 — 누르면 멈춤';
        var left = REC_SEC;
        if (recT) recT.textContent = '녹음 중… ' + left + '초';
        clearInterval(recTimer);
        recTimer = setInterval(function () {
          left--;
          if (left <= 0) {
            clearInterval(recTimer);
            if (recT) recT.textContent = '녹음이 끝났습니다.';
            stopRec();
            return;
          }
          if (recT) recT.textContent = '녹음 중… ' + left + '초';
        }, 1000);
      }).catch(function (err) {
        var n = err && err.name;
        if (recT) {
          recT.textContent = (n === 'NotAllowedError' || n === 'SecurityError')
            ? '마이크 사용을 허락하지 않으셔서 녹음할 수 없습니다. 소리 내어 세 번 따라 읽어 보세요.'
            : '마이크를 열지 못했습니다. 조용한 곳에서 다시 해 보십시오.';
        }
        resetRecBtn();
      });
    });
    if (mineBtn) mineBtn.addEventListener('click', function () {
      if (!mineAu || !recUrl) return;
      try { mineAu.currentTime = 0; } catch (e) {}
      var p = mineAu.play();
      if (p && p.catch) p.catch(function () {});
    });
  }

  /* ═══ 세 줄 미리 감사 일기 ═══════════════ */
  var GRAT_EXAMPLES = [
    '오늘 아침 눈을 떠서 이렇게 움직일 수 있어서 감사합니다.',
    '좋은 하루를 주셔서 감사합니다.',
    '맛있는 음식을 먹을 수 있게 해 주셔서 감사합니다.'
  ];
  function gratLoad() {
    try {
      var d = JSON.parse(localStorage.getItem(GRAT_KEY) || '{}');
      if (!d || typeof d !== 'object' || !d.entries || typeof d.entries !== 'object') return { entries: {} };
      return d;
    } catch (e) { return { entries: {} }; }
  }
  function gratStore(d) { try { localStorage.setItem(GRAT_KEY, JSON.stringify(d)); } catch (e) {} }
  function gratWrap(ctx, text, maxW) {
    var out = [], line = '';
    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i);
      if (ch === '\n') { out.push(line); line = ''; continue; }
      if (ctx.measureText(line + ch).width > maxW && line) {
        var cut = line.lastIndexOf(' ');
        if (cut > line.length * 0.5) { out.push(line.slice(0, cut)); line = line.slice(cut + 1) + ch; }
        else { out.push(line); line = ch; }
      } else { line += ch; }
    }
    if (line) out.push(line);
    return out;
  }
  function initGratitude(root) {
    var host = root.querySelector('#gratDiary');
    if (!host || host.dataset.inited) return;
    host.dataset.inited = '1';
    var dateStr = state.issue ? state.issue.date : ymd(new Date());
    var day = parseYmd(dateStr);
    var inputs = [1, 2, 3].map(function (n) { return root.querySelector('#gratLine' + n); });
    var statusEl = root.querySelector('#gratStatus');
    var daysEl = root.querySelector('#gratDays');
    var archEl = root.querySelector('#gratArchive');
    var canvas = root.querySelector('#gratCanvas');
    var dateEl = root.querySelector('#gratDate');
    var saveBtn = root.querySelector('#gratSave');
    var cardBtn = root.querySelector('#gratCard');
    var shareBtn = root.querySelector('#gratShare');
    if (dateEl) dateEl.textContent = longDate(day) + ' · 세 줄이면 충분합니다';

    function lines() {
      return inputs.map(function (i) { return (i && i.value || '').replace(/\s+/g, ' ').trim(); });
    }
    function filled() { return lines().filter(function (t) { return t; }); }

    function paintArchive() {
      var data = gratLoad();
      var keys = Object.keys(data.entries).filter(function (k) { return /^\d{4}-\d{2}-\d{2}$/.test(k); }).sort().reverse();
      if (daysEl) daysEl.textContent = keys.length + '일';
      if (!archEl) return;
      if (!keys.length) {
        archEl.innerHTML = '<p class="muted">아직 쌓인 일기가 없습니다. 오늘 세 줄을 저장하시면 여기에 하나씩 쌓입니다.</p>';
        return;
      }
      archEl.innerHTML = '<p class="grat__count">지금까지 <b>' + keys.length + '일</b> 치를 모았습니다. 하루 세 줄, 그것으로 충분합니다.</p>' +
        keys.slice(0, 31).map(function (k) {
          var e = data.entries[k] || {};
          var arr = Array.isArray(e.text) ? e.text : [];
          return '<div class="grat__day"><p class="grat__dayd">' + longDate(parseYmd(k)) + '</p><ol class="grat__daylist">' +
            arr.filter(function (t) { return t; }).map(function (t) { return '<li>' + escAttr(t) + '</li>'; }).join('') +
            '</ol></div>';
        }).join('') +
        (keys.length > 31 ? '<p class="muted small">최근 31일 치만 보여 드립니다.</p>' : '');
    }

    function setStatus(html) { if (statusEl) statusEl.innerHTML = html; }

    // 오늘 저장한 일기가 있으면 그대로 불러옵니다.
    var saved = gratLoad().entries[dateStr];
    if (saved && Array.isArray(saved.text)) {
      saved.text.forEach(function (t, i) { if (inputs[i]) inputs[i].value = t || ''; });
      setStatus('오늘 감사 일기를 <b>저장해 두셨습니다.</b> 고쳐 쓰시고 다시 저장하시면 됩니다.');
    }
    paintArchive();

    // ── 말로 쓰기 ──
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
    var rec = null, recLine = 0, recBase = '';
    function resetMics() {
      $$('.grat__mic', host).forEach(function (b) { b.classList.remove('is-rec'); b.textContent = '🎙️ 말로 쓰기'; });
    }
    function stopRec() { if (rec) { try { rec.stop(); } catch (e) {} } }
    $$('.grat__mic', host).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var n = parseInt(btn.dataset.line, 10);
        if (!SR) {
          toast('이 브라우저에서는 말로 쓰기가 어렵습니다. 키보드의 마이크(🎤) 단추를 눌러 말씀하셔도 됩니다.', 4400);
          return;
        }
        if (rec) { stopRec(); return; }
        var input = inputs[n - 1];
        if (!input) return;
        recLine = n;
        recBase = (input.value || '').replace(/\s+$/, '');
        if (recBase) recBase += ' ';
        try { rec = new SR(); } catch (e) { rec = null; toast('말로 쓰기를 시작하지 못했습니다.'); return; }
        rec.lang = 'ko-KR';
        rec.continuous = true;
        rec.interimResults = true;
        rec.onresult = function (e) {
          var fin = '', mid = '';
          for (var i = e.resultIndex; i < e.results.length; i++) {
            var t = e.results[i][0].transcript;
            if (e.results[i].isFinal) fin += t; else mid += t;
          }
          if (fin) recBase += fin;
          input.value = (recBase + mid).trim();
        };
        rec.onerror = function (e) {
          var c = e && e.error;
          if (c === 'not-allowed' || c === 'service-not-allowed') toast('마이크 사용을 허락해 주셔야 합니다. 브라우저 위쪽의 허용을 눌러 주세요.', 4600);
          else if (c === 'no-speech') toast('잘 들리지 않았습니다. 단추를 다시 누르고 조금 크게 말씀해 주세요.', 4200);
          else if (c === 'network') toast('인터넷 연결을 확인한 뒤 다시 해 주십시오.', 3800);
        };
        rec.onend = function () { rec = null; resetMics(); };
        btn.classList.add('is-rec');
        btn.textContent = '● 듣고 있습니다 — 누르면 멈춤';
        try { rec.start(); } catch (e) { rec = null; resetMics(); }
      });
    });

    var fillBtn = root.querySelector('#gratFillExample');
    if (fillBtn) fillBtn.addEventListener('click', function () {
      GRAT_EXAMPLES.forEach(function (t, i) { if (inputs[i]) inputs[i].value = t; });
      toast('예시 세 줄을 그대로 담았습니다. 마음에 맞게 고쳐 쓰십시오.');
    });
    var clearBtn = root.querySelector('#gratClear');
    if (clearBtn) clearBtn.addEventListener('click', function () {
      inputs.forEach(function (i) { if (i) i.value = ''; });
      recBase = '';
      setStatus('지웠습니다. 새로 적어 보십시오.');
    });

    if (saveBtn) saveBtn.addEventListener('click', function () {
      var arr = lines();
      if (!filled().length) { toast('한 줄이라도 적어 주세요. 짧아도 좋습니다.'); return; }
      var data = gratLoad();
      data.entries[dateStr] = { text: arr, savedAt: new Date().toISOString() };
      gratStore(data);
      paintArchive();
      setStatus('오늘 감사 일기를 <b>저장했습니다.</b> 지금까지 ' + Object.keys(data.entries).length + '일 치가 모였습니다.');
      toast('감사 일기를 저장했습니다. 내일도 세 줄로 만나요.');
    });

    // ── 감사 카드 그리기 ──
    function drawCard() {
      if (!canvas) return null;
      var ctx = canvas.getContext('2d');
      var W = canvas.width, H = canvas.height;
      var g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#fff8ec'); g.addColorStop(1, '#f6e8d1');
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

      // 아침 해
      var sun = ctx.createRadialGradient(W - 168, 150, 16, W - 168, 150, 210);
      sun.addColorStop(0, 'rgba(240, 176, 84, .26)');
      sun.addColorStop(1, 'rgba(240, 176, 84, 0)');
      ctx.fillStyle = sun; ctx.fillRect(W * 0.45, 0, W * 0.55, 520);
      ctx.beginPath(); ctx.arc(W - 168, 150, 58, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(237, 169, 61, .22)'; ctx.fill();

      // 테두리
      ctx.save();
      roundRect(ctx, 54, 54, W - 108, H - 108, 34);
      ctx.strokeStyle = 'rgba(200, 170, 130, .75)'; ctx.lineWidth = 4; ctx.stroke();
      ctx.restore();
      ctx.save();
      roundRect(ctx, 72, 72, W - 144, H - 144, 26);
      ctx.strokeStyle = 'rgba(224, 86, 60, .18)'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.restore();

      ctx.textAlign = 'center';
      ctx.fillStyle = '#c7462c';
      ctx.font = 'bold 46px "Batang", "Nanum Myeongjo", serif';
      ctx.fillText('오늘의 세 줄 감사 일기', W / 2, 208);
      ctx.fillStyle = '#8b8072';
      ctx.font = '30px "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
      ctx.fillText(longDate(day), W / 2, 262);

      ctx.strokeStyle = 'rgba(224, 86, 60, .45)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(W / 2 - 60, 300); ctx.lineTo(W / 2 + 60, 300); ctx.stroke();
      ctx.beginPath(); ctx.arc(W / 2, 300, 5, 0, Math.PI * 2); ctx.fillStyle = 'rgba(224, 86, 60, .55)'; ctx.fill();

      var arr = filled();
      if (!arr.length) arr = [''];
      var y = 400;
      arr.slice(0, 3).forEach(function (t, i) {
        ctx.textAlign = 'center';
        ctx.beginPath(); ctx.arc(W / 2 - 400, y - 12, 30, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(63, 113, 89, .12)'; ctx.fill();
        ctx.fillStyle = '#3f7159';
        ctx.font = 'bold 30px "Apple SD Gothic Neo", sans-serif';
        ctx.fillText(String(i + 1), W / 2 - 400, y - 1);
        ctx.textAlign = 'left';
        ctx.fillStyle = '#2a231b';
        ctx.font = '40px "Batang", "Nanum Myeongjo", serif';
        var rows = gratWrap(ctx, t || ' ', W - 320);
        rows.forEach(function (r, k) { ctx.fillText(r, 200, y + k * 62); });
        y += Math.max(1, rows.length) * 62 + 74;
      });

      ctx.textAlign = 'center';
      ctx.fillStyle = '#8b8072';
      ctx.font = '26px "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
      ctx.fillText('에브리데이 포스트 · 매일 아침 일곱 시', W / 2, H - 152);
      ctx.fillStyle = 'rgba(199, 70, 44, .75)';
      ctx.font = '24px "Batang", serif';
      ctx.fillText('세 줄이면 충분합니다', W / 2, H - 110);
      return canvas;
    }

    function fileName() { return '감사일기_' + dateStr + '.png'; }
    function download(blob) {
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = fileName();
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    }
    if (cardBtn) cardBtn.addEventListener('click', function () {
      if (!filled().length) { toast('먼저 감사한 일을 한 줄이라도 적어 주세요.'); return; }
      drawCard();
      canvas.toBlob(function (blob) {
        if (!blob) { toast('카드를 만들지 못했습니다. 다시 시도해 주세요.'); return; }
        download(blob);
        toast('감사 카드를 내려받았습니다. ‘다운로드’ 폴더를 보세요.', 3600);
      }, 'image/png');
    });
    if (shareBtn) shareBtn.addEventListener('click', function () {
      if (!filled().length) { toast('먼저 감사한 일을 한 줄이라도 적어 주세요.'); return; }
      drawCard();
      canvas.toBlob(function (blob) {
        if (!blob) return;
        var file = new File([blob], fileName(), { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
          navigator.share({ files: [file], title: '오늘의 세 줄 감사 일기', text: '에브리데이 포스트에서 쓴 감사 일기예요.' }).catch(function () {});
        } else {
          download(blob);
          toast('이 브라우저는 바로 보내기를 지원하지 않아 사진으로 저장했습니다. 카카오톡에서 사진첩의 파일을 골라 보내 주십시오.', 4800);
        }
      }, 'image/png');
    });
  }

  /* ═══ 손주 신조어 ═════════════════════════ */
  function initSlang(root) {
    var host = root.querySelector('#slangCard');
    if (!host || host.dataset.inited) return;
    host.dataset.inited = '1';
    var words = (state.issue && state.issue.slangToday) || [];
    if (!words.length) { host.innerHTML = '<p class="muted">오늘의 신조어는 준비 중입니다. 내일 다시 찾아뵙겠습니다.</p>'; return; }

    host.innerHTML = words.map(function (w, i) {
      return '<article class="slang__card">' +
        '<p class="slang__no">' + (i + 1) + '번째 마디</p>' +
        '<p class="slang__word">' + w.word + '</p>' +
        (w.origin ? '<p class="slang__origin">' + w.origin + '</p>' : '') +
        '<p class="slang__mean"><span class="slang__k">뜻</span>' + w.meaning + '</p>' +
        '<p class="slang__ex"><span class="slang__k">손주가 이렇게 말합니다</span>“' + w.example + '”</p>' +
        '<p class="slang__reply"><span class="slang__k">손주한테 이렇게 답해 보세요!</span>' + w.reply + '</p>' +
      '</article>';
    }).join('');

    var qHost = root.querySelector('#slangQuizHost');
    if (qHost) {
      var qh = '';
      words.forEach(function (w, i) {
        var q = w.quiz;
        if (i > 0 || !q || !q.opts) return;
        qh += '<div class="quiz" data-quiz data-answer="' + q.answer + '" data-explain="' + escAttr(q.explain || '') + '">' +
          '<p class="quiz__q"><b>' + (i + 1) + '.</b> ' + q.q + '</p>' +
          '<ul class="quiz__opts">' +
          q.opts.map(function (o, j) {
            var k = j + 1;
            return '<li><button class="quiz__opt" type="button" data-key="' + k + '"><span class="mark">' + k + '</span><span>' + o + '</span></button></li>';
          }).join('') +
          '</ul><div class="quiz__result" aria-live="polite"></div></div>';
      });
      qHost.innerHTML = qh || '<p class="muted">오늘의 퀴즈는 준비 중입니다.</p>';
      bindQuiz(qHost);
    }

    var moreHost = root.querySelector('#slangMore');
    if (moreHost) {
      var all = (state.issue && state.issue.slangAll) || [];
      var todays = words.map(function (w) { return w.slug; });
      var rest = all.filter(function (w) { return todays.indexOf(w.slug) < 0; });
      moreHost.innerHTML = rest.length
        ? '<p class="muted small">지난날 배운 말들입니다. 손주와 이야기하다 막히면 여기를 펴 보십시오.</p>' +
          '<ul class="slangdict">' + rest.map(function (w) {
            return '<li><b>' + w.word + '</b><span>' + w.meaning + '</span></li>';
          }).join('') + '</ul>'
        : '<p class="muted">신조어 사전을 준비하고 있습니다.</p>';
    }
  }

  /* ═══ 반려동물 · 반려식물 ════════════════ */
  var PLANTS = [
    {
      name: '산세베리아', emoji: '🌿', sun: [0, 1, 2], water: [1, 2],
      line: '물을 거의 안 줘도 되는, 손이 가장 적게 가는 아이입니다.',
      light: '햇빛이 드는 창가가 좋지만, 어두운 방에서도 두어 달은 견딥니다.',
      care: '흙이 바싹 마르면 그때 한 번 듬뿍. 겨울에는 두 달에 한 번이면 넉넉합니다.',
      warn: '물을 자주 주면 뿌리가 썩습니다. 잎 밑동이 물러지면 물을 끊으십시오.'
    },
    {
      name: '금전수', emoji: '🪙', sun: [1, 2], water: [1, 2],
      line: '그늘에서도 잘 자라고, 물을 잊어도 잎이 쉽게 시들지 않습니다.',
      light: '반그늘이나 창에서 조금 떨어진 자리가 알맞습니다. 볕이 세면 잎이 탑니다.',
      care: '흙이 마르고 며칠 더 지나서 주십시오. 보름에 한 번이면 충분합니다.',
      warn: '잎이 노래지면 물이 많은 것입니다. 그때는 흙을 말려 주십시오.'
    },
    {
      name: '스킨답서스', emoji: '🌱', sun: [1, 2], water: [0, 1, 2],
      line: '햇빛이 적고 물 주는 솜씨가 들쭉날쭉해도 잘 버티는 아이입니다.',
      light: '어두운 편에서도 자라지만, 반그늘에서 잎이 더 곱습니다.',
      care: '흙이 마르면 주십시오. 잎이 축 처지면 그때 주어도 늦지 않습니다.',
      warn: '줄기가 길게 자라면 잘라 물에 꽂아 두십시오. 금방 뿌리가 내립니다.'
    },
    {
      name: '스파티필름', emoji: '🤍', sun: [1, 2], water: [0, 1],
      line: '물을 자주 주시는 분에게 맞고, 잎이 축 처지면 바로 알려 줍니다.',
      light: '반그늘이 가장 좋습니다. 볕이 강하면 잎 끝이 탑니다.',
      care: '흙이 살짝 마르면 주십시오. 일주일에 한두 번이면 됩니다.',
      warn: '물이 모자라면 잎이 축 늘어집니다. 그때 한 번 주면 다시 섭니다.'
    },
    {
      name: '몬스테라', emoji: '🍃', sun: [0, 1], water: [0, 1],
      line: '잎이 크고 시원한 아이입니다. 밝은 곳에서 잘 자랍니다.',
      light: '햇빛이 잘 드는 창가의 밝은 간접광이 좋습니다. 한여름 볕은 피하십시오.',
      care: '흙이 마르면 듬뿍 주십시오. 일주일에 한 번이면 됩니다.',
      warn: '잎에 구멍이 나는 것은 정상입니다. 잎이 노랗게 되면 물을 줄이십시오.'
    },
    {
      name: '행운목', emoji: '🌳', sun: [1], water: [1, 2],
      line: '줄기가 굵어 물을 자주 주지 않아도 되는, 초보에게 좋은 아이입니다.',
      light: '반그늘에서 잘 자랍니다. 볕이 세면 잎이 누렇게 됩니다.',
      care: '흙이 마르고 일주일 뒤에 주십시오. 겨울에는 보름에 한 번이면 됩니다.',
      warn: '물이 고이면 줄기가 무릅니다. 화분 밑에 물이 남지 않게 하십시오.'
    }
  ];
  function compLoad() {
    try { return JSON.parse(localStorage.getItem(COMP_KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function compSaveOne(kind, obj) {
    var all = compLoad(); all[kind] = obj;
    try { localStorage.setItem(COMP_KEY, JSON.stringify(all)); } catch (e) {}
  }
  /* 날짜 입력 — 1900~2099년 4자리만 받습니다.
     (예전에는 ‘202612-02-01’ 같은 값이 들어오면 정규식이 뒤에서 ‘2612’를 잡아
      2612년으로 계산되는 문제가 있었습니다. 앞에서부터 꽉 맞춰야 통과합니다.) */
  function compYmdOk(y, m, d) {
    if (!(y >= 1900 && y <= 2099) || !(m >= 1 && m <= 12) || !(d >= 1 && d <= 31)) return false;
    var dt = new Date(y, m - 1, d);
    return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
  }
  function compMonth(v) {
    if (!v) return null;
    var m = String(v).trim().match(/^(\d{4})[-.\/](\d{1,2})$/);
    if (!m) return null;
    var y = parseInt(m[1], 10), mo = parseInt(m[2], 10);
    if (!(y >= 1900 && y <= 2099) || !(mo >= 1 && mo <= 12)) return null;
    return new Date(y, mo - 1, 1);
  }
  function compDate(v) {
    if (!v) return null;
    var m = String(v).trim().match(/^(\d{4})[-.\/](\d{1,2})[-.\/](\d{1,2})$/);
    if (!m) return null;
    var y = parseInt(m[1], 10), mo = parseInt(m[2], 10), d = parseInt(m[3], 10);
    if (!compYmdOk(y, mo, d)) return null;
    return new Date(y, mo - 1, d);
  }
  /* 타이핑한 값이 ‘202612-02-01’처럼 어긋나면 4자리 연도로 바로잡아 줍니다. */
  function fixDateInput(el, kind) {
    if (!el || !el.value) return;
    var v = String(el.value).trim();
    if (kind === 'month') {
      var mm = v.match(/^(\d{4,6})[-.\/]?(\d{1,2})$/);
      if (mm && mm[1].length > 4) v = mm[1].slice(0, 4) + '-' + ('0' + mm[2]).slice(-2);
    } else {
      var dd = v.match(/^(\d{4,6})[-.\/](\d{1,2})[-.\/](\d{1,2})$/);
      if (dd && dd[1].length > 4) v = dd[1].slice(0, 4) + '-' + ('0' + dd[2]).slice(-2) + '-' + ('0' + dd[3]).slice(-2);
    }
    if (v !== String(el.value).trim()) { try { el.value = v; } catch (e) {} }
  }
  function addYears(d, n) { var x = new Date(d.getTime()); x.setFullYear(x.getFullYear() + n); return x; }
  function addMonths(d, n) {
    var x = new Date(d.getTime()), day = x.getDate();
    x.setMonth(x.getMonth() + n);
    if (x.getDate() < day) x.setDate(0);
    return x;
  }
  function today0() { var n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); }
  function fmtKo(d) { return d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일'; }
  function ageText(birth) {
    var now = new Date(), y = now.getFullYear() - birth.getFullYear(), m = now.getMonth() - birth.getMonth();
    if (m < 0) { y -= 1; m += 12; }
    if (y <= 0) return m + '개월쯤';
    return y + '살' + (m ? ' ' + m + '개월' : '');
  }
  function dueItem(label, date) {
    if (!date) return '<li><b>' + label + '</b> <span class="muted">날짜를 넣으시면 다음 날을 알려 드립니다.</span></li>';
    var dd = Math.round((date - today0()) / 86400000);
    var tag = dd < 0 ? '<span class="calc__dd is-late">' + (-dd) + '일 지났습니다</span>'
      : (dd === 0 ? '<span class="calc__dd is-soon">오늘이 그날입니다</span>' : '<span class="calc__dd">D-' + dd + '</span>');
    return '<li><b>' + label + '</b> ' + fmtKo(date) + ' ' + tag + '</li>';
  }
  function initCompanion(root) {
    var comp = root.querySelector('#companion');
    if (!comp || comp.dataset.inited) return;
    comp.dataset.inited = '1';

    // 날짜·달 입력은 1900~2099년만 받습니다(5~6자리 연도 방지).
    $$('input[type="date"], input[type="month"]', comp).forEach(function (el) {
      var kind = el.type === 'month' ? 'month' : 'date';
      el.setAttribute('min', kind === 'month' ? '1900-01' : '1900-01-01');
      el.setAttribute('max', kind === 'month' ? '2099-12' : '2099-12-31');
      ['change', 'blur'].forEach(function (ev) {
        el.addEventListener(ev, function () { fixDateInput(el, kind); });
      });
    });
    var panels = { dog: root.querySelector('#compDog'), cat: root.querySelector('#compCat'), plant: root.querySelector('#compPlant') };
    var tabs = $$('.comp__tab', comp);

    function showPanel(id) {
      Object.keys(panels).forEach(function (k) { if (panels[k]) panels[k].hidden = (k !== id); });
      tabs.forEach(function (b) {
        var on = b.dataset.comp === id;
        b.setAttribute('aria-selected', String(on));
        b.classList.toggle('is-on', on);
      });
    }
    tabs.forEach(function (b) { b.addEventListener('click', function () { showPanel(b.dataset.comp); }); });

    // 요일별 기본 화면 — 월·목 강아지 / 화·금 고양이 / 수·토·일 반려식물
    var wd = (state.issue ? parseYmd(state.issue.date) : new Date()).getDay();
    var first = (wd === 1 || wd === 4) ? 'dog' : ((wd === 2 || wd === 5) ? 'cat' : 'plant');
    showPanel(first);
    $$('.comp__when', comp).forEach(function (p) {
      var key = p.parentNode && p.parentNode.id;
      p.classList.toggle('is-now', (key === 'compDog' && first === 'dog') || (key === 'compCat' && first === 'cat') || (key === 'compPlant' && first === 'plant'));
    });

    function val(sel) { var el = root.querySelector(sel); return el ? el.value : ''; }
    function setVal(sel, v) { var el = root.querySelector(sel); if (el && v) el.value = v; }

    // ── 강아지 ──
    function updateDog(fromClick) {
      var out = root.querySelector('#dogOut');
      if (!out) return;
      var name = (val('#dogName') || '').trim();
      var birth = compMonth(val('#dogBirth'));
      var vacc = compDate(val('#dogVacc'));
      var rab = compDate(val('#dogRabies'));
      var heart = compDate(val('#dogHeart'));
      var rec = { name: name, birth: val('#dogBirth'), vacc: val('#dogVacc'), rabies: val('#dogRabies'), heart: val('#dogHeart') };
      compSaveOne('dog', rec);
      if (!birth && !vacc && !rab && !heart && !name) {
        out.innerHTML = '<p class="muted small">이름과 날짜를 넣으시고 ‘다음 날짜 계산하기’를 누르면, 다음 접종일과 심장사상충 먹일 날을 알려 드립니다.</p>';
        return;
      }
      var heartLine;
      if (heart) {
        var hd = addMonths(heart, 1);
        heartLine = '다음은 <b>' + fmtKo(hd) + '</b>이고, 그 뒤로는 <b>매달 ' + heart.getDate() + '일</b>에 먹이시면 됩니다.';
      } else {
        heartLine = '마지막으로 먹인 날을 넣으시면, 매달 먹일 날을 알려 드립니다.';
      }
      out.innerHTML = '<div class="calc__card">' +
        '<p class="calc__who"><b>' + escAttr(name || '우리 강아지') + '</b>' +
        (birth ? ' <span>' + birth.getFullYear() + '년 ' + (birth.getMonth() + 1) + '월생 · ' + ageText(birth) + '</span>' : '') + '</p>' +
        '<ul class="calc__list">' +
        dueItem('종합백신 다음 접종', vacc ? addYears(vacc, 1) : null) +
        dueItem('광견병 다음 접종', rab ? addYears(rab, 1) : null) +
        '<li><b>심장사상충</b> ' + heartLine + '</li>' +
        '</ul>' +
        '<p class="calc__note">1년 간격을 기준으로 계산한 어림입니다. 아이 나이와 병원 기록에 따라 다르니 마지막 결정은 동물병원에서 하십시오.</p>' +
        '</div>';
      if (fromClick) toast('다음 날짜를 계산했습니다. 이 기기에 기억해 두었습니다.');
    }
    var dogBtn = root.querySelector('#dogCalc');
    if (dogBtn) dogBtn.addEventListener('click', function () { updateDog(true); });

    // ── 고양이 ──
    function updateCat(fromClick) {
      var out = root.querySelector('#catOut');
      if (!out) return;
      var name = (val('#catName') || '').trim();
      var birth = compMonth(val('#catBirth'));
      var vacc = compDate(val('#catVacc'));
      var rab = compDate(val('#catRabies'));
      var chk = compDate(val('#catCheck'));
      compSaveOne('cat', { name: name, birth: val('#catBirth'), vacc: val('#catVacc'), rabies: val('#catRabies'), check: val('#catCheck') });
      if (!birth && !vacc && !rab && !chk && !name) {
        out.innerHTML = '<p class="muted small">이름과 날짜를 넣으시고 ‘다음 날짜 계산하기’를 누르면, 다음 접종일과 건강검진 날을 알려 드립니다.</p>';
        return;
      }
      out.innerHTML = '<div class="calc__card">' +
        '<p class="calc__who"><b>' + escAttr(name || '우리 고양이') + '</b>' +
        (birth ? ' <span>' + birth.getFullYear() + '년 ' + (birth.getMonth() + 1) + '월생 · ' + ageText(birth) + '</span>' : '') + '</p>' +
        '<ul class="calc__list">' +
        dueItem('종합백신 다음 접종', vacc ? addYears(vacc, 1) : null) +
        dueItem('광견병 다음 접종', rab ? addYears(rab, 1) : null) +
        dueItem('다음 건강검진', chk ? addYears(chk, 1) : null) +
        '</ul>' +
        '<p class="calc__note">고양이는 7살부터 콩팥과 이빨을 반년에 한 번 보는 것이 좋습니다. 계산은 1년 간격 기준입니다.</p>' +
        '</div>';
      if (fromClick) toast('다음 날짜를 계산했습니다. 이 기기에 기억해 두었습니다.');
    }
    var catBtn = root.querySelector('#catCalc');
    if (catBtn) catBtn.addEventListener('click', function () { updateCat(true); });

    // ── 반려식물 ──
    var pick = { sun: null, water: null };
    $$('.plant__opts', comp).forEach(function (group) {
      var q = group.dataset.q;
      $$('button', group).forEach(function (b) {
        b.addEventListener('click', function () {
          pick[q] = parseInt(b.dataset.v, 10);
          $$('button', group).forEach(function (x) { x.classList.toggle('is-on', x === b); });
        });
      });
    });
    function updatePlant(fromClick) {
      var out = root.querySelector('#plantOut');
      if (!out) return;
      if (pick.sun === null || pick.water === null) {
        if (fromClick) toast('두 가지를 모두 골라 주십시오.');
        return;
      }
      compSaveOne('plant', { sun: pick.sun, water: pick.water });
      var fit = PLANTS.filter(function (p) { return p.sun.indexOf(pick.sun) >= 0 && p.water.indexOf(pick.water) >= 0; });
      if (!fit.length) fit = PLANTS.slice(0, 1);
      var top = fit[0];
      out.innerHTML = '<div class="calc__card plant__pick">' +
        '<p class="plant__badge">오늘의 추천</p>' +
        '<p class="plant__name"><span aria-hidden="true">' + top.emoji + '</span>' + top.name + '</p>' +
        '<p class="plant__line">' + top.line + '</p>' +
        '<ul class="plant__care">' +
        '<li><b>햇빛</b> ' + top.light + '</li>' +
        '<li><b>물 주기</b> ' + top.care + '</li>' +
        '<li><b>조심할 것</b> ' + top.warn + '</li>' +
        '</ul>' +
        (fit.length > 1 ? '<p class="plant__alt"><b>이 아이도 맞습니다</b> ' + fit.slice(1, 3).map(function (p) { return p.emoji + ' ' + p.name; }).join(' · ') + '</p>' : '') +
        '</div>';
      if (fromClick) toast(top.name + '을(를) 골랐습니다.');
    }
    var plantBtn = root.querySelector('#plantPick');
    if (plantBtn) plantBtn.addEventListener('click', function () { updatePlant(true); });

    // ── 저장해 둔 값 되살리기 ──
    var saved = compLoad();
    if (saved.dog) {
      setVal('#dogName', saved.dog.name); setVal('#dogBirth', saved.dog.birth);
      setVal('#dogVacc', saved.dog.vacc); setVal('#dogRabies', saved.dog.rabies); setVal('#dogHeart', saved.dog.heart);
      updateDog(false);
    }
    if (saved.cat) {
      setVal('#catName', saved.cat.name); setVal('#catBirth', saved.cat.birth);
      setVal('#catVacc', saved.cat.vacc); setVal('#catRabies', saved.cat.rabies); setVal('#catCheck', saved.cat.check);
      updateCat(false);
    }
    if (saved.plant) {
      pick.sun = typeof saved.plant.sun === 'number' ? saved.plant.sun : null;
      pick.water = typeof saved.plant.water === 'number' ? saved.plant.water : null;
      $$('.plant__opts', comp).forEach(function (group) {
        var q = group.dataset.q;
        $$('button', group).forEach(function (b) { b.classList.toggle('is-on', pick[q] === parseInt(b.dataset.v, 10)); });
      });
      updatePlant(false);
    }
    if (!root.querySelector('#dogOut').innerHTML) updateDog(false);
    if (!root.querySelector('#catOut').innerHTML) updateCat(false);
  }

  /* ═══ 오늘의 스타일 코디 ══════════════════ */
  function initStyle(root) {
    var canvas = root.querySelector('#styleCanvas');
    if (!canvas || canvas.dataset.inited) return;
    canvas.dataset.inited = '1';
    var ctx = canvas.getContext('2d');
    var W = canvas.width, H = canvas.height;
    var emptyBox = root.querySelector('#styleEmpty');
    var fileInput = root.querySelector('#styleFile');
    var saveBtn = root.querySelector('#styleSave');
    var pickHost = root.querySelector('#stylePick');
    var lookHost = root.querySelector('#styleLook');
    var looks = (state.issue && state.issue.styleLooks) || [];
    if (!looks.length) { pickHost.innerHTML = '<p class="muted">오늘의 스타일은 준비 중입니다.</p>'; return; }

    var photo = null;
    var sel = 0;

    function draw() {
      var look = looks[sel];
      ctx.clearRect(0, 0, W, H);
      // 바탕
      var g = ctx.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, '#fffaf0'); g.addColorStop(1, '#f5e9d6');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

      var pad = 26;
      var fw = W - pad * 2, fh = H - pad * 2;
      ctx.save();
      roundRect(ctx, pad, pad, fw, fh, 40);
      ctx.clip();

      if (photo) {
        var br = Math.max(fw / photo.naturalWidth, fh / photo.naturalHeight);
        var bw = photo.naturalWidth * br, bh = photo.naturalHeight * br;
        ctx.drawImage(photo, pad + (fw - bw) / 2, pad + (fh - bh) / 2, bw, bh);
        // 아래쪽 그라데이션
        var vg = ctx.createLinearGradient(0, H * 0.62, 0, H - pad);
        vg.addColorStop(0, 'rgba(30,20,8,0)');
        vg.addColorStop(1, 'rgba(30,20,8,.68)');
        ctx.fillStyle = vg; ctx.fillRect(pad, H * 0.55, fw, fh * 0.45);
      } else {
        ctx.fillStyle = '#fdf4e4';
        ctx.fillRect(pad, pad, fw, fh);
        for (var i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.arc(W / 2 + (i - 1) * 180, H * 0.42, 62, 0, Math.PI * 2);
          ctx.fillStyle = look.colors[i] || '#eee';
          ctx.fill();
        }
      }
      ctx.restore();

      // 테두리
      ctx.save();
      roundRect(ctx, pad, pad, fw, fh, 40);
      ctx.strokeStyle = 'rgba(221,203,170,.9)'; ctx.lineWidth = 4; ctx.stroke();
      ctx.restore();

      // 아래 이름 띠
      var bandH = 150;
      ctx.save();
      roundRect(ctx, pad + 26, H - pad - bandH - 26, fw - 52, bandH, 28);
      ctx.fillStyle = 'rgba(255, 253, 248, .94)';
      ctx.shadowColor = 'rgba(60,40,15,.25)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 6;
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.fillStyle = '#2a231b';
      ctx.font = 'bold 40px "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(look.name, pad + 56, H - pad - bandH + 26);
      ctx.fillStyle = '#8b8072';
      ctx.font = '26px "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
      ctx.fillText('에브리데이 포스트 · 오늘의 스타일', pad + 56, H - pad - bandH + 70);
      for (var j = 0; j < 3; j++) {
        ctx.beginPath();
        ctx.arc(pad + 56 + 20 + j * 46, H - pad - 62, 16, 0, Math.PI * 2);
        ctx.fillStyle = look.colors[j] || '#eee';
        ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,.08)'; ctx.lineWidth = 2; ctx.stroke();
      }
      ctx.restore();
    }

    function renderLook() {
      var look = looks[sel];
      pickHost.innerHTML = looks.map(function (l, i) {
        return '<button type="button" class="stylepick__btn' + (i === sel ? ' is-on' : '') + '" data-look="' + i + '">' +
          '<span aria-hidden="true">' + l.emoji + '</span>' + l.name + '</button>';
      }).join('');
      $$('.stylepick__btn', pickHost).forEach(function (b) {
        b.addEventListener('click', function () {
          sel = parseInt(b.dataset.look, 10);
          renderLook(); draw();
        });
      });
      lookHost.innerHTML =
        '<div class="look">' +
          '<div class="look__art"><img src="' + look.image + '" alt="' + escAttr(look.name) + ' 예시 그림" loading="lazy"></div>' +
          '<div class="look__body">' +
            '<h4>' + look.name + '</h4>' +
            '<p class="look__when">' + look.when + '</p>' +
            '<ul class="look__items">' +
              '<li><span aria-hidden="true">💇</span><b>머리</b>' + look.hair + '</li>' +
              '<li><span aria-hidden="true">🧥</span><b>겉옷</b>' + look.outer + '</li>' +
              '<li><span aria-hidden="true">👕</span><b>상의</b>' + look.top + '</li>' +
              '<li><span aria-hidden="true">🧣</span><b>액세서리</b>' + look.acc + '</li>' +
              '<li><span aria-hidden="true">👟</span><b>신발</b>' + look.shoes + '</li>' +
            '</ul>' +
            '<p class="look__tip">' + look.tip + '</p>' +
          '</div>' +
        '</div>';
    }

    if (fileInput) {
      fileInput.addEventListener('change', function () {
        var f = fileInput.files && fileInput.files[0];
        if (!f) return;
        if (!/^image\//.test(f.type)) { toast('사진 파일을 골라 주세요.'); return; }
        var im = new Image();
        im.onload = function () {
          photo = im;
          if (emptyBox) emptyBox.style.display = 'none';
          saveBtn.disabled = false;
          draw();
          toast('사진은 이 기기 안에서만 쓰입니다. 스타일을 골라 보세요.');
        };
        im.onerror = function () { toast('사진을 열지 못했습니다. 다른 사진으로 해보세요.'); };
        im.src = URL.createObjectURL(f);
      });
    }
    if (saveBtn) {
      saveBtn.addEventListener('click', function () {
        if (!photo) { toast('먼저 사진을 골라 주세요.'); return; }
        canvas.toBlob(function (blob) {
          if (!blob) return;
          var a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = '스타일코디_' + (state.issue ? state.issue.date : ymd(new Date())) + '.png';
          document.body.appendChild(a); a.click();
          setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
          toast('코디 사진을 내려받았습니다.', 3200);
        }, 'image/png');
      });
    }
    renderLook();
    draw();
  }

  /* ═══ 오늘의 명화 큐레이터 ═══════════════ */
  /* 카드 위쪽 그림(.card__hero)을 눌러 크게 볼 수 있게 표시합니다. */
  function markHeroZoom(card, info) {
    if (!card) return;
    var hero = card.querySelector('.card__hero');
    if (!hero) return;
    var img = hero.querySelector('img');
    if (img && info.src) { img.src = info.src; img.alt = info.alt || ''; }
    hero.classList.add('is-zoomable');
    hero.dataset.zoom = '1';
    hero.dataset.zoomSrc = info.src || (img ? (img.getAttribute('src') || img.src) : '');
    hero.dataset.zoomAlt = info.alt || '';
    hero.dataset.zoomTitle = info.title || '';
    hero.dataset.zoomMeta = info.meta || '';
    hero.setAttribute('role', 'button');
    hero.setAttribute('tabindex', '0');
    hero.setAttribute('aria-label', (ui('lbOpen') || '크게 보기') + (info.title ? ': ' + info.title : ''));
    if (info.hint) {
      var hint = hero.querySelector('.zoomhint');
      if (!hint) {
        hint = document.createElement('span');
        hint.className = 'zoomhint zoomhint--hero';
        hint.setAttribute('data-i18n', 'lbBadge');
        hint.setAttribute('aria-hidden', 'true');
        hero.appendChild(hint);
      }
      hint.textContent = ui('lbBadge') || '🔍 그림 눌러 크게 보기';
    }
  }

  function initArtGallery(root) {
    var host = root.querySelector('#artCard');
    if (!host) return;
    var gallery = state.issue && state.issue.artGallery;
    if (!gallery || !gallery.paintings || !gallery.paintings.length) {
      host.innerHTML = '<p class="card-lead">오늘의 명화는 준비 중입니다. 내일 다시 찾아뵙겠습니다.</p>';
      return;
    }
    var bySlug = {};
    gallery.paintings.forEach(function (p) { bySlug[p.slug] = p; });
    var curator = gallery.curator || {};
    var card = host.closest('.card');
    var options = gallery.paintings.map(function (p) {
      return '<option value="' + escAttr(p.slug) + '">' + p.title + ' — ' + p.artist + '</option>';
    }).join('');

    function metaLine(p) {
      return [p.artist + (p.life ? ' (' + p.life + ')' : ''), p.year, p.place, p.museum]
        .filter(function (x) { return !!x; }).join(' · ');
    }
    function metaShort(p) {
      return [p.year, p.place, p.museum].filter(function (x) { return !!x; }).join(' · ');
    }

    function setHero(p) {
      markHeroZoom(card, {
        src: p.image, alt: p.alt || '',
        title: '《' + p.title + '》 — ' + p.artist,
        meta: metaShort(p), hint: true
      });
    }

    function render(p) {
      setHero(p);
      var points = (p.points || []).map(function (t) { return '<li>' + t + '</li>'; }).join('');
      var story = (p.story || []).map(function (s) {
        return '<h3>' + s.h + '</h3><p>' + s.p + '</p>';
      }).join('');
      host.innerHTML =
        '<figure class="art__fig is-zoomable" tabindex="0" role="button"' +
          ' aria-label="' + escAttr((ui('lbOpen') || '크게 보기') + ' — ' + p.title + ' — ' + p.artist) + '"' +
          ' data-zoom="1" data-zoom-src="' + escAttr(p.image) + '" data-zoom-alt="' + escAttr(p.alt || '') + '"' +
          ' data-zoom-title="' + escAttr('《' + p.title + '》 — ' + p.artist) + '"' +
          ' data-zoom-meta="' + escAttr(metaShort(p)) + '">' +
          '<img src="' + p.image + '" alt="' + escAttr(p.alt || '') + '">' +
          '<span class="zoomhint" data-i18n="lbBadge" aria-hidden="true">🔍 그림 눌러 크게 보기</span>' +
          '<figcaption>' + p.title + ' — ' + p.artist + '</figcaption>' +
        '</figure>' +
        '<p class="art__title">《' + p.title + '》</p>' +
        '<p class="art__meta">' + metaLine(p) + '</p>' +
        '<div class="persona">' +
          '<img src="' + (curator.image || 'images/curator.webp') + '" alt="AI 큐레이터 ' + escAttr(curator.name || '') + '">' +
          '<div><p class="persona__name">큐레이터 <b>' + (curator.name || '') + '</b></p>' +
          '<p class="persona__say">“' + (p.say || '') + '”</p></div>' +
        '</div>' +
        '<ul class="art__points">' + points + '</ul>' +
        '<div class="player player--hero">' +
          '<p class="player__label">큐레이터의 목소리 · 약 ' + (p.audioSec || '40') + '초</p>' +
          '<button class="player__big player__big--alt" type="button" data-audio="' + escAttr(p.audio || '') + '"' +
            ' data-say="' + escAttr(p.narration || p.say || '') + '">▶ 큐레이터 음성 듣기</button>' +
          '<p class="player__status">눈이 피곤하시면 소리로 먼저 들어 보셔도 좋습니다.</p>' +
        '</div>' +
        '<details class="more"><summary>자세히 보기 — 큐레이터의 해설</summary>' +
          '<div class="more__body">' + story +
            '<p class="small muted">' + escAttr(p.credit || '') + '</p>' +
          '</div></details>' +
        '<div class="pick"><label for="artPick">다른 명화 보기</label>' +
          '<select id="artPick">' + options + '</select></div>';
      var pick = host.querySelector('#artPick');
      if (pick) {
        pick.value = p.slug;
        pick.addEventListener('change', function () {
          var next = bySlug[pick.value];
          if (!next) return;
          render(next);
          toast('《' + next.title + '》을(를) 걸었습니다.');
        });
      }
      bindAudio(host);
      applyI18n(host);
    }

    render(bySlug[state.issue.artToday] || gallery.paintings[0]);
  }

  /* ═══ 오목 한판 ═══════════════════════════ */
  /* ═══ 오목 한판 ═══════════════════════════
     · 모바일 기본은 한 칸이 넓은 13×13 큰 판, 데스크톱 기본은 15×15 정식판
     · 모바일에서 오목 카드를 열면 상·하단 막대까지 덮는 전용 전체화면 바둑판(position: fixed; inset:0; z-index:999)
     · 손가락으로 누른 채 끌면 놓일 자리에 반투명 미리보기 돌, 떼면 착수
     · 1.5배 부분 확대(밀로 옮겨 보기) 토글 */
  function omokGrade(wins) {
    var g = omokText('grade');
    if (!g || !g.length) g = ['18급', '초단'];
    return g[Math.min(wins, g.length - 1)];
  }
  function loadOmok() {
    try {
      var d = JSON.parse(localStorage.getItem(OMOK_KEY) || '{}');
      return { wins: d.wins | 0, losses: d.losses | 0 };
    } catch (e) { return { wins: 0, losses: 0 }; }
  }
  function saveOmok(d) { try { localStorage.setItem(OMOK_KEY, JSON.stringify(d)); } catch (e) {} }
  function isMobileView() {
    try { return window.matchMedia('(max-width: 640px)').matches; }
    catch (e) { return window.innerWidth <= 640; }
  }
  function loadOmokSize() {
    var v = 0;
    try { v = parseInt(localStorage.getItem(OMOK_SIZE_KEY), 10); } catch (e) {}
    if (v === 13 || v === 15) return v;
    return isMobileView() ? 13 : 15;
  }
  function saveOmokSize(n) { try { localStorage.setItem(OMOK_SIZE_KEY, String(n)); } catch (e) {} }

  function initOmok(root) {
    var canvas = root.querySelector('#omokBoard');
    if (!canvas || canvas.dataset.inited) return;
    canvas.dataset.inited = '1';
    if (omokCtl && omokCtl.destroy) { try { omokCtl.destroy(); } catch (e) {} }
    omokCtl = null;

    var ctx = canvas.getContext('2d');
    var SIZE = 640, PAD = 24;
    var N = 15, CELL = (SIZE - PAD * 2) / (N - 1);
    var DPR = Math.min(3, window.devicePixelRatio || 1);
    var board = new Int8Array(N * N);
    var history = [];
    var over = false, busy = false, wins = 0, losses = 0, lastMove = null;
    var preview = null, activePtr = null, downX = 0, downY = 0;
    var fsOpen = false, zoomOn = false;
    var gradeEl = root.querySelector('#omokGrade');
    var recEl = root.querySelector('#omokRecord');
    var rateEl = root.querySelector('#omokRate');
    var statusEl = root.querySelector('#omokStatus');
    var bigBtn = root.querySelector('#omokBig');
    var newBtn = root.querySelector('#omokNew');
    var undoBtn = root.querySelector('#omokUndo');
    var wrapEl = canvas.parentNode;
    var isBoard = !!(canvas.closest && canvas.closest('.card--board'));

    /* 전용 전체화면 요소 */
    var fsEl = null, fsStageEl = null, fsAreaEl = null, fsHintEl = null;
    var fsStatusEl = null, fsRecEl = null;
    var fsExitBtn = null, fsUndoBtn = null, fsNewBtn = null, fs13Btn = null, fs15Btn = null, fsZoomBtn = null;

    function applyN(n) { N = n; CELL = (SIZE - PAD * 2) / (N - 1); }
    applyN(loadOmokSize());
    board = new Int8Array(N * N);

    var grow = null;
    var fitTimers = [];

    /* ── 캔버스 크기: 표시 크기 × DPR 로 또렷하게 ── */
    function resizeCanvas(cssSide) {
      var side = Math.max(120, Math.round(cssSide));
      var px = Math.max(120, Math.round(side * DPR));
      var changed = (canvas.width !== px || canvas.height !== px);
      if (changed) { canvas.width = px; canvas.height = px; }
      canvas.style.width = side + 'px';
      canvas.style.height = side + 'px';
      if (changed) draw();   /* 캔버스 크기를 바꾸면 그림이 지워지므로 다시 그립니다 */
    }

    /* 판을 쓸 수 있는 칸에 맞춰 정사각형으로 키웁니다(모바일·PC 모두).
       전체화면에서는 화면 가로(98vw)를 꽉 채웁니다. */
    function fit() {
      if (fsOpen) {
        if (!fsStageEl || !fsAreaEl) return;
        var availW = Math.floor(window.innerWidth - 8);           // 좌우 4px씩 = 98vw
        var hintH = fsHintEl ? fsHintEl.offsetHeight + 8 : 0;
        var availH = Math.floor(fsAreaEl.clientHeight - hintH - 16);
        var side = Math.max(160, Math.min(availW, availH));
        fsStageEl.style.width = side + 'px';
        fsStageEl.style.height = side + 'px';
        resizeCanvas(zoomOn ? Math.round(side * 1.5) : side);
        if (!zoomOn) { try { fsStageEl.scrollLeft = 0; fsStageEl.scrollTop = 0; } catch (e) {} }
        return;
      }
      if (!wrapEl) return;
      if (!isBoard) {
        canvas.style.width = ''; canvas.style.height = '';
        wrapEl.style.height = '';
        return;
      }
      var w = wrapEl.clientWidth, h = wrapEl.clientHeight;
      if (!w || !h) return;
      resizeCanvas(Math.min(w, h));
    }
    function fitSoon() {
      requestAnimationFrame(fit);
      fitTimers.forEach(clearTimeout);
      fitTimers = [setTimeout(fit, 60), setTimeout(fit, 220), setTimeout(fit, 420)];
    }
    if (window.ResizeObserver && wrapEl) {
      grow = new ResizeObserver(function () { fit(); });
      grow.observe(wrapEl);
    }
    window.addEventListener('resize', fit);

    function stats() {
      var d = loadOmok(); wins = d.wins; losses = d.losses;
      var grade = omokGrade(wins);
      var recStr = wins + omokText('win') + ' ' + losses + omokText('lose');
      if (gradeEl) gradeEl.textContent = grade;
      if (recEl) recEl.textContent = recStr;
      if (rateEl) rateEl.textContent = (wins + losses) ? Math.round(wins / (wins + losses) * 100) + '%' : '–';
      if (fsRecEl) fsRecEl.textContent = grade + ' · ' + recStr;
    }
    var lastShortMsg = '';
    function status(msg, shortMsg) {
      lastShortMsg = shortMsg || msg;
      if (statusEl) statusEl.textContent = msg;
      if (fsStatusEl) fsStatusEl.textContent = lastShortMsg;
    }
    function idx(r, c) { return r * N + c; }
    function inB(r, c) { return r >= 0 && r < N && c >= 0 && c < N; }
    function cellXY(r, c) { return [PAD + c * CELL, PAD + r * CELL]; }
    function starPoints() {
      var e = 3, m = (N - 1) / 2;
      return [[e, e], [e, N - 1 - e], [N - 1 - e, e], [N - 1 - e, N - 1 - e], [m, m]];
    }

    function draw() {
      var sc = canvas.width / SIZE;
      ctx.setTransform(sc, 0, 0, sc, 0, 0);
      var g = ctx.createLinearGradient(0, 0, SIZE, SIZE);
      g.addColorStop(0, '#f0d6a5'); g.addColorStop(1, '#e3bd80');
      ctx.clearRect(0, 0, SIZE, SIZE);
      ctx.fillStyle = g;
      roundRect(ctx, 0, 0, SIZE, SIZE, 20); ctx.fill();

      ctx.strokeStyle = 'rgba(110,78,38,.55)';
      ctx.lineWidth = 1;
      for (var i = 0; i < N; i++) {
        var p = PAD + i * CELL;
        ctx.beginPath(); ctx.moveTo(PAD, p); ctx.lineTo(SIZE - PAD, p); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(p, PAD); ctx.lineTo(p, SIZE - PAD); ctx.stroke();
      }
      starPoints().forEach(function (s) {
        var xy = cellXY(s[0], s[1]);
        ctx.beginPath(); ctx.arc(xy[0], xy[1], 3.4, 0, Math.PI * 2);
        ctx.fillStyle = '#6e4e26'; ctx.fill();
      });
      for (var r = 0; r < N; r++) {
        for (var c = 0; c < N; c++) {
          var v = board[idx(r, c)];
          if (v) drawStone(r, c, v, 1);
        }
      }
      if (lastMove) {
        var xy2 = cellXY(lastMove[0], lastMove[1]);
        ctx.beginPath(); ctx.arc(xy2[0], xy2[1], CELL * 0.5, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(224,86,60,.85)'; ctx.lineWidth = 3; ctx.stroke();
      }
      /* 터치 미리보기 — 놓일 교차점에 반투명 돌·십자 안내선·큰 테두리 */
      if (preview && !over && !busy && !board[idx(preview.r, preview.c)]) {
        var xy3 = cellXY(preview.r, preview.c);
        ctx.save();
        ctx.strokeStyle = 'rgba(199,70,44,.55)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([6, 6]);
        ctx.beginPath(); ctx.moveTo(PAD, xy3[1]); ctx.lineTo(SIZE - PAD, xy3[1]); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(xy3[0], PAD); ctx.lineTo(xy3[0], SIZE - PAD); ctx.stroke();
        ctx.restore();
        ctx.save();
        ctx.globalAlpha = 0.42;
        drawStone(preview.r, preview.c, 1, 1.16);
        ctx.restore();
        ctx.beginPath(); ctx.arc(xy3[0], xy3[1], CELL * 0.53, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(199,70,44,.95)'; ctx.lineWidth = 3.2; ctx.stroke();
      }
    }
    function drawStone(r, c, v, mul) {
      var xy = cellXY(r, c), rad = CELL * 0.43 * (mul || 1);
      ctx.save();
      ctx.shadowColor = 'rgba(60,35,10,.35)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 2;
      var g = ctx.createRadialGradient(xy[0] - rad * 0.35, xy[1] - rad * 0.4, rad * 0.15, xy[0], xy[1], rad);
      if (v === 1) { g.addColorStop(0, '#6b6259'); g.addColorStop(.45, '#2c2824'); g.addColorStop(1, '#0e0c0a'); }
      else { g.addColorStop(0, '#ffffff'); g.addColorStop(.55, '#f4f1e9'); g.addColorStop(1, '#c9c1b0'); }
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(xy[0], xy[1], rad, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    function countRun(r, c, v) {
      var dirs = [[0, 1], [1, 0], [1, 1], [1, -1]], best = 1;
      dirs.forEach(function (d) {
        var n = 1;
        for (var s = 1; s < 5; s++) {
          var rr = r + d[0] * s, cc = c + d[1] * s;
          if (inB(rr, cc) && board[idx(rr, cc)] === v) n++; else break;
        }
        for (var s2 = 1; s2 < 5; s2++) {
          var rr2 = r - d[0] * s2, cc2 = c - d[1] * s2;
          if (inB(rr2, cc2) && board[idx(rr2, cc2)] === v) n++; else break;
        }
        if (n > best) best = n;
      });
      return best;
    }
    function patternValue(n, open) {
      if (n >= 5) return 1e7;
      if (n === 4) return open >= 2 ? 1e6 : (open === 1 ? 2e5 : 0);
      if (n === 3) return open >= 2 ? 3e4 : (open === 1 ? 2e3 : 0);
      if (n === 2) return open >= 2 ? 700 : (open === 1 ? 120 : 0);
      if (n === 1) return open >= 2 ? 30 : (open === 1 ? 8 : 0);
      return 0;
    }
    function scoreAt(r, c, v) {
      var dirs = [[0, 1], [1, 0], [1, 1], [1, -1]], total = 0;
      dirs.forEach(function (d) {
        var n = 1, open = 0;
        for (var sign = -1; sign <= 1; sign += 2) {
          for (var s = 1; s < 5; s++) {
            var rr = r + d[0] * s * sign, cc = c + d[1] * s * sign;
            if (!inB(rr, cc)) break;
            if (board[idx(rr, cc)] === v) n++;
            else { if (board[idx(rr, cc)] === 0) open++; break; }
          }
        }
        total += patternValue(n, open);
      });
      return total;
    }
    function hasNeighbour(r, c) {
      for (var dr = -2; dr <= 2; dr++) for (var dc = -2; dc <= 2; dc++) {
        var rr = r + dr, cc = c + dc;
        if ((dr || dc) && inB(rr, cc) && board[idx(rr, cc)]) return true;
      }
      return false;
    }
    function aiChoose() {
      var best = null, bestS = -1;
      var winsArr = [], blocks = [];
      var stones = history.length;
      var midC = Math.floor((N - 1) / 2);
      for (var r = 0; r < N; r++) {
        for (var c = 0; c < N; c++) {
          if (board[idx(r, c)]) continue;
          if (stones > 0 && !hasNeighbour(r, c)) continue;
          var atk = scoreAt(r, c, 2);
          var def = scoreAt(r, c, 1);
          if (atk >= 1e7) winsArr.push([r, c]);
          if (def >= 1e7) blocks.push([r, c]);
          var s = atk * 1.15 + def + Math.random() * 18;
          if (r === midC && c === midC) s += 12;
          if (s > bestS) { bestS = s; best = [r, c]; }
        }
      }
      if (winsArr.length) return winsArr[Math.floor(Math.random() * winsArr.length)];
      if (blocks.length) return blocks[0];
      return best || [midC, midC];
    }
    function place(r, c, v) {
      board[idx(r, c)] = v;
      history.push({ r: r, c: c, v: v });
      lastMove = [r, c];
      draw();
    }
    function full() { return history.length >= N * N; }
    function finish(kind) {
      over = true;
      var d = loadOmok();
      if (kind === 'win') {
        d.wins += 1; saveOmok(d); stats();
        status(omokText('winMsg').replace('{grade}', omokGrade(d.wins)),
          (omokText('winShort') || '🎉 이겼습니다! {grade}').replace('{grade}', omokGrade(d.wins)));
        toast(omokText('toastWin').replace('{grade}', omokGrade(d.wins)), 3600);
        /* 🎁 오목 승리 — 하루 오목 보상은 최대 100P (먼저 참여 30P를 받았으면 +70P) */
        ptsEarn('omok_win');
      } else if (kind === 'lose') {
        d.losses += 1; saveOmok(d); stats();
        status(omokText('loseMsg'), omokText('loseShort') || '컴퓨터가 이겼습니다');
        /* 🎁 하루 첫 대국 참여 +30P (승리하지 못한 판에서 한 번) */
        ptsEarn('omok_play');
      } else {
        status(omokText('drawMsg'), omokText('drawShort') || '비겼습니다');
        ptsEarn('omok_play');
      }
    }
    function reset() {
      board = new Int8Array(N * N);
      history = []; over = false; busy = false; lastMove = null;
      preview = null; activePtr = null;
      draw();
      status(omokText('turn'), omokText('turnShort') || '내 차례');
      stats();
      fit();
    }
    function humanMove(r, c) {
      if (over || busy || board[idx(r, c)]) return;
      preview = null;
      place(r, c, 1);
      if (countRun(r, c, 1) >= 5) { finish('win'); return; }
      if (full()) { finish('draw'); return; }
      busy = true;
      status(omokText('thinking'), omokText('thinkingShort') || '컴퓨터 차례…');
      setTimeout(function () {
        var m = aiChoose();
        place(m[0], m[1], 2);
        if (countRun(m[0], m[1], 2) >= 5) { busy = false; finish('lose'); return; }
        if (full()) { busy = false; finish('draw'); return; }
        busy = false;
        status(omokText('turn'), omokText('turnShort') || '내 차례');
      }, 280);
    }
    function undoMove() {
      if (busy) return;
      if (over) over = false;
      var removed = 0;
      while (history.length && removed < 2) {
        var m = history.pop();
        board[idx(m.r, m.c)] = 0;
        removed++;
        if (history.length && history[history.length - 1].v === 1) break;
      }
      lastMove = history.length ? [history[history.length - 1].r, history[history.length - 1].c] : null;
      preview = null; activePtr = null;
      draw();
      status(omokText('undone'), omokText('undoneShort') || '한 수 물렸습니다');
    }

    /* ── 판 크기 전환(13×13 큰 판 ↔ 15×15 정식판) ── */
    function setSize(n) {
      if (n !== 13 && n !== 15) return;
      if (n === N) return;
      saveOmokSize(n);
      applyN(n);
      reset();
      syncFsButtons();
      toast((omokText('sizeToast') || '{n}×{n} 판으로 바꾸었습니다. 새 판을 시작합니다.').replace(/\{n\}/g, n), 2200);
    }

    /* ── 터치 정확도: 누른 채 끌면 미리보기, 떼면 착수 ── */
    function cellFromPoint(clientX, clientY) {
      var rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      var x = (clientX - rect.left) / rect.width * SIZE;
      var y = (clientY - rect.top) / rect.height * SIZE;
      var c = Math.round((x - PAD) / CELL), r = Math.round((y - PAD) / CELL);
      if (!inB(r, c)) return null;
      return { r: r, c: c };
    }
    function previewAt(clientX, clientY) {
      var p = cellFromPoint(clientX, clientY);
      if (!p || over || busy || board[idx(p.r, p.c)]) return null;
      return p;
    }
    function setPreview(p) {
      if (preview && p && preview.r === p.r && preview.c === p.c) return;
      if (!preview && !p) return;
      preview = p; draw();
    }

    canvas.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (over || busy) return;
      /* 마우스는 누르는 즉시 착수 */
      if (e.pointerType === 'mouse') {
        var mc = previewAt(e.clientX, e.clientY);
        if (mc) { e.preventDefault(); humanMove(mc.r, mc.c); }
        return;
      }
      /* 손가락·펜: 누르면 미리보기, 끌어서 자리 조정, 떼면 착수 */
      var p = previewAt(e.clientX, e.clientY);
      activePtr = p ? e.pointerId : null;
      downX = e.clientX; downY = e.clientY;
      setPreview(p);
      if (p && !zoomOn) {
        try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
        e.preventDefault();
      }
    });
    canvas.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'mouse') {
        if (fsOpen) setPreview(previewAt(e.clientX, e.clientY));
        return;
      }
      if (activePtr !== e.pointerId) return;
      if (zoomOn && (Math.abs(e.clientX - downX) > 6 || Math.abs(e.clientY - downY) > 6)) {
        /* 확대 상태에서 끌면 화면을 옮깁니다(브라우저 스크롤) */
        setPreview(null);
        return;
      }
      setPreview(previewAt(e.clientX, e.clientY));
      if (!zoomOn) e.preventDefault();
    });
    canvas.addEventListener('pointerup', function (e) {
      if (e.pointerType === 'mouse') return;
      if (activePtr !== e.pointerId) return;
      var p = preview;
      activePtr = null;
      setPreview(null);
      if (p && !over && !busy && !board[idx(p.r, p.c)]) humanMove(p.r, p.c);
    });
    canvas.addEventListener('pointercancel', function (e) {
      if (e.pointerType === 'mouse') return;
      if (activePtr !== e.pointerId) return;
      activePtr = null;
      setPreview(null);
    });
    canvas.addEventListener('pointerleave', function (e) {
      if (e.pointerType === 'mouse' && fsOpen && activePtr === null) setPreview(null);
    });

    /* ── 전용 전체화면 바둑판 ── */
    function buildFs() {
      fsEl = document.createElement('div');
      fsEl.id = 'omokFs';
      fsEl.className = 'omokfs';
      fsEl.hidden = true;
      fsEl.tabIndex = -1;
      fsEl.setAttribute('role', 'dialog');
      fsEl.setAttribute('aria-modal', 'true');
      fsEl.setAttribute('aria-label', omokText('fsAria') || '오목 전용 전체 화면 바둑판');
      fsEl.innerHTML =
        '<div class="omokfs__top">' +
          '<button type="button" class="omokfs__exit" id="omokFsExit">' + escAttr(omokText('exit') || '✕ 나가기') + '</button>' +
          '<div class="omokfs__info">' +
            '<b class="omokfs__status" id="omokFsStatus" aria-live="polite"></b>' +
            '<span class="omokfs__rec" id="omokFsRec"></span>' +
          '</div>' +
          '<button type="button" class="omokfs__btn" id="omokFsUndo">' + escAttr(omokText('undoShort') || '↩ 한 수 무르기') + '</button>' +
          '<button type="button" class="omokfs__btn omokfs__btn--new" id="omokFsNew">' + escAttr(omokText('newShort') || '새 판') + '</button>' +
        '</div>' +
        '<div class="omokfs__sizes">' +
          '<button type="button" class="omokfs__size" id="omokFs13" data-size="13">' + escAttr(omokText('size13') || '13×13 큰 판') + '</button>' +
          '<button type="button" class="omokfs__size" id="omokFs15" data-size="15">' + escAttr(omokText('size15') || '15×15 정식판') + '</button>' +
          '<button type="button" class="omokfs__zoom" id="omokFsZoom" aria-pressed="false">' + escAttr(omokText('zoomIn') || '🔍 1.5배 확대') + '</button>' +
        '</div>' +
        '<div class="omokfs__area">' +
          '<div class="omokfs__stagewrap">' +
            '<div class="omokfs__stage" id="omokFsStage"></div>' +
            '<p class="omokfs__hint" id="omokFsHint">' + escAttr(omokText('touchHint') || '손가락으로 누른 채 끌어 놓을 자리를 맞추고, 떼면 놓입니다.') + '</p>' +
          '</div>' +
        '</div>';
      document.body.appendChild(fsEl);

      fsExitBtn = fsEl.querySelector('#omokFsExit');
      fsUndoBtn = fsEl.querySelector('#omokFsUndo');
      fsNewBtn = fsEl.querySelector('#omokFsNew');
      fs13Btn = fsEl.querySelector('#omokFs13');
      fs15Btn = fsEl.querySelector('#omokFs15');
      fsZoomBtn = fsEl.querySelector('#omokFsZoom');
      fsStageEl = fsEl.querySelector('#omokFsStage');
      fsAreaEl = fsEl.querySelector('.omokfs__area');
      fsHintEl = fsEl.querySelector('#omokFsHint');
      fsStatusEl = fsEl.querySelector('#omokFsStatus');
      fsRecEl = fsEl.querySelector('#omokFsRec');

      fsExitBtn.addEventListener('click', function () { closeFs(); });
      fsUndoBtn.addEventListener('click', function () { undoMove(); });
      fsNewBtn.addEventListener('click', function () { reset(); });
      fs13Btn.addEventListener('click', function () { setSize(13); });
      fs15Btn.addEventListener('click', function () { setSize(15); });
      fsZoomBtn.addEventListener('click', function () { setZoom(!zoomOn); });
    }

    function syncFsButtons() {
      if (fs13Btn) {
        fs13Btn.classList.toggle('is-on', N === 13);
        fs13Btn.setAttribute('aria-pressed', String(N === 13));
      }
      if (fs15Btn) {
        fs15Btn.classList.toggle('is-on', N === 15);
        fs15Btn.setAttribute('aria-pressed', String(N === 15));
      }
      if (fsZoomBtn) {
        fsZoomBtn.setAttribute('aria-pressed', String(zoomOn));
        fsZoomBtn.textContent = omokText(zoomOn ? 'zoomOut' : 'zoomIn') || (zoomOn ? '🔍 원래 크기' : '🔍 1.5배 확대');
      }
    }

    function setZoom(on) {
      if (!fsEl) return;
      zoomOn = !!on;
      fsEl.classList.toggle('is-zoom', zoomOn);
      preview = null; activePtr = null;
      syncFsButtons();
      fit();
      if (fsStageEl) {
        if (zoomOn) {
          requestAnimationFrame(function () {
            fsStageEl.scrollLeft = Math.max(0, (fsStageEl.scrollWidth - fsStageEl.clientWidth) / 2);
            fsStageEl.scrollTop = Math.max(0, (fsStageEl.scrollHeight - fsStageEl.clientHeight) / 2);
          });
        } else {
          fsStageEl.scrollLeft = 0; fsStageEl.scrollTop = 0;
        }
      }
      draw();
    }

    function openFs() {
      if (fsOpen) return;
      if (!fsEl) buildFs();
      fsOpen = true;
      preview = null; activePtr = null;
      fsStageEl.appendChild(canvas);
      fsEl.hidden = false;
      document.body.classList.add('is-omok-fs-open');
      if (fsStatusEl) fsStatusEl.textContent = lastShortMsg || omokText('turnShort') || omokText('turn');
      stats();
      syncFsButtons();
      fit();
      fitSoon();
      try { fsEl.focus({ preventScroll: true }); } catch (e) {}
    }
    function closeFs() {
      if (!fsOpen) return;
      if (zoomOn) {
        zoomOn = false;
        if (fsEl) fsEl.classList.remove('is-zoom');
      }
      fsOpen = false;
      preview = null; activePtr = null;
      if (wrapEl) wrapEl.appendChild(canvas);
      if (fsEl) fsEl.hidden = true;
      document.body.classList.remove('is-omok-fs-open');
      fit();
      fitSoon();
    }

    function onKey(e) {
      if (!fsOpen) return;
      if (e.key === 'Escape' || e.key === 'Esc') {
        e.preventDefault(); e.stopPropagation(); closeFs();
      } else if (e.key !== 'Tab') {
        e.stopPropagation();
      }
    }
    document.addEventListener('keydown', onKey, true);

    function destroy() {
      window.removeEventListener('resize', fit);
      document.removeEventListener('keydown', onKey, true);
      if (grow) { try { grow.disconnect(); } catch (e) {} }
      fitTimers.forEach(clearTimeout);
      if (fsEl && fsEl.parentNode) fsEl.parentNode.removeChild(fsEl);
      fsOpen = false;
      document.body.classList.remove('is-omok-fs-open');
    }

    if (bigBtn) {
      if (omokText('big')) bigBtn.textContent = omokText('big');
      bigBtn.addEventListener('click', function () { openFs(); });
    }
    if (newBtn) newBtn.addEventListener('click', reset);
    if (undoBtn) undoBtn.addEventListener('click', undoMove);

    var newBtnLbl = omokText('newGame');
    if (newBtn && newBtnLbl) newBtn.textContent = newBtnLbl;
    var undoBtnLbl = omokText('undo');
    if (undoBtn && undoBtnLbl) undoBtn.textContent = undoBtnLbl;
    if (canvas && omokText('boardAria')) canvas.setAttribute('aria-label', omokText('boardAria'));

    omokCtl = {
      isOpen: function () { return fsOpen; },
      open: openFs,
      close: closeFs,
      destroy: destroy
    };

    draw();
    stats();
    status(omokText('turn'), omokText('turnShort') || '내 차례');
    fit();
    fitSoon();
  }

  /* ═══ 가로세로 낱말 퀴즈 ══════════════════ */
  function initCrossword(root) {
    var host = root.querySelector('#crossword');
    if (!host || host.dataset.inited) return;
    host.dataset.inited = '1';
    var data = state.issue && state.issue.crossword;
    if (!data || !data.grid || !data.grid.length) {
      host.innerHTML = '<p class="muted">오늘의 낱말 퀴즈는 준비 중입니다.</p>';
      return;
    }
    var grid = data.grid;
    var rows = grid.length, cols = grid[0].length;
    var sol = [], numbers = {}, slots = [];

    for (var r = 0; r < rows; r++) {
      sol[r] = [];
      for (var c = 0; c < cols; c++) {
        var ch = grid[r].charAt(c);
        sol[r][c] = (ch === '.' || ch === ' ') ? null : ch;
      }
    }
    function wordAt(r, c, dr, dc) {
      var w = '';
      while (inGrid(r, c) && sol[r][c]) { w += sol[r][c]; r += dr; c += dc; }
      return w;
    }
    function inGrid(r, c) { return r >= 0 && r < rows && c >= 0 && c < cols; }
    var n = 0;
    for (var r2 = 0; r2 < rows; r2++) {
      for (var c2 = 0; c2 < cols; c2++) {
        if (!sol[r2][c2]) continue;
        var startA = (c2 === 0 || !sol[r2][c2 - 1]) && (c2 + 1 < cols && sol[r2][c2 + 1]);
        var startD = (r2 === 0 || !sol[r2 - 1][c2]) && (r2 + 1 < rows && sol[r2 + 1][c2]);
        if (startA || startD) {
          n++;
          numbers[r2 + ',' + c2] = n;
          if (startA) slots.push({ num: n, dir: '가로', dirK: 'across', r: r2, c: c2, ans: wordAt(r2, c2, 0, 1) });
          if (startD) slots.push({ num: n, dir: '세로', dirK: 'down', r: r2, c: c2, ans: wordAt(r2, c2, 1, 0) });
        }
      }
    }
    // 낱말마다 차지하는 칸 목록
    slots.forEach(function (s) {
      s.cells = [];
      var dr = s.dirK === 'down' ? 1 : 0, dc = s.dirK === 'across' ? 1 : 0;
      for (var k = 0; k < s.ans.length; k++) s.cells.push([s.r + dr * k, s.c + dc * k]);
    });

    var titleEl = host.querySelector('#cwTitle');
    if (titleEl && data.title) titleEl.textContent = data.title;

    /* 한 줄 안내 — 처음 보는 사람도 뭘 하는 놀이인지 바로 알게 */
    var guideEl = host.querySelector('.cw__guide');
    if (!guideEl) {
      guideEl = document.createElement('p');
      guideEl.className = 'cw__guide';
      guideEl.setAttribute('data-i18n-brain', 'crossGuide');
      guideEl.textContent = brainText('crossGuide') || '네모 칸을 누르고 힌트대로 단어를 쓰세요.';
      if (titleEl) titleEl.insertAdjacentElement('afterend', guideEl);
      else host.insertBefore(guideEl, host.firstChild);
    }

    var boardHtml = '<div class="cw__board" style="--cols:' + cols + '">';
    for (var r3 = 0; r3 < rows; r3++) {
      for (var c3 = 0; c3 < cols; c3++) {
        if (!sol[r3][c3]) { boardHtml += '<span class="cw__blank" aria-hidden="true"></span>'; continue; }
        var num = numbers[r3 + ',' + c3];
        boardHtml += '<div class="cw__cell">' +
          (num ? '<span class="cw__num">' + num + '</span>' : '') +
          '<input class="cw__input" type="text" inputmode="text" autocomplete="off" autocapitalize="characters" maxlength="1" ' +
          'data-r="' + r3 + '" data-c="' + c3 + '" aria-label="' + r3 + '행 ' + c3 + '열 칸">' +
          '</div>';
      }
    }
    boardHtml += '</div>';
    var gridHost = host.querySelector('#cwGrid');
    if (gridHost) gridHost.innerHTML = boardHtml;

    /* 지금 고른 칸의 힌트 — 네모 판 바로 위에 크게 보여 줍니다 */
    var nowEl = host.querySelector('#cwNow');
    if (!nowEl && gridHost) {
      nowEl = document.createElement('div');
      nowEl.className = 'cw__now';
      nowEl.id = 'cwNow';
      nowEl.setAttribute('aria-live', 'polite');
      gridHost.parentNode.insertBefore(nowEl, gridHost);
    }

    var clues = data.clues || {};
    function clueOf(s) { return clues[s.num + s.dir] || clues[s.ans] || ''; }
    function dirLabel(s) { return brainText(s.dirK) || s.dir; }
    function lenText(len) { return (brainText('clueLen') || '{n}글자').replace('{n}', len); }
    function tagText(s) { return (brainText('clueTag') || '{n}번 {dir}').replace('{n}', s.num).replace('{dir}', dirLabel(s)); }
    var across = slots.filter(function (s) { return s.dir === '가로'; })
      .sort(function (a, b) { return a.num - b.num; });
    var down = slots.filter(function (s) { return s.dir === '세로'; })
      .sort(function (a, b) { return a.num - b.num; });
    var clueHost = host.querySelector('#cwClues');
    if (clueHost) {
      clueHost.innerHTML =
        '<div class="cw__group"><p class="cw__gtitle">' + escAttr(brainText('across') || '가로') + '</p><ol class="cw__list">' +
        across.map(function (s) {
          return '<li><button type="button" class="cw__clue" data-num="' + s.num + '" data-dir="across"><b>' + s.num + '.</b> ' +
            escAttr(clueOf(s)) + ' <span class="cw__len">(' + escAttr(lenText(s.ans.length)) + ')</span></button></li>';
        }).join('') + '</ol></div>' +
        '<div class="cw__group"><p class="cw__gtitle">' + escAttr(brainText('down') || '세로') + '</p><ol class="cw__list">' +
        down.map(function (s) {
          return '<li><button type="button" class="cw__clue" data-num="' + s.num + '" data-dir="down"><b>' + s.num + '.</b> ' +
            escAttr(clueOf(s)) + ' <span class="cw__len">(' + escAttr(lenText(s.ans.length)) + ')</span></button></li>';
        }).join('') + '</ol></div>';
    }

    var inputs = $$('.cw__input', host);
    var inputAt = {}, slotAt = {};
    inputs.forEach(function (inp) { inputAt[inp.dataset.r + ',' + inp.dataset.c] = inp; });
    slots.forEach(function (s) {
      s.cells.forEach(function (rc) {
        var k = rc[0] + ',' + rc[1];
        (slotAt[k] = slotAt[k] || []).push(s);
      });
    });
    var composing = false, cur = null, lastClickKey = null;

    function updateNow() {
      if (!nowEl || !cur) return;
      nowEl.innerHTML =
        '<div class="cw__now-head"><span class="cw__now-tag">' + escAttr(tagText(cur)) + '</span>' +
        '<span class="cw__now-len">' + escAttr(lenText(cur.ans.length)) + '</span></div>' +
        '<p class="cw__now-text">' + escAttr(clueOf(cur)) + '</p>';
    }
    function selectSlot(s, opts) {
      if (!s) return;
      cur = s;
      $$('.cw__cell.is-word', host).forEach(function (el) { el.classList.remove('is-word'); });
      s.cells.forEach(function (rc) {
        var inp = inputAt[rc[0] + ',' + rc[1]];
        if (inp && inp.parentNode) inp.parentNode.classList.add('is-word');
      });
      $$('.cw__clue', host).forEach(function (b) {
        b.classList.toggle('is-on', parseInt(b.dataset.num, 10) === s.num && b.dataset.dir === s.dirK);
      });
      updateNow();
      if (opts && opts.focus) {
        var first = inputAt[s.cells[0][0] + ',' + s.cells[0][1]];
        if (first) { first.focus(); if (first.select) first.select(); }
      }
    }
    function stepInWord(inp, step) {
      if (!cur) return false;
      var cells = cur.cells, i = -1;
      for (var j = 0; j < cells.length; j++) {
        if (parseInt(inp.dataset.r, 10) === cells[j][0] && parseInt(inp.dataset.c, 10) === cells[j][1]) { i = j; break; }
      }
      if (i < 0) return false;
      var ni = i + step;
      if (ni < 0 || ni >= cells.length) return false;
      var next = inputAt[cells[ni][0] + ',' + cells[ni][1]];
      if (next) { next.focus(); if (next.select) next.select(); return true; }
      return false;
    }
    // 낱말 안에서만 다음 칸으로 옮깁니다. 낱말 끝에서는 그 칸에 그대로 머무릅니다(힌트가 갑자기 바뀌지 않게).
    function focusNext(inp, step) { stepInWord(inp, step); }
    function moveBy(rr, cc) {
      var inp = inputAt[rr + ',' + cc];
      if (!inp) return false;
      inp.focus(); if (inp.select) inp.select(); return true;
    }
    inputs.forEach(function (inp) {
      inp.addEventListener('focus', function () {
        var list = slotAt[inp.dataset.r + ',' + inp.dataset.c] || [];
        if (!list.length) return;
        if (!cur || list.indexOf(cur) < 0) selectSlot(list[0]);
      });
      inp.addEventListener('click', function () {
        var key = inp.dataset.r + ',' + inp.dataset.c;
        var list = slotAt[key] || [];
        if (!list.length) return;
        var want;
        if (lastClickKey === key && list.length > 1 && cur && list.indexOf(cur) >= 0) {
          want = list[(list.indexOf(cur) + 1) % list.length];
        } else if (cur && list.indexOf(cur) >= 0) {
          want = cur;
        } else {
          want = list[0];
        }
        lastClickKey = key;
        selectSlot(want);
      });
      inp.addEventListener('compositionstart', function () { composing = true; });
      inp.addEventListener('compositionend', function () {
        composing = false;
        var v = (inp.value || '').trim();
        inp.value = v ? v.charAt(v.length - 1) : '';
        inp.classList.remove('is-ok', 'is-bad', 'is-given');
        if (inp.value) setTimeout(function () { focusNext(inp, 1); }, 10);
      });
      inp.addEventListener('input', function () {
        if (composing) return;
        var v = (inp.value || '').trim();
        inp.value = v ? v.charAt(v.length - 1) : '';
        inp.classList.remove('is-ok', 'is-bad', 'is-given');
        if (inp.value) focusNext(inp, 1);
      });
      inp.addEventListener('keydown', function (e) {
        var rr = parseInt(inp.dataset.r, 10), cc = parseInt(inp.dataset.c, 10);
        if (e.key === 'Backspace' && !inp.value) { e.preventDefault(); stepInWord(inp, -1); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); moveBy(rr, cc + 1); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); moveBy(rr, cc - 1); }
        else if (e.key === 'ArrowDown') { e.preventDefault(); moveBy(rr + 1, cc); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); moveBy(rr - 1, cc); }
      });
    });
    if (clueHost) $$('.cw__clue', clueHost).forEach(function (b) {
      b.addEventListener('click', function () {
        var num = parseInt(b.dataset.num, 10);
        for (var i = 0; i < slots.length; i++) {
          if (slots[i].num === num && slots[i].dirK === b.dataset.dir) { selectSlot(slots[i], { focus: true }); break; }
        }
      });
    });

    // 처음에도 첫 낱말의 힌트를 보여 줍니다(칸을 누르기 전에 뭘 적을지 알게).
    if (across.length) selectSlot(across[0]); else if (slots.length) selectSlot(slots[0]);

    function check() {
      var filled = 0, ok = 0, total = 0;
      inputs.forEach(function (inp) {
        var r = parseInt(inp.dataset.r, 10), c = parseInt(inp.dataset.c, 10);
        total++;
        var v = (inp.value || '').trim();
        if (!v) { inp.classList.remove('is-ok', 'is-bad'); return; }
        filled++;
        if (v === sol[r][c]) { inp.classList.add('is-ok'); inp.classList.remove('is-bad'); ok++; }
        else { inp.classList.add('is-bad'); inp.classList.remove('is-ok'); }
      });
      var st = host.querySelector('#cwStatus');
      if (st) {
        if (ok === total) st.innerHTML = '🎉 모두 맞았습니다! 오늘 머리가 아주 젊어졌습니다.';
        else st.textContent = total + '칸 가운데 ' + ok + '칸이 맞았습니다. 빨간 칸을 다시 보세요.';
      }
    }
    var checkBtn = host.querySelector('#cwCheck');
    if (checkBtn) checkBtn.addEventListener('click', check);

    var hintBtn = host.querySelector('#cwHint');
    if (hintBtn) hintBtn.addEventListener('click', function () {
      for (var i = 0; i < inputs.length; i++) {
        var inp = inputs[i];
        var r = parseInt(inp.dataset.r, 10), c = parseInt(inp.dataset.c, 10);
        if ((inp.value || '').trim() !== sol[r][c]) {
          inp.value = sol[r][c];
          inp.classList.add('is-given');
          inp.classList.remove('is-bad');
          inp.focus();
          toast('한 칸을 채워 드렸습니다.');
          return;
        }
      }
      toast('이미 다 맞았습니다!');
    });

    var revealBtn = host.querySelector('#cwReveal');
    if (revealBtn) revealBtn.addEventListener('click', function () {
      inputs.forEach(function (inp) {
        var r = parseInt(inp.dataset.r, 10), c = parseInt(inp.dataset.c, 10);
        inp.value = sol[r][c];
        inp.classList.remove('is-bad');
        inp.classList.add('is-given');
      });
      var st = host.querySelector('#cwStatus');
      if (st) st.textContent = '정답을 모두 채웠습니다. 내일은 새 낱말로 찾아옵니다.';
    });
  }

  /* ═══ 두뇌 놀이터 — 오늘의 학습지 · 내 급수 도전 ════════ */
  var BRAIN_KEY = 'seniorDaily.brain';

  function brainLoad() {
    try { return JSON.parse(localStorage.getItem(BRAIN_KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function brainSave(d) {
    try { localStorage.setItem(BRAIN_KEY, JSON.stringify(d)); } catch (e) {}
  }

  var MEM_ITEMS = [
    { k: '김치', e: '🥬' }, { k: '김밥', e: '🍙' }, { k: '오이', e: '🥒' },
    { k: '사과', e: '🍎' }, { k: '국수', e: '🍜' }, { k: '계란', e: '🥚' },
    { k: '고구마', e: '🍠' }, { k: '귤', e: '🍊' }, { k: '두부', e: '🧊' },
    { k: '생선', e: '🐟' }, { k: '당근', e: '🥕' }, { k: '떡', e: '🍡' }
  ];
  var MEM_GRADES = [
    { n: 3, name: '새싹' }, { n: 5, name: '꽃' },
    { n: 8, name: '열매' }, { n: 10, name: '달인' }
  ];

  function memGrade(n) {
    var g = MEM_GRADES[0];
    MEM_GRADES.forEach(function (x) { if (n >= x.n) g = x; });
    return g;
  }

  function initBrain(root) {
    var host = root.querySelector('#brain');
    if (!host || host.dataset.inited) return;
    host.dataset.inited = '1';

    var data = (state.issue && state.issue.tangramPuzzles) || {};
    var puzzles = data.puzzles || [];
    var shapes = data.pieceShapes || {};
    var today = (state.issue && state.issue.date) || ymd(new Date());
    var store = brainLoad();
    store.daily = store.daily || {};
    store.stamps = store.stamps || {};
    store.tg = store.tg || {};
    store.tg.done = store.tg.done || {};
    if (typeof store.tg.stage !== 'number') store.tg.stage = 0;
    store.math = store.math || {};
    if (typeof store.math.grade !== 'number') store.math.grade = 1;
    store.mem = store.mem || {};
    if (typeof store.mem.level !== 'number') store.mem.level = 3;
    if (typeof store.mem.best !== 'number') store.mem.best = 0;
    var day = store.daily[today];
    if (!day) { day = { tg: false, math: [false, false, false], mem: false }; store.daily[today] = day; }
    if (!day.math) day.math = [false, false, false];
    while (day.math.length < 3) day.math.push(false);

    function save() { brainSave(store); }
    function isDaily() { return host.dataset.mode !== 'rank'; }

    var stampEl = root.querySelector('#brainStamp');
    var noteEl = root.querySelector('#brainNote');

    function stampCount() {
      var n = 0;
      if (day.tg) n++;
      if (day.math[0] && day.math[1] && day.math[2]) n++;
      if (day.mem) n++;
      return n;
    }
    function updateStamp() {
      if (!stampEl) return;
      var n = stampCount();
      if (n >= 3) {
        stampEl.innerHTML = '⭐ 오늘 도장을 받았습니다';
        stampEl.classList.add('is-done');
        if (!store.stamps[today]) { store.stamps[today] = 1; save(); }
      } else {
        stampEl.innerHTML = '오늘 도장 <b>' + n + '/3</b>';
        stampEl.classList.remove('is-done');
      }
    }
    function markDaily(key, i) {
      if (!isDaily() || !isDailyKey(key)) return;
      if (key === 'math') { if (i != null) day.math[i] = true; }
      else day[key] = true;
      save();
      updateStamp();
      if (stampCount() >= 3) {
        toast('⭐ 오늘 도장을 받았습니다. 세 가지를 모두 마쳤습니다!');
        ptsEarn('brain_3', { toastKey: 'brainToast' });
      }
    }
    function isDailyKey() { return true; }

    /* ── 방식 · 탭 ───────────────────────── */
    function setMode(m) {
      host.dataset.mode = m;
      $$('.brain__mode', host).forEach(function (b) {
        var on = b.dataset.mode === m;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      if (noteEl) {
        noteEl.innerHTML = m === 'rank'
          ? '내 기록에 맞춰 <b>다음 급수·다음 단계</b>가 열립니다. 맞히면 바로 승급합니다.'
          : '오늘 날짜의 문제가 나옵니다. 세 가지를 마치면 <b>오늘 도장</b>을 받습니다.';
      }
      tg.enter();
      mathGame.enter();
      mem.enter();
      updateStamp();
    }
    function setTab(t) {
      host.dataset.tab = t;
      $$('.brain__tab', host).forEach(function (b) {
        var on = b.dataset.tab === t;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      $$('.brain__panel', host).forEach(function (p) { p.hidden = p.dataset.panel !== t; });
      // 놀이를 바꾸면 본문 스크롤을 맨 위로 올려 새 놀이를 처음부터 보게 합니다.
      var bodyEl = host.closest('.card__body');
      if (bodyEl) bodyEl.scrollTop = 0;
    }
    $$('.brain__mode', host).forEach(function (b) {
      b.addEventListener('click', function () { setMode(b.dataset.mode); });
    });
    $$('.brain__tab', host).forEach(function (b) {
      b.addEventListener('click', function () { setTab(b.dataset.tab); });
    });

    /* ══ 1. 칠교놀이 ═════════════════════ */
    var tg = (function () {
      var svg = root.querySelector('#tgBoard');
      var badge = root.querySelector('#tgBadge');
      var goal = root.querySelector('#tgGoal');
      var statusEl = root.querySelector('#tgStatus');
      var rotBtn = root.querySelector('#tgRotate');
      var helpBtn = root.querySelector('#tgHelp');
      var resetBtn = root.querySelector('#tgReset');
      var SVGNS = 'http://www.w3.org/2000/svg';
      var puzzle = null;
      var free = [];
      var pieces = [];
      var selected = null;
      var layerTarget = null;
      var layerPiece = null;
      var uid = 0;

      function rotPts(shape, deg) {
        var a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
        return shape.map(function (p) { return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; });
      }
      function centroid(pts) {
        var x = 0, y = 0;
        pts.forEach(function (p) { x += p[0]; y += p[1]; });
        return [x / pts.length, y / pts.length];
      }
      function polyOf(pc) {
        var u = puzzle ? puzzle.unit : 10;
        var base = rotPts(shapes[pc.id] || [[0, 0]], pc.rot);
        return base.map(function (p) { return [pc.x + u * p[0], pc.y + u * p[1]]; });
      }
      function setPoly(el, pts) {
        el.setAttribute('points', pts.map(function (p) {
          return p[0].toFixed(2) + ',' + (100 - p[1]).toFixed(2);
        }).join(' '));
      }
      function sameVerts(a, b) {
        if (a.length !== b.length) return false;
        var used = b.map(function () { return false; });
        for (var i = 0; i < a.length; i++) {
          var hit = -1, best = 1e9;
          for (var j = 0; j < b.length; j++) {
            if (used[j]) continue;
            var d = Math.hypot(a[i][0] - b[j][0], a[i][1] - b[j][1]);
            if (d < best) { best = d; hit = j; }
          }
          if (hit < 0 || best > 1.4) return false;
          used[hit] = true;
        }
        return true;
      }

      function draw() {
        if (!layerPiece) return;
        while (layerPiece.firstChild) layerPiece.removeChild(layerPiece.firstChild);
        pieces.forEach(function (pc) {
          pc.el = null;
          if (!pc.placed) return;
          var el = document.createElementNS(SVGNS, 'polygon');
          el.setAttribute('class', 'tg__piece' + (pc.locked ? ' is-locked' : '') + (selected === pc ? ' is-on' : ''));
          el.dataset.uid = pc.uid;
          el.setAttribute('fill', pc.color);
          setPoly(el, polyOf(pc));
          layerPiece.appendChild(el);
          pc.el = el;
        });
        renderIcons();
      }

      var icons = {};
      function renderIcons() {
        Object.keys(icons).forEach(function (id) {
          var box = icons[id];
          var pc = pieces.filter(function (p) { return p.id === id; })[0];
          if (!pc) return;
          var btn = box.btn;
          btn.classList.toggle('is-on', selected === pc);
          btn.classList.toggle('is-locked', !!pc.locked);
          btn.disabled = !!pc.locked;
          var svgEl = box.svg;
          var base = rotPts(shapes[id] || [[0, 0]], pc.rot);
          var xs = base.map(function (p) { return p[0]; }), ys = base.map(function (p) { return p[1]; });
          var w = Math.max.apply(null, xs) - Math.min.apply(null, xs) || 1;
          var h = Math.max.apply(null, ys) - Math.min.apply(null, ys) || 1;
          var s = Math.min(34 / w, 34 / h);
          var cx = (Math.max.apply(null, xs) + Math.min.apply(null, xs)) / 2;
          var cy = (Math.max.apply(null, ys) + Math.min.apply(null, ys)) / 2;
          svgEl.setAttribute('viewBox', '0 0 40 40');
          var pts = base.map(function (p) {
            return ((p[0] - cx) * s + 20).toFixed(1) + ',' + (20 - (p[1] - cy) * s).toFixed(1);
          }).join(' ');
          var poly = svgEl.querySelector('polygon');
          poly.setAttribute('points', pts);
          poly.setAttribute('fill', pc.color);
        });
      }

      function buildTray() {
        var tray = root.querySelector('#tgTray');
        if (!tray) return;
        tray.innerHTML = '';
        icons = {};
        pieces.forEach(function (pc) {
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'tg__icon';
          btn.setAttribute('aria-label', '조각 ' + pc.id);
          var svgEl = document.createElementNS(SVGNS, 'svg');
          svgEl.setAttribute('viewBox', '0 0 40 40');
          svgEl.setAttribute('aria-hidden', 'true');
          var poly = document.createElementNS(SVGNS, 'polygon');
          svgEl.appendChild(poly);
          btn.appendChild(svgEl);
          btn.addEventListener('click', function () {
            if (pc.locked) return;
            selected = pc;
            setStatus(pc.placed ? '옮길 자리를 판에서 눌러 주세요. ( ↻ 로 돌릴 수 있습니다 )'
              : '판에서 놓을 자리를 눌러 주세요. ( ↻ 로 먼저 돌려 보세요 )');
            draw();
          });
          tray.appendChild(btn);
          icons[pc.id] = { btn: btn, svg: svgEl };
        });
        renderIcons();
      }

      function setStatus(msg) { if (statusEl) statusEl.textContent = msg; }

      function tryLock(pc, quiet) {
        if (!pc || pc.locked) return false;
        var poly = polyOf(pc);
        var cp = centroid(poly);
        for (var i = 0; i < free.length; i++) {
          var slot = free[i];
          if (slot.id !== pc.id) continue;
          var ct = centroid(slot.pts);
          var dist = Math.hypot(ct[0] - cp[0], ct[1] - cp[1]);
          if (dist > 11) continue;
          var moved = poly.map(function (p) { return [p[0] + (ct[0] - cp[0]), p[1] + (ct[1] - cp[1])]; });
          if (!sameVerts(moved, slot.pts)) continue;
          pc.x += ct[0] - cp[0];
          pc.y += ct[1] - cp[1];
          pc.locked = true;
          if (selected === pc) selected = null;
          free.splice(i, 1);
          draw();
          setStatus(free.length ? '딱 맞았습니다! 남은 조각 ' + free.length + '개.' : '완성했습니다! 🎉');
          if (!quiet) toast('딱 맞았습니다!');
          if (!free.length) finish();
          return true;
        }
        setStatus('아직 자리가 아니네요. ↻ 로 45도씩 돌려 보고, 판의 빈칸을 다시 눌러 보세요.');
        return false;
      }

      function finish() {
        if (isDaily()) {
          markDaily('tg');
          setStatus('🎉 오늘의 칠교를 마쳤습니다. 다른 놀이도 해 보세요.');
        } else {
          store.tg.done[puzzle.id] = 1;
          var stagePuzzles = puzzles.filter(function (p) { return p.stage === store.tg.stage; });
          var left = stagePuzzles.filter(function (p) { return !store.tg.done[p.id]; });
          if (!left.length && store.tg.stage < 3) {
            store.tg.stage += 1;
            toast('🎉 ' + stageName(store.tg.stage) + ' 단계가 열렸습니다!');
          }
          save();
          setStatus('🎉 이 문제를 마쳤습니다. 잠시 뒤 다음 문제로 넘어갑니다.');
          setTimeout(function () { if (!isDaily()) enter(); }, 1600);
        }
      }

      function stageName(i) { return ['입문', '초급', '중급', '고급'][i] || '입문'; }

      function puzzleForMode() {
        if (!puzzles.length) return null;
        if (isDaily()) {
          var pool = puzzles.filter(function (p) { return p.stage <= 1; });
          if (!pool.length) pool = puzzles;
          var n = hashStr(today + '·칠교');
          return pool[n % pool.length];
        }
        var stage = Math.min(3, Math.max(0, store.tg.stage));
        var list = puzzles.filter(function (p) { return p.stage === stage; });
        if (!list.length) list = puzzles;
        var todo = list.filter(function (p) { return !store.tg.done[p.id]; });
        return (todo.length ? todo : list)[0];
      }

      function enter() {
        if (!svg || !puzzles.length) {
          if (svg) svg.innerHTML = '';
          if (goal) goal.textContent = '칠교 문제를 준비하고 있습니다.';
          return;
        }
        var p = puzzleForMode();
        puzzle = p;
        free = p.pieces.map(function (pc) {
          return { id: pc.id, pts: pc.pts, rot: pc.rot, t: pc.t };
        });
        pieces = p.pieces.map(function (pc) {
          uid += 1;
          var slotRot = pc.rot % 360;
          return {
            uid: uid, id: pc.id, color: pc.color,
            rot: (slotRot + 315) % 360, x: 50, y: 50,
            placed: false, locked: false, el: null
          };
        });
        selected = null;
        if (badge) {
          badge.textContent = (isDaily() ? '오늘의 칠교 · ' : stageName(p.stage) + ' · ') + p.name;
        }
        if (goal) goal.innerHTML = p.hint + (p.guide ? ' <b>가이드 선</b>을 따라가면 쉽습니다.' : '');

        // 판 그리기 — 도형 범위에 맞춘 viewBox(여유 여백 포함)로 판을 맞춥니다.
        while (svg.firstChild) svg.removeChild(svg.firstChild);
        var bg = document.createElementNS(SVGNS, 'rect');
        bg.setAttribute('x', '0'); bg.setAttribute('y', '0');
        bg.setAttribute('width', '100'); bg.setAttribute('height', '100');
        bg.setAttribute('class', 'tg__bg');
        svg.appendChild(bg);
        frameBoard(bg);
        layerTarget = document.createElementNS(SVGNS, 'g');
        layerPiece = document.createElementNS(SVGNS, 'g');
        svg.appendChild(layerTarget);
        svg.appendChild(layerPiece);
        p.pieces.forEach(function (pc) {
          var poly = document.createElementNS(SVGNS, 'polygon');
          poly.setAttribute('points', pc.pts.map(function (q) {
            return q[0].toFixed(2) + ',' + (100 - q[1]).toFixed(2);
          }).join(' '));
          poly.setAttribute('class', p.guide ? 'tg__slot is-guide' : 'tg__slot');
          layerTarget.appendChild(poly);
        });

        // 입문: 몇 조각 미리 놓아 둡니다.
        var pre = isDaily() ? Math.max(2, p.pre) : p.pre;
        pre = Math.min(pre, Math.max(0, pieces.length - 2));
        for (var i = 0; i < pre; i++) {
          var pc = pieces[i];
          var slot = free.filter(function (s) { return s.id === pc.id; })[0];
          if (!slot) continue;
          var base = rotPts(shapes[pc.id], slot.rot);
          var c = centroid(slot.pts);
          var cb = centroid(base.map(function (q) { return [puzzle.unit * q[0], puzzle.unit * q[1]]; }));
          pc.rot = slot.rot;
          pc.x = c[0] - cb[0];
          pc.y = c[1] - cb[1];
          pc.placed = true;
          pc.locked = true;
          free = free.filter(function (s) { return s !== slot; });
        }
        buildTray();
        draw();
        setStatus('조각을 눌러 고른 뒤, 판의 빈칸을 누르세요.');
      }

      function placeAt(pc, x, y) {
        pc.placed = true;
        var base = rotPts(shapes[pc.id], pc.rot);
        var cb = centroid(base.map(function (q) { return [puzzle.unit * q[0], puzzle.unit * q[1]]; }));
        pc.x = Math.min(94, Math.max(6, x)) - cb[0];
        pc.y = Math.min(94, Math.max(6, y)) - cb[1];
      }

      // 도형의 실제 꼭짓점 범위에 여유를 둔 viewBox — 집·배·산 등 어떤 도형이든
      // 위·아래·좌우 꼭짓점과 테두리가 판 경계에 닿거나 잘리지 않게 합니다.
      function frameBoard(bg) {
        var minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
        puzzle.pieces.forEach(function (pc) {
          pc.pts.forEach(function (q) {
            if (q[0] < minX) minX = q[0];
            if (q[0] > maxX) maxX = q[0];
            if (q[1] < minY) minY = q[1];
            if (q[1] > maxY) maxY = q[1];
          });
        });
        if (minX > maxX) { minX = 0; maxX = 100; minY = 0; maxY = 100; }
        var span = Math.max(maxX - minX, maxY - minY, 1);
        var pad = Math.max(4, span * 0.06);
        // SVG 좌표는 y가 아래로 향하므로 판 좌표(위가 큰 값)를 100-y 로 뒤집습니다.
        var vx = minX - pad, vy = (100 - maxY) - pad;
        var vw = (maxX - minX) + pad * 2, vh = (maxY - minY) + pad * 2;
        svg.setAttribute('viewBox', [vx, vy, vw, vh].map(function (v) { return v.toFixed(2); }).join(' '));
        if (bg) {
          bg.setAttribute('x', vx.toFixed(2)); bg.setAttribute('y', vy.toFixed(2));
          bg.setAttribute('width', vw.toFixed(2)); bg.setAttribute('height', vh.toFixed(2));
        }
      }

      function evPoint(ev) {
        var pt = svg.createSVGPoint();
        pt.x = ev.clientX; pt.y = ev.clientY;
        var m = svg.getScreenCTM();
        if (!m) return null;
        var q = pt.matrixTransform(m.inverse());
        return [q.x, 100 - q.y];
      }

      var drag = null;
      if (svg) {
        svg.addEventListener('pointerdown', function (ev) {
          if (!puzzle) return;
          var g = ev.target.closest ? ev.target.closest('.tg__piece') : null;
          var p = evPoint(ev);
          if (g) {
            var id = g.dataset.uid;
            var pc = pieces.filter(function (x) { return String(x.uid) === id; })[0];
            if (pc) {
              selected = pc;
              if (!pc.locked && p) drag = { pc: pc, dx: pc.x - p[0], dy: pc.y - p[1], moved: false };
              draw();
              setStatus('고른 조각입니다. 판을 눌러 옮기거나, ↻ 로 45도 돌려 보세요.');
            }
            return;
          }
          if (!p) return;
          if (selected && !selected.locked) {
            placeAt(selected, p[0], p[1]);
            draw();
            tryLock(selected);
          } else if (selected && selected.locked) {
            setStatus('이 조각은 자리에 들어갔습니다. 다른 조각을 고르세요.');
          } else {
            setStatus('먼저 아래에서 조각을 눌러 고르세요.');
          }
        });
        svg.addEventListener('pointermove', function (ev) {
          if (!drag) return;
          var p = evPoint(ev);
          if (!p) return;
          drag.moved = true;
          drag.pc.x = p[0] + drag.dx;
          drag.pc.y = p[1] + drag.dy;
          draw();
        });
        svg.addEventListener('pointerup', function () {
          if (!drag) return;
          var pc = drag.pc;
          drag = null;
          tryLock(pc);
        });
        svg.addEventListener('pointercancel', function () { drag = null; });
      }

      if (rotBtn) rotBtn.addEventListener('click', function () {
        if (!selected || selected.locked) {
          var cand = pieces.filter(function (p) { return !p.locked; })[0];
          if (!cand) { setStatus('모든 조각이 자리에 들어갔습니다.'); return; }
          selected = cand;
        }
        selected.rot = (selected.rot + 45) % 360;
        draw();
        if (selected.placed) tryLock(selected);
        else setStatus('45도 돌렸습니다. 판에서 놓을 자리를 눌러 주세요.');
      });

      if (helpBtn) helpBtn.addEventListener('click', function () {
        if (!free.length) { setStatus('이미 다 맞았습니다!'); return; }
        var slot = free[0];
        var pc = pieces.filter(function (p) { return p.id === slot.id && !p.locked; })[0];
        if (!pc) { setStatus('도와줄 조각이 없습니다.'); return; }
        var base = rotPts(shapes[pc.id], slot.rot);
        var c = centroid(slot.pts);
        var cb = centroid(base.map(function (q) { return [puzzle.unit * q[0], puzzle.unit * q[1]]; }));
        pc.rot = slot.rot;
        pc.x = c[0] - cb[0];
        pc.y = c[1] - cb[1];
        pc.placed = true;
        selected = pc;
        draw();
        toast('한 조각을 놓아 드렸습니다.');
        tryLock(pc);
      });

      if (resetBtn) resetBtn.addEventListener('click', function () {
        enter();
        toast('처음부터 다시 시작합니다.');
      });

      return { enter: enter };
    })();

    /* ══ 2. 산수 · 수 논리 ═══════════════ */
    var mathGame = (function () {
      var qEl = root.querySelector('#mathQ');
      var ansEl = root.querySelector('#mathAns');
      var fbEl = root.querySelector('#mathFb');
      var badgeEl = root.querySelector('#mathBadge');
      var pad = root.querySelector('#mathPad');
      if (!qEl || !ansEl) return { enter: function () {} };
      var buf = '';
      var current = null;
      var idx = 0;

      function fmt(n) {
        return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
      }
      function rint(rnd, a, b) { return a + Math.floor(rnd() * (b - a + 1)); }

      function genAddSub(rnd) {
        var a = rint(rnd, 24, 89), b = rint(rnd, 11, 79);
        if (rnd() < 0.5) return { q: a + ' + ' + b + ' = ?', a: a + b, unit: '' };
        if (b >= a) b = a - rint(rnd, 3, 9);
        return { q: a + ' − ' + b + ' = ?', a: a - b, unit: '' };
      }
      function genThree(rnd) {
        var a = rint(rnd, 30, 90), b = rint(rnd, 20, 60), c = rint(rnd, 10, 40);
        if (rnd() < 0.5) return { q: a + ' + ' + b + ' − ' + c + ' = ?', a: a + b - c, unit: '' };
        return { q: a + ' − ' + b + ' + ' + c + ' = ?', a: a - b + c, unit: '' };
      }
      function genMulDiv(rnd) {
        if (rnd() < 0.55) {
          var a = rint(rnd, 3, 9), b = rint(rnd, 3, 9);
          return { q: a + ' × ' + b + ' = ?', a: a * b, unit: '' };
        }
        var b2 = rint(rnd, 3, 9), ans = rint(rnd, 3, 12);
        return { q: (b2 * ans) + ' ÷ ' + b2 + ' = ?', a: ans, unit: '' };
      }
      function genSeq(rnd) {
        var s = rint(rnd, 1, 9), d = rint(rnd, 2, 6), step = rint(rnd, 1, 3);
        var arr = [s], dd = d;
        for (var i = 0; i < 4; i++) { arr.push(arr[arr.length - 1] + dd); dd += step; }
        var next = arr.pop();
        return { q: arr.join(', ') + ', ? — 다음 수는?', a: next, unit: '' };
      }
      function genMarket(rnd) {
        var p1 = rint(rnd, 12, 45) * 100, p2 = rint(rnd, 8, 40) * 100;
        var pay = 10000;
        return {
          q: '시장에서 ' + fmt(p1) + '원짜리와 ' + fmt(p2) + '원짜리를 샀습니다. 10,000원을 냈을 때 <b>거스름돈</b>은?',
          a: pay - p1 - p2, unit: '원'
        };
      }
      function genApply(rnd) {
        var per = rint(rnd, 4, 9), box = rint(rnd, 3, 8), extra = rint(rnd, 1, 9);
        return {
          q: '한 봉지에 ' + per + '개씩 ' + box + '봉지와, 낱개 ' + extra + '개가 있습니다. 모두 몇 개일까요?',
          a: per * box + extra, unit: '개'
        };
      }
      function byGrade(g, rnd) {
        if (g <= 1) return genAddSub(rnd);
        if (g === 2) return rnd() < 0.5 ? genThree(rnd) : genMarket(rnd);
        if (g === 3) return rnd() < 0.5 ? genMulDiv(rnd) : genThree(rnd);
        if (g === 4) return genSeq(rnd);
        return rnd() < 0.5 ? genApply(rnd) : genMarket(rnd);
      }
      function dailySet() {
        var rnd = rngFrom(hashStr(today + '·산수'));
        return [genAddSub(rnd), genMarket(rnd), genSeq(rnd)];
      }
      var set = [];

      function paint() {
        if (!current) return;
        qEl.innerHTML = current.q;
        ansEl.textContent = buf ? fmt(Number(buf)) + (current.unit || '') : '?';
        if (badgeEl) {
          badgeEl.textContent = isDaily()
            ? '오늘의 학습지 · ' + (idx + 1) + '번째 문제'
            : '내 급수 도전 · ' + store.math.grade + '급';
        }
      }
      function load() {
        buf = '';
        if (isDaily()) {
          if (!set.length) set = dailySet();
          var nextIdx = day.math.indexOf(false);
          if (nextIdx < 0) nextIdx = 0;
          idx = nextIdx;
          current = set[idx];
          if (fbEl) {
            fbEl.textContent = day.math[0] && day.math[1] && day.math[2]
              ? '오늘 세 문제를 모두 마쳤습니다. 다른 놀이도 해 보세요.' : '';
          }
        } else {
          var rnd = rngFrom(hashStr(today + '·급수·' + store.math.grade + '·' + Date.now() % 100000));
          current = byGrade(store.math.grade, rnd);
          idx = 0;
          if (fbEl) fbEl.textContent = '';
        }
        paint();
      }
      function enter() { set = []; load(); }

      function key(k) {
        if (!current) return;
        if (k === 'back') { buf = buf.slice(0, -1); paint(); return; }
        if (k === 'ok') { check(); return; }
        if (buf.length >= 6) return;
        buf += k;
        paint();
      }
      function check() {
        if (!buf) { if (fbEl) fbEl.textContent = '숫자를 눌러 답을 적어 주세요.'; return; }
        var v = Number(buf);
        if (v === current.a) {
          if (fbEl) fbEl.innerHTML = '<b>맞았습니다!</b> ' + fmt(current.a) + (current.unit || '') + ' — 정답입니다.';
          if (isDaily()) { markDaily('math', idx); }
          else if (store.math.grade < 5) {
            store.math.grade += 1;
            save();
            toast('🎉 ' + store.math.grade + '급으로 승급했습니다!');
          } else {
            if (fbEl) fbEl.innerHTML = '<b>맞았습니다!</b> 5급 달인입니다. 대단합니다.';
          }
          setTimeout(load, 1200);
        } else {
          if (fbEl) fbEl.innerHTML = '조금 다릅니다. <b>천천히 다시</b> 계산해 보세요.';
          buf = '';
          paint();
        }
      }
      if (pad) {
        pad.addEventListener('click', function (ev) {
          var b = ev.target.closest ? ev.target.closest('button[data-k]') : null;
          if (b) key(b.dataset.k);
        });
      }
      return { enter: enter };
    })();

    /* ══ 3. 기억력 꼬리물기 ═══════════════ */
    var mem = (function () {
      var stripEl = root.querySelector('#memStrip');
      var padEl = root.querySelector('#memPad');
      var badgeEl = root.querySelector('#memBadge');
      var bestEl = root.querySelector('#memBest');
      var statusEl = root.querySelector('#memStatus');
      var guideEl = root.querySelector('#memGuide');
      var startBtn = root.querySelector('#memStart');
      var speakBtn = root.querySelector('#memSpeak');
      var againBtn = root.querySelector('#memAgain');
      if (!stripEl || !padEl) return { enter: function () {} };
      var seq = [];
      var answer = [];
      var playing = false;
      var showing = false;
      var timers = [];

      function clearTimers() { timers.forEach(clearTimeout); timers = []; }
      function target() {
        return isDaily() ? 3 : Math.max(3, store.mem.level);
      }
      function badge() {
        var n = target();
        var g = memGrade(n);
        if (badgeEl) badgeEl.textContent = (isDaily() ? '오늘의 기억력 · ' : '내 기록 · ') + g.name + ' · ' + n + '개';
        if (bestEl) bestEl.textContent = store.mem.best ? '최고 기록 ' + store.mem.best + '개' : '';
      }
      function paintStrip(items, hidden) {
        stripEl.innerHTML = items.map(function (it) {
          if (!it) return '<span class="mem__cell is-empty">?</span>';
          if (hidden) return '<span class="mem__cell is-hidden">❓</span>';
          return '<span class="mem__cell"><b>' + it.e + '</b>' + it.k + '</span>';
        }).join('');
      }
      function buildPad() {
        if (padEl.dataset.built) return;
        padEl.dataset.built = '1';
        padEl.innerHTML = MEM_ITEMS.map(function (it, i) {
          return '<button type="button" class="mem__item" data-i="' + i + '"><b>' + it.e + '</b>' + it.k + '</button>';
        }).join('');
        padEl.addEventListener('click', function (ev) {
          var b = ev.target.closest ? ev.target.closest('button[data-i]') : null;
          if (!b || !playing || showing) return;
          tap(Number(b.dataset.i));
        });
      }
      function status(msg) { if (statusEl) statusEl.textContent = msg; }

      function start() {
        if (!puzzles.length && !MEM_ITEMS.length) return;
        clearTimers();
        buildPad();
        badge();
        var n = target();
        if (seq.length < n) {
          seq = [];
          var rnd = rngFrom(hashStr(today + '·기억·' + n + '·' + (Date.now() % 997)));
          var last = -1;
          for (var i = 0; i < n; i++) {
            var k = Math.floor(rnd() * MEM_ITEMS.length);
            if (k === last) k = (k + 1) % MEM_ITEMS.length;
            last = k;
            seq.push(MEM_ITEMS[k]);
          }
        }
        answer = [];
        playing = true;
        showSeq(false);
      }

      function showSeq(replay) {
        showing = true;
        clearTimers();
        paintStrip(seq.map(function () { return null; }), false);
        stripEl.innerHTML = '';
        seq.forEach(function (it, i) {
          timers.push(setTimeout(function () {
            stripEl.innerHTML += '<span class="mem__cell"><b>' + it.e + '</b>' + it.k + '</span>';
          }, i * 900));
        });
        timers.push(setTimeout(function () {
          stripEl.innerHTML = seq.map(function () {
            return '<span class="mem__cell is-hidden">❓</span>';
          }).join('');
          showing = false;
          answer = [];
          status('순서대로 눌러 보세요. (' + seq.length + '개)');
          if (guideEl) guideEl.textContent = '장바구니가 잠깐 보였다 사라졌습니다. 순서 그대로 눌러 보세요.';
        }, seq.length * 900 + 1900));
      }

      function tap(i) {
        var it = MEM_ITEMS[i];
        answer.push(it);
        stripEl.innerHTML = answer.map(function (x) {
          return '<span class="mem__cell"><b>' + x.e + '</b>' + x.k + '</span>';
        }).join('') + seq.slice(answer.length).map(function () {
          return '<span class="mem__cell is-hidden">❓</span>';
        }).join('');
        if (answer.length < seq.length) { status((answer.length) + '개 눌렀습니다. 이어서 눌러 보세요.'); return; }
        var ok = answer.every(function (x, k) { return x.k === seq[k].k; });
        playing = false;
        if (ok) {
          status('🎉 모두 맞았습니다! (' + seq.length + '개)');
          if (seq.length > store.mem.best) { store.mem.best = seq.length; }
          if (isDaily()) { markDaily('mem'); }
          else if (store.mem.level < seq.length + 1) { store.mem.level = seq.length + 1; }
          save();
          badge();
          seq = [];
          if (isDaily()) {
            if (guideEl) guideEl.textContent = '오늘의 기억력 놀이를 마쳤습니다. ‘시작’을 누르면 한 번 더 할 수 있습니다.';
          } else {
            timers.push(setTimeout(function () { start(); }, 1500));
          }
        } else {
          status('아쉽습니다. 정답은 위와 같았습니다. ‘다시 보기’로 한 번 더 보고 다시 해 보세요.');
          stripEl.innerHTML = seq.map(function (x) {
            return '<span class="mem__cell is-answer"><b>' + x.e + '</b>' + x.k + '</span>';
          }).join('');
        }
      }

      if (startBtn) startBtn.addEventListener('click', function () { seq = []; start(); });
      if (againBtn) againBtn.addEventListener('click', function () {
        if (!seq.length) { status('먼저 ‘시작’을 눌러 주세요.'); return; }
        playing = true;
        showSeq(true);
      });
      if (speakBtn) speakBtn.addEventListener('click', function () {
        if (!('speechSynthesis' in window)) { status('이 브라우저에서는 소리 읽기를 쓸 수 없습니다.'); return; }
        if (!seq.length) { status('먼저 ‘시작’을 눌러 주세요.'); return; }
        try {
          window.speechSynthesis.cancel();
          var u = new SpeechSynthesisUtterance('나는 ' + seq.map(function (x) { return x.k; }).join(' 먹고 ') + ' 먹고');
          u.lang = 'ko-KR'; u.rate = 0.85;
          window.speechSynthesis.speak(u);
        } catch (e) {}
      });

      function enter() {
        clearTimers();
        playing = false; showing = false;
        seq = []; answer = [];
        buildPad();
        badge();
        paintStrip([null, null, null], false);
        status('‘시작’을 누르면 장바구니가 하나씩 늘어납니다.');
        if (guideEl) guideEl.textContent = '‘시작’을 누르면 장바구니가 하나씩 늘어납니다. 순서 그대로 따라 눌러 보세요.';
      }
      return { enter: enter };
    })();

    updateStamp();
    setMode('daily');
    setTab('cross');
  }

  /* ═══ AI 체조 강사 영상 자리 ═══════════════ */
  function hydrateCoach(root, sec) {
    var slot = root.querySelector('.coach__video');
    if (!slot) return;
    var ytid = (sec && sec.youtubeId) || slot.dataset.youtubeId || '';
    ytid = String(ytid).trim();
    if (ytid) {
      slot.classList.add('is-ready');
      slot.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + escAttr(ytid) +
        '" title="AI 체조 강사 영상" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>';
    }
  }

  /* ═══ 🇰🇷 K-컬처 & K-힐링 (5개 국어) ═══════
     글은 content/_shared/kculture.json → build_issue.py → issue.kculture 로 옵니다.
     언어를 바꾸면 카드를 다시 그리므로 여기서 그 언어 몫만 골라 그리면 됩니다. */
  function kcBlocks(list) {
    return (list || []).map(function (b) {
      return '<div class="kc__block">' + (b.h ? '<h4>' + b.h + '</h4>' : '') +
        (b.p ? '<p>' + b.p + '</p>' : '') + '</div>';
    }).join('');
  }
  function kcBullets(list) {
    if (!list || !list.length) return '';
    return '<ul class="kc__bullets">' + list.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>';
  }
  function kcCourses(list) {
    return (list || []).map(function (c) {
      return '<div class="kc__course">' +
        '<h4>' + c.title + '</h4>' +
        (c.place ? '<p class="kc__place">📍 ' + c.place + '</p>' : '') +
        '<ul class="kc__lines">' + (c.lines || []).map(function (l) { return '<li>' + l + '</li>'; }).join('') + '</ul>' +
        (c.tip ? '<p class="kc__tip">💡 ' + c.tip + '</p>' : '') +
        '</div>';
    }).join('');
  }
  function initKculture(root, issue) {
    var host = root.querySelector('#kculture');
    var data = (issue && issue.kculture) || null;
    if (!host || !data) return;
    var d = data[LANG] || data.ko;
    if (!d) return;
    var f = d.inquiry.fields;

    var interestOpts = (d.inquiry.interests || []).map(function (v, i) {
      return '<option value="' + escAttr(v) + '"' + (i === 0 ? ' selected' : '') + '>' + v + '</option>';
    }).join('');
    var langOpts = I18N.LANGS.map(function (l) {
      return '<option value="' + l.code + '"' + (l.code === LANG ? ' selected' : '') + '>' + l.flag + ' ' + l.name + '</option>';
    }).join('');

    host.innerHTML =
      '<p class="kc__lead">' + d.lead + '</p>' +
      '<div class="kc__tabs" role="tablist" aria-label="K-컬처 주제">' +
        (d.tabs || []).map(function (t, i) {
          return '<button type="button" class="kc__tab' + (i === 0 ? ' is-on' : '') + '" role="tab" data-kc-tab="' + i + '" aria-selected="' + (i === 0) + '">' + t + '</button>';
        }).join('') +
      '</div>' +

      '<section class="kc__panel" data-kc-panel="0">' +
        '<h3 class="kc__h">' + d.why.title + '</h3>' +
        '<p class="kc__intro">' + d.why.intro + '</p>' +
        kcBlocks(d.why.blocks) + kcBullets(d.why.bullets) +
        '<p class="kc__note">' + d.why.note + '</p>' +
      '</section>' +

      '<section class="kc__panel" data-kc-panel="1" hidden>' +
        '<h3 class="kc__h">' + d.health.title + '</h3>' +
        '<p class="kc__intro">' + d.health.intro + '</p>' +
        kcBlocks(d.health.blocks) + kcBullets(d.health.bullets) +
        '<p class="kc__note">' + d.health.note + '</p>' +
      '</section>' +

      '<section class="kc__panel" data-kc-panel="2" hidden>' +
        '<h3 class="kc__h">' + d.healing.title + '</h3>' +
        '<p class="kc__intro">' + d.healing.intro + '</p>' +
        kcCourses(d.healing.courses) +
        '<p class="kc__note">' + d.healing.note + '</p>' +
      '</section>' +

      '<section class="kc__panel" data-kc-panel="3" hidden>' +
        '<h3 class="kc__h">' + d.inquiry.title + '</h3>' +
        '<p class="kc__intro">' + d.inquiry.lead + '</p>' +
        '<form class="kc__form" id="kcForm" novalidate>' +
          '<label class="kc__field"><span>' + f.name + ' *</span>' +
            '<input name="name" type="text" maxlength="60" autocomplete="name" placeholder="' + escAttr(f.namePh) + '" required></label>' +
          '<label class="kc__field"><span>' + f.country + '</span>' +
            '<input name="country" type="text" maxlength="60" autocomplete="country-name" placeholder="' + escAttr(f.countryPh) + '"></label>' +
          '<label class="kc__field"><span>' + f.lang + '</span>' +
            '<select name="lang">' + langOpts + '</select></label>' +
          '<label class="kc__field"><span>' + f.interest + '</span>' +
            '<select name="interest">' + interestOpts + '</select></label>' +
          '<label class="kc__field"><span>' + f.email + '</span>' +
            '<input name="email" type="email" maxlength="120" autocomplete="email" inputmode="email"></label>' +
          '<label class="kc__field"><span>' + f.phone + '</span>' +
            '<input name="phone" type="tel" maxlength="40" autocomplete="tel"></label>' +
          '<label class="kc__field kc__field--wide"><span>' + f.message + '</span>' +
            '<textarea name="message" rows="2" maxlength="500" placeholder="' + escAttr(f.messagePh) + '"></textarea></label>' +
          '<input class="kc__hp" name="hp" type="text" tabindex="-1" autocomplete="off" aria-hidden="true">' +
          '<label class="kc__check"><input name="consent" type="checkbox"> <span>' + d.inquiry.consent + '</span></label>' +
          '<button class="btn-primary kc__submit" type="submit">' + d.inquiry.submit + '</button>' +
          '<p class="kc__msg" role="status" aria-live="polite"></p>' +
          '<p class="kc__privacy">' + d.inquiry.privacy + '</p>' +
        '</form>' +
      '</section>' +

      '<p class="kc__law">⚠️ ' + d.law + '</p>' +
      '<details class="more kc__sources"><summary>' + ui('more') + '</summary>' +
        '<div class="more__body"><ul>' + (d.sources || []).map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ul></div>' +
      '</details>';

    // 탭
    var tabs = $$('.kc__tab', host);
    var panels = $$('.kc__panel', host);
    tabs.forEach(function (b) {
      b.addEventListener('click', function () {
        var n = parseInt(b.dataset.kcTab, 10);
        tabs.forEach(function (x) { var on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-selected', String(on)); });
        panels.forEach(function (p) { p.hidden = (parseInt(p.dataset.kcPanel, 10) !== n); });
        var body = host.closest('.card__body');
        if (body) body.scrollTop = 0;
      });
    });

    // 문의 보내기
    var form = host.querySelector('#kcForm');
    if (!form) return;
    var msgEl = form.querySelector('.kc__msg');
    var btn = form.querySelector('.kc__submit');
    function say(text, kind) {
      if (!msgEl) return;
      msgEl.textContent = text;
      msgEl.className = 'kc__msg' + (kind ? ' is-' + kind : '');
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var g = function (n) { var el = form.querySelector('[name="' + n + '"]'); return el ? String(el.value || '').trim() : ''; };
      var p = {
        name: g('name'), country: g('country'), lang: g('lang'), interest: g('interest'),
        email: g('email'), phone: g('phone'), message: g('message'),
        hp: g('hp'), consent: !!(form.querySelector('[name="consent"]') || {}).checked,
        source: 'everyday-post/kculture', page: location.href.slice(0, 200),
        ua: (navigator.userAgent || '').slice(0, 180)
      };
      if (!p.name || (!p.email && !p.phone)) { say(d.inquiry.required, 'err'); return; }
      if (!p.consent) { say(d.inquiry.consentRequired, 'err'); return; }
      if (p.email && !/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(p.email)) { say(d.inquiry.required, 'err'); return; }

      var EP = window.EP_INQUIRY || {};
      if (!EP.endpoint) { say(d.inquiry.err, 'err'); return; }
      if (btn) { btn.disabled = true; btn.textContent = d.inquiry.sending; }
      say('', '');
      fetch(EP.endpoint, {
        method: 'POST',
        body: JSON.stringify(p),
        redirect: 'follow',
        credentials: 'omit',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' }
      }).then(function (r) { return r.text(); }).then(function (t) {
        var j = null;
        try { j = JSON.parse(t); } catch (err) {}
        if (j && j.ok === false) throw new Error(j.error || 'server');
        form.reset();
        say(d.inquiry.ok, 'ok');
        if (btn) { btn.disabled = false; btn.textContent = d.inquiry.submit; }
      }).catch(function () {
        say(d.inquiry.err, 'err');
        if (btn) { btn.disabled = false; btn.textContent = d.inquiry.submit; }
      });
    });
  }

  /* ═══ 그림 크게 보기(라이트박스) ═════════
     명화·카드 그림을 눌러 어두운 화면에 크게 띄웁니다.
     +/−, 두 번 누르기, 손가락 벌리기로 1×~3× 확대하고,
     확대한 뒤에는 밀어서 옮겨 구석구석 볼 수 있습니다. */
  var LB_LEVELS = [1, 2, 3];
  var LB_MAX = 3;
  var lb = null;

  function markZoomableHeroes(root) {
    $$('.card:not(.card--ghost) .card__hero', root).forEach(function (hero) {
      if (hero.dataset.zoom) return;
      var img = hero.querySelector('img');
      if (!img) return;
      var card = hero.closest('.card');
      var titleEl = card ? card.querySelector('.card__title') : null;
      var title = titleEl ? titleEl.textContent : '';
      hero.classList.add('is-zoomable');
      hero.dataset.zoom = '1';
      hero.dataset.zoomSrc = img.getAttribute('src') || img.src || '';
      hero.dataset.zoomAlt = img.getAttribute('alt') || '';
      hero.dataset.zoomTitle = title;
      hero.dataset.zoomMeta = '';
      hero.setAttribute('role', 'button');
      hero.setAttribute('tabindex', '0');
      hero.setAttribute('aria-label', (ui('lbOpen') || '크게 보기') + (title ? ': ' + title : ''));
    });
  }

  function initLightbox() {
    var root = $('#lightbox');
    if (!root || lb) return;
    var stage = $('#lbStage');
    var img = $('#lbImg');
    var capTitle = $('#lbCapTitle');
    var capMeta = $('#lbCapMeta');
    var zoomEl = $('#lbZoom');
    var btnIn = $('#lbIn'), btnOut = $('#lbOut'), btnReset = $('#lbReset'), btnClose = $('#lbClose');
    if (!stage || !img) return;

    var isOpen = false, scale = 1, tx = 0, ty = 0;
    var pts = {}, drag = null, pinch = null;
    var lastTap = 0, lastTapX = 0, lastTapY = 0;
    var lastTrigger = null;

    function dist(a, b) { return Math.sqrt(Math.pow(a.x - b.x, 2) + Math.pow(a.y - b.y, 2)); }
    function center() {
      var r = stage.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }
    function fmtZoom(z) { return String(Math.round(z * 10) / 10); }
    function apply() {
      var sw = stage.clientWidth, sh = stage.clientHeight;
      var w = img.offsetWidth * scale, h = img.offsetHeight * scale;
      var mx = Math.max(0, (w - sw) / 2 + 2), my = Math.max(0, (h - sh) / 2 + 2);
      if (scale <= 1.01) { tx = 0; ty = 0; }
      if (tx > mx) tx = mx; if (tx < -mx) tx = -mx;
      if (ty > my) ty = my; if (ty < -my) ty = -my;
      img.style.transform = 'translate3d(' + tx + 'px,' + ty + 'px,0) scale(' + scale + ')';
      if (zoomEl) zoomEl.textContent = uiFill('lbZoomFmt', { z: fmtZoom(scale) }) || (fmtZoom(scale) + '×');
      root.classList.toggle('is-zoomed', scale > 1.01);
      if (btnIn) btnIn.disabled = scale >= LB_MAX - 0.01;
      if (btnOut) btnOut.disabled = scale <= 1.01;
      if (btnReset) btnReset.disabled = scale <= 1.01;
    }
    function zoomAt(ns, cx, cy) {
      ns = Math.max(1, Math.min(LB_MAX, ns));
      if (ns <= 1.01) { scale = 1; tx = 0; ty = 0; apply(); return; }
      if (cx != null && cy != null) {
        var c = center();
        var px = cx - c.x, py = cy - c.y;
        var r = ns / scale;
        tx = px * (1 - r) + tx * r;
        ty = py * (1 - r) + ty * r;
      }
      scale = ns;
      apply();
    }
    function stepZoom(dir) {
      var i, next;
      if (dir > 0) {
        next = LB_MAX;
        for (i = 0; i < LB_LEVELS.length; i++) {
          if (LB_LEVELS[i] > scale + 0.05) { next = LB_LEVELS[i]; break; }
        }
      } else {
        next = 1;
        for (i = LB_LEVELS.length - 1; i >= 0; i--) {
          if (LB_LEVELS[i] < scale - 0.05) { next = LB_LEVELS[i]; break; }
        }
      }
      zoomAt(next, null, null);
    }
    function open(src, alt, title, meta, trigger) {
      if (!src) return;
      lastTrigger = trigger || null;
      scale = 1; tx = 0; ty = 0; pts = {}; drag = null; pinch = null; lastTap = 0;
      img.src = src;
      img.alt = alt || '';
      if (capTitle) capTitle.textContent = title || '';
      if (capMeta) capMeta.textContent = meta || '';
      root.hidden = false;
      document.body.classList.add('is-lightbox-open');
      isOpen = true;
      apply();
      if (img.complete && img.naturalWidth) requestAnimationFrame(apply);
      img.onload = function () { if (isOpen) requestAnimationFrame(apply); };
      if (btnClose) { try { btnClose.focus({ preventScroll: true }); } catch (e) { try { btnClose.focus(); } catch (e2) {} } }
    }
    function close() {
      if (!isOpen) return;
      isOpen = false;
      root.hidden = true;
      document.body.classList.remove('is-lightbox-open');
      scale = 1; tx = 0; ty = 0; pts = {}; drag = null; pinch = null;
      img.style.transform = '';
      var t = lastTrigger; lastTrigger = null;
      if (t && t.focus && document.contains(t)) { try { t.focus({ preventScroll: true }); } catch (e) {} }
    }
    function openFrom(el) {
      if (!el) return;
      var src = el.getAttribute('data-zoom-src');
      if (!src) {
        var im = el.querySelector('img');
        if (im) src = im.getAttribute('src') || im.src;
      }
      if (!src) return;
      open(src, el.getAttribute('data-zoom-alt') || '', el.getAttribute('data-zoom-title') || '',
        el.getAttribute('data-zoom-meta') || '', el);
    }
    lb = { open: open, close: close, openFrom: openFrom, isOpen: function () { return isOpen; } };

    if (btnClose) btnClose.addEventListener('click', close);
    if (btnIn) btnIn.addEventListener('click', function () { stepZoom(1); });
    if (btnOut) btnOut.addEventListener('click', function () { stepZoom(-1); });
    if (btnReset) btnReset.addEventListener('click', function () { zoomAt(1); });

    stage.addEventListener('pointerdown', function (e) {
      if (!isOpen) return;
      pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      try { stage.setPointerCapture(e.pointerId); } catch (err) {}
      var ids = Object.keys(pts);
      if (ids.length === 2) {
        var a = pts[ids[0]], b = pts[ids[1]];
        pinch = { d0: Math.max(1, dist(a, b)), s0: scale, tx0: tx, ty0: ty };
        drag = null;
        e.preventDefault();
      } else if (ids.length === 1) {
        drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, tx0: tx, ty0: ty,
          moved: false, target: e.target, type: e.pointerType || 'mouse' };
        e.preventDefault();
      }
    });
    stage.addEventListener('pointermove', function (e) {
      if (!isOpen || !pts[e.pointerId]) return;
      pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      var ids = Object.keys(pts);
      if (pinch && ids.length >= 2) {
        var a = pts[ids[0]], b = pts[ids[1]];
        var d = Math.max(1, dist(a, b));
        var ns = Math.max(1, Math.min(LB_MAX, pinch.s0 * d / pinch.d0));
        var c = center();
        var mx = (a.x + b.x) / 2 - c.x, my = (a.y + b.y) / 2 - c.y;
        var r = ns / pinch.s0;
        scale = ns;
        tx = mx * (1 - r) + r * pinch.tx0;
        ty = my * (1 - r) + r * pinch.ty0;
        apply();
        return;
      }
      if (drag && drag.id === e.pointerId) {
        var dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
        if (Math.abs(dx) > 7 || Math.abs(dy) > 7) drag.moved = true;
        if (scale > 1.01) { tx = drag.tx0 + dx; ty = drag.ty0 + dy; apply(); }
      }
    });
    function endPointer(e) {
      if (!isOpen || !pts[e.pointerId]) return;
      delete pts[e.pointerId];
      var left = Object.keys(pts).length;
      if (pinch) {
        if (left < 2) { pinch = null; drag = null; }
        return;
      }
      if (!drag || drag.id !== e.pointerId) return;
      var d = drag; drag = null;
      if (d.moved) return;
      if (d.target !== img) {
        if (d.target === stage) close();
        return;
      }
      if (d.type === 'mouse') {
        zoomAt(scale > 1.01 ? 1 : 2, e.clientX, e.clientY);
      } else {
        var now = Date.now();
        if (now - lastTap < 340 && Math.abs(e.clientX - lastTapX) < 44 && Math.abs(e.clientY - lastTapY) < 44) {
          lastTap = 0;
          zoomAt(scale > 1.01 ? 1 : 2, e.clientX, e.clientY);
        } else {
          lastTap = now; lastTapX = e.clientX; lastTapY = e.clientY;
        }
      }
    }
    stage.addEventListener('pointerup', endPointer);
    stage.addEventListener('pointercancel', function (e) {
      if (!pts[e.pointerId]) return;
      delete pts[e.pointerId];
      if (pinch && Object.keys(pts).length < 2) { pinch = null; drag = null; }
      else if (drag && drag.id === e.pointerId) drag = null;
    });
    stage.addEventListener('wheel', function (e) {
      if (!isOpen) return;
      e.preventDefault();
      var ns = Math.round(scale * (e.deltaY < 0 ? 1.15 : 1 / 1.15) * 10) / 10;
      zoomAt(ns, e.clientX, e.clientY);
    }, { passive: false });
    window.addEventListener('resize', function () { if (isOpen) apply(); });

    // 여는 문: [data-zoom] 이 붙은 그림(명화 그림판·카드 그림)
    document.addEventListener('click', function (e) {
      if (isOpen) return;
      var el = e.target && e.target.closest ? e.target.closest('[data-zoom]') : null;
      if (!el || el.closest('.card--ghost')) return;
      e.preventDefault();
      openFrom(el);
    });
    // 키보드: Enter/Space 로 열고, ESC 로 닫고, + − 0 으로 확대·축소
    document.addEventListener('keydown', function (e) {
      if (isOpen) {
        if (e.key === 'Escape' || e.key === 'Esc') { e.preventDefault(); e.stopPropagation(); close(); }
        else if (e.key === '+' || e.key === '=') { e.preventDefault(); e.stopPropagation(); stepZoom(1); }
        else if (e.key === '-' || e.key === '_') { e.preventDefault(); e.stopPropagation(); stepZoom(-1); }
        else if (e.key === '0') { e.preventDefault(); e.stopPropagation(); zoomAt(1); }
        else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft' || e.key === 'Home' || e.key === 'End') {
          e.preventDefault(); e.stopPropagation();
        }
      } else if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.closest) {
        var el = e.target.closest('[data-zoom]');
        if (el && !el.closest('.card--ghost')) { e.preventDefault(); openFrom(el); }
      }
    }, true);
  }

  /* ═══ 카드 만들기 ═════════════════════════ */
  function makeCard(o) {
    var card = document.createElement('article');
    card.className = 'card' + (o.focus ? ' card--focus' : '') +
      (o.id === 'art' ? ' card--art' : '') +
      (o.layout === 'board' ? ' card--board' : '') + (o.layout === 'wide' ? ' card--wide' : '');
    card.dataset.id = o.id;
    card.dataset.chipLabel = o.kicker;
    card.setAttribute('role', 'group');
    card.setAttribute('aria-roledescription', '카드');
    card.setAttribute('aria-label', (o.index + 1) + ' / ' + o.total + ' — ' + o.title);
    var share = shareBarHtml(baseUrl() + '?date=' + o.date + (LANG !== 'ko' ? '&lang=' + LANG : '') + '#' + o.id, o.shareTitle, o.shareText);
    var badge = (o.num ? '<span class="n">' + o.num + '</span>' : '') + o.kicker;
    var notice = (o.notice && LANG !== 'ko') ? '<p class="card__notice">' + ui('notice') + '</p>' : '';
    card.innerHTML =
      '<div class="card__inner">' +
        (o.hero ? '<div class="card__hero"><img src="' + o.hero + '" alt="' + escAttr(o.heroAlt || '') + '"' +
          (o.index > 0 ? ' loading="lazy"' : '') + '><span class="card__badge">' + badge + '</span></div>' : '') +
        '<div class="card__main">' +
          '<div class="card__head">' +
            '<p class="card__kicker">' + o.kicker + '</p>' +
            '<h2 class="card__title">' + o.title + '</h2>' +
            (o.sub ? '<p class="card__sub">' + o.sub + '</p>' : '') +
          '</div>' +
          '<div class="card__body">' + notice + o.body + '</div>' +
          '<div class="card__foot">' + share + '</div>' +
        '</div>' +
      '</div>';
    return card;
  }

  function quoteBody(issue) {
    var q = issue.quote;
    var t = q.i18n && q.i18n[LANG] ? q.i18n[LANG] : null;
    var text = (t && t.text) || q.text;
    var note = (t && t.note) || q.note;
    var author = (t && t.author) || q.author || '';
    var source = (t && t.source) || q.source;
    var html = '<div class="ptsbanner" data-pts-banner></div>' +
      '<blockquote class="quote-big">' + text + '</blockquote>' +
      '<p class="quote-author">— ' + author + '</p>';
    if (note) html += '<p class="card-hint">' + note + '</p>';
    if (source) html += '<p class="quote-source">※ ' + source + '</p>';
    if (issue.lead && issue.lead.paragraphs && issue.lead.paragraphs.length) {
      html += '<details class="more"><summary>자세히 보기 — ' + (issue.lead.label || '편집장의 말') + '</summary>' +
        '<div class="more__body">' + issue.lead.paragraphs.map(function (p) { return '<p>' + p + '</p>'; }).join('') + '</div></details>';
    }
    return html;
  }

  /* ═══ 카드 덱 ═════════════════════════════ */
  var deck = { track: null, viewport: null, n: 0, pos: 1, w: 0, busy: false, suppressClick: false };

  function ghostOf(card) {
    var c = card.cloneNode(true);
    c.setAttribute('aria-hidden', 'true');
    c.setAttribute('inert', '');
    c.classList.add('card--ghost');
    $$('[id]', c).forEach(function (el) { el.removeAttribute('id'); });
    $$('a, button, input, select, textarea', c).forEach(function (el) { el.setAttribute('tabindex', '-1'); });
    return c;
  }

  function setPos(p, animate) {
    deck.pos = p;
    var x = -p * deck.w;
    if (!animate) {
      deck.track.style.transition = 'none';
      deck.track.style.transform = 'translate3d(' + x + 'px,0,0)';
      void deck.track.offsetWidth;
      deck.track.style.transition = '';
    } else {
      deck.track.style.transform = 'translate3d(' + x + 'px,0,0)';
    }
    updateChrome();
  }
  function realIndex() { return deck.n ? ((deck.pos - 1) % deck.n + deck.n) % deck.n : 0; }
  function updateChrome() {
    var i = realIndex();
    var count = $('#deckCount');
    if (count) count.textContent = (i + 1) + ' / ' + deck.n;
    $$('#deckChips .chip[data-go]').forEach(function (b) {
      b.setAttribute('aria-current', String(parseInt(b.dataset.go, 10) === i));
    });
    var hb = $('#homeBtn');
    if (hb) hb.setAttribute('aria-current', String(i === 0));
    var cards = $$('.card:not(.card--ghost)', deck.track);
    if (cards[i] && cards[i].dataset.id && history.replaceState && !ptsModalOpen && ptsBootHash !== 'points' && ptsBootHash !== 'quiz') {
      history.replaceState(null, '', baseUrl() + '?date=' + (state.issue ? state.issue.date : '') + '#' + cards[i].dataset.id);
    }
    /* 모바일에서 오목 카드를 열면 전용 전체화면 바둑판으로 바로 들어갑니다 */
    var activeId = cards[i] ? (cards[i].dataset.id || '') : '';
    var activeChanged = activeId !== lastActiveId;
    lastActiveId = activeId;
    if (activeId === 'omok' && activeChanged && isMobileView() && omokCtl && !omokCtl.isOpen()) {
      setTimeout(function () {
        var now = $$('.card:not(.card--ghost)', deck.track)[realIndex()];
        if (now && now.dataset.id === 'omok' && isMobileView() && omokCtl && !omokCtl.isOpen()) omokCtl.open();
      }, 240);
    }
  }
  function goTo(i, animate) {
    if (!deck.n) return;
    i = ((i % deck.n) + deck.n) % deck.n;
    setPos(i + 1, animate !== false);
  }
  /* 🏠 홈 — 어느 장을 보다가도 첫 장(00번 오늘의 마음 한 줄)으로 */
  function goHome() {
    if (!deck.n) return;
    $$('.card:not(.card--ghost)', deck.track).forEach(function (c) { c.scrollTop = 0; });
    goTo(0);
    try { window.scrollTo(0, 0); } catch (e) {}
  }
  function step(dir) {
    if (deck.busy) return;
    deck.busy = true;
    var p = deck.pos + dir;
    if (p < 0) p = 0;
    if (p > deck.n + 1) p = deck.n + 1;
    setPos(p, true);
    if (deck.w === 0) deck.busy = false;
    clearTimeout(deck.busyTimer);
    deck.busyTimer = setTimeout(finishMove, 750);
  }
  function finishMove() {
    clearTimeout(deck.busyTimer);
    deck.busy = false;
    if (deck.pos === 0) setPos(deck.n, false);
    else if (deck.pos === deck.n + 1) setPos(1, false);
    updateChrome();
  }
  function layoutDeck() {
    deck.w = deck.viewport.clientWidth;
    setPos(deck.pos, false);
  }
  function initDeckEvents() {
    var track = deck.track;
    if (deck.eventsBound) return;
    deck.eventsBound = true;

    track.addEventListener('transitionend', function (e) {
      if (e.target !== track || e.propertyName !== 'transform') return;
      finishMove();
    });

    var prev = $('#prevCard'), next = $('#nextCard');
    if (prev) prev.addEventListener('click', function () { step(-1); });
    if (next) next.addEventListener('click', function () { step(1); });

    // 🏠 홈 단추와 신문 이름 — 누르면 첫 장으로
    var homeBtn = $('#homeBtn');
    if (homeBtn) homeBtn.addEventListener('click', function (e) { e.preventDefault(); goHome(); });
    var brandLink = $('#brandHome');
    if (brandLink) brandLink.addEventListener('click', function (e) { e.preventDefault(); goHome(); });

    document.addEventListener('keydown', function (e) {
      if (document.body.classList.contains('is-lightbox-open')) return;
      var t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
      else if (e.key === 'Home') { e.preventDefault(); goTo(0); }
      else if (e.key === 'End') { e.preventDefault(); goTo(deck.n - 1); }
    });

    // 끌어서 넘기기
    var drag = null;
    track.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (e.target.closest('input, select, textarea, canvas, .lab__stage, .omok__boardwrap, [data-nodrag]')) return;
      drag = { x: e.clientX, y: e.clientY, dx: 0, axis: null, id: e.pointerId };
    });
    window.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.axis) {
        if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) {
          drag.axis = 'x';
          track.classList.add('is-dragging');
          document.body.classList.add('is-dragging-card');
          try { track.setPointerCapture(drag.id); } catch (err) {}
        } else if (Math.abs(dy) > 10) {
          drag.axis = 'y';
        } else { return; }
      }
      if (drag.axis !== 'x') return;
      drag.dx = dx;
      var x = -(deck.pos * deck.w) + dx;
      var min = -(deck.n + 1) * deck.w, max = 0;
      if (x > max) x = max + (x - max) * 0.25;
      if (x < min) x = min + (x - min) * 0.25;
      track.style.transform = 'translate3d(' + x + 'px,0,0)';
    });
    function endDrag() {
      if (!drag) return;
      var d = drag;
      drag = null;
      track.classList.remove('is-dragging');
      document.body.classList.remove('is-dragging-card');
      if (d.axis !== 'x') { setPos(deck.pos, false); return; }
      var th = Math.max(54, deck.w * 0.15);
      if (d.dx < -th) setPos(deck.pos + 1, true);
      else if (d.dx > th) setPos(deck.pos - 1, true);
      else setPos(deck.pos, true);
      if (Math.abs(d.dx) > 8) deck.suppressClick = true;
    }
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
    track.addEventListener('click', function (e) {
      if (deck.suppressClick) {
        deck.suppressClick = false;
        e.preventDefault();
        e.stopPropagation();
      }
    }, true);

    window.addEventListener('resize', layoutDeck);
    window.addEventListener('orientationchange', function () { setTimeout(layoutDeck, 220); });

    if (window.ResizeObserver) {
      var ro = new ResizeObserver(function () { layoutDeck(); });
      ro.observe(deck.viewport);
    }
  }

  /* ═══ 지난 호 ═════════════════════════════ */
  function fillArchive(sel) {
    if (!sel) return;
    sel.innerHTML = '';
    state.issues.slice().reverse().forEach(function (it) {
      var o = document.createElement('option');
      o.value = it.date;
      var d = parseYmd(it.date);
      var label;
      try {
        label = d.toLocaleDateString(LANG === 'zh' ? 'zh-CN' : (LANG === 'ko' ? 'ko-KR' : LANG), { month: 'short', day: 'numeric' });
      } catch (e) { label = (d.getMonth() + 1) + '/' + d.getDate(); }
      o.textContent = label + ' · ' + it.no;
      sel.appendChild(o);
    });
    sel.addEventListener('change', function () { loadIssue(sel.value); });
  }

  /* ═══ 지면 그리기 ═════════════════════════ */
  function renderIssue(issue, opts) {
    lastActiveId = null;
    var keepPos = !!(opts && opts.keepPos);
    var initialHash = (location.hash || '').replace('#', '');
    var stayId = null;
    if (keepPos) {
      var cardsNow = deck.track ? $$('.card:not(.card--ghost)', deck.track) : [];
      var ri = ((deck.pos - 1) % (cardsNow.length || 1) + (cardsNow.length || 1)) % (cardsNow.length || 1);
      if (cardsNow[ri]) stayId = cardsNow[ri].dataset.id;
    }
    var list = [];
    var total = (issue.quote ? 1 : 0) + (issue.sections || []).length;

    if (issue.quote) {
      var q = issue.quote;
      list.push(makeCard({
        id: 'quote', kicker: ui('quoteKicker'), num: '00', title: ui('quoteTitle'),
        sub: uiFill('quoteSub', { author: (q.i18n && q.i18n[LANG] && q.i18n[LANG].author) || q.author || '' }),
        hero: 'images/hero-quote.webp',
        heroAlt: '웃으며 손을 흔드는 다정한 30대 여자 선생님 캐릭터',
        body: quoteBody(issue), index: 0, total: total, date: issue.date,
        shareTitle: ui('quoteTitle') + ' — ' + (q.author || ''),
        shareText: '【' + ui('brand1') + ' ' + ui('brand2') + '】 ' + q.text + ' — ' + (q.author || '')
      }));
    }
    (issue.sections || []).forEach(function (s, i) {
      var kicker = secText(s.id, 'kicker') || s.kicker || s.title;
      var title = secText(s.id, 'title') || s.title;
      var sub = secText(s.id, 'sub') || s.sub || '';
      list.push(makeCard({
        id: s.id, kicker: kicker, num: s.num || '', title: title, sub: sub,
        hero: s.hero, heroAlt: s.heroAlt, body: s.html, focus: s.focus,
        layout: s.layout || '',
        notice: s.id !== 'kculture',
        index: (issue.quote ? 1 : 0) + i, total: total, date: issue.date,
        shareTitle: ui('brand1') + ' ' + ui('brand2') + ' — ' + title,
        shareText: '【' + ui('brand1') + ' ' + ui('brand2') + '·' + issue.no + '】 ' + title + (s.shareText ? ' — ' + s.shareText : '')
      }));
    });

    deck.viewport = $('#deck');
    deck.track = $('#deckTrack');
    deck.n = list.length;
    deck.pos = 1;

    var track = deck.track;
    track.innerHTML = '';
    track.appendChild(ghostOf(list[list.length - 1]));
    list.forEach(function (c) { track.appendChild(c); });
    track.appendChild(ghostOf(list[0]));

    var loading = $('#loading');
    if (loading) loading.style.display = 'none';

    // 코너 칩
    var chips = $('#deckChips');
    if (chips) {
      chips.innerHTML = '';
      list.forEach(function (c, i) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'chip';
        b.dataset.go = i;
        b.textContent = c.dataset.chipLabel || (c.querySelector('.card__kicker') ? c.querySelector('.card__kicker').textContent : (i + 1));
        b.addEventListener('click', function () { goTo(i); });
        chips.appendChild(b);
      });
      var wrap = document.createElement('label');
      wrap.className = 'chip chip--select';
      wrap.appendChild(document.createTextNode(ui('archive')));
      var sel = document.createElement('select');
      sel.id = 'archiveSelect';
      sel.setAttribute('aria-label', ui('archive'));
      wrap.appendChild(sel);
      chips.appendChild(wrap);
      fillArchive(sel);
      if (sel) sel.value = issue.date;
    }

    deck.w = deck.viewport.clientWidth;
    setPos(1, false);

    // 기능 붙이기
    bindShareButtons(track);
    initArtGallery(track);
    markZoomableHeroes(track);
    bindAudio(track);
    bindTimers(track);
    bindQuiz(track);
    initPhotoLab(track);
    initLearnQuote(track);
    initGratitude(track);
    initSlang(track);
    initCompanion(track);
    initStyle(track);
    initOmok(track);
    initCrossword(track);
    initBrain(track);
    initKculture(track, issue);
    initPointsView(track);
    (issue.sections || []).forEach(function (s) {
      if (s.id === 'exercise') hydrateCoach(track, s);
    });

    initDeckEvents();
    applyI18n(track);

    // #코너 로 열기 (언어를 바꿔 다시 그릴 때는 보던 자리에 그대로 둡니다)
    var want = keepPos ? stayId : initialHash;
    if (want) {
      var found = -1;
      list.forEach(function (c, i) { if (c.dataset.id === want) found = i; });
      if (found > 0) setTimeout(function () { goTo(found, false); }, keepPos ? 0 : 30);
    }

    // 호번과 이름표가 겹치지 않게 합니다(예: 이름표가 '제2호'이면 '제2호'만).
    var issueLabel = issue.label || '';
    var koLabel = (/^제\s*\d+\s*호$/.test(issueLabel.trim()) ? issueLabel.trim()
      : '제' + issue.no + '호' + (issueLabel ? ' ' + issueLabel : ''));
    document.title = (LANG === 'ko' ? koLabel
      : 'No.' + issue.no + ' ' + issueLabel) + ' · ' + ui('brand1') + ' ' + ui('brand2');
    var fd = $('#footDate');
    if (fd) fd.textContent = issue.date;

    // 지면이 다 그려졌음을 알립니다(홈 화면 설치 띠를 붙이는 자리).
    try { document.dispatchEvent(new CustomEvent('ep:rendered')); } catch (e) {}
  }

  function renderError(msg) {
    var deckEl = $('#deck');
    if (deckEl) {
      deckEl.innerHTML = '<div class="error"><h2>' + ui('errTitle') + '</h2><p>' + msg + '</p>' +
        '<p><a href="./">' + ui('brand1') + ' ' + ui('brand2') + '</a></p></div>';
    }
  }

  function loadIssue(date) {
    var idx = -1;
    state.issues.forEach(function (it, i) { if (it.date === date) idx = i; });
    if (idx < 0) idx = state.issues.length - 1;
    state.index = idx;
    var target = state.issues[idx];
    fetch('data/' + target.date + '.json', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (issue) {
        state.issue = issue;
        renderIssue(issue);
        window.scrollTo(0, 0);
        var sel = $('#archiveSelect');
        if (sel) sel.value = issue.date;
      })
      .catch(function () {
        renderError(ui('errBody'));
      });
  }

  /* ═══ 팝업(출석·안내) 닫기 ════════════════ */
  function initPops() {
    var pops = $$('.pop');
    pops.forEach(function (p) {
      p.addEventListener('toggle', function () {
        if (p.open) pops.forEach(function (q) { if (q !== p) q.open = false; });
      });
    });
    document.addEventListener('click', function (e) {
      pops.forEach(function (p) {
        if (p.open && !p.contains(e.target)) p.open = false;
      });
    });
  }

  /* ═══ 언어 선택기 ═════════════════════════ */
  function initLang() {
    var menu = $('#langMenu');
    if (menu && !menu.dataset.built) {
      menu.dataset.built = '1';
      menu.innerHTML = I18N.LANGS.map(function (l) {
        return '<button type="button" class="langmenu__btn" data-lang="' + l.code + '">' +
          '<span class="langmenu__flag">' + l.flag + '</span>' + escAttr(l.name) + '</button>';
      }).join('');
      $$('#langMenu [data-lang]').forEach(function (b) {
        b.addEventListener('click', function () {
          setLang(b.dataset.lang);
          var pop = $('#langPop');
          if (pop) pop.open = false;
        });
      });
    }
  }

  function init() {
    ptsBootHash = (location.hash || '').replace('#', '');
    LANG = detectLang();
    initLang();
    applyI18n(document);
    initFont();
    initStamp();
    initPointsUI();
    ptsBoot();
    initPops();
    initLightbox();
    fetch('data/issues.json', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (data) {
        var issues = (data.issues || []).slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; });
        if (!issues.length) throw new Error('empty');
        state.issues = issues;
        var want = new URLSearchParams(location.search).get('date');
        var date = issues[issues.length - 1].date;
        issues.forEach(function (it) { if (it.date === want) date = want; });
        loadIssue(date);
      })
      .catch(function () {
        renderError(ui('errList'));
      });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
