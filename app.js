{
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

// Set text in the Tues Fight Club mix face (its calt picks one of four ZXX styles per letter).
const mix = (el, text) => { el.classList.add('fc'); el.textContent = text; };

// Tie schedule (Mon.–Fri.). Office and Fight Club themes show different photos.
const days = [
  ['Mon.', 'mon', 'Regimental stripe tie', 'Navy'],
  ['Tues.', 'tue', 'Diagonal jacquard tie', 'Black'],
  ['Wed.', 'wed', 'Monogram foulard tie', 'Slate blue'],
  ['Thurs.', 'thu', 'Letter print tie', 'Black, with tie bar'],
  ['Fri.', 'fri', 'Micro pattern tie', 'Charcoal']];
$('#days tbody').innerHTML = days.map(([d, f, n, c]) =>
  `<tr><td>${d}</td><td>${n}<br><span class="cap">${c}, 100% silk</span></td><td><img src="img/${f}.jpg" data-k="${f}" data-lg="img/${f}-lg.jpg" alt="${n}"></td></tr>`).join('');
const tieImgs = $$('#days img');
// warm the cache for the other theme and the close-ups
days.forEach(([, f]) => { new Image().src = `img/${f}-fc.jpg`; });

// Loupe: a close-up of the weave, panned by the pointer position on the tie
const loupe = $('#loupe');
const stainLayer = document.createElement('i'); stainLayer.className = 'st'; loupe.append(stainLayer);
// Wednesday's tie carries a stain; near it the loupe fades to the stained close-up
const STAIN = { office: [0.24, 0.93], fc: [0.71, 0.83] };
const stainImg = new Image(); stainImg.src = 'img/wed-stain-lg.jpg';
tieImgs.forEach(img => {
  const big = new Image(); big.src = img.dataset.lg;
  const move = e => {
    if (document.body.classList.contains('glass') || isFC()) { loupe.style.display = 'none'; return; }
    const r = img.getBoundingClientRect();
    const ar = img.naturalWidth / img.naturalHeight || 1;
    let w = r.width, h = r.height;
    if (ar > w / h) h = w / ar; else w = h * ar;
    const ox = r.left + (r.width - w) / 2, oy = r.top + (r.height - h) / 2;
    const x = (e.clientX - ox) / w, y = (e.clientY - oy) / h;
    if (x < 0 || x > 1 || y < 0 || y > 1) { loupe.style.display = 'none'; return; }
    const L = loupe.offsetWidth || 220;
    const bw = L * (img.dataset.k === 'thu' ? 1.7 : 2.4), bh = bw * (big.naturalHeight / big.naturalWidth || 1);
    loupe.style.display = 'block';
    loupe.style.left = (e.clientX - L / 2) + 'px';
    loupe.style.top = (e.clientY - L / 2) + 'px';
    loupe.style.backgroundImage = `url(${img.dataset.lg})`;
    loupe.style.backgroundSize = `${bw}px ${bh}px`;
    loupe.style.backgroundPosition = `${-x * (bw - L)}px ${-y * (bh - L)}px`;
    if (img.dataset.k === 'wed') {
      const [sx, sy] = STAIN[isFC() ? 'fc' : 'office'];
      const d = Math.hypot((x - sx) * w, (y - sy) * h);
      const o = Math.min(1, Math.max(0, (70 - d) / 45));
      // the stained close-up pans with the pointer, kept wide enough that the whole stain still fits
      const sw = L * 1.6, k = 3;
      const clamp = v => Math.min(0, Math.max(L - sw, v));
      stainLayer.style.backgroundImage = 'url(img/wed-stain-lg.jpg)';
      stainLayer.style.backgroundSize = `${sw}px ${sw}px`;
      stainLayer.style.backgroundPosition = `${clamp(-(0.43 * sw - L / 2) - (x - sx) * w * k)}px ${clamp(-(0.5 * sw - L / 2) - (y - sy) * h * k)}px`;
      stainLayer.style.opacity = o;
    } else stainLayer.style.opacity = 0;
  };
  img.addEventListener('pointermove', move);
  img.addEventListener('pointerdown', move);
  img.addEventListener('pointerleave', () => { loupe.style.display = 'none'; });
});
$$('#days tbody tr').forEach(tr => tr.addEventListener('click', () => {
  if (!getSelection().isCollapsed) return;
  tr.classList.toggle('picked');
}));

// Notice and Jack's reply share the previous working day (Mon–Fri only)
const lastWorkday = (() => { const d = new Date(Date.now() - 864e5); while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() - 1); return d; })();
$('#date').textContent = lastWorkday.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
$('#sent').textContent = lastWorkday.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + ', 18:12';

