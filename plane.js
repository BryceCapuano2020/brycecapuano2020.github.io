const SIZE = { w: 1000, h: 625 }
const MIN_LINES = 250
const MAX_LINES = 160000
const complexity = (p) => p.complex ?? Math.max(-10, Math.min(10, -10 + (20 * Math.log10(p.lines / MIN_LINES)) / Math.log10(MAX_LINES / MIN_LINES)))
const pos = (p) => ({ x: ((complexity(p) + 10) / 20) * 100, y: ((10 - p.useful) / 20) * 100 })
const dominated = (p, all) => all.some((q) => q !== p && q.lines <= p.lines && q.useful >= p.useful && (q.lines < p.lines || q.useful > p.useful))
const frontier = (all) => all.filter((p) => !dominated(p, all)).sort((a, b) => a.lines - b.lines)
const curve = (pts) => {
  if (!pts.length) return ''
  const c = pts.map((p) => ({ x: (pos(p).x / 100) * SIZE.w, y: (pos(p).y / 100) * SIZE.h }))
  return `M${c.map((q) => `${q.x},${q.y}`).join('L')}L${SIZE.w},${c[c.length - 1].y}`
}
const ext = 'target="_blank" rel="noopener noreferrer"'
const repoUrl = (p) => `https://github.com/BryceCapuano2020/${p.repo}`
const title = (p) => {
  const href = p.live || (p.repo && repoUrl(p))
  return href ? `<a class="name" ${ext} href="${href}">${p.name}</a>` : `<span class="name">${p.name}</span>`
}
const plane = document.getElementById('plane')
const editing = location.search.includes('edit')
const saved = editing && localStorage.getItem('projects')
if (saved) window.PROJECTS.forEach((p) => Object.assign(p, JSON.parse(saved)[p.name]))
const render = () => {
  const onFrontier = new Set(frontier(window.PROJECTS))
  plane.querySelector('svg path.frontier').setAttribute('d', curve(frontier(window.PROJECTS)))
  plane.querySelector('.dots').innerHTML = window.PROJECTS.map((p, i) => {
    const { x, y } = pos(p)
    const side = p.side || (x > 80 ? 'l' : 'r')
    const up = onFrontier.has(p) ? ' up' : ''
    return `<div class="pt ${side}${up}" data-i="${i}" style="left:${x}%;top:${y}%"><i></i><span class="tag">${title(p)}</span></div>`
  }).join('')
}
render()
if (editing) {
  plane.classList.add('edit')
  plane.addEventListener('pointerdown', (e) => {
    const pt = e.target.closest('.pt')
    if (!pt) return
    const p = window.PROJECTS[pt.dataset.i]
    const box = plane.getBoundingClientRect()
    const move = (m) => {
      const q = (v) => Math.round(v * 2) / 2
      p.complex = Math.max(-10, Math.min(10, q(((m.clientX - box.left) / box.width) * 20 - 10)))
      p.useful = Math.max(-10, Math.min(10, q(10 - ((m.clientY - box.top) / box.height) * 20)))
      render()
      localStorage.setItem('projects', JSON.stringify(Object.fromEntries(window.PROJECTS.map(({ name, useful, complex }) => [name, { useful, complex }]))))
    }
    const up = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up) }
    addEventListener('pointermove', move)
    addEventListener('pointerup', up)
    e.preventDefault()
  })
}
document.getElementById('list').innerHTML = window.PROJECTS.map((p) => `<li>${title(p)}</li>`).join('')
if (location.protocol === 'file:') document.querySelectorAll('a[href^="/"]').forEach((a) => (a.href = '.' + a.getAttribute('href').replace(/\/(\?.*)?$/, '/index.html$1')))
