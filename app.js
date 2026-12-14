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
const days = [['Mon.', 'mon'], ['Tues.', 'tue'], ['Wed.', 'wed'], ['Thurs.', 'thu'], ['Fri.', 'fri']];
$('#days tbody').innerHTML = days.map(([d, f]) =>
  `<tr><td>${d}</td><td><img src="img/${f}.jpg" alt="${d} designated tie" loading="lazy"></td></tr>`).join('');
$$('#days tbody tr').forEach(tr => tr.addEventListener('click', () => {
  if (!getSelection().isCollapsed) return;
  tr.classList.toggle('picked');
}));

// Date
$('#date').textContent = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

// Hidden lines in the blank spaces, set in the mixed ZXX face
$('#blank').textContent = Array(36).fill('All right, man. Lose the tie.').join(' ');
$$('.h').forEach(el => mix(el, el.textContent));
mix($('#flood .fc'), $('#flood .fc').textContent);

// Word count
const page = $('#page');
const wc = () => { $('#wc').textContent = (page.innerText.match(/\S+/g) || []).length; };
wc();

// Swap words: replaced in place while they are inside the selection
const swaps = $$('.swap');
swaps.forEach(w => { w.dataset.from = w.textContent; });
let swapped = new Set();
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
$('#err').addEventListener('click', e => fill(e.clientX + 'px', e.clientY + 'px'));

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
