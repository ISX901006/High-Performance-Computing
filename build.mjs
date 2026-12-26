// 用法：npm i katex@0.16.22 highlight.js@11.11.1 && node build.mjs
// 加新章節：在 chapters/ 放一個 HTML，互動圖放 js/<id>.js（可省略），然後在下面的 chapters 加一行。
import fs from 'fs';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const katex = require('katex'), hljs = require('highlight.js');
const dir = new URL('.', import.meta.url).pathname;
const read = f => fs.readFileSync(dir + f, 'utf8');

const chapters = [
  { id: 'map', nav: '課程地圖', file: 'map' },
  { id: 'pre', nav: '先備知識', file: 'pre' },
  { id: 'l1', nav: 'L1 平行計算與效能模型', file: 'l1', map: ['L1 為什麼要平行，能快多少', '時脈與功耗碰到瓶頸；用 speedup、Amdahl、Gustafson 和 roofline 估計上限'] },
  { id: 'l2', nav: 'L2 Linux 與開發工具', file: 'l2', map: ['L2 用什麼環境編譯和提交工作', 'GCC、Makefile、shell script、PBS script、ASPIRE 2A'] },
  { id: 'l3', nav: 'L3 共用記憶體', file: 'l3', map: ['L3 多核心共用記憶體時，硬體怎麼運作', 'NUMA、cache coherence、MOESI、false sharing'] },
  { id: 'l4', nav: 'L4 OpenMP', file: 'l4', map: ['L4 用 OpenMP 寫出正確又快的程式', '同步、reduction、變數範圍、排程、task、thread affinity'] },
  { id: 'l5', nav: 'L5 OpenMP 練習 Q1–Q3', file: 'l5', map: ['L5 用三道題檢驗自己', '預測輸出、判斷對錯與效率、比較排程，各附兩題變化'] },
  { id: 'l6', nav: 'L6 資料切分', file: 'l6', map: ['L6 資料怎麼切，負載才平均、通訊才少', 'block-cyclic、graph partitioning、spectral、multilevel'] },
  { id: 'mpi', nav: 'L5 網路與 MPI', file: 'mpi', map: ['L5 網路與 MPI：資料怎麼跨機器送過去', 'latency 與 bandwidth、拓撲、點對點與集體通訊、deadlock'] },
  { id: 'next', nav: 'CUDA、Multi-GPU', map: ['之後 GPU', 'CUDA、Multi-GPU'] },
  { id: 'sheet', nav: '考前速查', file: 'sheet' },
];

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const unesc = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
let nMath = 0; const errors = [];

