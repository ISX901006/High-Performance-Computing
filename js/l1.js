/* ---------- Amdahl / Gustafson ---------- */
const NMAX = 64;
const amdahl = (a, n) => 1 / (a + (1 - a) / n);
const gustafson = (a, n) => a + n * (1 - a);
let hover = null;
function scaling() {
  const a = +$('sc-a').value, n = +$('sc-n').value;
  $('sc-ao').textContent = a.toFixed(3);
  $('sc-no').textContent = n;
  const A = amdahl(a, n), G = gustafson(a, n);
  $('sc-as').textContent = A.toFixed(2);
  $('sc-gs').textContent = G.toFixed(2);
  $('sc-ae').textContent = (100 * A / n).toFixed(1) + '%';
  $('sc-ge').textContent = (100 * G / n).toFixed(1) + '%';
  $('sc-al').textContent = a ? (1 / a).toFixed(2) : '沒有上限';
  const charts = [
    ['sc-s', 64, [0, 16, 32, 48, 64], v => v, amdahl, gustafson, m => m, v => v.toFixed(2)],
    ['sc-e', 1, [0, .25, .5, .75, 1], v => v * 100 + '%', (a, m) => amdahl(a, m) / m, (a, m) => gustafson(a, m) / m, () => 1, v => (100 * v).toFixed(1) + '%'],
  ];
  for (const [id, ymax, ticks, fmt, fa, fg, ideal, show] of charts) {
    const svg = $(id), W = svg.clientWidth, H = svg.clientHeight;
    if (!W) continue;
    const L = 44, R = 12, T = 12, B = 44;
    const X = m => L + (m - 1) / (NMAX - 1) * (W - L - R), Y = v => H - B - v / ymax * (H - T - B);
    const curve = f => Array.from({ length: NMAX }, (_, i) => [X(i + 1), Y(f(i + 1))]);
    let s = ticks.map(t => line(L, Y(t), W - R, Y(t), 'var(--rule)') + txt(L - 8, Y(t) + 4, fmt(t), 'end')).join('');
    s += [1, 16, 32, 48, 64].map(t => txt(X(t), H - B + 20, t)).join('') + txt((L + W - R) / 2, H - 4, '處理器數 N');
    s += poly(curve(ideal), 'var(--mute)', '4 5') + poly(curve(m => fg(a, m)), 'var(--orange)') + poly(curve(m => fa(a, m)), 'var(--blue)');
    s += line(X(n), T, X(n), H - B, 'var(--ink)', 1, '2 3') + dot(X(n), Y(fg(a, n)), 'var(--orange)') + dot(X(n), Y(fa(a, n)), 'var(--blue)');
    if (hover) {
      const h = hover, x = X(h), left = x > W / 2, bx = left ? x - 158 : x + 10, by = id === 'sc-s' ? T : H - B - 78;
      s += line(x, T, x, H - B, 'var(--mute)');
      s += `<rect x="${bx}" y="${by}" width="148" height="72" rx="6" fill="var(--bg)" stroke="var(--rule)"/>`;
      s += txt(bx + 10, by + 20, 'N = ' + h, 'start', 'strong') + txt(bx + 10, by + 41, 'Amdahl ' + show(fa(a, h)), 'start') + txt(bx + 10, by + 61, 'Gustafson ' + show(fg(a, h)), 'start');
    }
    svg.innerHTML = s;
  }
}
for (const id of ['sc-a', 'sc-n']) $(id).addEventListener('input', scaling);
for (const id of ['sc-s', 'sc-e']) {
  const at = e => {
    const r = $(id).getBoundingClientRect();
    return Math.max(1, Math.min(NMAX, Math.round(1 + (e.clientX - r.left - 44) / (r.width - 56) * (NMAX - 1))));
  };
  $(id).addEventListener('pointermove', e => { hover = at(e); scaling(); });
  $(id).addEventListener('pointerleave', () => { hover = null; scaling(); });
  $(id).addEventListener('click', e => { $('sc-n').value = at(e); scaling(); });
}