// Hidden lines in the blank spaces
const blank = $('#blank');
blank.textContent = Array(260).fill('All right, man. Lose the tie.').join(' ');
$$('.h').forEach(el => mix(el, el.textContent));
mix($('#flood .fc'), 'All right, man,\nLose the tie.');

// Word count
const page = $('#zw');
const wc = () => { $('#wc').textContent = (page.innerText.match(/\S+/g) || []).length; };
wc();

// Swap words: replaced in place while they are inside the selection
const swaps = $$('.swap');
swaps.forEach(w => { w.dataset.from = w.textContent; });
const isFC = () => document.body.classList.contains('fctheme');
document.addEventListener('selectionchange', () => {
  const s = getSelection();
  const r = s.rangeCount && !s.isCollapsed ? s.getRangeAt(0) : null;
  swaps.forEach(w => {
    const on = !!r && r.intersectsNode(w);
    if (on === w.classList.contains('sel')) return;
    w.classList.toggle('sel', on);
    if (on) mix(w, w.dataset.to);
    else { w.classList.remove('fc'); w.textContent = w.dataset.from; }
  });
  // Office theme: dragging into the blank end of the document locks the screen

});

// Office theme: letting go of a drag that reaches the blank end of the document locks the screen
const tryLock = () => {
  const s = getSelection();
  if (locked || isFC() || !s.rangeCount || s.isCollapsed) return;
  if (s.getRangeAt(0).intersectsNode(blank)) lock();
};
document.addEventListener('pointerup', () => setTimeout(tryLock, 0));
document.addEventListener('touchend', () => setTimeout(tryLock, 350));   // long-press selection on phones settles after touchend

// Solid pink flood
const flood = $('#flood');
// size a one-line slogan to the screen width
const fit = (el, text, share, max) => {
  const m = document.createElement('span');
  m.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;font-family:TuesFC,monospace;text-transform:uppercase;font-size:100px';
  m.textContent = text; document.body.append(m);
  const px = Math.min(max, 100 * innerWidth * share / m.offsetWidth);
  m.remove(); el.style.setProperty('--fit', px + 'px');
};
const fill = (x, y) => {
  fit(flood, 'All right, man,', 0.42, 90);
  flood.style.setProperty('--x', x);
  flood.style.setProperty('--y', y);
  flood.classList.add('on');
  getSelection().removeAllRanges();
};
flood.addEventListener('click', () => flood.classList.remove('on'));
document.addEventListener('keydown', e => {
  if (locked) return;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a' && !e.target.closest('[contenteditable]')) {
    e.preventDefault();
    fill('50%', '50%');
  }
  if (e.key === 'Escape') flood.classList.remove('on');
});

// Menus
const menu = $('#menu');
const closeMenus = () => $$('#menu .open').forEach(m => m.classList.remove('open'));
menu.addEventListener('click', e => {
  if (e.target.closest('.drop')) return;
  const top = e.target.closest('#menu > div');
  const was = top && top.classList.contains('open');
  closeMenus();
  if (top && !was) top.classList.add('open');
});
document.addEventListener('click', e => { if (!e.target.closest('#menu')) closeMenus(); });
$('#mSel').addEventListener('click', () => { closeMenus(); fill('50%', '50%'); });

// Show/Hide pilcrow: reveals hidden clauses
const bm = $('#bMarks');
const marks = () => { const v = document.body.classList.toggle('marks'); bm.setAttribute('aria-pressed', v); };
bm.addEventListener('click', marks);
$('#mMarks').addEventListener('click', () => { closeMenus(); marks(); });

