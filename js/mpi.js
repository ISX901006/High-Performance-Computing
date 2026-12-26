/* ---------- 網路拓撲：點兩個節點，走最短路徑 ---------- */
const nets = {
  line: () => ({ host: [...Array(8).keys()], pos: [...Array(8).keys()].map(i => [30 + i * 57, 110]), e: [...Array(7).keys()].map(i => [i, i + 1]) }),
  ring: () => ({ host: [...Array(16).keys()], pos: [...Array(16).keys()].map(i => { const a = i * Math.PI / 8 - Math.PI / 2; return [230 + 105 * Math.cos(a), 125 + 100 * Math.sin(a)]; }), e: [...Array(16).keys()].map(i => [i, (i + 1) % 16]) }),
  mesh: () => grid(false), torus: () => grid(true),
  fat: () => {
    const pos = [], e = [];
    for (let i = 0; i < 16; i++) pos.push([20 + i * 28, 232]);                          // 0-15 主機
    for (let i = 0; i < 8; i++) pos.push([34 + i * 56, 170]);                           // 16-23 edge
    for (let i = 0; i < 8; i++) pos.push([34 + i * 56, 100]);                           // 24-31 aggregation
    for (let i = 0; i < 4; i++) pos.push([90 + i * 93, 30]);                            // 32-35 core
    for (let i = 0; i < 16; i++) e.push([i, 16 + (i >> 1)]);
    for (let q = 0; q < 4; q++) for (let a = 0; a < 2; a++) {
      for (let b = 0; b < 2; b++) e.push([16 + 2 * q + a, 24 + 2 * q + b]);
      for (let c = 0; c < 2; c++) e.push([24 + 2 * q + a, 32 + 2 * a + c]);
    }
    return { host: [...Array(16).keys()], pos, e };
  },
  dragon: () => {
    const pos = [], sw = [], e = [], C = [[110, 65], [350, 65], [350, 195], [110, 195]];
    for (let g = 0; g < 4; g++) for (let i = 0; i < 3; i++) {
      const a = Math.atan2(130 - C[g][1], 230 - C[g][0]) + (i - 1) * 2.1, x = C[g][0] + 34 * Math.cos(a), y = C[g][1] + 34 * Math.sin(a);
      sw.push([x, y]); const out = Math.atan2(y - 130, x - 230); pos.push(i === 1 ? [x + 22 * Math.sign(230 - x), y + 19 * Math.sign(y - 130)] : [x + 27 * Math.cos(out + (i - 1) * .5), y + 27 * Math.sin(out + (i - 1) * .5)]);
    }
    for (let g = 0; g < 4; g++) for (let i = 0; i < 3; i++) {
      e.push([3 * g + i, 12 + 3 * g + i], [12 + 3 * g + i, 12 + 3 * g + (i + 1) % 3]);
      const h = (g + i + 1) % 4; if (g < h) e.push([12 + 3 * g + i, 12 + 3 * h + 2 - i]);
    }
    return { host: [...Array(12).keys()], pos: [...pos, ...sw], e };
  },
};
function grid(wrap) {
  const pos = [], e = [], id = (r, c) => 4 * ((r + 4) % 4) + (c + 4) % 4;
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
    pos.push([110 + c * 80, 35 + r * 60]);
    if (c < 3 || wrap) e.push([id(r, c), id(r, c + 1), c === 3 ? 'h' : '']);
    if (r < 3 || wrap) e.push([id(r, c), id(r + 1, c), r === 3 ? 'v' : '']);
  }
  return { host: [...Array(16).keys()], pos, e };
}
function bfs(net, s) {
  const adj = net.pos.map(() => []); net.e.forEach(([a, b]) => { adj[a].push(b); adj[b].push(a); });
  const d = net.pos.map(() => -1), from = []; d[s] = 0; const q = [s];
  while (q.length) { const u = q.shift(); for (const w of adj[u]) if (d[w] < 0) { d[w] = d[u] + 1; from[w] = u; q.push(w); } }
  return { d, from };
}
let ends = [0, 7], nextEnd = 0;
function topo(focus) {
  const net = nets[$('tp-k').value](), n = net.host.length;
  ends = ends.map(k => Math.min(k, n - 1));
  const { d, from } = bfs(net, ends[0]), path = [ends[1]];
  while (path[0] !== ends[0]) path.unshift(from[path[0]]);
  const on = new Set(path.slice(1).map((v, i) => [path[i], v].sort((a, b) => a - b).join()));
  let max = 0, sum = 0;
  net.host.forEach(a => { const r = bfs(net, a).d; net.host.forEach(b => { max = Math.max(max, r[b]); sum += r[b]; }); });
  const seg = ([a, b, w]) => {
    const [x1, y1] = net.pos[a], [x2, y2] = net.pos[b], hit = on.has([a, b].sort((p, q) => p - q).join());
    const st = `fill="none" stroke="var(${hit ? '--t1' : '--gray'})" stroke-width="${hit ? 4 : 1.6}"`;
    if (w === 'h') return `<path d="M${x1} ${y1}C${x1 + 45} ${y1 - 34} ${x2 - 45} ${y2 - 34} ${x2} ${y2}" ${st}/>`;
    if (w === 'v') return `<path d="M${x1} ${y1}C${x1 + 38} ${y1 + 45} ${x2 + 38} ${y2 - 45} ${x2} ${y2}" ${st}/>`;
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${st}/>`;
  };
  const small = n < net.pos.length, R = $('tp-k').value === 'fat' ? 11 : 13;
  $('tp-s').innerHTML = [...net.e].sort((p, q) => on.has([p[0], p[1]].sort((a, b) => a - b).join()) - on.has([q[0], q[1]].sort((a, b) => a - b).join())).map(seg).join('')
    + net.pos.map(([x, y], k) => k < n
      ? `<g class="gc-n" data-k="${k}" tabindex="0" role="button" aria-label="節點 ${k}"><circle cx="${x}" cy="${y}" r="${R}" class="g${ends.includes(k) ? 1 : 0}"/><text x="${x}" y="${y + 4.5}" text-anchor="middle" class="gt" style="font-size:12px">${k}</text></g>`
      : `<rect x="${x - 9}" y="${y - 7}" width="18" height="14" rx="3" class="gn"/>`).join('');
  $('tp-stat').innerHTML = `<span><b>${d[ends[1]]}</b>節點 ${ends[0]} 到 ${ends[1]} 的 hops</span><span><b>${max}</b>直徑（最遠的 hops）</span><span><b>${(sum / n / (n - 1)).toFixed(2)}</b>平均 hops</span><span><b>${net.e.length}</b>links</span><span><b>${net.pos.length - n}</b>switches</span><span><b>${n}</b>計算節點</span>`;
  if (focus !== undefined) $('tp-s').querySelector(`[data-k="${focus}"]`).focus();
}
const pick = t => { const k = +t.dataset.k; ends[nextEnd] = k; nextEnd ^= 1; topo(k); };
$('tp-s').addEventListener('click', e => { const t = e.target.closest('.gc-n'); if (t) pick(t); });
$('tp-s').addEventListener('keydown', e => { const t = e.target.closest('.gc-n'); if (t && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick(t); } });
$('tp-k').addEventListener('change', () => { ends = [0, { line: 7, ring: 8, mesh: 15, torus: 10, fat: 15, dragon: 7 }[$('tp-k').value]]; nextEnd = 0; topo(); });
keep('topo', () => [$('tp-k').value, ends], v => { $('tp-k').value = v[0]; ends = v[1]; topo(); });
ends = [0, 15]; topo();

/* ---------- Deadlock：順序與訊息大小 ---------- */
const EAGER = 4096;                                                            // 含標頭，所以剛好 4096 bytes 的資料已經超過
function dead() {
  const n = 2 ** +$('dl-n').value, bytes = 4 * n, how = $('dl-k').value, eager = bytes < EAGER;
  $('dl-no').textContent = `${n} 個 int，${bytes} bytes`;
  const L = {
    send: eager ? [['Send：複製到緩衝區就返回', 3, 0], ['Recv', 3, 0], ['', 4, '_']] : [['Send：等對方 Recv', 10, 'w']],
    order: null,
    sendrecv: [['Sendrecv：送收同時進行', 6, 0], ['', 4, '_']],
    isend: [['Irecv', 1, 0], ['Isend', 1, 0], ['先算別的', 3, 'n'], ['Waitall', 2, 0], ['', 3, '_']],
  };
  const A = how === 'order' ? [['Send', 4, 0], ['Recv', 4, 0], ['', 2, '_']] : L[how];
  const B = how === 'order' ? [['Recv', 4, 1], ['Send', 4, 1], ['', 2, '_']] : L[how].map(([t, w, c]) => [t, w, c === 0 ? 1 : c]);
  const row = (n, s) => `<div class="lane"><span>${n}</span><div>${s.map(([t, w, c]) => `<i class="c${c}" style="width:${w * 10}%">${t}</i>`).join('')}</div></div>`;
  $('dl-view').innerHTML = row('P0', A) + row('P1', B) + '<div class="lane axis"><span></span><div>時間往右</div></div>';
  $('dl-msg').textContent = how === 'send'
    ? eager ? '這次能跑完，因為訊息小，MPI 先替你存起來。但程式仍然不安全：換個大小或換個 MPI 就可能卡住。' : '死結（deadlock）。兩邊都在等對方呼叫 Recv，永遠不會往下走。'
    : { order: '安全。一邊先送、一邊先收，每個 Send 都有人在等它。任何大小都成立。', sendrecv: '安全。順序由 MPI 處理，最不容易寫錯。', isend: '安全。呼叫立刻返回，不會互相等；等待期間還能做別的計算。' }[how];
}
$('dl-k').addEventListener('change', dead); onInput(['dl-n'], dead);
keep('dead', () => [$('dl-k').value, $('dl-n').value], v => { [$('dl-k').value, $('dl-n').value] = v; dead(); });
dead();

/* ---------- 集體通訊：呼叫前後每個 process 有什麼 ---------- */
const P4 = [0, 1, 2, 3], L4 = 'ABCD';
const own = k => P4.map(j => [k, `${L4[k]}${j}`]);
const ops = {
  Bcast: [k => k ? [] : [[0, 'A']], () => [[0, 'A']], 'root 的同一份資料，每個人都拿到完整的一份。'],
  Scatter: [k => k ? [] : P4.map(j => [j, `A${j}`]), k => [[k, `A${k}`]], 'root 的資料切成 p 塊，第 i 塊給 rank i。'],
  Gather: [k => [[k, L4[k]]], k => k ? [] : P4.map(j => [j, L4[j]]), '每人交出一塊，root 依 rank 順序排好。Scatter 的反向。'],
  Allgather: [k => [[k, L4[k]]], () => P4.map(j => [j, L4[j]]), 'Gather 之後每個人都有完整結果。'],
  Reduce: [k => [[k, k + 1]], k => k ? [] : [['x', 10]], '合併成一個值，只有 root 拿到。這裡是 1+2+3+4。'],
  Allreduce: [k => [[k, k + 1]], () => [['x', 10]], '合併成一個值，每個人都拿到。'],
  Scan: [k => [[k, k + 1]], k => [['x', [1, 3, 6, 10][k]]], 'rank i 拿到 rank 0 到 i 的累計，包含自己。'],
  Alltoall: [own, k => P4.map(j => [j, `${L4[j]}${k}`]), '每個人給每個人一塊不同的資料，等於把整張表轉置。'],
};
function coll() {
  const name = $('cl-k').value, [a, b, note] = ops[name];
  const side = f => P4.map(k => `<div class="crow"><span>P${k}</span><div>${f(k).map(([c, t]) => `<i class="c${c}">${t}</i>`).join('') || '<i class="cw">無</i>'}</div></div>`).join('');
  $('cl-view').innerHTML = `<div class="bx"><b>呼叫前</b>${side(a)}</div><div class="bx"><b>呼叫後</b>${side(b)}</div>`;
  $('cl-msg').textContent = `MPI_${name}：${note}`;
}
$('cl-k').addEventListener('change', coll);
keep('coll', () => $('cl-k').value, v => { $('cl-k').value = v; coll(); });
coll();

/* ---------- Broadcast：linear 與 binomial tree ---------- */
let bstep = 0;
const LAT = 1, BW = 12500;                                                      // µs、bytes/µs
function bcast() {
  const p = +$('bc-p').value, m = 10 ** +$('bc-m').value, tree = $('bc-k').value === 'tree', rounds = tree ? Math.ceil(Math.log2(p)) : p - 1;
  bstep = Math.min(bstep, rounds);
  const have = tree ? Math.min(p, 2 ** bstep) : 1 + bstep, before = bstep ? (tree ? 2 ** (bstep - 1) : bstep) : 1;
  $('bc-po').textContent = p; $('bc-mo').textContent = m >= 1e6 ? `${+(m / 1e6).toPrecision(2)} MB` : m >= 1e3 ? `${+(m / 1e3).toPrecision(2)} KB` : `${Math.round(m)} B`;
  $('bc-view').innerHTML = [...Array(p).keys()].map(k => `<i class="c${k >= have ? 'n' : bstep && k >= before ? 1 : 0}">${k}</i>`).join('');
  const sent = bstep ? [...Array(have - before).keys()].map(j => `${tree ? j : 0}→${before + j}`) : [];
  $('bc-msg').textContent = bstep ? `第 ${bstep} / ${rounds} 輪：${sent.slice(0, 8).join('、')}${sent.length > 8 ? ' 等' : ''}。${have} 個 process 有資料。` : `還沒開始，只有 P0 有資料。需要 ${rounds} 輪。`;
  $('bc-next').disabled = bstep >= rounds; $('bc-prev').disabled = !bstep;
  const lg = Math.ceil(Math.log2(p)), t = LAT + m / BW, T = [['Linear', (p - 1) * t], ['Binomial tree', lg * t], ['Scatter + allgather', (lg + p - 1) * LAT + 2 * (p - 1) / p * m / BW]];
  const top = Math.max(...T.map(x => x[1])), f = x => x >= 1000 ? (x / 1000).toFixed(2) + ' ms' : x.toFixed(1) + ' µs';
  $('bc-bars').innerHTML = T.map(([n, x]) => `<div><span>${n}</span><i class="c0" style="width:${Math.max(1, 100 * x / top)}%;overflow:visible;padding:0">&nbsp;${f(x)}</i></div>`).join('');
}
$('bc-next').addEventListener('click', () => { bstep++; bcast(); }); $('bc-prev').addEventListener('click', () => { bstep--; bcast(); });
$('bc-k').addEventListener('change', () => { bstep = 0; bcast(); }); onInput(['bc-p', 'bc-m'], bcast);
keep('bcast', () => [$('bc-k').value, $('bc-p').value, $('bc-m').value, bstep], v => { [$('bc-k').value, $('bc-p').value, $('bc-m').value] = v; bstep = v[3]; bcast(); });
bcast();