/* ---------- Roofline（滑桿存的是 log 值：peak 與 bandwidth 用 log10，intensity 用 log2） ---------- */
const machines = [[7987.2, 614.4], [31040, 3360]];
const works = [1 / 12, 5, 50];
const flops = g => g >= 1000 ? (g / 1000).toFixed(2) + ' TFLOPS' : g.toFixed(g < 10 ? 2 : 1) + ' GFLOPS';
const bytes = b => b >= 1000 ? (b / 1000).toFixed(2) + ' TB/s' : b.toFixed(1) + ' GB/s';
const near = (a, b) => Math.abs(a / b - 1) < 0.012;
const exact = { p: 7987.2, b: 614.4, i: 5 };
function roof() {
  const { p: P, b: B, i: I } = exact, bal = P / B, perf = Math.min(P, B * I), mem = I < bal;
  $('rf-po').textContent = flops(P);
  $('rf-bo').textContent = bytes(B);
  $('rf-io').textContent = I.toFixed(I < 1 ? 3 : 2) + ' flops/byte';
  machines.forEach(([p, b], k) => $('rf-m' + k).setAttribute('aria-pressed', near(P, p) && near(B, b)));
  works.forEach((w, k) => $('rf-w' + k).setAttribute('aria-pressed', near(I, w)));
  $('rf-v').textContent = `平衡點 ${bal.toFixed(2)} flops/byte。上限 ${flops(perf)}，是峰值的 ${(100 * perf / P).toFixed(1)}%。` +
    (near(I, bal) ? '程式剛好落在平衡點，兩邊同時是瓶頸。'
      : mem ? '目前受記憶體頻寬限制（memory-bound），應減少搬資料或提高頻寬。'
      : '目前受運算能力限制（compute-bound），向量化或加核心才有幫助。');
  const svg = $('rf-s'), W = svg.clientWidth, H = svg.clientHeight;
  if (!W) return;
  const L = 66, R = 14, T = 26, Bm = 46, x0 = -6, x1 = 8, y0 = -1, y1 = 5;
  const X = i => L + (Math.log2(i) - x0) / (x1 - x0) * (W - L - R);
  const Y = g => H - Bm - (Math.log10(g) - y0) / (y1 - y0) * (H - T - Bm);
  let s = '';
  for (let k = y0; k <= y1; k++) {
    const g = 10 ** k;
    s += line(L, Y(g), W - R, Y(g), 'var(--rule)') + txt(L - 8, Y(g) + 4, g >= 1000 ? g / 1000 + ' T' : g + ' G', 'end');
  }
  for (let k = x0; k <= x1; k += 2) s += txt(X(2 ** k), H - Bm + 20, k < 0 ? '1/' + 2 ** -k : 2 ** k);
  s += txt((L + W - R) / 2, H - 4, 'Arithmetic intensity（flops/byte）') + txt(4, 12, 'Attainable FLOPS', 'start');
  const lo = 2 ** x0, hi = 2 ** x1, xb = Math.min(Math.max(bal, lo), hi), f = i => Math.min(P, B * i);
  s += `<polygon points="${X(lo)},${H - Bm} ${X(lo)},${Y(f(lo))} ${X(xb)},${Y(f(xb))} ${X(hi)},${Y(f(hi))} ${X(hi)},${H - Bm}" fill="var(--tint)" opacity=".6"/>`;
  s += poly([[X(lo), Y(f(lo))], [X(xb), Y(f(xb))]], 'var(--blue)') + poly([[X(xb), Y(f(xb))], [X(hi), Y(f(hi))]], 'var(--orange)');
  if (bal > lo && bal < hi) {
    const right = X(bal) < W * .62;
    s += line(X(bal), Y(P), X(bal), H - Bm, 'var(--mute)', 1, '4 4') + txt(X(bal) + (right ? 7 : -7), H - Bm - 10, '平衡點 ' + bal.toFixed(2), right ? 'start' : 'end');
  }
  s += line(X(I), Y(perf), X(I), H - Bm, 'var(--ink)', 1, '2 3') + dot(X(I), Y(perf), 'var(--ink)');
  const end = X(I) > W * .7;           // 標籤放在屋頂線下方，避免壓到斜線
  s += txt(X(I) + (end ? -10 : 12), Y(perf) + (end && mem ? 60 : 26), flops(perf), end ? 'end' : 'start', 'strong');
  s += txt(W - R, Y(P) - 9, '運算上限', 'end') ;
  s += txt(L + 6, Math.max(T + 8, Y(f(lo)) - (W < 480 ? 66 : 34)), '頻寬上限', 'start');
  svg.innerHTML = s;
}
const sync = () => {
  $('rf-p').value = Math.log10(exact.p); $('rf-b').value = Math.log10(exact.b); $('rf-i').value = Math.log2(exact.i);
  roof();
};
$('rf-p').addEventListener('input', e => { exact.p = 10 ** e.target.value; roof(); });
$('rf-b').addEventListener('input', e => { exact.b = 10 ** e.target.value; roof(); });
$('rf-i').addEventListener('input', e => { exact.i = 2 ** e.target.value; roof(); });
machines.forEach(([p, b], k) => $('rf-m' + k).addEventListener('click', () => { exact.p = p; exact.b = b; sync(); }));
works.forEach((w, k) => $('rf-w' + k).addEventListener('click', () => { exact.i = w; sync(); }));

keep('scaling', () => [$('sc-a').value, $('sc-n').value], ([a, n]) => { $('sc-a').value = a; $('sc-n').value = n; scaling(); });
keep('roof', () => ({ ...exact }), v => { Object.assign(exact, v); sync(); });
redraw.push(scaling, roof);
sync();
