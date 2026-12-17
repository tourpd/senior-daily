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
  var ZODIAC_KEY = 'seniorDaily.zodiac';
  var OMOK_KEY = 'seniorDaily.omok';
  var WEEK = ['일', '월', '화', '수', '목', '금', '토'];
  var SIZES = ['normal', 'large', 'xlarge'];
  var SIZE_LABEL = { normal: '보통', large: '크게', xlarge: '아주 크게' };
  var state = { issues: [], index: -1, issue: null };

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
    if (lab) lab.textContent = SIZE_LABEL[size] || '보통';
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
        applyFont(SIZES[(i + 1) % SIZES.length]);
        toast('글자를 ‘' + SIZE_LABEL[SIZES[(i + 1) % SIZES.length]] + '’로 바꿨습니다.');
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
      ? '오늘로 <b>' + streak + '일 연속</b> 출석하셨어요. 내일도 같은 자리에서 기다리겠습니다.'
      : '도장을 찍었습니다. 내일 다시 오시면 <b>이틀째</b>가 됩니다.';
    if (data.best > 1) text += ' <span style="color:#8b8072">(가장 길게 이어온 기록 ' + data.best + '일)</span>';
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

  /* ═══ 나눠 보내기 ═════════════════════════ */
  function shareBarHtml(url, title, text) {
    return '<div class="share">' +
      '<button class="share__btn" type="button" data-share="copy" data-url="' + escAttr(url) + '" data-title="' + escAttr(title) + '">📋 링크 복사</button>' +
      '<button class="share__btn share__btn--send" type="button" data-share="send" data-url="' + escAttr(url) + '" data-title="' + escAttr(title) + '" data-text="' + escAttr(text || title) + '">📱 친구에게 보내기</button>' +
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
          btn.textContent = '✓ 복사했어요';
          toast(mode === 'send'
            ? '복사했어요. 카카오톡·문자에 붙여넣어 보내세요.'
            : '링크를 복사했어요. 붙여넣기만 하면 됩니다.');
          setTimeout(function () { btn.classList.remove('is-done'); btn.textContent = old; }, 2400);
        }).catch(function () {
          toast('복사가 잘 되지 않았습니다. 주소창의 주소를 길게 눌러 복사해 주세요.', 3600);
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

  /* ═══ 띠별 운세 ═══════════════════════════ */
  var ZODIAC = [
    { name: '쥐', emoji: '🐭' }, { name: '소', emoji: '🐮' }, { name: '호랑이', emoji: '🐯' },
    { name: '토끼', emoji: '🐰' }, { name: '용', emoji: '🐲' }, { name: '뱀', emoji: '🐍' },
    { name: '말', emoji: '🐴' }, { name: '양', emoji: '🐐' }, { name: '원숭이', emoji: '🐵' },
    { name: '닭', emoji: '🐔' }, { name: '개', emoji: '🐶' }, { name: '돼지', emoji: '🐷' }
  ];
  var FORTUNE_POOL = {
    summary: [
      '오늘은 발걸음이 가볍습니다. 미뤄 둔 일 하나를 아침에 해치우면 하루가 길게 느껴집니다.',
      '작은 일에 마음이 흔들릴 수 있습니다. 크게 키우지 말고 한 박자 쉬어 가십시오.',
      '오랜만에 연락이 옵니다. 반가운 소식이면 천천히, 아쉬운 소식이면 웃으며 넘기십시오.',
      '몸이 먼저 알아주는 날입니다. 따뜻한 물 한 잔과 짧은 산책이 약이 됩니다.',
      '오늘은 남을 돕는 일에 복이 붙습니다. 작은 친절 하나가 크게 돌아옵니다.',
      '생각이 많아지는 날입니다. 종이에 세 가지만 적어 두면 머리가 가벼워집니다.',
      '돈보다 사람이 먼저인 날. 점심 한 끼를 함께하면 오래 갈 인연이 됩니다.',
      '집안에 손볼 곳이 눈에 들어옵니다. 오늘 하나만 고쳐도 마음이 놓입니다.',
      '기다리던 소식이 조금 늦어집니다. 조급해하지 마시고 오후를 기다려 보십시오.',
      '말 한마디가 하루를 바꿉니다. 오늘은 듣는 쪽이 더 좋습니다.',
      '몸도 마음도 가벼운 날입니다. 새로 배우는 일을 시작하기에 좋습니다.',
      '작은 실수가 있을 수 있습니다. 웃어넘기면 오히려 웃음거리가 됩니다.'
    ],
    money: [
      '들어오는 돈은 크지 않아도 나가는 돈이 적습니다. 장바구니를 한 번 더 보십시오.',
      '미뤄 둔 고지서 하나를 정리하면 마음이 놓입니다.',
      '작은 이득이 있습니다. 다만 남의 권유로 큰돈을 움직이지는 마십시오.',
      '오늘은 사지 말고 견주어 보는 날. 값을 비교하면 좋은 것을 고릅니다.',
      '가까운 사람과의 돈 이야기는 오늘 피하는 편이 좋습니다.',
      '몇 달 미뤄 둔 것을 오늘 처리하면 다음 달이 편합니다.'
    ],
    health: [
      '허리와 무릎이 먼저 피곤해할 수 있습니다. 오래 앉아 있지 마십시오.',
      '잠이 얕을 수 있습니다. 저녁에는 따뜻한 차 한 잔으로 마무리하십시오.',
      '소화가 좋은 날입니다. 다만 저녁은 조금 가볍게 드십시오.',
      '기침이나 콧물이 있으면 오늘은 무리하지 마십시오. 물을 자주 드십시오.',
      '혈압 약 드시는 시간을 잊지 마십시오. 휴대폰 알람이 도움이 됩니다.',
      '기분이 좋아지면 몸도 풀립니다. 오늘은 노래를 한 곡 불러 보십시오.'
    ],
    people: [
      '오랜 친구에게 먼저 연락해 보십시오. 받는 쪽이 더 반가워합니다.',
      '가족과의 대화에서 한 번만 더 들어 주면 일이 풀립니다.',
      '모임에서 말수가 줄어도 괜찮습니다. 웃는 얼굴이면 충분합니다.',
      '손주에게 짧은 메시지 한 줄. 답이 늦어도 서운해하지 마십시오.',
      '이웃과 마주치면 먼저 인사하십시오. 좋은 일이 따라옵니다.',
      '오늘은 칭찬 한마디가 큰 힘이 됩니다. 아끼지 마십시오.'
    ],
    one: [
      '오늘은 한 걸음 천천히.', '웃는 얼굴이 최고의 운.', '따뜻한 말 한마디가 복을 부릅니다.',
      '서두르지 않으면 다 됩니다.', '지금 이 순간에 마음을 두세요.', '작은 친절이 큰 기쁨이 됩니다.',
      '오늘도 건강이 제일입니다.', '먼저 인사하는 사람이 이깁니다.', '물 한 잔, 숨 한 번.',
      '가족이 가장 좋은 약입니다.', '해는 다시 뜹니다.', '천천히 걸어도 도착합니다.'
    ],
    colors: ['따뜻한 주황', '차분한 남색', '연둣빛', '아이보리', '다홍빛', '하늘색', '겨자색', '회색과 흰색', '보랏빛', '분홍빛', '버건디', '은은한 금색'],
    times: ['아침 7~9시', '오전 10~12시', '점심 무렵', '오후 2~4시', '해질녘', '저녁 7~9시'],
    foods: ['따뜻한 국 한 그릇', '귤 두 개', '나물 반찬', '생강차', '잣과 대추', '고구마', '콩나물국', '배 한 조각']
  };
  function zodiacYears(z, base) {
    var out = [];
    for (var y = (base || new Date().getFullYear()); y >= 1930; y--) {
      if (((y - 1900) % 12 + 12) % 12 === z) out.push(y);
      if (out.length === 3) break;
    }
    return out;
  }
  function zodiacFromYear(y) { return ((y - 1900) % 12 + 12) % 12; }

  function renderFortune(host, z, year) {
    var dateStr = state.issue ? state.issue.date : ymd(new Date());
    var rnd = rngFrom(hashStr(dateStr + '|fortune|' + z));
    var zz = ZODIAC[z];
    var stars = 3 + (rnd() > 0.45 ? 1 : 0) + (rnd() > 0.8 ? 1 : 0);
    if (stars > 5) stars = 5;
    var years = year ? [year].concat(zodiacYears(z).filter(function (y) { return y !== year; })).slice(0, 3) : zodiacYears(z);
    host.innerHTML =
      '<div class="fortune__top">' +
        '<span class="fortune__emoji" aria-hidden="true">' + zz.emoji + '</span>' +
        '<div class="fortune__who">' +
          '<p class="fortune__name">' + zz.name + '띠 <span>' + years.join('·') + '년생</span></p>' +
          '<p class="fortune__stars" aria-label="오늘의 기운 ' + stars + '점">' + '★'.repeat(stars) + '<i>' + '★'.repeat(5 - stars) + '</i></p>' +
        '</div>' +
      '</div>' +
      '<p class="fortune__line">' + pick(FORTUNE_POOL.summary, rnd) + '</p>' +
      '<dl class="fortune__grid">' +
        '<div><dt>재물운</dt><dd>' + pick(FORTUNE_POOL.money, rnd) + '</dd></div>' +
        '<div><dt>건강운</dt><dd>' + pick(FORTUNE_POOL.health, rnd) + '</dd></div>' +
        '<div><dt>인연운</dt><dd>' + pick(FORTUNE_POOL.people, rnd) + '</dd></div>' +
      '</dl>' +
      '<div class="fortune__lucky">' +
        '<span><i>숫자</i><b>' + (1 + Math.floor(rnd() * 45)) + '</b></span>' +
        '<span><i>색</i><b>' + pick(FORTUNE_POOL.colors, rnd) + '</b></span>' +
        '<span><i>시간</i><b>' + pick(FORTUNE_POOL.times, rnd) + '</b></span>' +
        '<span><i>음식</i><b>' + pick(FORTUNE_POOL.foods, rnd) + '</b></span>' +
      '</div>' +
      '<p class="fortune__one">“' + pick(FORTUNE_POOL.one, rnd) + '”</p>';
  }

  function initFortune(root) {
    var host = root.querySelector('#fortuneResult');
    if (!host) return;
    var grid = root.querySelector('#zodiacGrid');
    var yearInput = root.querySelector('#birthYear');
    var yearBtn = root.querySelector('#birthYearBtn');
    var current = -1;

    function choose(z, year) {
      current = z;
      if (grid) {
        $$('.zodiac__btn', grid).forEach(function (b) {
          b.setAttribute('aria-pressed', String(parseInt(b.dataset.zodiac, 10) === z));
          b.classList.toggle('is-on', parseInt(b.dataset.zodiac, 10) === z);
        });
      }
      renderFortune(host, z, year);
      try { localStorage.setItem(ZODIAC_KEY, String(z)); } catch (e) {}
    }

    if (grid) {
      $$('.zodiac__btn', grid).forEach(function (b) {
        b.addEventListener('click', function () { choose(parseInt(b.dataset.zodiac, 10)); });
      });
    }
    if (yearBtn && yearInput) {
      yearBtn.addEventListener('click', function () {
        var y = parseInt(yearInput.value, 10);
        if (!y || y < 1900 || y > 2100) { toast('태어난 해를 네 자리로 넣어 주세요. 예: 1952'); return; }
        var z = zodiacFromYear(y);
        choose(z, y);
        toast(y + '년생은 ' + ZODIAC[z].name + '띠입니다.', 3200);
      });
      yearInput.addEventListener('keydown', function (e) { if (e.key === 'Enter') yearBtn.click(); });
    }
    var saved = -1;
    try { saved = parseInt(localStorage.getItem(ZODIAC_KEY), 10); } catch (e) {}
    if (!(saved >= 0 && saved < 12)) saved = 10; // 처음엔 개띠로 보여 드립니다
    choose(saved);
  }

  /* ═══ 손금 보기 ═══════════════════════════ */
  var PALM_POOL = {
    life: [
      '생명선이 길고 힘있게 뻗어 있습니다. 젊을 적보다 지금 몸을 더 아끼라는 뜻입니다. 무리한 일은 하루 미루십시오.',
      '생명선이 부드럽게 휘어 있습니다. 마음이 여려 남의 걱정을 먼저 하는 사람입니다. 오늘은 내 몸을 먼저 챙기십시오.',
      '생명선이 손목 가까이까지 이어집니다. 기운이 오래가는 상입니다. 다만 물을 자주 드셔야 그 기운이 이어집니다.',
      '생명선 가운데에 작은 가지가 있습니다. 한 번 크게 쉬어 간 사람의 손금입니다. 그 덕에 지금이 더 편안합니다.',
      '생명선이 또렷합니다. 잔병이 적은 편이나, 겨울에는 관절이 먼저 알려 줍니다. 따뜻하게 입으십시오.',
      '생명선이 넉넉하게 감싸고 있습니다. 사람을 오래 품는 손금입니다. 오늘은 오래된 인연에게 밥 한 끼 어때요.'
    ],
    head: [
      '두뇌선이 길고 곧습니다. 생각이 반듯하고 계산이 빠른 편입니다. 다만 생각을 오래 붙들지 마십시오.',
      '두뇌선이 살짝 내려앉았습니다. 상상이 많고 이야기 짓기를 좋아하는 손금입니다. 오늘 한 줄 적어 보십시오.',
      '두뇌선이 힘있게 시작합니다. 결정을 미루지 않는 사람입니다. 다만 말은 한 번 더 다듬으면 좋습니다.',
      '두뇌선이 가운데서 갈라집니다. 두 가지 일을 함께 잘하는 손금입니다. 오늘은 하나만 골라 보십시오.',
      '두뇌선이 짧고 또렷합니다. 핵심만 콕 집는 재주가 있습니다. 회의나 모임에서 그 재주를 쓰십시오.',
      '두뇌선이 손바닥을 가로질러 깊습니다. 기억력이 좋은 손금입니다. 오늘 배운 것을 누군가에게 알려 주십시오.'
    ],
    money: [
      '재물선이 손가락 사이로 올라옵니다. 손으로 버는 재복입니다. 한 가지 기술이나 취미가 곧 돈이 됩니다.',
      '재물선이 약하게 시작해 아래에서 굵어집니다. 늦게 피는 재복입니다. 지금부터 모으는 습관이 약이 됩니다.',
      '재물선이 두 줄입니다. 들어오는 길이 둘인 손금입니다. 하나는 아직 숨어 있으니 주변을 살펴보십시오.',
      '재물선이 새끼손가락 아래로 곧게 뻗습니다. 낭비가 적은 손금입니다. 다만 자식 일에는 조금 후하십니다.',
      '재물선이 손목 쪽에서 올라옵니다. 집안을 일으키는 재복입니다. 큰 결정은 가족과 상의하십시오.',
      '재물선이 흐릿합니다. 돈은 사람을 통해 들어오는 손금입니다. 오늘 만나는 사람에게 잘해 보십시오.'
    ],
    today: [
      '오늘은 지갑보다 웃음이 먼저입니다.',
      '오늘 만나는 사람 한 명이 내일의 복입니다.',
      '따뜻한 물 한 잔이 오늘의 부적입니다.',
      '한 번 웃으면 손금이 조금 더 좋아집니다.',
      '오늘은 사지 말고 한 번 더 견주어 보세요.',
      '오래된 친구에게 전화 한 통, 그것이 최고의 재물입니다.'
    ]
  };

  function initPalm(root) {
    var img = root.querySelector('#palmImg');
    if (!img || root.querySelector('.palm').dataset.inited) return;
    root.querySelector('.palm').dataset.inited = '1';
    var tag = root.querySelector('#palmTag');
    var reading = root.querySelector('#palmReading');
    var fileInput = root.querySelector('#palmFile');
    var hand = 'left';
    var sig = 'sample';

    function render() {
      var dateStr = state.issue ? state.issue.date : ymd(new Date());
      var rnd = rngFrom(hashStr(dateStr + '|palm|' + hand + '|' + sig));
      function row(ico, name, text) {
        return '<div class="palm__row"><span class="palm__ico" aria-hidden="true">' + ico + '</span>' +
          '<div><b>' + name + '</b><p>' + text + '</p></div></div>';
      }
      reading.innerHTML =
        row('❤️', '생명선', pick(PALM_POOL.life, rnd)) +
        row('🧠', '두뇌선', pick(PALM_POOL.head, rnd)) +
        row('💰', '재물선', pick(PALM_POOL.money, rnd)) +
        '<p class="palm__one">오늘의 한마디 — ' + pick(PALM_POOL.today, rnd) + '</p>';
      if (tag) tag.textContent = hand === 'photo' ? '내 사진' : ('샘플 · ' + (hand === 'left' ? '왼손' : '오른손'));
      $$('.palm__samples button', root).forEach(function (b) {
        b.classList.toggle('is-on', b.dataset.palmHand === hand);
      });
    }

    $$('.palm__samples button', root).forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.disabled) return;
        hand = b.dataset.palmHand;
        if (hand !== 'photo') { img.src = 'images/sample-palm.webp'; sig = 'sample'; }
        render();
        toast(hand === 'left' ? '샘플 왼손으로 보았습니다.' : (hand === 'right' ? '샘플 오른손으로 보았습니다.' : '내 사진으로 보았습니다.'));
      });
    });

    if (fileInput) {
      fileInput.addEventListener('change', function () {
        var f = fileInput.files && fileInput.files[0];
        if (!f) return;
        if (!/^image\//.test(f.type)) { toast('사진 파일을 골라 주세요.'); return; }
        img.src = URL.createObjectURL(f);
        img.alt = '내가 올린 손바닥 사진';
        hand = 'photo';
        sig = f.name + '|' + f.size + '|' + f.lastModified;
        var photoBtn = root.querySelector('[data-palm-hand="photo"]');
        if (photoBtn) photoBtn.disabled = false;
        render();
        toast('사진은 이 기기 안에서만 쓰입니다. 재미로 보는 풀이입니다.', 3600);
      });
    }
    render();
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

    function setHero(p) {
      if (!card) return;
      var img = card.querySelector('.card__hero img');
      if (!img) return;
      img.src = p.image;
      img.alt = p.alt || '';
    }

    function render(p) {
      var points = (p.points || []).map(function (t) { return '<li>' + t + '</li>'; }).join('');
      var story = (p.story || []).map(function (s) {
        return '<h3>' + s.h + '</h3><p>' + s.p + '</p>';
      }).join('');
      host.innerHTML =
        '<div class="persona">' +
          '<img src="' + (curator.image || 'images/curator.webp') + '" alt="AI 큐레이터 ' + escAttr(curator.name || '') + '">' +
          '<div><p class="persona__name">큐레이터 <b>' + (curator.name || '') + '</b></p>' +
          '<p class="persona__say">“' + (p.say || '') + '”</p></div>' +
        '</div>' +
        '<figure class="art__fig">' +
          '<img src="' + p.image + '" alt="' + escAttr(p.alt || '') + '">' +
          '<figcaption>' + p.title + ' — ' + p.artist + '</figcaption>' +
        '</figure>' +
        '<p class="art__title">《' + p.title + '》</p>' +
        '<p class="art__meta">' + metaLine(p) + '</p>' +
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
          setHero(next);
          toast('《' + next.title + '》을(를) 걸었습니다.');
        });
      }
      bindAudio(host);
    }

    render(bySlug[state.issue.artToday] || gallery.paintings[0]);
  }

  /* ═══ 오늘의 꽃꽂이 ═══════════════════════ */
  function initFlowerCorner(root) {
    var host = root.querySelector('#flowerCard');
    if (!host) return;
    var data = state.issue && state.issue.flowerCorner;
    if (!data || !data.arrangements || !data.arrangements.length) {
      host.innerHTML = '<p class="card-lead">오늘의 꽃꽂이는 준비 중입니다. 내일 다시 찾아뵙겠습니다.</p>';
      return;
    }
    var bySlug = {};
    data.arrangements.forEach(function (a) { bySlug[a.slug] = a; });
    var steps = data.steps || [];
    var florist = data.florist || {};
    var card = host.closest('.card');
    var options = data.arrangements.map(function (a) {
      return '<option value="' + escAttr(a.slug) + '">' + a.name + '</option>';
    }).join('');

    function setHero(a) {
      if (!card) return;
      var img = card.querySelector('.card__hero img');
      if (!img) return;
      img.src = a.image;
      img.alt = a.alt || '';
    }

    function render(a) {
      var mats = (a.materials || []).map(function (m) {
        return '<li><b>' + m.name + '</b> ' + (m.count || '') +
          (m.note ? ' <span class="mat__note">' + m.note + '</span>' : '') + '</li>';
      }).join('');
      var stepHtml = steps.map(function (s) {
        return '<div class="move">' +
          '<div class="move__art"><img src="' + s.img + '" alt="' + escAttr(s.alt || '') + '" loading="lazy"></div>' +
          '<div><p class="move__name"><span class="stepbadge">' + s.n + '단계</span>' + s.title + '</p>' +
          '<p class="move__how">' + s.how + '</p></div>' +
        '</div>';
      }).join('');
      var care = (data.care || []).map(function (t) { return '<li>' + t + '</li>'; }).join('');
      var pickTips = (data.pickTips || []).map(function (t) { return '<li>' + t + '</li>'; }).join('');
      host.innerHTML =
        '<p class="card-lead">' + a.line + '</p>' +
        '<div class="persona">' +
          '<img src="' + (florist.image || 'images/florist.webp') + '" alt="AI 플로리스트 ' + escAttr(florist.name || '') + '">' +
          '<div><p class="persona__name">플로리스트 <b>' + (florist.name || '') + '</b></p>' +
          '<p class="persona__say">“' + (florist.intro || '') + '”</p></div>' +
        '</div>' +
        '<p class="art__title">' + a.name + '</p>' +
        '<p class="art__meta">' + a.season + ' · ' + a.vase + '</p>' +
        '<ul class="ingchips matlist">' + mats + '</ul>' +
        '<div class="moves">' + stepHtml + '</div>' +
        '<div class="note"><p class="note__title">이 꽃, 오래 두는 법</p><p>' + a.tip + '</p></div>' +
        '<div class="player player--hero">' +
          '<p class="player__label">플로리스트의 목소리 · 약 ' + (a.audioSec || '35') + '초</p>' +
          '<button class="player__big player__big--alt" type="button" data-audio="' + escAttr(a.audio || '') + '"' +
            ' data-say="' + escAttr(a.narration || '') + '">▶ 꽃꽂이 순서 듣기</button>' +
        '</div>' +
        '<details class="more"><summary>자세히 보기 — 꽃 고르는 법과 물 갈기</summary>' +
          '<div class="more__body">' +
            '<h3>꽃 고르는 법</h3><ul>' + pickTips + '</ul>' +
            '<h3>물 갈기와 손질</h3><ul>' + care + '</ul>' +
            '<p class="small muted">꽃 사진은 이 신문을 위해 새로 그린(인공지능 생성) 그림입니다.</p>' +
          '</div></details>' +
        '<div class="pick"><label for="flowerPick">다른 계절 꽃꽂이</label>' +
          '<select id="flowerPick">' + options + '</select></div>';
      var pick = host.querySelector('#flowerPick');
      if (pick) {
        pick.value = a.slug;
        pick.addEventListener('change', function () {
          var next = bySlug[pick.value];
          if (!next) return;
          render(next);
          setHero(next);
          toast(next.name + '로 바꿨습니다.');
        });
      }
      bindAudio(host);
    }

    render(bySlug[state.issue.flowerToday] || data.arrangements[0]);
  }

  /* ═══ 오목 한판 ═══════════════════════════ */
  function omokGrade(wins) {
    var steps = [];
    for (var i = 18; i >= 1; i--) steps.push(i + '급');
    steps.push('초단');
    return steps[Math.min(wins, steps.length - 1)];
  }
  function loadOmok() {
    try {
      var d = JSON.parse(localStorage.getItem(OMOK_KEY) || '{}');
      return { wins: d.wins | 0, losses: d.losses | 0 };
    } catch (e) { return { wins: 0, losses: 0 }; }
  }
  function saveOmok(d) { try { localStorage.setItem(OMOK_KEY, JSON.stringify(d)); } catch (e) {} }

  function initOmok(root) {
    var canvas = root.querySelector('#omokBoard');
    if (!canvas || canvas.dataset.inited) return;
    canvas.dataset.inited = '1';
    var ctx = canvas.getContext('2d');
    var N = 15, SIZE = canvas.width, PAD = 24, CELL = (SIZE - PAD * 2) / (N - 1);
    var board = new Int8Array(N * N);
    var history = [];
    var over = false, busy = false, wins = 0, losses = 0, lastMove = null;
    var gradeEl = root.querySelector('#omokGrade');
    var recEl = root.querySelector('#omokRecord');
    var rateEl = root.querySelector('#omokRate');
    var statusEl = root.querySelector('#omokStatus');

    function stats() {
      var d = loadOmok(); wins = d.wins; losses = d.losses;
      if (gradeEl) gradeEl.textContent = omokGrade(wins);
      if (recEl) recEl.textContent = wins + '승 ' + losses + '패';
      if (rateEl) rateEl.textContent = (wins + losses) ? Math.round(wins / (wins + losses) * 100) + '%' : '–';
    }
    function status(msg) { if (statusEl) statusEl.textContent = msg; }
    function idx(r, c) { return r * N + c; }
    function inB(r, c) { return r >= 0 && r < N && c >= 0 && c < N; }
    function cellXY(r, c) { return [PAD + c * CELL, PAD + r * CELL]; }

    function draw() {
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
      [[3, 3], [3, 11], [11, 3], [11, 11], [7, 7]].forEach(function (s) {
        var xy = cellXY(s[0], s[1]);
        ctx.beginPath(); ctx.arc(xy[0], xy[1], 3.4, 0, Math.PI * 2);
        ctx.fillStyle = '#6e4e26'; ctx.fill();
      });
      for (var r = 0; r < N; r++) {
        for (var c = 0; c < N; c++) {
          var v = board[idx(r, c)];
          if (v) drawStone(r, c, v);
        }
      }
      if (lastMove) {
        var xy2 = cellXY(lastMove[0], lastMove[1]);
        ctx.beginPath(); ctx.arc(xy2[0], xy2[1], CELL * 0.52, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(224,86,60,.85)'; ctx.lineWidth = 3; ctx.stroke();
      }
    }
    function drawStone(r, c, v) {
      var xy = cellXY(r, c), rad = CELL * 0.43;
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
      for (var r = 0; r < N; r++) {
        for (var c = 0; c < N; c++) {
          if (board[idx(r, c)]) continue;
          if (stones > 0 && !hasNeighbour(r, c)) continue;
          var atk = scoreAt(r, c, 2);
          var def = scoreAt(r, c, 1);
          if (atk >= 1e7) winsArr.push([r, c]);
          if (def >= 1e7) blocks.push([r, c]);
          var s = atk * 1.15 + def + Math.random() * 18;
          if (r === 7 && c === 7) s += 12;
          if (s > bestS) { bestS = s; best = [r, c]; }
        }
      }
      if (winsArr.length) return winsArr[Math.floor(Math.random() * winsArr.length)];
      if (blocks.length) return blocks[0];
      return best || [7, 7];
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
        status('🎉 이겼습니다! ' + omokGrade(d.wins) + '으로 올랐습니다. 한 판 더 어떠세요?');
        toast('이겼습니다! 이제 ' + omokGrade(d.wins) + '입니다.', 3600);
      } else if (kind === 'lose') {
        d.losses += 1; saveOmok(d); stats();
        status('아쉽습니다. 컴퓨터가 한 수 앞섰습니다. 무르기로 다시 해 보세요.');
      } else {
        status('판이 가득 찼습니다. 비겼습니다.');
      }
    }
    function reset() {
      board = new Int8Array(N * N);
      history = []; over = false; busy = false; lastMove = null;
      draw();
      status('당신 차례입니다. 검은 돌을 놓으세요.');
      stats();
    }
    function humanMove(r, c) {
      if (over || busy || board[idx(r, c)]) return;
      place(r, c, 1);
      if (countRun(r, c, 1) >= 5) { finish('win'); return; }
      if (full()) { finish('draw'); return; }
      busy = true;
      status('컴퓨터가 생각하고 있습니다…');
      setTimeout(function () {
        var m = aiChoose();
        place(m[0], m[1], 2);
        if (countRun(m[0], m[1], 2) >= 5) { busy = false; finish('lose'); return; }
        if (full()) { busy = false; finish('draw'); return; }
        busy = false;
        status('당신 차례입니다. 검은 돌을 놓으세요.');
      }, 280);
    }

    canvas.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      var rect = canvas.getBoundingClientRect();
      var x = (e.clientX - rect.left) / rect.width * SIZE;
      var y = (e.clientY - rect.top) / rect.height * SIZE;
      var c = Math.round((x - PAD) / CELL), r = Math.round((y - PAD) / CELL);
      if (!inB(r, c)) return;
      humanMove(r, c);
    });

    var newBtn = root.querySelector('#omokNew');
    var undoBtn = root.querySelector('#omokUndo');
    if (newBtn) newBtn.addEventListener('click', reset);
    if (undoBtn) undoBtn.addEventListener('click', function () {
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
      draw();
      status('한 수 물렸습니다. 다시 두십시오.');
    });

    draw();
    stats();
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
          if (startA) slots.push({ num: n, dir: '가로', r: r2, c: c2, ans: wordAt(r2, c2, 0, 1) });
          if (startD) slots.push({ num: n, dir: '세로', r: r2, c: c2, ans: wordAt(r2, c2, 1, 0) });
        }
      }
    }

    var titleEl = root.querySelector('#cwTitle');
    if (titleEl && data.title) titleEl.textContent = data.title;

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
    var gridHost = root.querySelector('#cwGrid');
    if (gridHost) gridHost.innerHTML = boardHtml;

    var clues = data.clues || {};
    var across = slots.filter(function (s) { return s.dir === '가로'; })
      .sort(function (a, b) { return a.num - b.num; });
    var down = slots.filter(function (s) { return s.dir === '세로'; })
      .sort(function (a, b) { return a.num - b.num; });
    var clueHost = root.querySelector('#cwClues');
    if (clueHost) {
      clueHost.innerHTML =
        '<div class="cw__group"><p class="cw__gtitle">가로</p><ol class="cw__list">' +
        across.map(function (s) {
          return '<li><b>' + s.num + '.</b> ' + (clues[s.num + '가로'] || clues[s.ans] || '') + ' <span class="cw__len">(' + s.ans.length + '글자)</span></li>';
        }).join('') + '</ol></div>' +
        '<div class="cw__group"><p class="cw__gtitle">세로</p><ol class="cw__list">' +
        down.map(function (s) {
          return '<li><b>' + s.num + '.</b> ' + (clues[s.num + '세로'] || clues[s.ans] || '') + ' <span class="cw__len">(' + s.ans.length + '글자)</span></li>';
        }).join('') + '</ol></div>';
    }

    var inputs = $$('.cw__input', root);
    var composing = false;
    function focusNext(inp, step) {
      var r = parseInt(inp.dataset.r, 10), c = parseInt(inp.dataset.c, 10);
      var order = inputs.slice().sort(function (a, b) {
        return (parseInt(a.dataset.r, 10) - parseInt(b.dataset.r, 10)) ||
          (parseInt(a.dataset.c, 10) - parseInt(b.dataset.c, 10));
      });
      var i = order.indexOf(inp);
      var next = order[i + step];
      if (next) next.focus();
    }
    inputs.forEach(function (inp) {
      inp.addEventListener('compositionstart', function () { composing = true; });
      inp.addEventListener('compositionend', function (e) {
        composing = false;
        var v = (inp.value || '').trim();
        inp.value = v ? v.charAt(v.length - 1) : '';
        inp.classList.remove('is-ok', 'is-bad');
        setTimeout(function () { focusNext(inp, 1); }, 10);
      });
      inp.addEventListener('input', function () {
        if (composing) return;
        var v = (inp.value || '').trim();
        inp.value = v ? v.charAt(v.length - 1) : '';
        inp.classList.remove('is-ok', 'is-bad');
        if (inp.value) focusNext(inp, 1);
      });
      inp.addEventListener('keydown', function (e) {
        if (e.key === 'Backspace' && !inp.value) { focusNext(inp, -1); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); focusNext(inp, 1); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); focusNext(inp, -1); }
      });
    });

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
      var st = root.querySelector('#cwStatus');
      if (st) {
        if (ok === total) st.innerHTML = '🎉 모두 맞았습니다! 오늘 머리가 아주 젊어졌습니다.';
        else st.textContent = total + '칸 가운데 ' + ok + '칸이 맞았습니다. 빨간 칸을 다시 보세요.';
      }
    }
    var checkBtn = root.querySelector('#cwCheck');
    if (checkBtn) checkBtn.addEventListener('click', check);

    var hintBtn = root.querySelector('#cwHint');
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

    var revealBtn = root.querySelector('#cwReveal');
    if (revealBtn) revealBtn.addEventListener('click', function () {
      inputs.forEach(function (inp) {
        var r = parseInt(inp.dataset.r, 10), c = parseInt(inp.dataset.c, 10);
        inp.value = sol[r][c];
        inp.classList.remove('is-bad');
        inp.classList.add('is-given');
      });
      var st = root.querySelector('#cwStatus');
      if (st) st.textContent = '정답을 모두 채웠습니다. 내일은 새 낱말로 찾아옵니다.';
    });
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

  /* ═══ 카드 만들기 ═════════════════════════ */
  function makeCard(o) {
    var card = document.createElement('article');
    card.className = 'card' + (o.focus ? ' card--focus' : '');
    card.dataset.id = o.id;
    card.dataset.chipLabel = o.kicker;
    card.setAttribute('role', 'group');
    card.setAttribute('aria-roledescription', '카드');
    card.setAttribute('aria-label', (o.index + 1) + ' / ' + o.total + ' — ' + o.title);
    var share = shareBarHtml(baseUrl() + '?date=' + o.date + '#' + o.id, o.shareTitle, o.shareText);
    var badge = (o.num ? '<span class="n">' + o.num + '</span>' : '') + o.kicker;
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
          '<div class="card__body">' + o.body + '</div>' +
          '<div class="card__foot">' + share + '</div>' +
        '</div>' +
      '</div>';
    return card;
  }

  function quoteBody(issue) {
    var q = issue.quote;
    var html = '<blockquote class="quote-big">' + q.text + '</blockquote>' +
      '<p class="quote-author">— ' + q.author + '</p>';
    if (q.note) html += '<p class="card-hint">' + q.note + '</p>';
    if (q.source) html += '<p class="quote-source">※ ' + q.source + '</p>';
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
    var cards = $$('.card:not(.card--ghost)', deck.track);
    if (cards[i] && cards[i].dataset.id && history.replaceState) {
      history.replaceState(null, '', baseUrl() + '?date=' + (state.issue ? state.issue.date : '') + '#' + cards[i].dataset.id);
    }
  }
  function goTo(i, animate) {
    if (!deck.n) return;
    i = ((i % deck.n) + deck.n) % deck.n;
    setPos(i + 1, animate !== false);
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

    document.addEventListener('keydown', function (e) {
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
      o.textContent = (d.getMonth() + 1) + '월 ' + d.getDate() + '일 · ' + it.no + '호';
      sel.appendChild(o);
    });
    sel.addEventListener('change', function () { loadIssue(sel.value); });
  }

  /* ═══ 지면 그리기 ═════════════════════════ */
  function renderIssue(issue) {
    var initialHash = (location.hash || '').replace('#', '');
    var list = [];
    var total = (issue.quote ? 1 : 0) + (issue.sections || []).length;

    if (issue.quote) {
      var q = issue.quote;
      list.push(makeCard({
        id: 'quote', kicker: '명언', num: '', title: '오늘의 마음 한 줄',
        sub: q.author + '의 말 · 매일 아침 한 줄',
        hero: 'images/hero-quote.webp',
        heroAlt: '웃으며 손을 흔드는 다정한 어르신 캐릭터',
        body: quoteBody(issue), index: 0, total: total, date: issue.date,
        shareTitle: '오늘의 마음 한 줄 — ' + q.author,
        shareText: '【에브리데이 포스트】 ' + q.text + ' — ' + q.author
      }));
    }
    (issue.sections || []).forEach(function (s, i) {
      list.push(makeCard({
        id: s.id, kicker: s.kicker || s.title, num: s.num || '', title: s.title, sub: s.sub,
        hero: s.hero, heroAlt: s.heroAlt, body: s.html, focus: s.focus,
        index: (issue.quote ? 1 : 0) + i, total: total, date: issue.date,
        shareTitle: '에브리데이 포스트 — ' + s.title,
        shareText: '【에브리데이 포스트 · 제' + issue.no + '호】 ' + s.title + (s.shareText ? ' — ' + s.shareText : '')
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
      wrap.appendChild(document.createTextNode('지난 호'));
      var sel = document.createElement('select');
      sel.id = 'archiveSelect';
      sel.setAttribute('aria-label', '지난 호 고르기');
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
    initFlowerCorner(track);
    bindAudio(track);
    bindTimers(track);
    bindQuiz(track);
    initPhotoLab(track);
    initFortune(track);
    initPalm(track);
    initStyle(track);
    initOmok(track);
    initCrossword(track);
    (issue.sections || []).forEach(function (s) {
      if (s.id === 'exercise') hydrateCoach(track, s);
    });

    initDeckEvents();

    // 주소의 #코너 로 열기
    if (initialHash) {
      var found = -1;
      list.forEach(function (c, i) { if (c.dataset.id === initialHash) found = i; });
      if (found > 0) setTimeout(function () { goTo(found, false); }, 30);
    }

    document.title = '제' + issue.no + '호 ' + (issue.label || '') + ' · 에브리데이 포스트';
    var fd = $('#footDate');
    if (fd) fd.textContent = issue.date;
  }

  function renderError(msg) {
    var deckEl = $('#deck');
    if (deckEl) {
      deckEl.innerHTML = '<div class="error"><h2>지면을 펼치지 못했습니다</h2><p>' + msg + '</p>' +
        '<p><a href="./">최신 호로 가기</a></p></div>';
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
        renderError('오늘 호의 파일을 불러오지 못했습니다. 잠시 뒤 새로 고침해 주세요.');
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

  function init() {
    initFont();
    initStamp();
    initPops();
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
        renderError('지난 호 목록(data/issues.json)을 불러오지 못했습니다.');
      });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