function code(attrs) {
  const at = Object.fromEntries([...attrs.matchAll(/(\w+)="([^"]*)"/g)].map(m => [m[1], m[2]]));
  const lang = { py: 'python', c: 'c', h: 'c', sh: 'bash', pbs: 'bash' }[at.src.split('.').pop()] || 'makefile';
  const html = hljs.highlight(read('code/' + at.src).trimEnd(), { language: lang }).value;
  const marks = (at.mark || '').split(',');
  let open = [];                       // 跨行的 span 要在每行結尾關掉、下一行重開
  const lines = html.split('\n').map((l, i) => {
    const pre = open.join('');
    for (const t of l.match(/<span[^>]*>|<\/span>/g) || []) t[1] === '/' ? open.pop() : open.push(t);
    return `<span class="ln${marks.includes(String(i + 1)) ? ' mk' : ''}">${pre}${l || ' '}${'</span>'.repeat(open.length)}\n</span>`;
  }).join('');
  return `<div class="code"><header><span>${at.title}</span><button type="button" data-copy>複製</button></header><pre tabindex="0"><code>${lines}</code></pre></div>`;
}
/* ---- 圖解小語法：讓新章節不用手寫 HTML 就能畫圖 ----
   <flow cap="說明">   每行「標題 :: 說明」；以 > 開頭的行是箭頭上的字
   <lanes cap="說明">  每行「T0 | 0:3:文字 w:2:等待」；格式是 顏色:長度:文字
   <cells cap="說明">  每行「標籤 | 0:a 1:b」；格式是 顏色:文字
                       加 axis="文字" 可改掉「時間往右」，axis="" 則不顯示
   <graph w="460" h="150" r="15" cap="說明">  節點「id | x y | 顏色 | 標籤」；邊「a-b」；「a-b x」是被切斷的邊；
                       「text | x y | 文字」是圖上的說明字；標籤省略時用 id
   <terms>              每行「名詞（English） | 白話解釋，附例子」；會自動收進速查頁的名詞表（<!--TERMS-->）
   顏色：0-3 = thread 色，n = 灰，w = 等待（斜線），x = 強調，_ = 空白。文字裡的 ~ 會變成空格。
   {{M}} {{O}} {{E}} {{S}} {{I}} 會變成 cache 狀態標籤。 */
const sp = s => (s || '').replace(/~/g, ' ');
const segs = s => s.trim().split(/\s+/).filter(Boolean);
const rows = t => t.trim().split('\n').map(l => l.trim()).filter(Boolean);
const cap = a => { const m = a.match(/cap="([^"]*)"/); return m ? `<figcaption>${m[1]}</figcaption>` : ''; };
const axis = a => { const m = a.match(/axis="([^"]*)"/), t = m ? m[1] : '時間往右'; return t ? `<div class="lane axis"><span></span><div>${t}</div></div>` : ''; };
function graph(a, t) {
  const at = (k, d) => { const m = a.match(new RegExp(`\\b${k}="(\\d+)"`)); return m ? +m[1] : d; };
  const w = at('w', 460), h = at('h', 150), r = at('r', 15), pos = {}, nodes = [], edges = [], notes = [];
  for (const l of rows(t)) {
    const f = l.split('|').map(x => x.trim());
    if (f.length === 1) { const [e, c] = l.split(/\s+/); edges.push([...e.split('-'), c]); continue; }
    const [x, y] = f[1].split(/\s+/).map(Number);
    if (f[0] === 'text') notes.push(`<text x="${x}" y="${y}" text-anchor="middle">${f[2]}</text>`);
    else { pos[f[0]] = [x, y]; nodes.push(`<circle cx="${x}" cy="${y}" r="${r}" class="g${f[2]}"/><text x="${x}" y="${y + 5}" text-anchor="middle" class="gt">${f[3] || f[0]}</text>`); }
  }
  const ln = edges.map(([p, q, c]) => {
    if (!pos[p] || !pos[q]) throw new Error(`graph 的邊 ${p}-${q} 找不到節點`);
    return `<line x1="${pos[p][0]}" y1="${pos[p][1]}" x2="${pos[q][0]}" y2="${pos[q][1]}" class="${c ? 'ec' : 'ee'}"/>`;
  });
  return `<figure class="fx"><svg class="fig" viewBox="0 0 ${w} ${h}" style="--w:${w}px" role="img">${ln.join('')}${nodes.join('')}${notes.join('')}</svg>${cap(a)}</figure>`;
}
const termRows = t => rows(t).map(l => { const k = l.indexOf(' | '); if (k < 0) throw new Error('terms 格式錯誤：' + l); return [l.slice(0, k), l.slice(k + 3)]; });
function figures(h) {
  h = h.replace(/<terms>([\s\S]*?)<\/terms>/g, (_, t) => `<div class="terms"><b>先認識這幾個詞</b><dl>${termRows(t).map(([n, d]) => `<div><dt>${n}</dt><dd>${d}</dd></div>`).join('')}</dl></div>`);
  h = h.replace(/<graph([^>]*)>([\s\S]*?)<\/graph>/g, (_, a, t) => graph(a, t));
  h = h.replace(/<flow([^>]*)>([\s\S]*?)<\/flow>/g, (_, a, t) => {
    let arrow = '', out = '';
    rows(t).forEach((l, i) => {
      if (l.startsWith('&gt;') || l.startsWith('>')) { arrow = l.replace(/^(&gt;|>)\s*/, ''); return; }
      const [x, y] = l.split('::');
      out += (out ? `<span class="ar">${arrow}</span>` : '') + `<div><b>${x.trim()}</b>${y ? `<small>${y.trim()}</small>` : ''}</div>`;
      arrow = '';
    });
    return `<figure class="fx"><div class="flow">${out}</div>${cap(a)}</figure>`;
  });
  h = h.replace(/<lanes([^>]*)>([\s\S]*?)<\/lanes>/g, (_, a, t) => {
    const L = rows(t).map(l => { const [n, s] = l.split('|'); return [n.trim(), segs(s).map(x => { const [c, w, ...r] = x.split(':'); return [c, +w, sp(r.join(':'))]; })]; });
    const max = Math.max(...L.map(([, s]) => s.reduce((q, x) => q + x[1], 0)));
    return `<figure class="fx"><div class="lanes">${L.map(([n, s]) => `<div class="lane"><span>${sp(n)}</span><div>${s.map(([c, w, x]) =>
      `<i class="c${c}" style="width:${(100 * w / max).toFixed(3)}%"${x ? ` title="${x}"` : ''}>${x}</i>`).join('')}</div></div>`).join('')}${axis(a)}</div>${cap(a)}</figure>`;
  });
  h = h.replace(/<cells([^>]*)>([\s\S]*?)<\/cells>/g, (_, a, t) => `<figure class="fx"><div class="cl">${rows(t).map(l => {
    const [n, s] = l.split('|');
    return `<div class="crow${n.trim() === '~' ? ' solo' : ''}">${n.trim() === '~' ? '' : `<span>${sp(n.trim())}</span>`}<div>${segs(s).map(x => { const k = x.indexOf(':'); return `<i class="c${x.slice(0, k)}">${sp(x.slice(k + 1))}</i>`; }).join('')}</div></div>`;
  }).join('')}</div>${cap(a)}</figure>`);
  return h.replace(/\{\{([MOESI])\}\}/g, '<span class="st st$1">$1</span>');
}
function math(html) {
  const hold = [];                      // 程式碼區塊先移走，不做公式轉換
  html = html.replace(/<pre[\s\S]*?<\/pre>|<code>[\s\S]*?<\/code>/g, m => `\u0001${hold.push(m) - 1}\u0001`);
  const tex = (t, displayMode) => {
    nMath++;
    try { return katex.renderToString(unesc(t.trim()), { displayMode, throwOnError: true, strict: 'error' }); }
    catch (e) { errors.push(t + '\n  ' + e.message); return t; }
  };
  html = html.replace(/\\\[([\s\S]*?)\\\]/g, (_, t) => tex(t, true)).replace(/\\\(([\s\S]*?)\\\)/g, (_, t) => tex(t, false));
  return html.replace(/\u0001(\d+)\u0001/g, (_, i) => hold[i]);
}
const body = chapters.filter(c => c.file).map(c => {
  let h = read(`chapters/${c.file}.html`);
  h = h.replace(/<h2 id="([^"]+)">([\s\S]*?)<\/h2>/g, (m, id, t) => `<h2 id="${id}" data-t="${t.replace(/<[^>]+>/g, '').replace(/\\\(\\pi\\\)/g, 'π').split('：')[0]}">${t}</h2>`);
  h = h.replace('<!--MAP-->', '<ol>' + chapters.filter(x => x.map).map(x =>
    `<li${x.file ? ' class="on"' : ''}><b>${x.file ? `<a href="#${x.id}">${x.map[0]}</a>` : x.map[0]}</b><span>${x.map[1]}</span></li>`).join('') + '</ol>');
  h = h.replace('<!--TERMS-->', () => chapters.filter(x => x.file && x.id !== c.id).map(x => {
    const list = [...read(`chapters/${x.file}.html`).matchAll(/<terms>([\s\S]*?)<\/terms>/g)].flatMap(m => termRows(m[1]));
    return list.length ? `<h3><a href="#${x.id}">${x.nav}</a></h3><dl class="gloss">${list.map(([n, d]) => `<div><dt>${n}</dt><dd>${d}</dd></div>`).join('')}</dl>` : '';
  }).join(''));
  h = h.replace(/<code-block ([^>]*)><\/code-block>/g, (_, a) => code(a));
  h = h.replace(/<out-block(?: note="([^"]*)")?>([\s\S]*?)<\/out-block>/g, (_, n, t) =>
    `<div class="out"><b>實際輸出</b><pre tabindex="0">${esc(unesc(t))}</pre>${n ? `<p>${n}</p>` : ''}</div>`);
  return math(figures(h));
}).join('\n');
if (errors.length) { console.error('公式錯誤:\n' + errors.join('\n')); process.exit(1); }

