/* ═══════════════════════════════════════════════════════════
   에브리데이 포스트 — 홈 화면 설치 도우미 (PWA)
   · Service Worker 를 붙여 '홈 화면에 추가'가 되게 합니다.
   · 안드로이드 크롬: 설치 안내창이 잡히면 단추 한 번으로 설치 창을 띄웁니다.
   · 아이폰 사파리·앱 안 브라우저·컴퓨터: 그림과 함께 차례대로 안내합니다.
   ═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var HIDE_KEY = 'seniorDaily.installHide';
  var installedInScreen = false;  // 이 화면에서만 '✕'로 잠시 접어 둡니다(새로 열면 다시 보임)
  var deferred = null;            // beforeinstallprompt 로 잡아 둔 설치 창
  var lastFocus = null;

  /* ── 글 (사전에서 지금 언어로) ───────────── */
  function lang() {
    var l = (document.documentElement.getAttribute('lang') || 'ko').toLowerCase();
    return l.indexOf('zh') === 0 ? 'zh' : l.slice(0, 2);
  }
  function t(key) {
    var ui = (window.EPI18N && window.EPI18N.UI) || {};
    var pack = ui[lang()] || ui.ko || {};
    var v = pack[key];
    if (v === undefined) v = (ui.ko || {})[key];
    return v === undefined ? '' : v;
  }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ── 지금 어떤 화면인가 ──────────────────── */
  /* 이미 홈 화면 앱으로 실행 중일 때만 true — 앱 안 브라우저(WebView)는
     standalone 으로 잘못 보고되기도 해서 inApp()을 먼저 확인합니다. */
  function isStandalone() {
    if (inApp()) return false;
    try {
      return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
        navigator.standalone === true;
    } catch (e) { return false; }
  }
  function inApp() {
    return /KAKAOTALK|NAVER\(inapp|FBAN|FBAV|Instagram|Line\/|DaumApps|Twitter|musical_ly|Threads|Snapchat|WhatsApp|MicroMessenger|Pinterest|Pickle|; wv\)/i
      .test(navigator.userAgent || '');
  }
  function isIOS() {
    var ua = navigator.userAgent || '';
    return /iPad|iPhone|iPod/.test(ua) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }
  function scene() {
    var app = inApp();
    if (app && isIOS()) return 'ios-inapp';
    if (app) return 'inapp';
    if (isStandalone()) return 'installed';
    if (isIOS()) return 'iphone';
    if (/Android/i.test(navigator.userAgent || '')) return 'android';
    return 'desktop';
  }
  function stepsFor(s) {
    if (s === 'ios-inapp') return t('installIosInApp');
    if (s === 'iphone') return t('installIphone');
    if (s === 'android') return t('installAndroid');
    if (s === 'inapp') return t('installInApp');
    return t('installDesktop');
  }

  /* ── 안내 숨김 기억 ────────────────────────
     예전에는 ✕를 한 번 누르면 3일 동안 띠가 사라졌습니다. 이제는 이미
     홈 화면 앱으로 열었을 때만 숨기고, 일반 브라우저·앱 안 브라우저에서는
     첫 장에 띠가 늘 보이게 합니다(✕는 지금 화면에서만 잠시 접음). */
  function hideForNow() {
    installedInScreen = true;
    try { localStorage.removeItem(HIDE_KEY); } catch (e) {}
  }

  /* ── 작은 알림 ───────────────────────────── */
  function toast(msg) {
    var el = document.getElementById('toast');
    if (!el || !msg) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.classList.remove('show'); }, 3200);
  }

  /* ── 첫 장의 '홈 화면에 깔기' 띠 ─────────── */
  function bannerHtml() {
    return '<div class="installbar" id="installBar">' +
      '<button class="installbar__go" type="button" data-install>' +
        '<span class="installbar__ico" aria-hidden="true">📲</span>' +
        '<span class="installbar__word"><b>' + esc(t('install')) + '</b><i>' + esc(t('installSub')) + '</i></span>' +
        '<span class="installbar__arrow" aria-hidden="true">›</span>' +
      '</button>' +
      '<button class="installbar__x" type="button" data-install-hide aria-label="' + esc(t('installDismiss')) + '">✕</button>' +
    '</div>';
  }

  function dropBanner() {
    var old = document.getElementById('installBar');
    if (old && old.parentNode) old.parentNode.removeChild(old);
  }

  function injectBanner() {
    dropBanner();
    if (isStandalone() || installedInScreen) return;
    var track = document.getElementById('deckTrack');
    if (!track) return;
    var card = track.querySelector('.card:not(.card--ghost)');
    if (!card || card.querySelector('.installbar')) return;
    var body = card.querySelector('.card__body');
    if (!body) return;
    var box = document.createElement('div');
    box.innerHTML = bannerHtml();
    body.insertBefore(box.firstChild, body.firstChild);
  }

  /* ── 설치 안내 판 ────────────────────────── */
  function sheetEl() {
    var el = document.getElementById('pwaSheet');
    if (el) return el;
    el = document.createElement('div');
    el.id = 'pwaSheet';
    el.className = 'sheet';
    el.hidden = true;
    document.body.appendChild(el);
    return el;
  }

  function openSheet() {
    var s = scene();
    if (s === 'installed') { toast(t('installDone')); return; }
    var el = sheetEl();
    lastFocus = document.activeElement;
    el.innerHTML =
      '<div class="sheet__bg" data-sheet-close></div>' +
      '<div class="sheet__box" role="dialog" aria-modal="true" aria-labelledby="pwaSheetTitle" tabindex="-1">' +
        '<p class="sheet__ico" aria-hidden="true">📲</p>' +
        '<h2 class="sheet__title" id="pwaSheetTitle">' + esc(t('install')) + '</h2>' +
        '<p class="sheet__lead">' + esc(t('installLead')) + '</p>' +
        '<p class="sheet__steps">' + (stepsFor(s) || '') + '</p>' +
        '<button class="sheet__ok" type="button" data-sheet-close>' + esc(t('installClose')) + '</button>' +
      '</div>';
    el.hidden = false;
    document.documentElement.classList.add('sheet-open');
    var box = el.querySelector('.sheet__box');
    if (box) box.focus();
  }

  function closeSheet() {
    var el = document.getElementById('pwaSheet');
    if (!el || el.hidden) return;
    el.hidden = true;
    document.documentElement.classList.remove('sheet-open');
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) {} }
  }

  /* ── 설치 시작 ───────────────────────────── */
  function startInstall() {
    if (isStandalone()) { toast(t('installDone')); return; }
    var ev = deferred;
    if (!ev) { openSheet(); return; }
    deferred = null;
    try { ev.prompt(); } catch (e) { openSheet(); return; }
    var choice = ev.userChoice;
    if (choice && choice.then) {
      choice.then(function (res) {
        if (res && res.outcome === 'accepted') {
          toast(t('installDone'));
          dropBanner();
        }
      }).catch(function () {});
    }
  }

  /* ── 단추 잡기 ───────────────────────────── */
  document.addEventListener('click', function (e) {
    var target = e.target;
    if (!target || !target.closest) return;
    if (target.closest('[data-install]')) {
      e.preventDefault();
      startInstall();
      return;
    }
    if (target.closest('[data-install-hide]')) {
      e.preventDefault();
      hideForNow();
      dropBanner();
      return;
    }
    if (target.closest('[data-sheet-close]')) {
      e.preventDefault();
      closeSheet();
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeSheet();
  });

  /* ── 크롬이 설치 창을 잡으면 ─────────────── */
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferred = e;
    document.documentElement.classList.add('can-install');
  });

  window.addEventListener('appinstalled', function () {
    deferred = null;
    dropBanner();
    document.documentElement.classList.add('is-installed');
    toast(t('installDone'));
  });

  if (isStandalone()) document.documentElement.classList.add('is-installed');

  /* 첫 장이 그려질 때마다 띠를 다시 붙입니다(언어를 바꿔 다시 그려도). */
  document.addEventListener('ep:rendered', injectBanner);

  /* ── Service Worker ──────────────────────── */
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js', { scope: './', updateViaCache: 'none' }).catch(function () {});
    });
  }
})();
