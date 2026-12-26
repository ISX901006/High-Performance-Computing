/* ---------- 資料切分：block / cyclic / block-cyclic ---------- */
const ways = {
  'Block': (i, n, p) => { const q = Math.floor(n / p), r = n % p; return i < r * (q + 1) ? Math.floor(i / (q + 1)) : r + Math.floor((i - r * (q + 1)) / q); },
  'Cyclic': (i, n, p) => i % p,
  'Block-cyclic': (i, n, p, b) => Math.floor(i / b) % p,
};
function part() {
  const n = +$('dp-n').value, p = +$('dp-p').value, b = +$('dp-b').value, tri = $('dp-w').value === 'tri';
  $('dp-no').textContent = n; $('dp-po').textContent = p; $('dp-bo').textContent = b;
  const work = i => tri ? i + 1 : 1;
  const cls = k => `c${k % 4}${k > 3 ? ' alt4' : ''}`;
  const res = [];
  $('dp-view').innerHTML = Object.entries(ways).map(([name, f]) => {
    const own = [...Array(n).keys()].map(i => f(i, n, p, b)), load = Array(p).fill(0);
    own.forEach((k, i) => { load[k] += work(i); });
    const max = Math.max(...load), sum = load.reduce((a, c) => a + c), cuts = own.filter((k, i) => i && k !== own[i - 1]).length;
    res.push([name, max, (sum / max).toFixed(2), cuts]);
    return `<b>${name}</b><div class="crow" style="grid-template-columns:minmax(0,1fr)"><div>${own.map((k, i) => `<i class="${cls(k)}" title="元素 ${i} 屬於 P${k}">${i}</i>`).join('')}</div></div>
<div class="load">${load.map((w, k) => `<div><span>P${k}</span><i class="${cls(k)}" style="width:${100 * w / max}%"></i><span>${w}</span></div>`).join('')}</div>`;
  }).join('');
  $('dp-table').innerHTML = table(['切法', '最大工作量', 'Speedup 上限', '相鄰但不同主人的位置'], res);
}
onInput(['dp-n', 'dp-p', 'dp-b', 'dp-w'], part);
keep('part', () => ['dp-n', 'dp-p', 'dp-b', 'dp-w'].map(i => $(i).value), v => { ['dp-n', 'dp-p', 'dp-b', 'dp-w'].forEach((id, k) => { $(id).value = v[k]; }); part(); });
part();

