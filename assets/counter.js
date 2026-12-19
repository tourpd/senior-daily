/* 에브리데이 포스트 공개 방문자·조회수 카운터 — abacus.jasoncameron.dev (무료, CORS 허용)
   · KAF뉴스(kafnews.co.kr)와 별도 네임스페이스(everyday-post.tourpd.github.io)를 사용합니다.
   · 오늘 방문자: KST 날짜 키로 브라우저당 하루 1회만 +1 (localStorage 로 중복 방지)
   · 누적 조회수: 페이지를 열 때마다 +1
   · API 응답이 늦거나 실패하면 오류를 띄우지 않고 조용히 감춥니다. */
(() => {
  const API = "https://abacus.jasoncameron.dev";
  const NS = "everyday-post.tourpd.github.io";
  const TIMEOUT = 4500;
  const box = document.getElementById("cnt");
  if (!box) return;
  const dayEl = document.getElementById("cnt-day");
  const totEl = document.getElementById("cnt-total");

  // 한국 시간(KST) 기준 YYYYMMDD
  const kstYmd = () => {
    const t = new Date(Date.now() + 9 * 3600 * 1000);
    return String(t.getUTCFullYear()) +
      String(t.getUTCMonth() + 1).padStart(2, "0") +
      String(t.getUTCDate()).padStart(2, "0");
  };

  const day = kstYmd();
  const seenKey = "epcnt-" + day;
  let already = false;
  try { already = localStorage.getItem(seenKey) === "1"; } catch (e) {}

  const call = async (op, key) => {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), TIMEOUT);
    try {
      const res = await fetch(API + "/" + op + "/" + NS + "/" + key, {
        cache: "no-store",
        signal: ctrl.signal
      });
      if (!res.ok) return null;
      const data = await res.json();
      return typeof data.value === "number" ? data.value : null;
    } catch (e) {
      return null;
    } finally {
      clearTimeout(timer);
    }
  };

  Promise.all([
    call(already ? "get" : "hit", "pv-" + day),
    call("hit", "pv-total")
  ]).then(([d, t]) => {
    if (d === null && t === null) return;
    if (dayEl) dayEl.textContent = d === null ? "-" : d.toLocaleString("ko-KR");
    if (totEl) totEl.textContent = t === null ? "-" : t.toLocaleString("ko-KR");
    box.hidden = false;
    if (d !== null && !already) {
      try { localStorage.setItem(seenKey, "1"); } catch (e) {}
    }
  });
})();
