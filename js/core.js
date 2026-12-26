const $ = id => document.getElementById(id);
const root = document.documentElement;
root.classList.add('js');

/* ---------- 章節切換：每章是一個 .view，網址 #id 可指到章或章內小節 ---------- */
const views = [...document.querySelectorAll('.view')];
const redraw = [];
let current = null;
function route() {
  let id = '';
  try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) {}
  const target = id && $(id);
  const view = (target && target.closest('.view')) || views[0];
  if (view !== current) {
    current = view;
    views.forEach(v => v.classList.toggle('show', v === view));
    document.querySelectorAll('.tabs a').forEach(a => {
      const on = a.hash === '#' + view.id;
      on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
      if (on && innerWidth < 1140) a.parentNode.scrollLeft = a.offsetLeft - 16;
      const toc = a.nextElementSibling;
      if (toc && toc.classList.contains('toc')) {
        toc.replaceChildren(...(on ? [...view.querySelectorAll('h2[id]')].map(h => {
          const l = document.createElement('a');
          l.href = '#' + h.id;
          l.textContent = h.dataset.t || h.textContent;
          return l;
        }) : []));
      }
    });
    redraw.forEach(f => f());
  }
  if (target && target !== view) target.scrollIntoView(); else scrollTo(0, 0);
}
addEventListener('hashchange', route);

let tick = false;
addEventListener('scroll', () => {
  if (tick) return;
  tick = true;
  requestAnimationFrame(() => {
    tick = false;
    let here = null;
    current.querySelectorAll('h2[id]').forEach(h => { if (h.getBoundingClientRect().top < 140) here = h.id; });
    document.querySelectorAll('.toc a').forEach(a => a.classList.toggle('here', a.hash === '#' + here));
  });
}, { passive: true });

/* ---------- 給各章互動圖用的共用工具 ---------- */
const T = k => `var(--t${k % 4})`;                         // thread / processor 的顏色
const onInput = (ids, f) => ids.forEach(id => $(id).addEventListener('input', f));
const press = (ids, active) => ids.forEach(id => $(id).setAttribute('aria-pressed', id === active));
const table = (head, rows) => `<table><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
/* 頁面更新時要保留的狀態：keep(名稱, 讀取, 還原) */
const kept = {};
const keep = (name, get, set) => { kept[name] = { get, set }; };

/* ---------- 複製程式碼 ---------- */
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-copy]');
  if (!b) return;
  const text = [...b.closest('.code').querySelectorAll('.ln')].map(l => l.textContent.replace(/\n$/, '')).join('\n');
  try { await navigator.clipboard.writeText(text); b.textContent = '已複製'; }
  catch (err) { b.textContent = '無法複製'; }
  setTimeout(() => { b.textContent = '複製'; }, 1500);
});

/* ---------- 繪圖工具 ---------- */
const line = (x1, y1, x2, y2, c, w = 1, dash = '') =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-dasharray="${dash}"/>`;
const txt = (x, y, s, a = 'middle', cls = '') => `<text x="${x}" y="${y}" text-anchor="${a}" class="${cls}">${s}</text>`;
const dot = (x, y, c) => `<circle cx="${x}" cy="${y}" r="5.5" fill="${c}" stroke="var(--bg)" stroke-width="2"/>`;
const poly = (pts, c, dash = '') =>
  `<polyline points="${pts.map(p => p.map(v => v.toFixed(1)).join()).join(' ')}" fill="none" stroke="${c}" stroke-width="2.5" stroke-dasharray="${dash}"/>`;

