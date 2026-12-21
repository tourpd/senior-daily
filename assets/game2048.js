/* ═══════════════════════════════════════════════════════════
   에브리데이 포스트 · 🎮 에브리데이 2048
   ───────────────────────────────────────────────────────────
   · 카드 안에서 바로 놀고, [🖥️ 전체화면]을 누르면 상·하단 막대까지 덮는
     전용 전체화면(position:fixed; inset:0; z-index:1000)으로 옮겨 놓습니다.
     (게임 판 노드를 통째로 옮기므로 점수·되돌리기·랭킹이 그대로 이어집니다.)
   · 스와이프(포인터)·방향 버튼·키보드(전체화면 또는 게임 안에 포커스가 있을 때)로 칠 수 있고,
     판에서 미는 손짓은 신문의 좌우 넘기기와 겹치지 않습니다(data-nodrag + touch-action:none).
   · 기록: 최고 점수·총 판수·역대 타일·2048 달성 횟수·소리 → 이 기기(localStorage)
   · 랭킹: 포인트 지갑 Apps Script 웹앱(window.EP_POINTS.endpoint)의
     ranking_2048_list / ranking_2048_submit 액션.
     서버에 아직 그 액션이 배포되지 않았으면(unknown_action·그물 오류)
     이 기기에 임시로 보관(ep2048_rank_local)하고 "서버 연동 대기"를 화면에 밝힙니다.
     서버가 열리면 임시 기록(pending)을 자동으로 한 번 더 올려 봅니다.
   ═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var SIZE = 4, GAP = 8;

  var KEYS = {
    best: 'ep2048_best',
    games: 'ep2048_games',
    allMax: 'ep2048_all_max',
    wins: 'ep2048_wins',
    sound: 'ep2048_sound',
    state: 'ep2048_state',
    local: 'ep2048_rank_local',
    nick: 'ep2048_nickname',
    player: 'ep2048_player'
  };

  /* 🏆 1등 선물 배너 문구 — 이벤트가 바뀌면 아래 title·note 두 줄만 바꾸면 됩니다.
     (예: 자사몰 먹거리 선택형 등으로 바뀔 때도 이 두 줄만 교체) */
  var PRIZE = {
    title: '🏆 런칭 4주 한정 · 매주 1등 1명 아미65 5L(18만 원 상당) 증정!',
    note: '역대 1등은 명예의 전당 졸업(신규 도전자 기회 확대) · 포인트 지갑 가입자 당첨 인정',
    detail: ''
  };

  /* 아미65 진화 타일 — 숫자(256·512·1024·2048·4096+)가 이 이름으로 바뀝니다 */
  var TILE_NAMES = { 256: '500ml', 512: '1L', 1024: '5L', 2048: '마스터' };
  var RANK_LIMIT = 30;

  function tileInfo(v) {
    if (v >= 4096) return { main: '아미65', sub: '전설', num: v };
    if (v >= 256 && TILE_NAMES[v]) return { main: '아미65', sub: TILE_NAMES[v], num: v };
    return null;
  }
  function tileDoneMsg(v) {
    if (v >= 4096) return '👑 아미65 전설 달성!';
    if (v === 2048) return '🏆 아미65 마스터 달성!';
    if (v === 1024) return '🎉 아미65 5L 완성!';
    if (v === 512) return '🎉 아미65 1L 완성!';
    return '🎉 아미65 500ml 완성!';
  }

  var WEEK_KO = ['일', '월', '화', '수', '목', '금', '토'];
  var ctl = null;

  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function num(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function esc(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function intLS(k) { return parseInt(lsGet(k, '0') || '0', 10) || 0; }

  /* ── 이번 주(월요일 0시 ~ 일요일 자정, 한국 시간) ───────────── */
  function weekInfo() {
    var kst = new Date(Date.now() + 9 * 3600 * 1000);
    var dow = kst.getUTCDay();                       // 0=일 … 6=토
    var sinceMon = (dow + 6) % 7;
    var mon = new Date(kst.getTime() - sinceMon * 86400000);
    var sun = new Date(mon.getTime() + 6 * 86400000);
    function ymd(d) { return d.getUTCFullYear() + '-' + pad2(d.getUTCMonth() + 1) + '-' + pad2(d.getUTCDate()); }
    function ko(d) { return (d.getUTCMonth() + 1) + '월 ' + d.getUTCDate() + '일(' + WEEK_KO[d.getUTCDay()] + ')'; }
    var left = 6 - sinceMon;                          // 월요일 D-6 … 일요일 D-0
    return {
      key: ymd(mon), start: ymd(mon), end: ymd(sun),
      label: ko(mon) + ' ~ ' + ko(sun),
      left: left === 0 ? '오늘 마감' : 'D-' + left
    };
  }

  /* ── 포인트 지갑 · 포인트 서버 ────────────────────────────── */
  function wallet() {
    try {
      var w = JSON.parse(lsGet('seniorDaily.points', '{}') || '{}') || {};
      return { phone: String(w.phone || ''), name: String(w.name || ''), viewer: String(w.viewer || '') };
    } catch (e) { return { phone: '', name: '', viewer: '' }; }
  }
  function viewerId() {
    var w = wallet();
    if (w.viewer) return w.viewer;
    var id = lsGet(KEYS.player, '');
    if (!id) {
      id = 'g-' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
      lsSet(KEYS.player, id);
    }
    return id;
  }
  function playerKey() {
    var w = wallet();
    return w.phone ? ('p:' + w.phone) : viewerId();
  }
  function api(payload) {
    var ep = (window.EP_POINTS && window.EP_POINTS.endpoint) || '';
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

  function maskName(s) {
    s = String(s === undefined || s === null ? '' : s).trim();
    if (!s) return '';
    var a = s.split(''), n = a.length;
    if (n <= 1) return a[0] + '*';
    if (n === 2) return a[0] + '*';
    if (n === 3) return a[0] + '*' + a[2];
    return a[0] + new Array(n - 1).join('*') + a[n - 1];
  }

  /* ── 임시(이 기기) 랭킹 보관함 ──────────────────────────────── */
  function localEntries() {
    try {
      var a = JSON.parse(lsGet(KEYS.local, '[]') || '[]');
      return Array.isArray(a) ? a : [];
    } catch (e) { return []; }
  }
  function saveLocalEntries(a) { lsSet(KEYS.local, JSON.stringify(a.slice(-60))); }
  function addLocal(entry) {
    var a = localEntries();
    a.push(entry);
    saveLocalEntries(a);
  }
  function removeLocal(id) {
    saveLocalEntries(localEntries().filter(function (e) { return e.id !== id; }));
  }
  function localTop() {
    var wk = weekInfo().key;
    var rows = localEntries().filter(function (e) { return !e.week || e.week === wk; });
    var by = {};
    rows.forEach(function (e) {
      var k = e.player || e.nickname;
      if (!by[k] || e.score > by[k].score) by[k] = e;
    });
    var arr = Object.keys(by).map(function (k) { return by[k]; });
    arr.sort(function (a, b) { return (b.score - a.score) || (a.date < b.date ? -1 : 1); });
    return arr.slice(0, RANK_LIMIT).map(function (e, i) {
      return { rank: i + 1, nickname: e.nickname, score: e.score, maxTile: e.maxTile, tier: e.tier, date: e.date, pending: true };
    });
  }

  /* ═══ 게임 한 판 컨트롤러 ═══════════════════════════════════ */
  function makeController(root) {
    function q(name) { return root.querySelector('[data-g="' + name + '"]'); }

    var tilesEl = q('tiles');
    var scoreBox = q('scoreBox');
    var scoreVal = q('score');
    var bestVal = q('best');
    var tierBadge = q('tier');
    var goalText = q('goalText');
    var goalBar = q('goalBar');
    var maxTileText = q('maxTileText');
    var undoBtn = q('undo');
    var soundBtn = q('sound');
    var newBtn = q('new');
    var fsBtn = q('fs');
    var confirmBar = q('confirm');
    var confirmNo = q('confirmNo');
    var confirmYes = q('confirmYes');
    var overlay = q('overlay');
    var ovTitle = q('ovTitle');
    var ovDesc = q('ovDesc');
    var ovContinue = q('ovContinue');
    var ovRestart = q('ovRestart');
    var ovRank = q('ovRank');
    var gamesVal = q('games');
    var allMaxVal = q('allMax');
    var winsVal = q('wins');
    var boardWrap = q('boardWrap');
    var rankList = q('rankList');
    var weekLabel = q('weekLabel');
    var syncNote = q('syncNote');
    var submitForm = q('submitForm');
    var nicknameEl = q('nickname');
    var hpEl = q('hp');
    var submitBtn = q('submitBtn');
    var submitMsg = q('submitMsg');
    var prizeTitle = q('prizeTitle');
    var prizeNote = q('prizeNote');
    var prizeDetail = q('prizeDetail');
    var toastEl = q('toast');
    var toastTimer = null;

    if (prizeTitle) prizeTitle.textContent = PRIZE.title;
    if (prizeNote) prizeNote.textContent = PRIZE.note;
    if (prizeDetail) {
      prizeDetail.textContent = PRIZE.detail || '';
      prizeDetail.hidden = !PRIZE.detail;
    }

    var grid = [];
    var score = 0;
    var best = intLS(KEYS.best);
    var games = intLS(KEYS.games);
    var allMax = intLS(KEYS.allMax);
    var wins = intLS(KEYS.wins);
    var soundOn = lsGet(KEYS.sound, 'on') !== 'off';
    var prevState = null;
    var wonThisRun = false;
    var audioCtx = null;

    /* 전체화면 */
    var fsEl = null, fsStage = null, fsScore = null, fsRec = null, fsUndo = null, fsSound = null, fsNew = null, fsExit = null;
    var fsOpen = false;
    var homeParent = null, homeNext = null;

    /* 랭킹 상태 */
    var rank = { mode: 'pending', top: [], total: 0, week: weekInfo(), busy: false };

    var destroyed = false;
    var ro = null;

    /* ── 등급 ── */
    function getTier(maxTile) {
      if (maxTile >= 4096) return { name: '전설', next: 8192 };
      if (maxTile >= 2048) return { name: '명인', next: 4096 };
      if (maxTile >= 1024) return { name: '달인', next: 2048 };
      if (maxTile >= 512)  return { name: '고수', next: 1024 };
      if (maxTile >= 256)  return { name: '중수', next: 512 };
      if (maxTile >= 128)  return { name: '초급', next: 256 };
      return { name: '입문', next: 128 };
    }
    function currentMaxTile() {
      var m = 0;
      for (var r = 0; r < SIZE; r++)
        for (var c = 0; c < SIZE; c++)
          if (grid[r] && grid[r][c] > m) m = grid[r][c];
      return m;
    }

    /* ── 소리 ── */
    function beep(freq, dur) {
      if (!soundOn) return;
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try {
        if (!audioCtx) audioCtx = new AC();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        var osc = audioCtx.createOscillator();
        var gain = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + dur);
      } catch (e) {}
    }
    /* 아미65 완성 — 경쾌한 4음 아르페지오 */
    function fanfare() {
      if (!soundOn) return;
      [523, 659, 784, 1047].forEach(function (f, i) {
        setTimeout(function () { beep(f, 0.13); }, i * 85);
      });
    }
    function showToast(text) {
      if (!toastEl) return;
      toastEl.textContent = text;
      toastEl.hidden = false;
      toastEl.classList.remove('is-show');
      void toastEl.offsetWidth;
      toastEl.classList.add('is-show');
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(function () {
        toastEl.classList.remove('is-show');
        toastEl.hidden = true;
      }, 2400);
    }

    /* ── 화면 갱신 ── */
    function updateHUD(gained) {
      var maxT = currentMaxTile();
      var tier = getTier(maxT);
      if (scoreVal) scoreVal.textContent = num(score);
      if (bestVal) bestVal.textContent = num(best);
      if (gamesVal) gamesVal.textContent = games + '판';
      if (allMaxVal) allMaxVal.textContent = num(allMax);
      if (winsVal) winsVal.textContent = wins + '회';
      if (soundBtn) {
        soundBtn.textContent = soundOn ? '🔊 소리 켬' : '🔇 소리 끔';
        soundBtn.setAttribute('aria-pressed', soundOn ? 'true' : 'false');
      }
      if (undoBtn) undoBtn.disabled = !prevState;
      if (tierBadge) tierBadge.textContent = tier.name + ' · 목표 ' + tier.next;
      if (goalText) goalText.innerHTML = '다음 등급: <strong>' + tier.next + '</strong>';
      if (maxTileText) maxTileText.innerHTML = '최고 <strong>' + maxT + '</strong>';
      if (goalBar) {
        var pct = Math.min(100, Math.round((Math.log2(Math.max(2, maxT)) / Math.log2(tier.next)) * 100));
        goalBar.style.width = pct + '%';
      }
      if (fsScore) fsScore.textContent = num(score) + '점 · ' + tier.name;
      if (fsRec) fsRec.textContent = '아미65 2048 · 최고 ' + num(best);
      if (fsUndo) fsUndo.disabled = !prevState;
      if (fsSound) fsSound.textContent = soundOn ? '🔊' : '🔇';

      if (gained > 0 && scoreBox) {
        var pop = document.createElement('span');
        pop.className = 'g2048__pop';
        pop.textContent = '+' + gained;
        scoreBox.appendChild(pop);
        setTimeout(function () { if (pop.parentNode) pop.parentNode.removeChild(pop); }, 620);
      }
    }

    function emptyCells() {
      var out = [];
      for (var r = 0; r < SIZE; r++)
        for (var c = 0; c < SIZE; c++)
          if (grid[r][c] === 0) out.push([r, c]);
      return out;
    }
    function addRandomTile() {
      var e = emptyCells();
      if (!e.length) return null;
      var p = e[Math.floor(Math.random() * e.length)];
      grid[p[0]][p[1]] = Math.random() < 0.9 ? 2 : 4;
      return p[0] + ',' + p[1];
    }

    function render(newKey, mergedSet, burstSet) {
      if (!tilesEl) return;
      var rect = tilesEl.getBoundingClientRect();
      var w = rect.width || 296;
      var cell = (w - GAP * (SIZE - 1)) / SIZE;
      tilesEl.innerHTML = '';
      for (var r = 0; r < SIZE; r++) {
        for (var c = 0; c < SIZE; c++) {
          var v = grid[r][c];
          if (!v) continue;
          var el = document.createElement('div');
          var cls = v <= 2048 ? ('g2048__tile--' + v) : 'g2048__tile--big';
          el.className = 'g2048__tile ' + cls;
          var key = r + ',' + c;
          if (key === newKey) el.classList.add('is-new');
          if (mergedSet && mergedSet.has(key)) el.classList.add('is-merged');
          if (burstSet && burstSet.has(key)) el.classList.add('is-burst');
          var info = tileInfo(v);
          if (info) {
            el.classList.add('g2048__tile--named');
            el.innerHTML = '<span class="g2048__t-main">' + info.main + '</span>' +
              (info.sub ? '<span class="g2048__t-sub">' + info.sub + '</span>' : '') +
              '<span class="g2048__t-num">' + info.num + '</span>';
            el.querySelector('.g2048__t-main').style.fontSize = Math.max(11, Math.round(cell * 0.205)) + 'px';
            if (info.sub) el.querySelector('.g2048__t-sub').style.fontSize = Math.max(10, Math.round(cell * 0.17)) + 'px';
            el.querySelector('.g2048__t-num').style.fontSize = Math.max(9, Math.round(cell * 0.125)) + 'px';
          } else {
            el.textContent = v;
            var digits = String(v).length;
            var fs = digits <= 2 ? cell * 0.44 : digits === 3 ? cell * 0.36 : digits === 4 ? cell * 0.28 : cell * 0.23;
            el.style.fontSize = Math.max(11, Math.round(fs)) + 'px';
          }
          el.style.width = cell + 'px';
          el.style.height = cell + 'px';
          el.style.transform = 'translate(' + (c * (cell + GAP)) + 'px,' + (r * (cell + GAP)) + 'px)';
          tilesEl.appendChild(el);
        }
      }
    }

    /* ── 상태 저장(다시 그려도 판이 이어지게) ── */
    function saveState() {
      try {
        lsSet(KEYS.state, JSON.stringify({ grid: grid, score: score, prev: prevState, won: wonThisRun }));
      } catch (e) {}
    }
    function loadState() {
      try {
        var s = JSON.parse(lsGet(KEYS.state, 'null') || 'null');
        if (!s || !Array.isArray(s.grid) || s.grid.length !== SIZE) return null;
        for (var r = 0; r < SIZE; r++) {
          if (!Array.isArray(s.grid[r]) || s.grid[r].length !== SIZE) return null;
          for (var c = 0; c < SIZE; c++) {
            var v = s.grid[r][c];
            if (v !== 0 && (typeof v !== 'number' || v < 2 || v > 1048576)) return null;
          }
        }
        return s;
      } catch (e) { return null; }
    }

    /* ── 한 수 움직이기 ── */
    function slideLine(line) {
      var arr = line.filter(function (v) { return v !== 0; });
      var out = [], mergedIdx = [], gained = 0;
      for (var i = 0; i < arr.length; i++) {
        if (i + 1 < arr.length && arr[i] === arr[i + 1]) {
          var val = arr[i] * 2;
          out.push(val);
          mergedIdx.push(out.length - 1);
          gained += val;
          i++;
        } else {
          out.push(arr[i]);
        }
      }
      while (out.length < SIZE) out.push(0);
      return { out: out, gained: gained, mergedIdx: mergedIdx };
    }
    function canMove() {
      if (emptyCells().length > 0) return true;
      for (var r = 0; r < SIZE; r++) {
        for (var c = 0; c < SIZE; c++) {
          var v = grid[r][c];
          if (c + 1 < SIZE && grid[r][c + 1] === v) return true;
          if (r + 1 < SIZE && grid[r + 1][c] === v) return true;
        }
      }
      return false;
    }

    function showOverlay(title, desc, canContinue) {
      if (!overlay) return;
      if (ovTitle) ovTitle.textContent = title;
      if (ovDesc) ovDesc.textContent = desc;
      if (ovContinue) ovContinue.hidden = !canContinue;
      if (ovRestart) ovRestart.textContent = canContinue ? '다시 하기' : '다시 하기';
      overlay.hidden = false;
    }
    function hideOverlay() { if (overlay) overlay.hidden = true; }

    function move(dir) {
      if (destroyed || (overlay && !overlay.hidden)) return;
      var snapshot = grid.map(function (row) { return row.slice(); });
      var prevScore = score;
      var moved = false, totalGain = 0;
      var mergedSet = new Set();

      for (var i = 0; i < SIZE; i++) {
        var line = [];
        for (var j = 0; j < SIZE; j++) {
          if (dir === 'left') line.push(grid[i][j]);
          else if (dir === 'right') line.push(grid[i][SIZE - 1 - j]);
          else if (dir === 'up') line.push(grid[j][i]);
          else if (dir === 'down') line.push(grid[SIZE - 1 - j][i]);
        }
        var res = slideLine(line);
        totalGain += res.gained;
        for (var k = 0; k < SIZE; k++) {
          var r, c;
          if (dir === 'left') { r = i; c = k; }
          else if (dir === 'right') { r = i; c = SIZE - 1 - k; }
          else if (dir === 'up') { r = k; c = i; }
          else { r = SIZE - 1 - k; c = i; }
          if (grid[r][c] !== res.out[k]) moved = true;
          grid[r][c] = res.out[k];
          if (res.mergedIdx.indexOf(k) !== -1) mergedSet.add(r + ',' + c);
        }
      }

      if (!moved) return;

      prevState = { grid: snapshot, score: prevScore };
      score += totalGain;
      if (score > best) { best = score; lsSet(KEYS.best, String(best)); }
      var maxT = currentMaxTile();
      if (maxT > allMax) { allMax = maxT; lsSet(KEYS.allMax, String(allMax)); }

      var newKey = addRandomTile();
      /* 아미65 진화(256 이상)가 새로 만들어졌는지 살피고 축하합니다 */
      var burstSet = new Set();
      var bestMerged = 0;
      mergedSet.forEach(function (k) {
        var p = k.split(',');
        var mv = grid[+p[0]][+p[1]];
        if (mv >= 256) {
          burstSet.add(k);
          if (mv > bestMerged) bestMerged = mv;
        }
      });
      render(newKey, mergedSet, burstSet);
      updateHUD(totalGain);
      if (bestMerged >= 256) {
        beep(700, 0.12);
        fanfare();
        showToast(tileDoneMsg(bestMerged));
      } else {
        beep(totalGain > 0 ? 360 + Math.min(360, totalGain) : 180, totalGain > 0 ? 0.08 : 0.04);
      }

      if (!wonThisRun && maxT >= 2048) {
        wonThisRun = true;
        wins += 1;
        lsSet(KEYS.wins, String(wins));
        updateHUD();
        saveState();
        showOverlay('🎉 2048 달성!', '축하합니다! ' + num(score) + '점으로 명인 등급에 올랐어요.\n계속해서 4096·8192에 도전해 보세요. 랭킹에도 기록을 올려 보세요!', true);
        return;
      }

      if (!canMove()) {
        games += 1;
        lsSet(KEYS.games, String(games));
        updateHUD();
        saveState();
        showOverlay('판이 꽉 찼어요!', '이번 점수: ' + num(score) + '점 (최고 타일 ' + maxT + ')\n랭킹에 기록을 올려 TOP 10에 도전해 보세요. 되돌리기로 한 수 전으로 돌아갈 수도 있어요.', false);
        return;
      }
      saveState();
    }

    function startNewGame(countPrev) {
      if (countPrev && score > 0 && overlay && overlay.hidden) {
        games += 1;
        lsSet(KEYS.games, String(games));
      }
      grid = [];
      for (var r = 0; r < SIZE; r++) { var row = []; for (var c = 0; c < SIZE; c++) row.push(0); grid.push(row); }
      score = 0;
      prevState = null;
      wonThisRun = false;
      hideOverlay();
      if (confirmBar) confirmBar.hidden = true;
      addRandomTile();
      var k2 = addRandomTile();
      render(k2, new Set());
      updateHUD();
      saveState();
    }

    /* ── 전체화면 ── */
    function buildFs() {
      fsEl = document.createElement('div');
      fsEl.className = 'g2048fs';
      fsEl.hidden = true;
      fsEl.setAttribute('role', 'dialog');
      fsEl.setAttribute('aria-modal', 'true');
      fsEl.setAttribute('aria-label', '에브리데이 2048 전체화면');
      fsEl.innerHTML =
        '<div class="g2048fs__top">' +
          '<button type="button" class="g2048fs__exit" data-fs="exit">✕ 나가기</button>' +
          '<div class="g2048fs__info"><b data-fs="score">0점</b><span data-fs="rec"></span></div>' +
          '<button type="button" class="g2048fs__btn" data-fs="undo" aria-label="한 수 되돌리기">↩</button>' +
          '<button type="button" class="g2048fs__btn" data-fs="sound" aria-label="소리 켜기·끄기">🔊</button>' +
          '<button type="button" class="g2048fs__btn g2048fs__btn--new" data-fs="new">새 게임</button>' +
        '</div>' +
        '<div class="g2048fs__stage" data-fs="stage"></div>';
      document.body.appendChild(fsEl);
      fsStage = fsEl.querySelector('[data-fs="stage"]');
      fsScore = fsEl.querySelector('[data-fs="score"]');
      fsRec = fsEl.querySelector('[data-fs="rec"]');
      fsUndo = fsEl.querySelector('[data-fs="undo"]');
      fsSound = fsEl.querySelector('[data-fs="sound"]');
      fsNew = fsEl.querySelector('[data-fs="new"]');
      fsExit = fsEl.querySelector('[data-fs="exit"]');
      fsExit.addEventListener('click', closeFs);
      fsUndo.addEventListener('click', undo);
      fsSound.addEventListener('click', toggleSound);
      fsNew.addEventListener('click', function () {
        if (score > 0 && overlay && overlay.hidden && !confirmBar.hidden) { confirmBar.hidden = true; }
        if (score > 0 && overlay && overlay.hidden) {
          if (confirmBar) { confirmBar.hidden = false; confirmBar.scrollIntoView({ block: 'nearest' }); }
        } else {
          startNewGame(false);
        }
      });
    }

    function openFs() {
      if (fsOpen) return;
      if (!fsEl) buildFs();
      homeParent = root.parentNode;
      homeNext = root.nextSibling;
      fsEl.hidden = false;
      fsStage.appendChild(root);
      root.classList.add('g2048--fs');
      fsOpen = true;
      document.body.classList.add('is-g2048-fs-open');
      updateHUD();
      try { fsExit.focus({ preventScroll: true }); } catch (e) {}
      requestAnimationFrame(function () { render(); });
    }
    function closeFs() {
      if (!fsOpen) return;
      root.classList.remove('g2048--fs');
      if (homeParent) {
        if (homeNext && homeNext.parentNode === homeParent) homeParent.insertBefore(root, homeNext);
        else homeParent.appendChild(root);
      }
      fsEl.hidden = true;
      fsOpen = false;
      document.body.classList.remove('is-g2048-fs-open');
      updateHUD();
      requestAnimationFrame(function () { render(); });
    }

    /* ── 되돌리기 · 소리 ── */
    function undo() {
      if (!prevState) return;
      grid = prevState.grid.map(function (row) { return row.slice(); });
      score = prevState.score;
      prevState = null;
      hideOverlay();
      render();
      updateHUD();
      saveState();
    }
    function toggleSound() {
      soundOn = !soundOn;
      lsSet(KEYS.sound, soundOn ? 'on' : 'off');
      updateHUD();
      if (soundOn) beep(420, 0.06);
    }

    /* ── 랭킹 화면 ── */
    function setMsg(text, kind) {
      if (!submitMsg) return;
      submitMsg.textContent = text || '';
      submitMsg.className = 'g2048__msg' + (kind ? ' is-' + kind : '');
      submitMsg.hidden = !text;
    }
    function updateWeekLabel() {
      var wk = weekInfo();
      rank.week = wk;
      if (weekLabel) weekLabel.textContent = wk.label + ' · ' + wk.left;
    }
    function renderRank() {
      if (!rankList) return;
      var top = rank.top || [];
      var html = '';
      if (!top.length) {
        html = '<li class="g2048__empty"><b>🏅 아직 이번 주 기록이 없습니다</b>첫 번째 1등에 도전하세요!</li>';
      } else {
        top.slice(0, RANK_LIMIT).forEach(function (r, i) {
          var no = r.rank || (i + 1);
          var cls = 'g2048__row' + (no <= 3 ? ' is-top' : ' is-compact') + (no === 1 ? ' r1' : no === 2 ? ' r2' : no === 3 ? ' r3' : '');
          var medal = no === 1 ? '🥇' : no === 2 ? '🥈' : no === 3 ? '🥉' : String(no);
          var dateStr = String(r.date || r.achieved_at || '').slice(5).replace('-', '.');
          var mt = Number(r.maxTile) || 0;
          var sub = (r.tier || '') + (mt ? ' · 최고 타일 ' + mt : '') + (dateStr ? ' · ' + dateStr : '');
          html += '<li class="' + cls + '">' +
            '<span class="g2048__rank-no" aria-label="' + no + '위">' + medal + '</span>' +
            '<span class="g2048__who"><b>' + esc(r.nickname || '이름없음') + '</b><small>' + esc(sub) + '</small></span>' +
            '<span class="g2048__pts"><b>' + num(Number(r.score) || 0) + '점</b><small>' + (no === 1 ? '이번 주 1위' : no + '위') + '</small></span>' +
            '</li>';
        });
      }
      rankList.innerHTML = html;

      if (syncNote) {
        if (rank.mode === 'server') {
          syncNote.className = 'g2048__sync';
          syncNote.textContent = '포인트 지갑 서버 랭킹에 연결되어 있습니다. 이번 주 참가 ' + (rank.total || top.length) + '명 가운데 상위 ' + RANK_LIMIT + '명입니다.';
        } else {
          syncNote.className = 'g2048__sync is-pending';
          syncNote.textContent = '서버 랭킹 연동 대기 중입니다. 지금 목록은 이 기기에 임시로 보관한 기록이며, 서버 배포가 끝나면 자동으로 올라갑니다.';
        }
      }
    }

    function flushPending() {
      var pend = localEntries().filter(function (e) { return e.pending; });
      if (!pend.length) return;
      var w = wallet();
      var seq = Promise.resolve();
      pend.forEach(function (e) {
        seq = seq.then(function () {
          return api({
            action: 'ranking_2048_submit',
            nickname: e.rawNick || e.nickname,
            phone: w.phone || '', device: viewerId(),
            score: e.score, maxTile: e.maxTile, tier: e.tier, hp: ''
          }).then(function (res) {
            if (res && res.ok) {
              removeLocal(e.id);
              return api({ action: 'ranking_2048_list', limit: RANK_LIMIT }).then(function (r2) {
                if (r2 && r2.ok && Array.isArray(r2.top)) {
                  rank.mode = 'server'; rank.top = r2.top; rank.total = r2.total || r2.top.length;
                  renderRank();
                }
              });
            }
          }).catch(function () {});
        });
      });
    }

    function refreshRank() {
      updateWeekLabel();
      rank.top = localTop();
      rank.mode = 'pending';
      renderRank();
      api({ action: 'ranking_2048_list', limit: RANK_LIMIT }).then(function (res) {
        if (destroyed) return;
        if (res && res.ok && Array.isArray(res.top)) {
          rank.mode = 'server';
          rank.top = res.top;
          rank.total = res.total || res.top.length;
          renderRank();
          flushPending();
        } else {
          rank.mode = 'pending';
          rank.top = localTop();
          renderRank();
        }
      }).catch(function () {
        if (destroyed) return;
        rank.mode = 'pending';
        rank.top = localTop();
        renderRank();
      });
    }

    function submitScore(ev) {
      if (ev && ev.preventDefault) ev.preventDefault();
      var nick = (nicknameEl && nicknameEl.value ? nicknameEl.value : '').trim();
      var w = wallet();
      if (!nick && w.name) nick = w.name;
      if (!nick) { setMsg('닉네임을 적어 주세요. 포인트 지갑에 등록한 이름도 좋습니다.', 'err'); return; }
      if (nick.length > 12) nick = nick.slice(0, 12);
      var sc = Number(score) || 0;
      var mt = currentMaxTile();
      if (sc <= 0) { setMsg('먼저 한 판 플레이한 뒤 기록을 올려 주세요.', 'err'); return; }
      if (rank.busy) return;
      rank.busy = true;
      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = '올리는 중…'; }
      setMsg('', '');

      var wk = weekInfo();
      function keepLocal(why) {
        addLocal({
          id: 'l-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
          rawNick: nick, nickname: maskName(nick), player: playerKey(), device: viewerId(),
          score: sc, maxTile: mt, tier: getTier(mt).name, date: wk.start, week: wk.key, pending: true
        });
        lsSet(KEYS.nick, nick);
        rank.mode = 'pending';
        rank.top = localTop();
        renderRank();
        setMsg(why || '서버 랭킹 연결을 준비 중이라 이 기기에 먼저 보관했습니다. 서버가 열리면 자동으로 올라갑니다.', '');
      }

      api({
        action: 'ranking_2048_submit',
        nickname: nick, phone: w.phone || '', device: viewerId(),
        score: sc, maxTile: mt, tier: getTier(mt).name, hp: (hpEl && hpEl.value) || ''
      }).then(function (res) {
        rank.busy = false;
        if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = '내 기록 올리기'; }
        if (res && res.ok) {
          lsSet(KEYS.nick, nick);
          if (nicknameEl) nicknameEl.value = nick;
          if (res.top && Array.isArray(res.top)) {
            rank.mode = 'server'; rank.top = res.top; rank.total = res.total || res.top.length;
            renderRank();
          } else {
            refreshRank();
          }
          var where = res.rank ? ' 현재 ' + res.rank + '위입니다.' : '';
          setMsg(res.duplicate ? ('이번 주 내 최고 기록이 이미 올라가 있습니다.' + where) : ('기록을 올렸습니다!' + where), 'ok');
        } else if (res && res.error === 'unknown_action') {
          keepLocal();
        } else if (res && res.error) {
          var m = {
            score_too_low: '점수가 너무 낮아 랭킹에 올릴 수 없습니다. 조금 더 놀고 다시 올려 주세요.',
            score_too_high: '점수가 정상 범위를 넘었습니다.',
            tile_invalid: '기록이 올바르지 않아 올리지 못했습니다.',
            nickname_required: '닉네임을 적어 주세요.'
          };
          if (m[res.error]) setMsg(m[res.error], 'err');
          else keepLocal('지금은 서버에 닿지 않아 이 기기에 먼저 보관했습니다. 서버가 열리면 자동으로 올라갑니다.');
        } else {
          keepLocal();
        }
      }).catch(function () {
        rank.busy = false;
        if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = '내 기록 올리기'; }
        keepLocal();
      });
    }

    function jumpToRank() {
      var form = submitForm || q('rank');
      if (!form) return;
      try { form.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) { form.scrollIntoView(); }
      setTimeout(function () { if (nicknameEl) try { nicknameEl.focus({ preventScroll: true }); } catch (e) {} }, 260);
    }

    /* ── 이벤트 연결 ── */
    function onUndo() { undo(); }
    function onSound() { toggleSound(); }
    function onNew() {
      if (score > 0 && overlay && overlay.hidden) {
        if (confirmBar) confirmBar.hidden = !confirmBar.hidden;
      } else {
        startNewGame(false);
      }
    }
    function onConfirmYes() { startNewGame(true); }
    function onConfirmNo() { if (confirmBar) confirmBar.hidden = true; }
    function onOvContinue() { hideOverlay(); }
    function onOvRestart() { startNewGame(false); }
    function onOvRank() { hideOverlay(); jumpToRank(); }
    function onFs() { if (fsOpen) closeFs(); else openFs(); }
    function onBoardDown(e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (e.target && e.target.closest && e.target.closest('button, input, textarea')) return;
      ptr = { id: e.pointerId, x: e.clientX, y: e.clientY, on: true };
      try { boardWrap.setPointerCapture(e.pointerId); } catch (err) {}
    }
    function onBoardUp(e) {
      if (!ptr || !ptr.on || e.pointerId !== ptr.id) return;
      ptr.on = false;
      var dx = e.clientX - ptr.x, dy = e.clientY - ptr.y;
      ptr = null;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
      if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 'right' : 'left');
      else move(dy > 0 ? 'down' : 'up');
    }
    function onBoardCancel() { ptr = null; }
    function onKey(e) {
      var inside = e.target && e.target.closest && e.target.closest('[data-g2048]');
      if (!fsOpen && !inside) return;
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable)) return;
      var map = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };
      if (!map[e.key]) return;
      e.preventDefault();
      e.stopPropagation();
      if (e.stopImmediatePropagation) e.stopImmediatePropagation();
      move(map[e.key]);
    }
    function onResize() { render(); }
    function onEsc(e) {
      if (e.key === 'Escape' && fsOpen) { e.preventDefault(); closeFs(); }
    }

    var ptr = null;

    if (undoBtn) undoBtn.addEventListener('click', onUndo);
    if (soundBtn) soundBtn.addEventListener('click', onSound);
    if (newBtn) newBtn.addEventListener('click', onNew);
    if (fsBtn) fsBtn.addEventListener('click', onFs);
    if (confirmNo) confirmNo.addEventListener('click', onConfirmNo);
    if (confirmYes) confirmYes.addEventListener('click', onConfirmYes);
    if (ovContinue) ovContinue.addEventListener('click', onOvContinue);
    if (ovRestart) ovRestart.addEventListener('click', onOvRestart);
    if (ovRank) ovRank.addEventListener('click', onOvRank);
    if (submitForm) submitForm.addEventListener('submit', submitScore);
    if (boardWrap) {
      boardWrap.addEventListener('pointerdown', onBoardDown);
      boardWrap.addEventListener('pointerup', onBoardUp);
      boardWrap.addEventListener('pointercancel', onBoardCancel);
    }
    Array.prototype.forEach.call(root.querySelectorAll('.g2048__dpad button[data-dir]'), function (b) {
      b.addEventListener('click', function () { move(b.dataset.dir); });
    });
    document.addEventListener('keydown', onKey, true);
    document.addEventListener('keydown', onEsc);
    window.addEventListener('resize', onResize);
    if (window.ResizeObserver && boardWrap) {
      ro = new ResizeObserver(function () { render(); });
      ro.observe(boardWrap);
    }

    /* ── 첫 화면 ── */
    if (nicknameEl) {
      var savedNick = lsGet(KEYS.nick, '') || wallet().name || '';
      if (savedNick && !nicknameEl.value) nicknameEl.value = savedNick;
    }

    var restored = loadState();
    if (restored) {
      grid = restored.grid;
      score = Number(restored.score) || 0;
      prevState = restored.prev || null;
      wonThisRun = !!restored.won;
      render();
      updateHUD();
      if (!canMove()) {
        showOverlay('판이 꽉 찼어요!', '이번 점수: ' + num(score) + '점 (최고 타일 ' + currentMaxTile() + ')\n랭킹에 기록을 올려 TOP 10에 도전해 보세요. 되돌리기로 한 수 전으로 돌아갈 수도 있어요.', false);
      }
    } else {
      startNewGame(false);
    }
    refreshRank();

    function destroy() {
      destroyed = true;
      document.removeEventListener('keydown', onKey, true);
      document.removeEventListener('keydown', onEsc);
      window.removeEventListener('resize', onResize);
      if (ro) { try { ro.disconnect(); } catch (e) {} }
      document.body.classList.remove('is-g2048-fs-open');
      if (fsEl && fsEl.parentNode) fsEl.parentNode.removeChild(fsEl);
      fsEl = null; fsOpen = false;
    }

    return { root: root, destroy: destroy, isOpen: function () { return fsOpen; } };
  }

  function attach(root) {
    if (ctl && ctl.root === root) return;
    if (ctl && ctl.destroy) ctl.destroy();
    ctl = null;
    if (!root) return;
    ctl = makeController(root);
  }

  document.addEventListener('ep:rendered', function () {
    var root = document.querySelector('.card:not(.card--ghost) [data-g2048]');
    attach(root);
  });

  window.EPGame2048 = { attach: attach, PRIZE: PRIZE };
})();