const kdir = require.resolve('katex/package.json').replace('package.json', 'dist/');
const kcss = fs.readFileSync(kdir + 'katex.min.css', 'utf8')
  .replace(/src:url\(fonts\/([\w-]+)\.woff2\)[^;}]*/g, (_, f) => `src:url(data:font/woff2;base64,${fs.readFileSync(kdir + `fonts/${f}.woff2`).toString('base64')}) format("woff2")`);
// 每章的互動圖放在 js/<id>.js，各自包在一個區塊裡，變數不會互相干擾
const js = `{\n${read('js/core.js')}\n${chapters.filter(c => c.file && fs.existsSync(dir + `js/${c.id}.js`)).map(c => `{\n${read(`js/${c.id}.js`)}}`).join('\n')}\n${read('js/start.js')}}\n`;
const nav = chapters.map(c => c.file ? `<a href="#${c.id}">${c.nav}</a><div class="toc"></div>` : `<span title="尚未加入">${c.nav}</span>`).join('');
const labels = `new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}}).observe(document,{childList:true,subtree:true})`;
const page = `<!DOCTYPE html>
<html lang="zh-Hant"><head><meta charset="utf-8">
<title>High-Performance Computing and Simulation</title>
<meta name="claude:search" content="High-Performance Computing and Simulation 的考前複習講義，繁體中文。Lecture 1 到 6：speedup、Amdahl、Gustafson、roofline，GCC、Makefile、shell、PBS，NUMA、cache coherence、MOESI、false sharing，OpenMP 同步與排程，Q1 到 Q3 解答，graph partitioning，網路拓撲與 MPI 點對點、集體通訊。包含課程地圖、先備知識、可調整的互動圖、Python 與 C 程式範例、練習題解答和速查頁。白底、藍橘兩色，左側目錄切換章節。Exam study guide, lecture notes, cheat sheet.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700&family=Noto+Sans+TC:wght@400;600;700;800&display=swap">
<style>${read('style.css')}</style>
<style>${kcss}</style>
<script>${labels}</script></head><body>
<div class="shell"><aside class="side"><nav class="tabs" aria-label="章節">${nav}</nav></aside>
<main>${body}</main></div>
<script>
${js}</script></body></html>`;
fs.writeFileSync(process.argv[2] || dir + 'index.html', page);
console.log(`公式 ${nMath} 個，全部通過 KaTeX 檢查；${(page.length / 1024).toFixed(0)} KB`);
