/* ---------- Race condition：自己安排交錯 ---------- */
const adds = [3, 5], stepName = ['讀', '加', '寫'];
let order = [];
function race() {
  let sum = 0; const reg = ['空', '空'], pc = [0, 0], rows = [];
  for (const t of order) {
    const s = pc[t]++;
    if (s === 0) reg[t] = sum; else if (s === 1) reg[t] += adds[t]; else sum = reg[t];
    rows.push([rows.length + 1, ...[0, 1].map(k => k === t ? `<b>${stepName[s]}</b>${s === 0 ? `，拿到 ${reg[t]}` : s === 1 ? `，算出 ${reg[t]}` : `，寫回 ${reg[t]}`}` : ''), reg[0], reg[1], sum]);
  }
  $('ra-view').innerHTML = table(['步驟', 'T0（加 3）', 'T1（加 5）', 'T0 暫存器', 'T1 暫存器', '記憶體 sum'], rows.length ? rows : [['', '', '', '空', '空', 0]]);
  for (const t of [0, 1]) { $('ra-' + t).disabled = pc[t] > 2; $('ra-' + t).textContent = `T${t} ` + (pc[t] > 2 ? '已完成' : '走一步：' + stepName[pc[t]]); }
  $('ra-back').disabled = !order.length;
  $('ra-msg').textContent = order.length < 6 ? `已執行 ${order.length} / 6 步，目前 sum = ${sum}。`
    : sum === 8 ? '結果是 8，正確。一個 thread 的寫入早於另一個的讀取。'
    : `結果是 ${sum}，不是 8。T${sum === 3 ? 1 : 0} 的更新被蓋掉了，因為兩邊都從 0 開始算。`;
}
for (const t of [0, 1]) $('ra-' + t).addEventListener('click', () => { if (order.filter(k => k === t).length < 3) order.push(t); race(); });
$('ra-back').addEventListener('click', () => { order.pop(); race(); });
$('ra-reset').addEventListener('click', () => { order = []; race(); });
for (const [id, o] of [['ra-s', '000111'], ['ra-l', '010101'], ['ra-m', '010110']])
  $(id).addEventListener('click', () => { order = [...o].map(Number); race(); });
keep('race', () => order, v => { order = v; race(); });
order = [0, 1, 0]; race();

/* ---------- Mandelbrot：圖片與每列工作量 ---------- */
const MAX = 200, S = 240;
function iters(cx, cy, max) { let a = 0, b = 0, n = 0; while (a * a + b * b <= 4 && n < max) { [a, b] = [a * a - b * b + cx, 2 * a * b + cy]; n++; } return n; }
const rowCost = (rows, cols, max) => Array.from({ length: rows }, (_, i) => { let s = 0; for (let j = 0; j < cols; j++) s += iters(-2 + 3 * j / cols, -1.5 + 3 * (i + .5) / rows, max); return s; });
let mbRows = null;
function drawSet() {
  const g = $('mb').getContext('2d'), im = g.createImageData(S, S);
  mbRows = Array(S).fill(0);
  for (let i = 0; i < S; i++) for (let j = 0; j < S; j++) {
    const n = iters(-2 + 3 * j / S, -1.5 + 3 * (i + .5) / S, MAX), k = 4 * (i * S + j), v = n === MAX ? 20 : 250 - Math.min(170, n * 9);
    mbRows[i] += n; im.data.set([v, v, Math.min(255, v + 8), 255], k);
  }
  g.putImageData(im, 0, 0);
}
function mandelRows() {
  const svg = $('mb-r'), W = svg.clientWidth;
  if (!W) return;
  if (!mbRows) drawSet();
  svg.style.height = $('mb').clientHeight + 'px';
  const H = $('mb').clientHeight, max = Math.max(...mbRows), h = H / S;
  const part = [0, 1, 2, 3].map(t => mbRows.slice(t * S / 4, (t + 1) * S / 4).reduce((a, b) => a + b, 0)), all = part.reduce((a, b) => a + b, 0);
  svg.innerHTML = mbRows.map((v, i) => `<rect x="0" y="${(i * h).toFixed(1)}" width="${(v / max * (W - 90)).toFixed(1)}" height="${(h + .3).toFixed(1)}" fill="${T(Math.floor(i / (S / 4)))}"/>`).join('')
    + part.map((v, t) => txt(W - 2, (t + .5) * H / 4 + 5, `T${t}：${(100 * v / all).toFixed(0)}%`, 'end', 'strong')).join('');
}
redraw.push(mandelRows);