// Theme switch: Office / Fight Club (font, desk colour, tie photos)
$('#font').addEventListener('change', e => {
  const fc = e.target.value === 'fc';
  const apply = () => {
    document.body.classList.toggle('fctheme', fc);
    page.classList.toggle('fcmode', fc);
    pages.forEach(p => p.classList.toggle('fcmode', fc));
    tieImgs.forEach(i => { i.src = `img/${i.dataset.k}${fc ? '-fc' : ''}.jpg`; });
  };
  if (!fc) return apply();
  // going to Fight Club, pink bars stutter over a frozen screen like a lagging PC; the theme lands mid-stutter
  const g = $('#glitch'), bd = document.body;
  g.classList.remove('on'); bd.classList.remove('lag'); void g.offsetWidth;
  g.classList.add('on'); bd.classList.add('lag');
  setTimeout(apply, 220);
  setTimeout(() => { g.classList.remove('on'); bd.classList.remove('lag'); }, 520);
});

// Copying carries the slogan along
document.addEventListener('copy', e => {
  if (e.target.closest && e.target.closest('[contenteditable]')) return;
  const t = getSelection().toString();
  if (!t) return;
  e.clipboardData.setData('text/plain', t + '\n\nAll right, man. Lose the tie.');
  e.preventDefault();
});

// Pages keep their own height; the last page ends a short way under the blank block
const main = $('#main'), pages = $$('.page');
pages.forEach(p => ['tl', 'tr', 'bl', 'br'].forEach(c => { const m = document.createElement('i'); m.className = 'crop ' + c; m.setAttribute('aria-hidden', 'true'); p.append(m); }));
main.addEventListener('scroll', () => {
  const mid = main.getBoundingClientRect().top + main.clientHeight / 2;
  let n = 1;
  pages.forEach((p, i) => { if (p.getBoundingClientRect().top < mid) n = i + 1; });
  $('#pg').textContent = n;
});

// Zoom
$('#zoom').addEventListener('input', e => {
  const z = +e.target.value;
  $('#zw').style.zoom = z / 100;
  $('#zv').textContent = z + '%';
  $('#zw').classList.toggle('zoomed', z > 100);
});

// Magnifier glass: a lens over the whole document; over the logo's period it shows the period up close
const glassBtn = $('#glass'), lens = $('#lens'), lensIn = lens.querySelector('.in'), lensRef = lens.querySelector('.ref');
const zw = $('#zw'), dotImg = $('.logo .dot');
let glassOn = false, lastPt = null;
const snap = () => {
  const c = zw.cloneNode(true);
  c.removeAttribute('id'); c.style.zoom = '';
  c.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
  c.querySelectorAll('[contenteditable]').forEach(n => n.removeAttribute('contenteditable'));
  lensIn.style.width = zw.getBoundingClientRect().width / (parseFloat(zw.style.zoom) || 1) + 'px';
  lensIn.replaceChildren(c);
};
const moveLens = (cx, cy) => {
  const r = zw.getBoundingClientRect(), Z = parseFloat(zw.style.zoom) || 1, L = lens.offsetWidth || 260, K = 2.4 * Z;
  // getBoundingClientRect is in zoomed pixels; convert back to the clone's own pixels
  const ux = (cx - r.left) / Z, uy = (cy - r.top) / Z;
  lens.style.left = cx - L / 2 + 'px'; lens.style.top = cy - L / 2 + 'px';
  lensIn.style.transform = `translate(${L / 2 - ux * K}px, ${L / 2 - uy * K}px) scale(${K})`;
  const d = dotImg.getBoundingClientRect(), pad = 10;
  lensRef.style.opacity = cx > d.left - pad && cx < d.right + pad && cy > d.top - pad && cy < d.bottom + pad ? 1 : 0;
};
glassBtn.addEventListener('click', () => {
  glassOn = !glassOn;
  glassBtn.setAttribute('aria-pressed', glassOn);
  document.body.classList.toggle('glass', glassOn);
  if (glassOn) snap(); else lens.style.display = 'none';
});
zw.addEventListener('pointermove', e => {
  if (!glassOn) return;
  lastPt = [e.clientX, e.clientY];
  lens.style.display = 'block';
  moveLens(e.clientX, e.clientY);
});
zw.addEventListener('pointerleave', () => { lens.style.display = 'none'; });
main.addEventListener('scroll', () => { if (glassOn && lastPt) moveLens(...lastPt); });
$('#font').addEventListener('change', () => { if (glassOn) setTimeout(snap, 50); });
$('#zoom').addEventListener('input', () => { if (glassOn) snap(); });

