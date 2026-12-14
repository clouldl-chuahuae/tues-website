{
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

// Wrap text in one span per letter so the four ZXX styles alternate.
const mix = (el, text) => {
  el.classList.add('fc');
  el.textContent = '';
  for (const ch of text) {
    const s = document.createElement('span');
    s.textContent = ch;
    el.append(s);
  }
};

// Tie schedule (Mon.–Fri.)
const days = [
  ['Mon.', 'mon', 'Regimental stripe tie', 'Navy'],
  ['Tues.', 'tue', 'Diagonal jacquard tie', 'Charcoal'],
  ['Wed.', 'wed', 'Micro pattern tie', 'Black'],
  ['Thurs.', 'thu', 'Monogram foulard tie', 'Slate blue'],
  ['Fri.', 'fri', 'Letter print tie', 'Black']];
$('#days tbody').innerHTML = days.map(([d, f, n, c]) =>
  `<tr><td>${d}</td><td>${n}<br><span class="cap">${c}, 100% silk</span></td><td><img src="img/${f}.jpg" data-lg="img/${f}-lg.jpg" alt="${n}" loading="lazy"></td></tr>`).join('');

// Loupe: look closer at the pattern
const loupe = $('#loupe');
const Z = 3.2;
$$('#days img').forEach(img => {
  const big = new Image(); big.src = img.dataset.lg;
  const move = e => {
    const r = img.getBoundingClientRect();
    // object-fit: contain -> find drawn area
    const ar = img.naturalWidth / img.naturalHeight || 1;
    let w = r.width, h = r.height;
    if (ar > 1) h = w / ar; else w = h * ar;
    const ox = r.left + (r.width - w) / 2, oy = r.top + (r.height - h) / 2;
    const x = (e.clientX - ox) / w, y = (e.clientY - oy) / h;
    if (x < 0 || x > 1 || y < 0 || y > 1) { loupe.style.display = 'none'; return; }
    const L = loupe.offsetWidth || 220, bw = w * Z, bh = h * Z;
    loupe.style.display = 'block';
    loupe.style.left = (e.clientX - L / 2) + 'px';
    loupe.style.top = (e.clientY - L / 2) + 'px';
    loupe.style.backgroundImage = `url(${img.dataset.lg})`;
    loupe.style.backgroundSize = `${bw}px ${bh}px`;
    loupe.style.backgroundPosition = `${-(x * bw - L / 2)}px ${-(y * bh - L / 2)}px`;
  };
  img.addEventListener('pointermove', move);
  img.addEventListener('pointerdown', move);
  img.addEventListener('pointerleave', () => { loupe.style.display = 'none'; });
});
$$('#days tbody tr').forEach(tr => tr.addEventListener('click', () => {
  if (!getSelection().isCollapsed) return;
  tr.classList.toggle('picked');
}));

// Date
// Notice and Jack's reply share the previous working day (Mon–Fri only)
const lastWorkday = (() => { const d = new Date(Date.now() - 864e5); while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() - 1); return d; })();
$('#date').textContent = lastWorkday.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

// Sent line of the forwarded reply: yesterday, 6:12 PM
{ const d = lastWorkday; $('#sent').textContent = d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + ', 18:12'; }

// Hidden lines in the blank spaces, set in the mixed ZXX face
$('#blank').textContent = Array(36).fill('All right, man. Lose the tie.').join(' ');
$$('.h').forEach(el => mix(el, el.textContent));
mix($('#flood .fc'), $('#flood .fc').textContent);

// Word count
const page = $('#zw');
const wc = () => { $('#wc').textContent = (page.innerText.match(/\S+/g) || []).length; };
wc();

