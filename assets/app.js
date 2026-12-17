/* ═══════════════════════════════════════════════════════════
   어른들의 놀이터 · 시니어 일간지
   - data/issues.json 목록 + data/YYYY-MM-DD.json 지면을 읽어 그립니다.
   - 글자 크기 / 출석 도장은 이 기기의 브라우저(localStorage)에 저장됩니다.
   ═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var FONT_KEY = 'seniorDaily.fontSize';
  var ATT_KEY = 'seniorDaily.attendance';
  var WEEK = ['일', '월', '화', '수', '목', '금', '토'];
  var state = { issues: [], index: -1, issue: null };

  /* ── 작은 도구들 ─────────────────────────── */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parseYmd(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function longDate(d) {
    return d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + WEEK[d.getDay()] + '요일';
  }
  function mmss(sec) {
    if (!isFinite(sec) || sec < 0) sec = 0;
    sec = Math.floor(sec);
    return pad(Math.floor(sec / 60)) + ':' + pad(sec % 60);
  }
  function baseUrl() {
    return location.origin + location.pathname.replace(/index\.html?$/, '');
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

  /* ═══ 글자 크기 ═══════════════════════════ */
  function applyFont(size) {
    document.documentElement.setAttribute('data-size', size);
    $$('.btn-size').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.size === size));
    });
    try { localStorage.setItem(FONT_KEY, size); } catch (e) {}
  }
  function initFont() {
    var saved = 'normal';
    try { saved = localStorage.getItem(FONT_KEY) || 'normal'; } catch (e) {}
    if (['normal', 'large', 'xlarge'].indexOf(saved) < 0) saved = 'normal';
    applyFont(saved);
    $$('.btn-size').forEach(function (b) {
      b.addEventListener('click', function () { applyFont(b.dataset.size); });
    });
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
    if (!set[ymd(d)]) d.setDate(d.getDate() - 1); // 오늘 아직 안 찍었으면 어제부터
    var n = 0;
    while (set[ymd(d)]) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function initStamp() {
    var panel = $('#stampPanel');
    if (!panel) return;
    var data = loadAtt();
    var today = ymd(new Date());
    if (data.dates.indexOf(today) < 0) data.dates.push(today);
    data.dates = data.dates.filter(function (v) { return /^\d{4}-\d{2}-\d{2}$/.test(v); }).sort().slice(-200);
    var streak = streakOf(data.dates);
    if (streak > (data.best || 0)) data.best = streak;
    try { localStorage.setItem(ATT_KEY, JSON.stringify(data)); } catch (e) {}

    var firstToday = data.dates.filter(function (v) { return v === today; }).length === 1;
    $('#stampStreak').textContent = String(streak);
    var text;
    if (streak >= 2) {
      text = '오늘로 <b>' + streak + '일 연속</b> 출석하셨어요. 내일도 같은 자리에서 기다리겠습니다.';
    } else {
      text = '도장을 찍었습니다. 내일 다시 오시면 <b>이틀째</b>가 됩니다.';
    }
    if (data.best > 1) text += ' <span class="muted">(가장 길게 이어온 기록 ' + data.best + '일)</span>';
    $('#stampText').innerHTML = text;

    // 최근 7일 도장판
    var week = $('#stampWeek');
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
    panel.hidden = false;
  }

  /* ═══ 나눠 보내기 ═════════════════════════ */
  function shareBarHtml(url, title, text) {
    return '' +
      '<div class="share">' +
      '<button class="share__btn" type="button" data-share="copy" data-url="' + escAttr(url) + '"' +
      ' data-title="' + escAttr(title) + '">📋 링크 복사</button>' +
      '<button class="share__btn share__btn--send" type="button" data-share="send" data-url="' + escAttr(url) + '"' +
      ' data-title="' + escAttr(title) + '" data-text="' + escAttr(text || title) + '">📱 친구에게 보내기</button>' +
      '</div>';
  }
  function escAttr(s) {
    return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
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
        var title = btn.dataset.title || '어른들의 놀이터';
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
  }

  /* ═══ 소리 (오디오 파일 + 말로 읽기 대체) ══ */
  function speak(text, lang) {
    if (!('speechSynthesis' in window)) {
      toast('이 브라우저에서는 소리를 재생할 수 없습니다.');
      return;
    }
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
        btn.innerHTML = on ? '❚❚ 잠시 멈춤' : label;
        if (!on && status && status.dataset.played) {
          status.textContent = '다시 들으시려면 위의 단추를 눌러 주세요.';
        }
      }
      function upd() {
        if (status && audio) {
          status.dataset.played = '1';
          status.textContent = (audio.paused ? '멈춤' : '재생 중') + ' · ' +
            mmss(audio.currentTime) + ' / ' + (isFinite(audio.duration) ? mmss(audio.duration) : '--:--');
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
            if (btn.dataset.say) { speak(btn.dataset.say, btn.dataset.lang); }
            else { toast('녹음 파일을 불러오지 못했습니다. 잠시 뒤 다시 시도해 주세요.', 3600); }
          });
        }
        if (audio.paused) {
          var p = audio.play();
          if (p && p.catch) {
            p.then(function () { setPlaying(true); upd(); }).catch(function () {
              if (btn.dataset.say) speak(btn.dataset.say, btn.dataset.lang);
            });
          } else { setPlaying(true); upd(); }
        } else {
          audio.pause(); setPlaying(false); upd();
        }
      });
    });
  }

  /* ═══ 30초 따라하기 타이머 ═══════════════ */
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
      function stop() {
        clearInterval(id); id = null;
        btn.classList.remove('is-running');
        btn.textContent = left > 0 && left < total ? '계속하기' : (total + '초 시작');
      }
      btn.addEventListener('click', function () {
        if (id) { clearInterval(id); id = null; btn.classList.remove('is-running'); btn.textContent = '계속하기'; return; }
        if (left <= 0) { left = total; }
        clock.classList.remove('is-done');
        btn.classList.add('is-running');
        btn.textContent = '잠시 멈춤';
        paint();
        id = setInterval(function () {
          left--;
          if (left <= 0) {
            left = 0; paint();
            clearInterval(id); id = null;
            btn.classList.remove('is-running');
            btn.textContent = '한 번 더';
            clock.classList.add('is-done');
            clock.textContent = '끝!';
            beep();
            left = total;
            return;
          }
          paint();
        }, 1000);
      });
      paint();
    });
  }

  /* ═══ 오늘의 퀴즈 ════════════════════════ */
  function bindQuiz(root) {
    $$('[data-quiz]', root).forEach(function (quiz) {
      if (quiz.dataset.bound) return;
      quiz.dataset.bound = '1';
      var answer = quiz.dataset.answer;
      var question = quiz.dataset.question || '';
      var explain = quiz.dataset.explain || '';
      var result = quiz.querySelector('.quiz__result');
      var opts = $$('.quiz__opt', quiz);

      function finish(picked) {
        opts.forEach(function (o) {
          o.disabled = true;
          if (o.dataset.key === answer) { o.classList.add('is-correct'); o.querySelector('.mark').textContent = '○'; }
          else if (o.dataset.key === picked) { o.classList.add('is-wrong'); o.querySelector('.mark').textContent = '×'; }
        });
        var ok = picked === answer;
        var answerLabel = '';
        opts.forEach(function (o) { if (o.dataset.key === answer) answerLabel = o.dataset.label || ''; });
        result.innerHTML =
          '<p style="margin:0 0 .5rem"><b>' + (ok ? '맞았습니다! 참 잘하셨어요.' : '아쉽습니다. 정답은 ' + answerLabel + '입니다.') + '</b><br>' +
          escAttr(explain) + '</p>' +
          shareBarHtml(baseUrl() + '?date=' + state.issue.date + '#playground',
            '오늘의 두뇌 퀴즈 — ' + question,
            '【어른들의 놀이터 두뇌 퀴즈】 ' + question + ' 정답은 ' + answerLabel + '. ' + explain) +
          '<button class="quiz__again" type="button">다시 풀어보기</button>';
        result.classList.add('show');
        bindShareButtons(result);
        result.querySelector('.quiz__again').addEventListener('click', function () {
          result.classList.remove('show');
          result.innerHTML = '';
          opts.forEach(function (o) {
            o.disabled = false;
            o.classList.remove('is-correct', 'is-wrong');
            o.querySelector('.mark').textContent = o.dataset.key;
          });
        });
      }

      opts.forEach(function (o) {
        var lblEl = o.querySelector('span:not(.mark)');
        o.dataset.label = (lblEl ? lblEl.textContent : o.textContent).trim();
        o.querySelector('.mark').textContent = o.dataset.key;
        o.addEventListener('click', function () { finish(o.dataset.key); });
      });
    });
  }

  /* ═══ 내 사진 추억 합성 ══════════════════ */
  function roundRect(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function initLab(root) {
    var lab = root.querySelector('#photoLab');
    if (!lab) return;
    var canvas = lab.querySelector('#labCanvas');
    var ctx = canvas.getContext('2d');
    var W = canvas.width, H = canvas.height;
    var empty = lab.querySelector('#labEmpty');
    var fileInput = lab.querySelector('#labFile');
    var scaleInput = lab.querySelector('#labScale');
    var toneInput = lab.querySelector('#labTone');
    var bgSelect = lab.querySelector('#labBg');
    var saveBtn = lab.querySelector('#labSave');
    var shareBtn = lab.querySelector('#labSharePhoto');

    var bgImg = new Image();
    var bgReady = false;
    var photo = null;      // 원본 (Image)
    var proc = null;       // 옛날 톤으로 바꾼 캔버스
    var procTone = -1;
    var state2 = { x: 0.5, y: 0.5, scale: parseInt(scaleInput.value, 10), tone: parseInt(toneInput.value, 10) };

    function loadBg(src) {
      bgReady = false;
      bgImg = new Image();
      bgImg.onload = function () { bgReady = true; draw(); };
      bgImg.onerror = function () { empty && (empty.querySelector('small').textContent = '배경 그림을 불러오지 못했습니다.'); };
      bgImg.src = src;
    }

    function makeProcessed() {
      if (!photo) return null;
      var maxW = 900;
      var s = Math.min(1, maxW / photo.naturalWidth);
      var cw = Math.round(photo.naturalWidth * s);
      var ch = Math.round(photo.naturalHeight * s);
      var c = document.createElement('canvas');
      c.width = cw; c.height = ch;
      var cx = c.getContext('2d');
      cx.drawImage(photo, 0, 0, cw, ch);
      var img = cx.getImageData(0, 0, cw, ch);
      var d = img.data;
      var t = state2.tone / 100;
      for (var i = 0; i < d.length; i += 4) {
        var r = d[i], g = d[i + 1], b = d[i + 2];
        // 세피아 변환
        var sr = 0.393 * r + 0.769 * g + 0.189 * b;
        var sg = 0.349 * r + 0.686 * g + 0.168 * b;
        var sb = 0.272 * r + 0.534 * g + 0.131 * b;
        // 따뜻한 빛
        sr = sr * 1.04 + 12; sg = sg * 1.0 + 6; sb = sb * 0.9 + 2;
        d[i]     = r + (sr - r) * t;
        d[i + 1] = g + (sg - g) * t;
        d[i + 2] = b + (sb - b) * t;
      }
      cx.putImageData(img, 0, 0);
      procTone = state2.tone;
      return c;
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      // 배경
      if (bgReady) {
        var br = Math.max(W / bgImg.width, H / bgImg.height);
        var bw = bgImg.width * br, bh = bgImg.height * br;
        ctx.drawImage(bgImg, (W - bw) / 2, (H - bh) / 2, bw, bh);
      } else {
        var grad = ctx.createLinearGradient(0, 0, 0, H);
        grad.addColorStop(0, '#e7d6b4'); grad.addColorStop(1, '#cdb994');
        ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
      }

      if (photo) {
        if (!proc || procTone !== state2.tone) proc = makeProcessed();
        var baseH = H * 0.60;
        var ph = baseH * (state2.scale / 80);
        var pw = ph * (photo.naturalWidth / photo.naturalHeight);
        var maxW = W * 0.72;
        if (pw > maxW) { pw = maxW; ph = pw * (photo.naturalHeight / photo.naturalWidth); }
        var cx0 = W * state2.x, cy0 = H * state2.y;

        ctx.save();
        ctx.translate(cx0, cy0);
        ctx.rotate(-1.6 * Math.PI / 180);

        // 사진 테두리(빛바랜 인화지)
        ctx.save();
        ctx.shadowColor = 'rgba(52, 34, 8, .45)';
        ctx.shadowBlur = 26;
        ctx.shadowOffsetY = 12;
        ctx.fillStyle = '#fbf6e8';
        roundRect(ctx, -pw / 2 - 14, -ph / 2 - 14, pw + 28, ph + 34, 6);
        ctx.fill();
        ctx.restore();

        // 사진
        ctx.save();
        roundRect(ctx, -pw / 2, -ph / 2, pw, ph, 3);
        ctx.clip();
        if (proc) ctx.drawImage(proc, -pw / 2, -ph / 2, pw, ph);
        ctx.restore();

        // 인화지 아래 여백 글씨
        ctx.fillStyle = 'rgba(90, 70, 45, .62)';
        ctx.font = '22px "Batang", "나눔명조", serif';
        ctx.textAlign = 'center';
        ctx.fillText('그 시절, 우리 동네', 0, ph / 2 + 26);
        ctx.restore();
      }

      // 비네팅 + 오래된 사진 느낌
      var vig = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.26, W / 2, H / 2, Math.max(W, H) * 0.72);
      vig.addColorStop(0, 'rgba(70, 45, 10, 0)');
      vig.addColorStop(1, 'rgba(48, 30, 6, .42)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, W, H);

      // 오래된 필름 자국(연한 노이즈)
      ctx.save();
      ctx.globalAlpha = 0.05;
      for (var i = 0; i < 90; i++) {
        ctx.fillStyle = i % 2 ? '#fff8e0' : '#4a3414';
        ctx.fillRect(Math.random() * W, Math.random() * H, 2, 2);
      }
      ctx.restore();

      // 낙관: 1978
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

      if (empty) empty.style.display = photo ? 'none' : 'flex';
    }

    function refreshProc() {
      proc = null;
      draw();
    }

    bgSelect.addEventListener('change', function () { loadBg(bgSelect.value); });
    scaleInput.addEventListener('input', function () {
      state2.scale = parseInt(scaleInput.value, 10);
      draw();
    });
    toneInput.addEventListener('input', function () {
      state2.tone = parseInt(toneInput.value, 10);
      refreshProc();
    });
    fileInput.addEventListener('change', function () {
      var f = fileInput.files && fileInput.files[0];
      if (!f) return;
      if (!/^image\//.test(f.type)) { toast('사진 파일(사진첩의 그림)을 골라 주세요.'); return; }
      var url = URL.createObjectURL(f);
      var im = new Image();
      im.onload = function () {
        photo = im;
        proc = null;
        saveBtn.disabled = false;
        if (shareBtn) shareBtn.disabled = false;
        draw();
        toast('사진을 올렸습니다. 끌어서 위치를 옮겨 보세요.');
      };
      im.onerror = function () { toast('사진을 열지 못했습니다. 다른 사진으로 해보세요.'); };
      im.src = url;
    });

    // 끌어서 위치 옮기기
    var drag = null;
    canvas.addEventListener('pointerdown', function (e) {
      if (!photo) return;
      drag = { x: e.clientX, y: e.clientY, ox: state2.x, oy: state2.y };
      canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId);
      canvas.style.cursor = 'grabbing';
    });
    canvas.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var r = canvas.getBoundingClientRect();
      state2.x = Math.max(0.12, Math.min(0.88, drag.ox + (e.clientX - drag.x) / r.width));
      state2.y = Math.max(0.12, Math.min(0.88, drag.oy + (e.clientY - drag.y) / r.height));
      draw();
    });
    function endDrag() { drag = null; canvas.style.cursor = 'grab'; }
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);
    canvas.addEventListener('pointerleave', endDrag);
    canvas.style.cursor = 'grab';

    function fileName() {
      return '추억사진_' + (state.issue ? state.issue.date : ymd(new Date())) + '.png';
    }
    saveBtn.addEventListener('click', function () {
      if (!photo) { toast('먼저 내 사진을 골라 주세요.'); return; }
      canvas.toBlob(function (blob) {
        if (!blob) { toast('저장에 실패했습니다. 다시 시도해 주세요.'); return; }
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = fileName();
        document.body.appendChild(a); a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
        toast('사진을 내려받았습니다. 사진첩의 ‘다운로드’ 폴더를 보세요.', 3600);
      }, 'image/png');
    });

    if (shareBtn) {
      shareBtn.addEventListener('click', function () {
        if (!photo) { toast('먼저 내 사진을 골라 주세요.'); return; }
        canvas.toBlob(function (blob) {
          if (!blob) return;
          var file = new File([blob], fileName(), { type: 'image/png' });
          if (navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
            navigator.share({
              files: [file],
              title: '추억 속의 나 · 어른들의 놀이터',
              text: '내 사진으로 만든 추억 사진이에요. 어른들의 놀이터에서 함께 만들어 보세요.'
            }).catch(function () {});
          } else {
            saveBtn.click();
            toast('이 브라우저는 바로 보내기를 지원하지 않아 사진으로 저장했습니다. 카카오톡에서 사진첩의 파일을 골라 보내 주세요.', 4600);
          }
        }, 'image/png');
      });
    }

    loadBg(bgSelect.value);
    draw();
  }

  /* ═══ 지면 그리기 ════════════════════════ */
  function issueUrl(date) {
    return 'data/' + date + '.json';
  }

  function renderIssue(issue) {
    var root = $('#issueRoot');
    root.className = '';
    root.innerHTML = '';
    var d = parseYmd(issue.date);

    // 제호 정보
    $('#mastDate').textContent = longDate(d);
    $('#mastIssue').innerHTML = '<b>제' + issue.no + '호</b> · ' + (issue.label || '');
    var endOfYear = new Date(d.getFullYear(), 11, 31);
    var left = Math.round((endOfYear - d) / 86400000) + 1;
    $('#mastDaysLeft').textContent = '올해도 ' + left + '일 남았습니다';
    $('#nowIssue').textContent = '제' + issue.no + '호 · ' + (issue.label || '');
    $('#footDate').textContent = issue.date;

    var frag = document.createDocumentFragment();

    // ── 오늘의 마음 한 줄 ──
    if (issue.quote) {
      var q = document.createElement('section');
      q.className = 'quote';
      q.id = 'quote';
      q.setAttribute('aria-labelledby', 'quoteLabel');
      q.innerHTML =
        '<p class="quote__label" id="quoteLabel">오늘의 마음 한 줄</p>' +
        '<p class="quote__text">' + issue.quote.text + '</p>' +
        '<p class="quote__author">' + issue.quote.author + '</p>' +
        (issue.quote.note ? '<p class="quote__note">' + issue.quote.note + '</p>' : '') +
        (issue.quote.source ? '<p class="quote__source">※ ' + issue.quote.source + '</p>' : '') +
        '<div class="share" style="justify-content:center">' +
          '<button class="share__btn" type="button" data-share="copy" data-url="' + escAttr(baseUrl() + '?date=' + issue.date + '#quote') + '" data-title="오늘의 마음 한 줄 — ' + escAttr(issue.quote.author) + '">📋 링크 복사</button>' +
          '<button class="share__btn share__btn--send" type="button" data-share="send" data-url="' + escAttr(baseUrl() + '?date=' + issue.date + '#quote') + '" data-title="오늘의 마음 한 줄" data-text="' + escAttr(issue.quote.text + ' — ' + issue.quote.author + '\n어른들의 놀이터 오늘의 마음 한 줄') + '">📱 친구에게 보내기</button>' +
        '</div>';
      frag.appendChild(q);
    }

    // ── 여는 글 ──
    if (issue.lead) {
      var lead = document.createElement('section');
      lead.className = 'lead';
      lead.innerHTML = '<p class="lead__label">' + (issue.lead.label || '편집장의 말') + '</p>' +
        issue.lead.paragraphs.map(function (p) { return '<p>' + p + '</p>'; }).join('');
      frag.appendChild(lead);
    }

    // ── 지면 안내 ──
    if (issue.sections && issue.sections.length) {
      var toc = document.createElement('nav');
      toc.className = 'toc';
      toc.setAttribute('aria-label', '오늘의 지면 안내');
      toc.innerHTML = '<p class="toc__title">오늘의 지면</p><ol>' +
        issue.sections.map(function (s) {
          return '<li><a href="#' + s.id + '"><span class="n">' + s.num + '</span><span>' + s.title +
            (s.sub ? ' <span class="muted">· ' + s.sub.split('—').pop().trim() + '</span>' : '') + '</span></a></li>';
        }).join('') + '</ol>';
      frag.appendChild(toc);
    }

    // ── 코너들 ──
    (issue.sections || []).forEach(function (s) {
      var sec = document.createElement('section');
      sec.className = 'section';
      sec.id = s.id;
      sec.setAttribute('aria-labelledby', s.id + 'T');
      sec.innerHTML =
        '<div class="section__head">' +
          '<span class="section__num" aria-hidden="true">' + s.num + '</span>' +
          '<div class="section__titles">' +
            '<h2 class="section__title" id="' + s.id + 'T">' + s.title + '</h2>' +
            (s.sub ? '<p class="section__sub">' + s.sub + '</p>' : '') +
          '</div>' +
        '</div>' +
        s.html +
        shareBarHtml(baseUrl() + '?date=' + issue.date + '#' + s.id,
          '어른들의 놀이터 — ' + s.title,
          '【어른들의 놀이터 · 제' + issue.no + '호】 ' + s.title + (s.shareText ? ' — ' + s.shareText : ''));
      frag.appendChild(sec);
    });

    root.appendChild(frag);

    bindShareButtons(root);
    bindAudio(root);
    bindTimers(root);
    bindQuiz(root);
    initLab(root);

    // 호 이동 단추
    var prev = $('#prevIssue'), next = $('#nextIssue');
    prev.disabled = state.index <= 0;
    next.disabled = state.index >= state.issues.length - 1;
    prev.onclick = function () { go(state.issues[state.index - 1].date); };
    next.onclick = function () { go(state.issues[state.index + 1].date); };

    document.title = '제' + issue.no + '호 ' + (issue.label || '') + ' · 어른들의 놀이터';
    var sel = $('#archiveSelect');
    if (sel) sel.value = issue.date;
  }

  function renderError(msg) {
    var root = $('#issueRoot');
    root.className = '';
    root.innerHTML = '<div class="error"><h2>지면을 펼치지 못했습니다</h2>' +
      '<p>' + msg + '</p><p><a href="./">최신 호로 가기</a></p></div>';
  }

  function go(date) {
    var idx = -1;
    state.issues.forEach(function (it, i) { if (it.date === date) idx = i; });
    if (idx < 0) idx = state.issues.length - 1;
    state.index = idx;
    var target = state.issues[idx];
    var url = issueUrl(target.date);
    if (history.replaceState) history.replaceState(null, '', baseUrl() + '?date=' + target.date);
    fetch(url, { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (issue) {
        state.issue = issue;
        renderIssue(issue);
        window.scrollTo({ top: 0, behavior: 'auto' });
      })
      .catch(function () {
        renderError('오늘 호의 파일을 불러오지 못했습니다. 잠시 뒤 새로 고침해 주세요.');
      });
  }

  function fillArchive(issues) {
    var sel = $('#archiveSelect');
    sel.innerHTML = '';
    issues.slice().reverse().forEach(function (it) {
      var o = document.createElement('option');
      o.value = it.date;
      var d = parseYmd(it.date);
      o.textContent = it.date + ' (' + WEEK[d.getDay()] + ') 제' + it.no + '호 ' + (it.label || '');
      sel.appendChild(o);
    });
    sel.addEventListener('change', function () { go(sel.value); });
  }

  function init() {
    initFont();
    initStamp();
    fetch('data/issues.json', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (data) {
        var issues = (data.issues || []).slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; });
        if (!issues.length) throw new Error('empty');
        state.issues = issues;
        fillArchive(issues);
        var want = new URLSearchParams(location.search).get('date');
        var date = issues[issues.length - 1].date;
        issues.forEach(function (it) { if (it.date === want) date = want; });
        go(date);
        if ($('#archiveSelect')) $('#archiveSelect').value = date;
      })
      .catch(function () {
        renderError('지난 호 목록(data/issues.json)을 불러오지 못했습니다.');
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