// Section 4: the reply body is set in the Tues. experience face (word ligatures).
// The body is kept as plain text and re-rendered after each edit, so every word is shaped afresh
// (browsers otherwise reshape only the typed run and leave the ligatures unformed).
// Multi-word phrases become one non-editable token written lowercase without spaces
// ("asyouknow"), the form the face's own ligatures answer to. Safari measures text word by word
// at spaces, so a ligature that spans a space gets the wrong width and overlaps its neighbours;
// a token with no space inside is measured whole in every browser.
const body = $('#body');
const PH = /\b(?:as you know|good night|please sign here|paid in full|see you later|follow up)\b/gi;
const isAtom = n => n.nodeType === 1 && n.classList.contains('ph');
const nodeLen = n => isAtom(n) ? n.dataset.t.length : (n.nodeType === 3 ? n.data.length : n.textContent.length);
const serialize = () => [...body.childNodes].map(n => isAtom(n) ? n.dataset.t : n.textContent).join('');
const caretAt = () => {
  const sel = getSelection();
  if (!sel.rangeCount || !body.contains(sel.focusNode)) return null;
  let node = sel.focusNode, off = sel.focusOffset;
  if (node === body) return [...body.childNodes].slice(0, off).reduce((s, n) => s + nodeLen(n), 0);
  while (node.parentNode !== body) { node = node.parentNode; off = isAtom(node) ? nodeLen(node) : off; }
  let s = 0;
  for (const n of body.childNodes) { if (n === node) return s + (isAtom(n) ? nodeLen(n) : off); s += nodeLen(n); }
  return s;
};
const placeCaret = off => {
  const sel = getSelection(), kids = [...body.childNodes];
  for (let i = 0; i < kids.length; i++) {
    const n = kids[i], len = nodeLen(n);
    if (n.nodeType === 3 && off <= len) { sel.collapse(n, off); return; }
    if (isAtom(n)) { if (off <= 0) { sel.collapse(body, i); return; } if (off <= len) { sel.collapse(body, i + 1); return; } }
    off -= len;
  }
  sel.collapse(body, kids.length);
};
const render = (text = serialize()) => {
  const off = caretAt();
  body.textContent = '';
  let i = 0;
  for (const m of text.matchAll(PH)) {
    if (m.index > i) body.append(text.slice(i, m.index));
    const sp = document.createElement('span');
    sp.className = 'ph'; sp.contentEditable = 'false'; sp.dataset.t = m[0];
    sp.textContent = m[0].toLowerCase().replace(/ /g, '');
    body.append(sp);
    i = m.index + m[0].length;
  }
  if (i < text.length) body.append(text.slice(i));
  if (off !== null) placeCaret(off);
  wc();
};
let composing = false;
body.addEventListener('compositionstart', () => { composing = true; });
body.addEventListener('compositionend', () => { composing = false; render(); });
body.addEventListener('input', e => { if (!composing && !e.isComposing) render(); });
body.addEventListener('keydown', e => {
  if (e.key !== 'Enter' || e.isComposing) return;
  e.preventDefault();
  const sel = getSelection(); if (!sel.isCollapsed) sel.deleteFromDocument();
  const t = serialize(), off = caretAt() ?? t.length;
  const add = off === t.length && !t.endsWith('\n') ? '\n\n' : '\n';   // a trailing break needs a second one to show the empty line
  render(t.slice(0, off) + add.slice(0, 1) + (add.length > 1 ? '​' : '') + t.slice(off));
  placeCaret(off + 1);
});
$$('.phr span').forEach(b => b.addEventListener('click', () => {
  const t = serialize().replace(/​/g, '');
  render(t + (t && !/\s$/.test(t) ? ' ' : '') + b.textContent);
}));
$$('[contenteditable]').forEach(el => {
  el.addEventListener('paste', e => {
    e.preventDefault();
    document.execCommand('insertText', false, e.clipboardData.getData('text/plain'));
  });
  el.addEventListener('input', wc);
});
const bodyText = () => serialize().replace(/​/g, '').trim();

