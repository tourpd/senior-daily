  /* ═══ 오늘의 고전 영어 명대사 ═══════════ */
  function initLearnQuote(root) {
    var box = root.querySelector('#dailyQuote');
    if (!box || box.dataset.inited) return;
    box.dataset.inited = '1';
    var au = root.querySelector('#quoteEnAudio');
    var src = box.dataset.audio || '';
    var line = box.dataset.say || '';
    var statusEl = root.querySelector('#quoteEnStatus');
    var playBtn = root.querySelector('#quoteEnPlay');
    var slowBtn = root.querySelector('#quoteEnSlow');
    var recBtn = root.querySelector('#quoteEnRec');
    var mineBtn = root.querySelector('#quoteEnMine');
    var mineAu = root.querySelector('#quoteEnMineA');
    var recT = root.querySelector('#quoteEnRecT');
    var broken = false;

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
      var p = au.play();
      if (p && p.catch) {
        p.then(function () { setStatus(label + ' — 소리로 듣고 계십니다.'); })
         .catch(function () { broken = true; speakOut(rate); setStatus(label + ' — 기기 음성으로 들려 드렸습니다.'); });
      } else {
        setStatus(label + ' — 소리로 듣고 계십니다.');
      }
    }
    if (au) au.addEventListener('error', function () { broken = true; });
    if (playBtn) playBtn.addEventListener('click', function () { play(1, '원어민 발음'); });
    if (slowBtn) slowBtn.addEventListener('click', function () { play(0.75, '천천히 듣기'); });

    // ── 내 목소리 녹음(이 화면에서만, 저장하지 않음) ──
    var rec = null, chunks = [], recTimer = null, recUrl = null;
    var REC_SEC = 6;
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
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
        chunks = [];
        var opts = {};
        try {
          if (window.MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported('audio/webm')) opts.mimeType = 'audio/webm';
        } catch (e) {}
        try { rec = opts.mimeType ? new MediaRecorder(stream, opts) : new MediaRecorder(stream); }
        catch (e) { rec = null; }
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
