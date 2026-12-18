const MIN_LINES = 250
const MAX_LINES = 160000
const complexity = (p) => p.complex ?? Math.max(-10, Math.min(10, -10 + (20 * Math.log10(p.lines / MIN_LINES)) / Math.log10(MAX_LINES / MIN_LINES)))
const INSET = 4
const place = (v) => INSET + ((v + 10) / 20) * (100 - 2 * INSET)
const pos = (p) => ({ x: place(complexity(p)), y: place(-p.useful) })
const ext = 'target="_blank" rel="noopener noreferrer"'
const repoUrl = (p) => `https://github.com/BryceCapuano2020/${p.repo}`
const title = (p) => {
  const href = p.live || (p.repo && repoUrl(p))
  return href ? `<a class="name" ${ext} href="${href}">${p.name}</a>` : `<span class="name">${p.name}</span>`
}
const plane = document.getElementById('plane')
const KEY = 'projects'
const load = () => { const saved = localStorage.getItem(KEY); if (saved) window.PROJECTS.forEach((p) => Object.assign(p, JSON.parse(saved)[p.name])) }
const render = () => {
  plane.querySelector('.dots').innerHTML = window.PROJECTS.map((p, i) => {
    const { x, y } = pos(p)
    const side = p.side || (x > 78 ? 'l' : 'r')
    return `<div class="pt ${side}" data-i="${i}" style="left:${x}%;top:${y}%"><i></i><span class="tag">${title(p)}</span></div>`
  }).join('')
}
render()
const value = (frac) => Math.max(-10, Math.min(10, Math.round((((frac * 100 - INSET) / (100 - 2 * INSET)) * 20 - 10) * 2) / 2))
const save = () => localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(window.PROJECTS.map(({ name, useful, complex }) => [name, { useful, complex }]))))
plane.addEventListener('pointerdown', (e) => {
  const pt = plane.classList.contains('edit') && e.target.closest('.pt')
  if (!pt) return
  const p = window.PROJECTS[pt.dataset.i]
  const box = plane.getBoundingClientRect()
  const move = (m) => {
    p.complex = value((m.clientX - box.left) / box.width)
    p.useful = -value((m.clientY - box.top) / box.height)
    render()
    save()
  }
  const up = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up) }
  addEventListener('pointermove', move)
  addEventListener('pointerup', up)
  e.preventDefault()
})
const setEditing = (on) => {
  plane.classList.toggle('edit', on)
  if (on) { load(); render() }
}
addEventListener('keydown', (e) => {
  if (e.key.toLowerCase() === 'e' && !e.metaKey && !e.ctrlKey && !e.altKey) setEditing(!plane.classList.contains('edit'))
})
if (location.search.includes('edit')) setEditing(true)
document.getElementById('list').innerHTML = window.PROJECTS.map((p) => `<li>${title(p)}</li>`).join('')
if (location.protocol === 'file:') document.querySelectorAll('a[href^="/"]').forEach((a) => (a.href = '.' + a.getAttribute('href').replace(/\/(\?.*)?$/, '/index.html$1')))