/* ---------- 圖切分：點節點換邊 ---------- */
const c22 = Math.cos(Math.PI / 8) / 2, c67 = Math.cos(3 * Math.PI / 8) / 2;
const graphs = {
  six: { base: 1, pos: [[50, 40], [50, 140], [140, 90], [260, 90], [350, 40], [350, 140]], e: [[0, 1], [0, 2], [1, 2], [2, 3], [3, 4], [3, 5], [4, 5]],
    v: [-.465, -.465, -.261, .261, .465, .465], l2: .4384, start: [0, 1, 0, 1, 0, 1] },
  ring: { base: 0, pos: [[50, 40], [150, 40], [250, 40], [350, 40], [50, 140], [150, 140], [250, 140], [350, 140]], e: [[0, 1], [1, 2], [2, 3], [4, 5], [5, 6], [6, 7], [0, 4], [3, 7]],
    v: [-c22, -c67, c67, c22, -c22, -c67, c67, c22], l2: .5858, start: [0, 0, 1, 0, 1, 1, 0, 1] },
  bridge: { base: 0, pos: [[40, 40], [130, 40], [40, 140], [130, 140], [270, 40], [360, 40], [270, 140], [360, 140]], e: [[0, 1], [1, 3], [3, 2], [2, 0], [3, 4], [4, 5], [5, 7], [7, 6], [6, 4]],
    v: [-.432, -.37, -.37, -.199, .199, .37, .37, .432], l2: .2907, start: [0, 1, 0, 1, 0, 1, 0, 1] },
};
let side;
const G = () => graphs[$('gc-g').value];
const cutOf = (g, s) => g.e.filter(([a, b]) => s[a] !== s[b]).length;
function bestCut(g) {
  const n = g.pos.length; let best = Infinity;
  for (let m = 0; m < 1 << n; m++) {
    const s = [...Array(n).keys()].map(k => m >> k & 1);
    if (s.reduce((a, c) => a + c) === n / 2) best = Math.min(best, cutOf(g, s));
  }
  return best;
}
function drawCut(fied, focus) {
  const g = G(), n = g.pos.length, ones = side.reduce((a, c) => a + c), cut = cutOf(g, side), best = bestCut(g);
  $('gc-s').innerHTML = g.e.map(([a, b]) => `<line x1="${g.pos[a][0]}" y1="${g.pos[a][1]}" x2="${g.pos[b][0]}" y2="${g.pos[b][1]}" class="${side[a] !== side[b] ? 'ec' : 'ee'}"/>`).join('')
    + g.pos.map(([x, y], k) => `<g class="gc-n" data-k="${k}" tabindex="0" role="button" aria-label="節點 ${k + g.base}，目前在第 ${side[k] + 1} 組"><circle cx="${x}" cy="${y}" r="24" fill="transparent"/><circle cx="${x}" cy="${y}" r="17" class="g${side[k]}"/><text x="${x}" y="${y + 5}" text-anchor="middle" class="gt">${k + g.base}</text>${fied ? txt(x, y < 90 ? y - 24 : y + 36, g.v[k].toFixed(3)) : ''}</g>`).join('');
  $('gc-stat').innerHTML = `<span><b>${cut}</b>cut edges</span><span><b>${n - ones} : ${ones}</b>兩組節點數</span><span><b>${(Math.max(ones, n - ones) / (n / 2)).toFixed(2)}</b>imbalance（1 最好）</span><span><b>${best}</b>平衡時最小的 cut</span><span><b>${(n * g.l2 / 4).toFixed(2)}</b>理論下界 nλ₂/4</span>`;
  $('gc-msg').textContent = ones === 0 || ones === n ? 'cut 是 0，但所有工作都在同一組，等於沒有平行。所以一定要同時看平衡。'
    : ones * 2 !== n ? '兩組不一樣大，負載不平衡。' : cut === best ? '平衡，而且 cut 已經是最小。' : `平衡，但 cut 還能從 ${cut} 降到 ${best}。`;
  if (focus !== undefined) $('gc-s').querySelector(`[data-k="${focus}"]`).focus();
}
let shown = false;
const flip = t => { const k = +t.dataset.k; side[k] ^= 1; drawCut(shown, k); };
$('gc-s').addEventListener('click', e => { const t = e.target.closest('.gc-n'); if (t) flip(t); });
$('gc-s').addEventListener('keydown', e => { const t = e.target.closest('.gc-n'); if (t && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); flip(t); } });
const reset = () => { side = [...G().start]; shown = false; drawCut(false); };
$('gc-g').addEventListener('change', reset);
$('gc-r').addEventListener('click', reset);
$('gc-f').addEventListener('click', () => { side = G().v.map(x => x >= 0 ? 1 : 0); shown = true; drawCut(true); });
keep('cut', () => [$('gc-g').value, side, shown], v => { $('gc-g').value = v[0]; side = v[1]; shown = v[2]; drawCut(shown); });
reset();

/* ---------- Adaptive quadrature：誤差容忍度決定切得多細 ---------- */
function adapt() {
  const tol = 10 ** +$('ad-t').value, f = Math.sqrt, leaves = [];
  $('ad-to').textContent = tol.toExponential(0);
  (function go(a, b, t) {
    const m = (a + b) / 2, big = (f(a) + f(b)) * (b - a) / 2, sml = (f(a) + f(m)) * (m - a) / 2 + (f(m) + f(b)) * (b - m) / 2;
    if (Math.abs(sml - big) < t) leaves.push([a, m], [m, b]); else { go(a, m, t / 2); go(m, b, t / 2); }
  })(0, 1, tol);
  const X = x => 30 + x * 410, Y = y => 190 - y * 165, who = x => Math.min(3, Math.floor(x * 4));
  $('ad-s').innerHTML = leaves.map(([a, b]) => `<polygon points="${X(a)},${Y(0)} ${X(a)},${Y(f(a))} ${X(b)},${Y(f(b))} ${X(b)},${Y(0)}" class="g${who((a + b) / 2)}" style="stroke-width:1"/>`).join('')
    + line(30, 190, 440, 190, 'var(--ink)') + txt(30, 210, '0') + txt(440, 210, '1') + txt(250, 210, 'f(x) = √x');
  const load = [0, 0, 0, 0];
  leaves.forEach(([a, b]) => { load[who((a + b) / 2)]++; });
  const max = Math.max(...load), sum = leaves.length;
  $('ad-load').innerHTML = load.map((w, k) => `<div><span>P${k}</span><i class="c${k}" style="width:${100 * w / max}%"></i><span>${w}</span></div>`).join('');
  const area = leaves.reduce((s, [a, b]) => s + (f(a) + f(b)) * (b - a) / 2, 0);
  $('ad-msg').textContent = `共 ${sum} 個梯形，誤差 ${Math.abs(area - 2 / 3).toExponential(1)}。把 [0,1] 平分給四個處理器，P0 分到 ${load[0]} 個，speedup 最多 ${(sum / max).toFixed(2)}。`;
}
onInput(['ad-t'], adapt);
keep('adapt', () => $('ad-t').value, v => { $('ad-t').value = v; adapt(); });
adapt();
