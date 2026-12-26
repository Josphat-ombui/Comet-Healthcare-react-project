const q = new URLSearchParams(location.search)
const box = document.getElementById('s')
// w: page width, k: scale, o: first slice, p: page, t: theme
let set = { p: q.get('p') || '/', t: q.get('t') || 'red', w: +(q.get('w') || 1440), k: +(q.get('k') || 0.5), o: +(q.get('o') || 0) }
const PAGES = ['/', '/about', '/our-purpose', '/mission', '/culture', '/science', '/services', '/products', '/people', '/team', '/contact', '/book', '/safety', '/testimonials', '/login', '/register', '/people/dr-george-wafula']
const THEMES = ['red', 'blue', 'logo', 'own']
const SIZES = [[1440, 0.5], [390, 0.8], [320, 0.8], [820, 0.5], [1440, 0.33]]
function draw() {
  document.title = JSON.stringify(set)
  box.innerHTML = ''
  const width = Math.floor(set.w * set.k)
  const n = Math.floor((innerWidth + 10) / (width + 10))
  const step = innerHeight / set.k
  for (let i = 0; i < n; i++) {
    const c = document.createElement('div'); c.className = 'c'; c.style.width = width + 'px'
    const f = document.createElement('iframe')
    f.width = set.w; f.height = 900; f.style.transform = `scale(${set.k})`
    f.src = `${set.p}?theme=${set.t}`
    f.onload = () => {
      const d = f.contentDocument
      const css = d.createElement('style'); css.textContent = '.fixed{display:none!important}html{overflow:hidden}*{scrollbar-width:none!important}' + (set.w < 640 ? '[class*="h-\\[52svh\\]"]{height:439px!important}' : ''); d.head.append(css)
      const fit = () => { const h = d.querySelector('footer')?.getBoundingClientRect().bottom; if (h) { f.height = Math.ceil(h); f.style.top = `${-(set.o + i) * innerHeight}px` } }
      for (const t of [900, 1800, 3000]) setTimeout(fit, t)
    }
    c.append(f); box.append(c)
  }
  set.n = n
}
addEventListener('keydown', (e) => {
  const k = e.key
  const at = PAGES.indexOf(set.p)
  if (k === 'n') set = { ...set, p: PAGES[(at + 1) % PAGES.length], o: +(q.get('o') || 0) }
  else if (k === 'b') set = { ...set, p: PAGES[(at + PAGES.length - 1) % PAGES.length], o: +(q.get('o') || 0) }
  else if (k === 'm') { set.o += set.n }
  else if (k === 't') set = { ...set, t: THEMES[(THEMES.indexOf(set.t) + 1) % 4], o: +(q.get('o') || 0) }
  else if (/[1-5]/.test(k)) set = { ...set, w: SIZES[k - 1][0], k: SIZES[k - 1][1], o: +(q.get('o') || 0) }
  else return
  draw()
})
draw()
