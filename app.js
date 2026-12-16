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
    const r = img.getBoundingClientRect();
    const ar = img.naturalWidth / img.naturalHeight || 1;
    let w = r.width, h = r.height;
    if (ar > w / h) h = w / ar; else w = h * ar;
    const ox = r.left + (r.width - w) / 2, oy = r.top + (r.height - h) / 2;
    const x = (e.clientX - ox) / w, y = (e.clientY - oy) / h;
    if (x < 0 || x > 1 || y < 0 || y > 1) { loupe.style.display = 'none'; return; }
    const L = loupe.offsetWidth || 220;
    const bw = L * 2.4, bh = bw * (big.naturalHeight / big.naturalWidth || 1);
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
      const sw = L * 2.2;
      stainLayer.style.backgroundImage = 'url(img/wed-stain-lg.jpg)';
      stainLayer.style.backgroundSize = `${sw}px ${sw}px`;
      // stain sits a little left of centre in the close-up; drift with the pointer around it
      stainLayer.style.backgroundPosition = `${-(0.38 * sw - L / 2) - (x - sx) * w * 1.2}px ${-(0.45 * sw - L / 2) - (y - sy) * h * 1.2}px`;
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
blank.textContent = Array(36).fill('All right, man. Lose the tie.').join(' ');
$$('.h').forEach(el => mix(el, el.textContent));
mix($('#flood .fc'), $('#flood .fc').textContent);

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
  if (r && !isFC() && !locked && !lockTimer && r.intersectsNode(blank)) lockTimer = setTimeout(() => { lockTimer = 0; if (!isFC()) lock(); }, 2500);
});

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
  fit(flood, 'All right, man. Lose the tie.', 0.8, 110);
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
  document.body.classList.toggle('fctheme', fc);
  page.classList.toggle('fcmode', fc);
  pages.forEach(p => p.classList.toggle('fcmode', fc));
  tieImgs.forEach(i => { i.src = `img/${i.dataset.k}${fc ? '-fc' : ''}.jpg`; });
  evenPages();
});

// Copying carries the slogan along
document.addEventListener('copy', e => {
  if (e.target.closest && e.target.closest('[contenteditable]')) return;
  const t = getSelection().toString();
  if (!t) return;
  e.clipboardData.setData('text/plain', t + '\n\nAll right, man. Lose the tie.');
  e.preventDefault();
});

// Every page is as tall as the first one
const main = $('#main'), pages = $$('.page');
const evenPages = () => {
  pages.forEach(p => { p.style.minHeight = ''; });
  const h = Math.max(...pages.map(p => p.offsetHeight));
  pages.forEach(p => { p.style.minHeight = h + 'px'; });
};
pages.forEach(p => ['tl', 'tr', 'bl', 'br'].forEach(c => { const m = document.createElement('i'); m.className = 'crop ' + c; m.setAttribute('aria-hidden', 'true'); p.append(m); }));
evenPages();
window.addEventListener('resize', evenPages);
document.fonts.ready.then(evenPages);
tieImgs.forEach(i => i.addEventListener('load', evenPages));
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

// Section 4: the reply body is set in the Tues. experience face (word ligatures)
const body = $('#body');
$$('.phr span').forEach(b => b.addEventListener('click', () => {
  const t = body.textContent;
  body.textContent = t + (t && !/\s$/.test(t) ? ' ' : '') + b.textContent;
  glue(); wc(); reshape();
}));
$$('[contenteditable]').forEach(el => {
  el.addEventListener('paste', e => {
    e.preventDefault();
    document.execCommand('insertText', false, e.clipboardData.getData('text/plain'));
  });
  el.addEventListener('input', wc);
});
// Chrome reshapes only the typed run, which leaves the word ligatures unformed; flip an equivalent feature setting to reshape the whole line.
const PHRASES = /\b(as) (you) (know)\b|\b(good) (night)\b|\b(please) (sign) (here)\b|\b(paid) (in) (full)\b|\b(see) (you) (later)\b/gi;
const glue = () => {
  const sel = getSelection(), an = sel.anchorNode, ao = sel.anchorOffset;
  const walk = document.createTreeWalker(body, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const n = walk.currentNode, t = n.data.replace(PHRASES, m => m.replace(/ /g, '\u00a0'));
    if (t !== n.data) { n.data = t; if (n === an) sel.collapse(n, Math.min(ao, t.length)); }
  }
};
let flip = false;
const reshape = () => { flip = !flip; body.style.fontFeatureSettings = flip ? '"liga" 1' : '"liga" 1, "kern" 1'; };
body.addEventListener('input', () => { glue(); requestAnimationFrame(reshape); });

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
  const text = body.innerText.replace(/\u00a0/g, ' ').trim().slice(0, 1200);
  if (!text) { toast('Type a message first.'); body.focus(); return; }
  if (saved.text === text) return sendLink(saved.url);
  const btn = $('#share'); btn.disabled = true;
  let url;
  try { const row = await TuesDB.post(text); url = new URL('share.html', location.href).href + '?id=' + row.id; }
  catch { url = new URL('share.html', location.href).href + '#m=' + enc(text); }
  btn.disabled = false;
  saved = { text, url };
  sendLink(url);
});
// links made before the reply page existed
if (/^#m=/.test(location.hash)) location.replace('share.html' + location.hash);

// Lock screen: types itself, scrolls by itself, opens when the slogan is typed back
const lockEl = $('#lock'), lockText = $('#lockText'), lockTyped = $('#lockTyped'), lockIn = $('#lockIn');
const LINE = 'Enter “All right, man. Lose the tie.”';
const KEY = 'allrightmanlosethetie';
let locked = false, typer = 0, scroller = 0, y = 0, lockTimer = 0;
const newLine = () => { const p = document.createElement('p'); lockText.append(p); while (lockText.children.length > 24) { y -= lockText.firstChild.offsetHeight; lockText.firstChild.remove(); } return p; };
function lock() {
  locked = true;
  getSelection().removeAllRanges();
  flood.classList.remove('on');
  lockText.textContent = ''; lockTyped.textContent = ''; lockIn.value = ''; y = 0;
  lockText.style.transform = '';
  lockEl.classList.add('on');
  fit(lockText, LINE, 0.86, 120);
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