// Share: the message travels inside the link (#m=…), no server needed
const toast = msg => { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2200); };
const enc = s => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
// The reply is saved to the Drafts board and shared as a short link; offline it falls back to a link that carries the text.
let saved = { text: '', url: '' };
const sendLink = async url => {
  if (navigator.share) {
    try { await navigator.share({ title: 'Re: Dress Code Revision', url }); return; }
    catch (err) {
      if (err.name === 'AbortError') return;
      // Safari allows the share sheet only straight after a tap; the save took too long
      if (err.name === 'NotAllowedError') { toast('Saved. Tap Share once more to send it.'); return; }
    }
  }
  try { await navigator.clipboard.writeText(url); toast('Link copied. Paste it anywhere.'); }
  catch { prompt('Copy this link:', url); }
};
$('#share').addEventListener('click', async () => {
  const text = bodyText().slice(0, 1200);
  if (!text) { toast('Type a message first.'); body.focus(); return; }
  if (saved.text === text) return sendLink(saved.url);
  const btn = $('#share'); btn.disabled = true;
  let url;
  try { const row = await TuesDB.post(text); url = new URL('drafts.html', location.href).href + '?id=' + row.id; }
  catch { url = new URL('drafts.html', location.href).href + '#m=' + enc(text); }
  btn.disabled = false;
  saved = { text, url };
  sendLink(url);
});
// links made before the reply page existed
if (/^#m=/.test(location.hash)) location.replace('drafts.html' + location.hash);

// Lock screen: types itself, scrolls by itself, opens when the slogan is typed back
const lockEl = $('#lock'), lockText = $('#lockText'), lockTyped = $('#lockTyped'), lockIn = $('#lockIn');
const LINE = 'Enter “All right, man. Lose the tie.”';
const KEY = 'allrightmanlosethetie';
let locked = false, typer = 0, scroller = 0, y = 0;
const newLine = () => { const p = document.createElement('p'); lockText.append(p); while (lockText.children.length > 24) { y -= lockText.firstChild.offsetHeight; lockText.firstChild.remove(); } return p; };
function lock() {
  locked = true;
  getSelection().removeAllRanges();
  flood.classList.remove('on');
  lockText.textContent = ''; lockTyped.textContent = ''; lockIn.value = ''; y = 0;
  lockText.style.transform = '';
  lockEl.classList.add('on');
  fit(lockText, LINE, 0.92, 220);
  lockIn.focus({ preventScroll: true });
  setTimeout(() => lockIn.focus({ preventScroll: true }), 50);
  let p = newLine(), i = 0;
  typer = setInterval(() => {
    const ch = LINE[i++], r = Math.random();
    if (r < 0.55) p.append(ch);
    else { const s = document.createElement('span'); s.textContent = ch; s.style.fontFeatureSettings = `"ss0${1 + Math.floor((r - 0.55) / 0.15)}" 1`; p.append(s); }
    if (i >= LINE.length) { p = newLine(); i = 0; }
  }, 70);
  // drift downward on its own: keep the newest line in view, a little slower than the typing
  const step = () => {
    const target = Math.max(0, lockText.scrollHeight - innerHeight * 0.62);
    y += Math.min(1.1, Math.max(0, target - y) * 0.02 + 0.25);
    if (y > target) y = target;
    lockText.style.transform = `translateY(${-y}px)`;
    scroller = requestAnimationFrame(step);
  };
  scroller = requestAnimationFrame(step);
}
function unlock() {
  clearInterval(typer); lockIn.blur();
  lockEl.classList.add('blink');
  lockEl.addEventListener('animationend', () => {
    cancelAnimationFrame(scroller);
    lockEl.classList.remove('blink', 'on');
    locked = false;
  }, { once: true });
}
lockIn.addEventListener('input', () => { lockTyped.textContent = lockIn.value.slice(-40); });
lockIn.addEventListener('keydown', e => {
  if (e.key !== 'Enter') return;
  e.preventDefault();
  if (lockIn.value.toLowerCase().replace(/[^a-z]/g, '').endsWith(KEY)) unlock();
  else { lockIn.value = ''; lockTyped.textContent = ''; }
});
lockEl.addEventListener('pointerdown', e => { e.preventDefault(); lockIn.focus({ preventScroll: true }); });
['wheel', 'touchmove'].forEach(t => lockEl.addEventListener(t, e => e.preventDefault(), { passive: false }));
document.addEventListener('keydown', e => {
  if (!locked) return;
  if (document.activeElement !== lockIn) lockIn.focus({ preventScroll: true });
  if (['PageUp', 'PageDown', 'Home', 'End', 'ArrowUp', 'ArrowDown', ' '].includes(e.key) && e.target !== lockIn) e.preventDefault();
}, true);
}