// Swap words: replaced in place while they are inside the selection
const swaps = $$('.swap');
swaps.forEach(w => { w.dataset.from = w.textContent; });
document.addEventListener('selectionchange', () => {
  const s = getSelection();
  const r = s.rangeCount && !s.isCollapsed ? s.getRangeAt(0) : null;
  swaps.forEach(w => {
    const on = !!r && r.intersectsNode(w);
    if (on === w.classList.contains('sel')) return;
    w.classList.toggle('sel', on);
    if (on) mix(w, w.dataset.to);
    else if (page.classList.contains('fcmode')) mix(w, w.dataset.from);
    else { w.classList.remove('fc'); w.textContent = w.dataset.from; }
  });
});

// Solid pink flood
const flood = $('#flood');
const fill = (x, y) => {
  flood.style.setProperty('--x', x);
  flood.style.setProperty('--y', y);
  flood.classList.add('on');
  getSelection().removeAllRanges();
};
flood.addEventListener('click', () => flood.classList.remove('on'));
document.addEventListener('keydown', e => {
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

// Font switch: Office / Fight Club
const fcOn = root => {
  root.classList.add('fcmode');
  swaps.forEach(w => { if (!w.classList.contains('sel')) mix(w, w.dataset.from); });
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: n => n.parentElement.closest('.fc,[contenteditable],.dot,.swap,script') || !n.data.trim()
      ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
  const nodes = []; while (walk.nextNode()) nodes.push(walk.currentNode);
  nodes.forEach(n => { const w = document.createElement('span'); w.className = 'fcw'; mix(w, n.data); n.replaceWith(w); });
};
const fcOff = root => {
  root.classList.remove('fcmode');
  $$('.fcw').forEach(w => w.replaceWith(document.createTextNode(w.textContent)));
  swaps.forEach(w => { if (!w.classList.contains('sel')) { w.classList.remove('fc'); w.textContent = w.dataset.from; } });
};
$('#font').addEventListener('change', e => { e.target.value === 'fc' ? fcOn(page) : fcOff(page); evenPages(); });

// Copying carries the slogan along
document.addEventListener('copy', e => {
  if (e.target.closest && e.target.closest('[contenteditable]')) return;
  const t = getSelection().toString();
  if (!t) return;
  e.clipboardData.setData('text/plain', t + '\n\nAll right, man. Lose the tie.');
  e.preventDefault();
});

// Every page is as tall as the first one
const evenPages = () => {
  pages.forEach(p => { p.style.minHeight = ''; });
  const h = Math.max(...pages.map(p => p.offsetHeight));
  pages.forEach(p => { p.style.minHeight = h + 'px'; });
};

// Page indicator follows scrolling
const main = $('#main'), pages = $$('.page');
pages.forEach(p => ['tl', 'tr', 'bl', 'br'].forEach(c => { const m = document.createElement('i'); m.className = 'crop ' + c; m.setAttribute('aria-hidden', 'true'); p.append(m); }));
evenPages();
window.addEventListener('resize', evenPages);
document.fonts.ready.then(evenPages);
$$('#days img').forEach(i => i.addEventListener('load', evenPages));
main.addEventListener('scroll', () => {
  const mid = main.getBoundingClientRect().top + main.clientHeight / 2;
  let n = 1;
  pages.forEach((p, i) => { if (p.getBoundingClientRect().top < mid) n = i + 1; });
  $('#pg').textContent = n;
});

// Zoom
$('#zoom').addEventListener('input', e => {
  $('#zw').style.zoom = e.target.value / 100;
  $('#zv').textContent = e.target.value + '%';
});

// Section 4: frame only. Phrases insert plain text; typeface reactions come with the Tues. font.
const body = $('#body');
$$('.phr span').forEach(b => b.addEventListener('click', () => {
  const t = body.textContent;
  body.textContent = t + (t && !/\s$/.test(t) ? ' ' : '') + b.textContent;
  wc();
}));
$$('[contenteditable]').forEach(el => {
  el.addEventListener('paste', e => {
    e.preventDefault();
    document.execCommand('insertText', false, e.clipboardData.getData('text/plain'));
  });
  el.addEventListener('input', wc);
});
}
