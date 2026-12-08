/* ================= özel ikon seti: sayfadaki metinlerde en sık geçen emojiler ve istasyon modülleri, çizilmiş ikonla değiştirilir ================= */
const IKON_E = ['💰', '📦', '🔬', '⛽', '🛡', '⚡', '🌀', '🚀', '🔧', '💎', '🔋', '⭐', '🎁', '🏆', '🎖', '🔒', '🏙', '🛰', '🏗', '🔭', '📡', '🧭', '🌌', '🪐', '☄', '🕳', '🏺', '⛩', '🏛', '🏦', '🛒', '🏭', '☠', '🔫', '💥', '👹', '🤝', '🏁', '📜', '📋', '📅', '📈', '🚚', '⛏', '⚒', '⚙', '📖', '💬',
  '🗄', '🛩', '🛢', '🚁', '🪴', '🦾', '🧫', '🔅', '🔌', '🏹', '🛟', '🏘', '🏬', '🔳', '🚧', '🚐'];   // son 16: istasyon modülleri, boş yuva, kurulum, mekik hattı
const IKON = { on: false, re: null, map: new Map(IKON_E.map((e, i) => [e, i])), say: 0 };
function ikonMetin(n) {   // bir metin düğümündeki emojileri ikon öğeleriyle değiştir
  const s = n.nodeValue; if (!s || s.length > 4000) return; IKON.re.lastIndex = 0; if (!IKON.re.test(s)) return; const p = n.parentNode; if (!p || p.nodeType !== 1 || p.closest('script,style,textarea,input,select,option,[contenteditable],[data-ikyok],.ik')) return;
  const f = document.createDocumentFragment(); let son = 0, m; IKON.re.lastIndex = 0;
  while ((m = IKON.re.exec(s))) { const i = IKON.map.get(m[1]); if (i == null) continue; if (m.index > son) f.appendChild(document.createTextNode(s.slice(son, m.index))); const el = document.createElement('x-ik'); el.className = 'ik'; el.dataset.e = m[1]; el.setAttribute('role', 'img'); el.setAttribute('aria-label', m[1]); el.style.backgroundPosition = `${(i % 8) / 7 * 100}% ${Math.floor(i / 8) / 7 * 100}%`; f.appendChild(el); son = m.index + m[0].length; IKON.say++; }
  if (!son) return; if (son < s.length) f.appendChild(document.createTextNode(s.slice(son))); p.replaceChild(f, n);
}
function ikonla(kok) {
  if (!IKON.on || !kok) return; if (kok.nodeType === 3) { ikonMetin(kok); return; } if (kok.nodeType !== 1 || kok.tagName === 'CANVAS' || kok.tagName === 'SCRIPT' || kok.tagName === 'STYLE') return;
  const w = document.createTreeWalker(kok, NodeFilter.SHOW_TEXT), L2 = []; let n; while ((n = w.nextNode())) if (n.nodeValue.length > 1) L2.push(n); for (const t of L2) ikonMetin(t);
}
(function ikonKur() {
  if (ls.get('kozmos-ikon', 1) === 0) return;
  try { IKON.re = new RegExp('(?<!\\u200D)(' + IKON_E.join('|') + ')\\uFE0F?(?!\\u200D)', 'gu'); } catch (e) { return; }   // eski tarayıcı: emoji kalır
  const im = new Image(); im.onload = () => {
    const st = document.createElement('style'); st.textContent = ".ik{display:inline-block;width:1.2em;height:1.2em;margin:-.2em -.1em;vertical-align:-.24em;background:url(kozmos/ikon/ikonlar.webp?v=2) 0 0/800% 800% no-repeat;font-style:normal;flex:none}"; document.head.appendChild(st);
    IKON.on = true; ikonla(document.body);
    new MutationObserver(K => { for (const k of K) { if (k.type === 'characterData') ikonMetin(k.target); else for (const n of k.addedNodes) ikonla(n); } }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }; im.src = 'kozmos/ikon/ikonlar.webp?v=2';
})();