/* ---------- 排程模擬器 ---------- */
const NI = 48, TOTAL = 480;
const norm = a => { const s = a.reduce((x, y) => x + y, 0); return a.map(v => v * TOTAL / s); };
const loads = { flat: norm(Array(NI).fill(1)), tri: norm(Array.from({ length: NI }, (_, i) => i + 1)), mandel: norm(rowCost(NI, 96, 300)) };
function simulate(kind, chunk, p, w, cost) {
  const t = Array(p).fill(0), seg = Array.from({ length: p }, () => []), own = Array(NI);
  const run = (k, a, b, h) => {
    const len = w.slice(a, b).reduce((x, y) => x + y, 0);
    seg[k].push([h, len, a, b]); t[k] += h + len; for (let i = a; i < b; i++) own[i] = k;
  };
  if (kind === 'static') {
    if (!chunk) { const q = Math.floor(NI / p), r = NI % p; for (let k = 0, a = 0; k < p; k++) { const b = a + q + (k < r ? 1 : 0); run(k, a, b, 0); a = b; } }
    else for (let a = 0, k = 0; a < NI; a += chunk, k++) run(k % p, a, Math.min(NI, a + chunk), 0);
  } else for (let a = 0; a < NI;) {
    const k = t.indexOf(Math.min(...t)), min = Math.max(1, chunk), c = kind === 'dynamic' ? min : Math.max(min, Math.ceil((NI - a) / p));
    const b = Math.min(NI, a + c); run(k, a, b, cost); a = b;
  }
  return { t, seg, own, span: Math.max(...t) };
}
function sched() {
  const kind = $('sd-k').value, w = loads[$('sd-w').value], c = +$('sd-c').value, p = +$('sd-p').value, h = +$('sd-h').value;
  $('sd-co').textContent = c || '未指定'; $('sd-po').textContent = p; $('sd-ho').textContent = h + ' 單位';
  const r = simulate(kind, c, p, w, h), idle = r.t.reduce((s, v) => s + r.span - v, 0);
  $('sd-lanes').innerHTML = r.t.map((v, k) => `<div class="lane"><span>T${k}</span><div>${r.seg[k].map(([o, l, a, b]) => (o ? `<i class="cx" style="width:${100 * o / r.span}%;border:0"></i>` : '') + `<i class="c${k % 4}" style="width:${100 * l / r.span}%" title="第 ${a} 到 ${b - 1} 圈">${100 * l / r.span > 9 ? (b - a > 1 ? `${a}–${b - 1}` : a) : ''}</i>`).join('')}${r.span - v > .01 ? `<i class="cw" style="width:${100 * (r.span - v) / r.span}%">${(r.span - v) / r.span > .12 ? '閒置' : ''}</i>` : ''}</div></div>`).join('');
  const pct = v => (100 * v).toFixed(1) + '%';
  $('sd-stat').innerHTML = [['總時間', r.span.toFixed(0)], ['Speedup', (TOTAL / r.span).toFixed(2)], ['Efficiency', pct(TOTAL / r.span / p)], ['閒置時間合計', idle.toFixed(0)], ['領取次數', kind === 'static' ? '0' : r.seg.flat().length]].map(([a, b]) => `<div>${a}<b>${b}</b></div>`).join('');
  const alt = [['static', 'static', 0], ['static,1', 'static', 1], ['dynamic,1', 'dynamic', 1], ['dynamic,4', 'dynamic', 4], ['guided,1', 'guided', 1]].map(([n, k, q]) => [n, simulate(k, q, p, w, h).span]);
  const top = Math.max(...alt.map(a => a[1]));
  $('sd-cmp').innerHTML = alt.map(([n, v]) => `<div><code>${n}</code><i class="c0" style="width:${100 * v / top}%;min-width:3em">${v.toFixed(0)}</i></div>`).join('');
  const svg = $('sd-bars'), W = svg.clientWidth, H = 120;
  if (!W) return;
  const bw = W / NI, m = Math.max(...w);
  svg.innerHTML = w.map((v, i) => `<rect x="${(i * bw + 1).toFixed(1)}" y="${(H - 20 - v / m * (H - 26)).toFixed(1)}" width="${(bw - 2).toFixed(1)}" height="${(v / m * (H - 26) + 1).toFixed(1)}" fill="${T(r.own[i])}"><title>第 ${i} 圈，T${r.own[i]}，${v.toFixed(1)} 單位</title></rect>` + (bw > 13 ? `<text x="${((i + .5) * bw).toFixed(1)}" y="${H - 4}" text-anchor="middle">${r.own[i]}</text>` : '')).join('')
    + (bw > 13 ? '' : txt(0, H - 4, '第 0 圈', 'start') + txt(W, H - 4, '第 47 圈', 'end'));
}
onInput(['sd-k', 'sd-w', 'sd-c', 'sd-p', 'sd-h'], sched);
const sdIds = ['sd-k', 'sd-w', 'sd-c', 'sd-p', 'sd-h'];
keep('sched', () => sdIds.map(i => $(i).value), v => { sdIds.forEach((i, k) => { $(i).value = v[k]; }); sched(); });
redraw.push(sched);
sched();

