/* ---------- 啟動 ---------- */
route();
let width = innerWidth;
addEventListener('resize', () => { if (innerWidth !== width) { width = innerWidth; redraw.forEach(f => f()); } });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => redraw.forEach(f => f()));

const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot && hot.ready) {
  hot.snapshot(() => ({
    ix: Object.fromEntries(Object.entries(kept).map(([k, v]) => [k, v.get()])),
    open: [...document.querySelectorAll('details[open] summary')].map(s => s.textContent),
  }));
  hot.ready(d => {
    if (!d || !d.ix) return;
    for (const [k, v] of Object.entries(d.ix)) if (kept[k]) { try { kept[k].set(v); } catch (e) {} }
    document.querySelectorAll('details').forEach(x => { if (d.open.includes(x.firstElementChild.textContent)) x.open = true; });
  });
}
