const q = new URLSearchParams(location.search)
const from = +(q.get('o') || 0), dt = 6400 / 36, f = document.getElementById('f')
f.src = `/services?theme=${q.get('t') || 'red'}`
f.onload = () => setTimeout(() => {
  const d = f.contentDocument
  const css = d.createElement('style')
  css.textContent = `#root,.fixed{display:none!important}html{overflow:hidden}.art,.art *{transition:none!important}
  .gridx{display:grid;grid-template-columns:600px 600px;background:#fff}.cell{width:600px;height:330px;position:relative;overflow:hidden;background:#fff}
  .cell .art{position:absolute;margin:0;max-width:none}`
  const grid = d.createElement('div'); grid.className = 'gridx'
  const at = { press: 'left:12px;top:22px;width:400px', granulator: 'left:432px;top:22px;width:156px', filling: 'left:12px;top:200px;width:420px', dryer: 'left:462px;top:184px;width:122px' }
  const cells = []
  for (let i = 0; i < 6; i++) {
    const cell = d.createElement('div'); cell.className = 'cell'
    for (const k in at) {
      const src = d.querySelector(`.art[data-art="${k}"]`)
      if (!src) continue
      const c = src.cloneNode(true)
      c.className = 'art'; c.style.cssText += at[k]; c.setAttribute('data-shown', ''); c.setAttribute('data-live', '')
      cell.append(c)
    }
    cells.push(cell); grid.append(cell)
  }
  d.head.append(css); d.body.append(grid)
  setTimeout(() => cells.forEach((cell, i) => cell.getAnimations({ subtree: true }).forEach((a) => { a.pause(); a.currentTime = 16000 + (from + i) * dt })), 300)
}, 3000)
