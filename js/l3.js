/* ---------- MOESI / MESI 狀態模擬 ---------- */
const N = 4;
let st, val, mem, x, log, demo;
const demoOps = [[0, 'r'], [0, 'w'], [1, 'r'], [2, 'r'], [1, 'w'], [0, 'r'], [1, 'e']];
const opName = { r: '讀取', w: '寫入', e: '逐出' };
function init() { st = Array(N).fill('I'); val = Array(N).fill(null); mem = x = 10; log = []; demo = 0; }
function act(c, op) {
  const moesi = $('mo-p').value === 'MOESI';
  const others = [...Array(N).keys()].filter(k => k !== c && st[k] !== 'I');
  const dirty = others.find(k => st[k] === 'M' || st[k] === 'O');
  let note;
  if (op === 'r') {
    if (st[c] !== 'I') note = '命中自己的 cache，狀態不變，沒有任何通訊';
    else if (dirty !== undefined) {
      val[c] = val[dirty]; st[c] = 'S';
      if (moesi) { note = `主記憶體過期，由 Core ${dirty} 直接提供資料` + (st[dirty] === 'M' ? '，它從 M 變 O，仍不寫回' : '，它維持 O'); st[dirty] = 'O'; }
      else { mem = val[dirty]; st[dirty] = 'S'; note = `Core ${dirty} 把新值寫回主記憶體，兩邊都變 S`; }
    } else if (others.length) {
      others.forEach(k => { if (st[k] === 'E') st[k] = 'S'; });
      val[c] = val[others[0]]; st[c] = 'S'; note = '別的 cache 也有這條 line，大家都是 S';
    } else { val[c] = mem; st[c] = 'E'; note = '沒有別人持有，從主記憶體讀入，狀態是 E'; }
  } else if (op === 'w') {
    const was = st[c];
    if (was === 'M') note = '已經是 M，直接寫，不用通知任何人';
    else if (was === 'E') note = '只有自己有，安靜地從 E 變 M，不用通知';
    else note = (was === 'I' ? '先取得最新資料，' : '') + (others.length ? `作廢 Core ${others.join('、')} 的副本，再寫入` : '沒有別人持有，寫入後是 M');
    others.forEach(k => { st[k] = 'I'; val[k] = null; });
    val[c] = ++x; st[c] = 'M';
  } else {
    if (st[c] === 'I') note = '本來就沒有這條 line';
    else if (st[c] === 'M' || st[c] === 'O') { mem = val[c]; note = `${st[c]} 負責寫回，主記憶體更新成 ${mem}`; }
    else note = `${st[c]} 不負責寫回，直接丟掉`;
    st[c] = 'I'; val[c] = null;
  }
  log.push([log.length + 1, `Core ${c} ${opName[op]}`, ...st.map(s => `<span class="st st${s}">${s}</span>`), mem === x ? mem : `${mem}（過期）`, note]);
  show(c);
}
function show(c) {
  $('mo-view').innerHTML = st.map((s, k) => `<div class="${k === c ? 'act' : ''}"><b>Core ${k}</b><br><span class="st st${s}">${s}</span><div>${val[k] === null ? '沒有副本' : 'x = ' + val[k]}</div>${['r', 'w', 'e'].map(o => `<button type="button" data-c="${k}" data-o="${o}">${opName[o]}</button>`).join('')}</div>`).join('');
  $('mo-mem').textContent = `主記憶體 x = ${mem}` + (mem === x ? '，是最新值' : `，已過期，最新值是 ${x}`);
  $('mo-mem').classList.toggle('stale', mem !== x);
  $('mo-msg').textContent = log.length ? log.at(-1)[1] + '：' + log.at(-1).at(-1) + '。' : '所有 cache 都是 I。按任一個核心的按鈕開始。';
  $('mo-log').innerHTML = log.length ? table(['步驟', '操作', 'C0', 'C1', 'C2', 'C3', '主記憶體', '說明'], log) : '';
  $('mo-demo').disabled = demo >= demoOps.length;
}
$('mo-view').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  const { c, o } = b.dataset;
  act(+c, o);
  $('mo-view').querySelector(`[data-c="${c}"][data-o="${o}"]`).focus();
});
$('mo-reset').addEventListener('click', () => { init(); show(); });
$('mo-p').addEventListener('change', () => { init(); show(); });
$('mo-demo').addEventListener('click', () => { if (!demo) { init(); } const [c, o] = demoOps[demo++]; act(c, o); });
keep('moesi', () => ({ st, val, mem, x, log, demo, p: $('mo-p').value }), v => { ({ st, val, mem, x, log, demo } = v); $('mo-p').value = v.p; show(); });
init(); act(0, 'r'); act(0, 'w');
demo = 2; show(0);

/* ---------- False sharing：padding 與 cache line ---------- */
function fs() {
  const pad = +$('fs-p').value, off = +$('fs-o').value, step = 8 + pad;
  $('fs-po').textContent = pad + ' bytes'; $('fs-oo').textContent = off + ' bytes';
  const pos = [0, 1, 2, 3].map(k => off + k * step), end = pos[3] + step, lines = Math.ceil(end / 64);
  let html = '';
  for (let l = 0; l < lines; l++) {
    html += `<div class="fsl" aria-label="cache line ${l}">`;
    for (let b = 0; b < 64; b += 8) {
      const a = l * 64 + b, k = pos.indexOf(a), inside = a >= off && a < end;
      html += k >= 0 ? `<i class="c${k}">T${k}</i>` : `<i class="${inside ? 'cw' : ''}"></i>`;
    }
    html += '</div>';
  }
  $('fs-view').innerHTML = html;
  const by = {};
  pos.forEach((a, k) => (by[Math.floor(a / 64)] ??= []).push('T' + k));
  const bad = Object.values(by).filter(v => v.length > 1);
  $('fs-msg').textContent = (bad.length ? `有 false sharing：${bad.map(v => v.join('、')).join('；')} 在同一條 line。` : '沒有 false sharing，每個 thread 各用一條 line。')
    + ` 四個變數共占 ${4 * step} bytes，其中有用的是 32 bytes。`;
}
onInput(['fs-p', 'fs-o'], fs);
keep('fs', () => [$('fs-p').value, $('fs-o').value], v => { [$('fs-p').value, $('fs-o').value] = v; fs(); });
fs();
