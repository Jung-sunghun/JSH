/* ══════════════════════════════════════════════════════════════════════════
   link-safe.js — 「새 창으로 열기」 안전 장치
   ─────────────────────────────────────────────────────────────────────────
   · 서고의 카드·단추는 새 창으로 열리도록 되어 있다(2026-11-26 지시).
   · 그런데 카카오톡·네이버·피클 앱 같은 인앱 브라우저(웹뷰)에서는 새 창
     열기가 막혀 「눌러도 아무 일도 일어나지 않는」 먹통이 된다.
   · 그래서 새 창을 실제로 열어 보고, 열리지 않았을 때만 같은 창에서 연다.
     새 창이 열리는 브라우저(크롬·엣지·사파리·삼성 인터넷)에서는 지금과
     똑같이 새 창으로 열린다.
   · 원본 HTML의 링크(target·href)는 건드리지 않는다 — 누를 때만 돕는다.
   · 다른 스크립트는 window.openSafe(url) 을 그대로 쓸 수 있다.
   ══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__linkSafeReady) return;
  window.__linkSafeReady = true;

  /* 새 창으로 열어 본다. 열리지 않으면 같은 창으로 넘긴다. */
  function openSafe(href) {
    if (!href) return false;
    var w = null;
    try { w = window.open(href, '_blank'); } catch (e) { w = null; }
    if (w) {
      try { w.opener = null; } catch (e) {}
      try { if (!w.closed) return true; } catch (e) { return true; }
    }
    try { window.location.assign(href); } catch (e) { window.location.href = href; }
    return false;
  }
  window.openSafe = openSafe;

  document.addEventListener('click', function (ev) {
    if (!ev || ev.defaultPrevented) return;
    if (ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    var a = ev.target && ev.target.closest ? ev.target.closest('a[target="_blank"]') : null;
    if (!a) return;
    var raw = a.getAttribute('href') || '';
    if (!raw || raw.charAt(0) === '#' || /^(mailto|tel|sms|javascript):/i.test(raw)) return;
    ev.preventDefault();
    openSafe(a.href);
  }, false);
})();
