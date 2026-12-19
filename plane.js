const INSET = 4
const place = (v) => INSET + ((v + 10) / 20) * (100 - 2 * INSET)
const pos = (p) => ({ x: place(p.taste), y: place(-p.useful) })
const GH = '<svg viewBox="0 0 16 16" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg>'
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
    return `<div class="pt r" data-i="${i}" style="left:${x}%;top:${y}%"><i></i><span class="tag">${title(p)}</span></div>`
  }).join('')
  layout()
}
const overlap = (a, b, m = 5) => a.l < b.r + m && a.r + m > b.l && a.t < b.b + m && a.b + m > b.t
const layout = () => {
  const box = plane.getBoundingClientRect()
  const pts = [...plane.querySelectorAll('.pt')].map((el) => {
    const d = el.getBoundingClientRect()
    const tag = el.querySelector('.tag')
    return { el, cx: d.left - box.left, cy: d.top - box.top, w: tag.offsetWidth, h: tag.offsetHeight }
  })
  const dots = pts.map((q) => ({ l: q.cx - 7, r: q.cx + 7, t: q.cy - 7, b: q.cy + 7 }))
  const placed = []
  const order = pts.map((q, i) => i).sort((a, b) => Number(!!window.PROJECTS[b].key) - Number(!!window.PROJECTS[a].key))
  order.forEach((i) => {
    const q = pts[i]
    const spots = {
      r: { l: q.cx + 14, t: q.cy - q.h / 2 },
      l: { l: q.cx - 14 - q.w, t: q.cy - q.h / 2 },
      t: { l: q.cx - q.w / 2, t: q.cy - 12 - q.h },
      b: { l: q.cx - q.w / 2, t: q.cy + 12 }
    }
    const cost = (k) => {
      const r = { l: spots[k].l, t: spots[k].t, r: spots[k].l + q.w, b: spots[k].t + q.h }
      const out = Math.max(0, -r.l, -r.t, r.r - box.width, r.b - box.height)
      return out * 100 + dots.filter((d, j) => j !== i && overlap(r, d, 2)).length * 10 + placed.filter((p) => overlap(r, p)).length * 10
    }
    const pref = window.PROJECTS[i].side ? [window.PROJECTS[i].side, 'r', 'l', 't', 'b'] : q.cx > box.width * 0.6 ? ['l', 'r', 't', 'b'] : ['r', 'l', 't', 'b']
    const best = pref.reduce((a, k) => (cost(k) < cost(a) ? k : a), pref[0])
    q.el.className = `pt ${best}`
    placed.push({ l: spots[best].l, t: spots[best].t, r: spots[best].l + q.w, b: spots[best].t + q.h })
  })
}
render()
addEventListener('resize', layout)
const value = (frac) => Math.max(-10, Math.min(10, Math.round((((frac * 100 - INSET) / (100 - 2 * INSET)) * 20 - 10) * 2) / 2))
const save = () => localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(window.PROJECTS.map(({ name, useful, taste }) => [name, { useful, taste }]))))
plane.addEventListener('pointerdown', (e) => {
  const pt = plane.classList.contains('edit') && e.target.closest('.pt')
  if (!pt) return
  const p = window.PROJECTS[pt.dataset.i]
  const box = plane.getBoundingClientRect()
  const move = (m) => {
    p.taste = value((m.clientX - box.left) / box.width)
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
const byName = (n) => window.PROJECTS.find((p) => p.name === n)
const row = (p, cls = '') => `<tr class="${cls}"><td>${title(p)}</td><td class="desc">${p.desc}</td><td class="gh"><a ${ext} href="${repoUrl(p)}" aria-label="${p.name} on GitHub">${GH}</a></td></tr>`
const table = document.getElementById('table')
table.querySelector('tbody').innerHTML = window.TABLE_ORDER.map((n) => row(byName(n))).join('') + window.TABLE_MORE.map((n) => row(byName(n), 'more')).join('') + '<tr class="morebtn"><td colspan="3"><button>More</button></td></tr>'
table.querySelector('button').addEventListener('click', (e) => { e.target.textContent = table.classList.toggle('open') ? 'Less' : 'More' })
if (location.protocol === 'file:') document.querySelectorAll('a[href^="/"]').forEach((a) => (a.href = '.' + a.getAttribute('href').replace(/\/(\?.*)?$/, '/index.html$1')))