/* ---------- Gauss–Seidel wavefront ---------- */
let d = 3, pick = null, timer = null;
function wave() {
  const n = +$('wv-n').value, p = +$('wv-p').value, last = 2 * n;       // 反對角線 i + j = 2 … 2n
  d = Math.min(d, last + 1);
  $('wv-no').textContent = `${n} × ${n}`; $('wv-po').textContent = p;
  let html = `<div class="grid2" style="grid-template-columns:repeat(${n},minmax(0,44px))">`;
  for (let i = 1; i <= n; i++) for (let j = 1; j <= n; j++) {
    const s = i + j, dep = pick && ((i === pick[0] - 1 && j === pick[1]) || (i === pick[0] && j === pick[1] - 1)), me = pick && i === pick[0] && j === pick[1];
    html += `<i data-i="${i}" data-j="${j}" class="${s < d ? 'c0' : s === d ? 'cx' : 'cn'}" style="${me ? 'outline:3px solid var(--t1);outline-offset:-3px' : dep ? 'outline:3px dashed var(--t1);outline-offset:-3px' : ''}">${s - 1}</i>`;
  }
  $('wv-grid').innerHTML = html + '</div>';
  const len = k => Math.min(k - 1, 2 * n + 1 - k), k = d <= last ? len(d) : 0;
  let msg = d <= last ? `第 ${d - 1} 步：${k} 格可以同時計算，${p} 個 thread 需要 ${Math.ceil(k / p)} 個單位時間。` : '全部完成。';
  if (pick) msg += ` 選到的格子 (${pick}) ` + (pick[0] === 1 && pick[1] === 1 ? '只依賴邊界，第一步就能算。' : `在第 ${pick[0] + pick[1] - 1} 步計算，虛線框是它必須等的格子。`);
  $('wv-msg').textContent = msg;
  let time = 0;
  for (let q = 2; q <= last; q++) time += Math.ceil(len(q) / p);
  $('wv-stat').innerHTML = [['序列時間', n * n], ['wavefront 時間', time], ['Speedup', (n * n / time).toFixed(2)], ['thread 無限多的上限', (n * n / (2 * n - 1)).toFixed(2)]].map(([a, b]) => `<div>${a}<b>${b}</b></div>`).join('');
  $('wv-prev').disabled = d <= 2; $('wv-next').disabled = d > last;
}
const stop = () => { clearInterval(timer); timer = null; $('wv-play').textContent = '播放'; };
$('wv-next').addEventListener('click', () => { stop(); d++; wave(); });
$('wv-prev').addEventListener('click', () => { stop(); d--; wave(); });
$('wv-reset').addEventListener('click', () => { stop(); d = 2; pick = null; wave(); });
$('wv-play').addEventListener('click', () => {
  if (timer) return stop();
  if (d > 2 * +$('wv-n').value) d = 2;
  $('wv-play').textContent = '暫停';
  timer = setInterval(() => { d++; wave(); if (d > 2 * +$('wv-n').value) stop(); }, 700);
  wave();
});
$('wv-grid').addEventListener('click', e => { const c = e.target.closest('[data-i]'); if (c) { pick = [+c.dataset.i, +c.dataset.j]; wave(); } });
onInput(['wv-n', 'wv-p'], () => { pick = null; wave(); });
keep('wave', () => ({ d, pick, n: $('wv-n').value, p: $('wv-p').value }), v => { $('wv-n').value = v.n; $('wv-p').value = v.p; d = v.d; pick = v.pick; wave(); });
d = 5; wave();
