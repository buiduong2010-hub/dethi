/* luu-bai.js – Tự lưu bài làm của học sinh (Thư viện Toán – Dương HB)
   Ghi lại các thao tác (chọn đáp án, nhập số, bấm Kiểm tra/Nộp bài...) vào bộ nhớ trình duyệt.
   Mở lại đề: tự làm lại đúng các thao tác đó để khôi phục bài làm. Nút "Làm lại" để xoá và làm từ đầu.
   Đề tự xáo trộn câu hỏi: dùng hạt giống cố định nên thứ tự giữ nguyên cho tới khi bấm "Làm lại". */
(function () {
  'use strict';
  if (window.__luuBai) return; window.__luuBai = 1;
  var KEY = 'luubai:' + location.pathname, MAX = 4000;
  var ls; try { ls = window.localStorage; ls.setItem('__t', '1'); ls.removeItem('__t'); } catch (e) { return; }
  var S; try { S = JSON.parse(ls.getItem(KEY)); } catch (e) { S = null; }
  if (!S || !S.ev) S = { v: 1, seed: (Math.random() * 4294967296) >>> 0, ev: [], t: 0 };
  var dirty = false;
  function save() { dirty = false; S.t = Date.now(); try { ls.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function soon() { if (!dirty) { dirty = true; setTimeout(save, 300); } }

  /* Xáo trộn cố định theo hạt giống (mulberry32) */
  var a = S.seed >>> 0;
  Math.random = function () { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  var replaying = false;
  var ACT = 'button,input,select,textarea,label,a,summary,[onclick],[role=button],[data-q],[data-k],[data-v],[data-i],[data-idx],[data-opt],[data-ans]';
  function own(el) { return el.closest && el.closest('#luubai-bar'); }
  function pathOf(el) {
    var parts = [];
    while (el && el.nodeType === 1 && el !== document.documentElement) {
      if (el.id && !/^mjx|^MathJax/i.test(el.id)) { parts.unshift('#' + CSS.escape(el.id)); break; }
      var tag = el.tagName.toLowerCase(), i = 1, s = el;
      while ((s = s.previousElementSibling)) if (s.tagName === el.tagName) i++;
      parts.unshift(tag + ':nth-of-type(' + i + ')');
      el = el.parentElement;
    }
    return parts.join('>');
  }
  function find(p) { try { return document.querySelector(p); } catch (e) { return null; } }
  function push(e) { if (S.ev.length < MAX) { S.ev.push(e); soon(); } }

  document.addEventListener('click', function (e) {
    if (replaying || !e.isTrusted) return;
    var t = e.target; if (!t || !t.closest || own(t)) return;
    if (t.closest('mjx-container') && !t.closest(ACT)) return;
    var el = t.closest(ACT) || t;
    var a2 = el.closest('a[href]');
    if (a2) { var h = a2.getAttribute('href') || ''; if (h && h.charAt(0) !== '#' && !/^javascript:/i.test(h)) return; }
    if (el === document.body) return;
    push({ c: pathOf(el) });
  }, true);
  function onVal(e) {
    if (replaying || !e.isTrusted) return;
    var el = e.target; if (!el || own(el) || !/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) return;
    if (el.type === 'radio' || el.type === 'checkbox') return; // đã ghi bằng click
    var p = pathOf(el), last = S.ev[S.ev.length - 1];
    if (last && last.p === p) { last.v = el.value; soon(); return; }
    push({ p: p, v: el.value });
  }
  document.addEventListener('input', onVal, true);
  document.addEventListener('change', onVal, true);
  window.addEventListener('pagehide', function () { if (dirty) save(); });
  document.addEventListener('visibilitychange', function () { if (document.hidden && dirty) save(); });

  function setVal(el, v) {
    var proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : el.tagName === 'SELECT' ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
    var d = Object.getOwnPropertyDescriptor(proto, 'value');
    if (d && d.set) d.set.call(el, v); else el.value = v;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }
  function replay(done) {
    if (!S.ev.length) return done(0);
    replaying = true;
    var oA = window.alert, oC = window.confirm, oP = window.prompt, oS = window.scrollTo, oI = Element.prototype.scrollIntoView, oF = Element.prototype.requestFullscreen;
    window.alert = function () {}; window.confirm = function () { return true; }; window.prompt = function (m, d) { return d || ''; };
    window.scrollTo = function () {}; Element.prototype.scrollIntoView = function () {}; Element.prototype.requestFullscreen = function () { return Promise.resolve(); };
    var i = 0, ok = 0;
    function step() {
      var n = 0;
      while (i < S.ev.length && n < 25) {
        var e = S.ev[i++], el = find(e.c || e.p); n++;
        if (!el) continue;
        try { if (e.c) el.click(); else setVal(el, e.v); ok++; } catch (x) {}
      }
      if (i < S.ev.length) setTimeout(step, 0);
      else setTimeout(function () {
        window.alert = oA; window.confirm = oC; window.prompt = oP; window.scrollTo = oS; Element.prototype.scrollIntoView = oI; if (oF) Element.prototype.requestFullscreen = oF;
        replaying = false; done(ok);
      }, 50);
    }
    step();
  }

  function bar(n) {
    var css = document.createElement('style');
    css.textContent = '#luubai-bar{position:fixed;right:14px;bottom:14px;z-index:2147483000;display:flex;align-items:center;gap:8px;background:#fff;border:1px solid #d5dde5;border-radius:999px;padding:6px 6px 6px 14px;box-shadow:0 4px 16px rgba(0,0,0,.15);font:600 13px system-ui,Segoe UI,Arial,sans-serif;color:#2c3e50}' +
      '#luubai-bar button{border:0;border-radius:999px;padding:8px 14px;background:#e67e22;color:#fff;font:700 13px system-ui,Segoe UI,Arial,sans-serif;cursor:pointer}' +
      '#luubai-bar button:hover{background:#d35400}#luubai-bar .x{background:none;color:#99a;padding:4px 8px}@media print{#luubai-bar{display:none}}';
    document.head.appendChild(css);
    var b = document.createElement('div'); b.id = 'luubai-bar';
    b.innerHTML = '<span id="luubai-msg"></span><button type="button" id="luubai-redo">🔄 Làm lại</button><button type="button" class="x" title="Ẩn">✕</button>';
    document.body.appendChild(b);
    var m = document.getElementById('luubai-msg');
    m.textContent = n ? '💾 Đã khôi phục bài làm' : '💾 Bài làm được tự lưu';
    if (n) setTimeout(function () { m.textContent = '💾 Bài làm được tự lưu'; }, 4000);
    document.getElementById('luubai-redo').onclick = function () {
      if (!confirm('Xoá bài đã làm và làm lại từ đầu?')) return;
      try { ls.removeItem(KEY); } catch (e) {}
      S = { ev: [] }; dirty = false; window.removeEventListener('pagehide', save);
      location.reload();
    };
    b.querySelector('.x').onclick = function () { b.style.display = 'none'; };
  }

  function start() {
    var y = 0; try { y = +(sessionStorage.getItem('luubai-y:' + location.pathname) || 0); } catch (e) {}
    replay(function (n) {
      bar(n);
      if (n && window.MathJax && MathJax.typesetPromise) { try { MathJax.typesetPromise(); } catch (e) {} }
      if (y) setTimeout(function () { window.scrollTo(0, y); }, 100);
    });
  }
  window.addEventListener('scroll', function () { try { sessionStorage.setItem('luubai-y:' + location.pathname, String(window.scrollY | 0)); } catch (e) {} }, { passive: true });
  if (document.readyState === 'complete') setTimeout(start, 300);
  else window.addEventListener('load', function () { setTimeout(start, 300); });
})();
