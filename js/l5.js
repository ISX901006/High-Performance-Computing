/* ---------- Q3 的三角形迴圈：12 列、4 個 thread ---------- */
const own = { block: i => Math.floor(i / 3), cyclic: i => i % 4 };
{ // dynamic,1：誰最早有空，誰拿下一列；一格 calc 花 1 個時間單位
  const free = [0, 0, 0, 0], who = [];
  for (let i = 0; i < 12; i++) { const k = free.indexOf(Math.min(...free)); who.push(k); free[k] += i + 1; }
  own.dyn = i => who[i];
}
document.querySelectorAll('.tri').forEach(el => {
  el.innerHTML = [...Array(12).keys()].map(i => `<div>${`<i class="c${own[el.dataset.p](i)}">${own[el.dataset.p](i)}</i>`.repeat(i + 1)}</div>`).join('');
});
