// The front page holds two designs. On a first visit both are drawn full size, one over the other: the left half
// of the window shows the left half of one, the right half shows the right half of the other, and a single
// two-sided button sits on the seam. The side picked opens out to fill the window, and that half of the button
// travels to the bottom-right corner. From then on that corner button simply flips to the other design.
// The choice is offered once each time the site is opened, and the last design used is remembered.
const root = document.documentElement
const corner = document.querySelector('#theme-switch')
const designs = {
  paper: { name: 'Paper' },
  mono: { name: 'Monograph' },
}
const still = matchMedia('(prefers-reduced-motion: reduce)').matches

function apply(theme) {
  root.dataset.theme = theme
  document.getElementById('css-paper').disabled = theme !== 'paper'
  document.getElementById('css-mono').disabled = theme !== 'mono'
  try { localStorage.setItem('theme', theme) } catch (e) {}
  corner.textContent = `Switch to ${designs[theme === 'paper' ? 'mono' : 'paper'].name}`
  history.replaceState(null, '', location.pathname)
  scrollTo(0, 0)
  dispatchEvent(new Event('scroll')) // lets each design re-mark its contents list
}

function choose() {
  if (document.querySelector('#chooser')) return
  root.classList.add('choosing')
  const box = document.createElement('div')
  box.id = 'chooser'
  box.setAttribute('role', 'dialog')
  box.setAttribute('aria-modal', 'true')
  box.setAttribute('aria-label', 'Choose a theme')
  const keys = Object.keys(designs) // left, then right
  box.innerHTML = keys.map(k => `<iframe data-theme="${k}" src="index.html?preview=${k}" title="${designs[k].name} design" tabindex="-1" aria-hidden="true"></iframe>`).join('') +
    `<div class="seam"></div><div class="split"><p>Choose a theme</p>` +
    keys.map(k => `<button type="button" data-theme="${k}"><b>${designs[k].name}</b><i>Choose</i></button>`).join('') + `</div>`
  document.body.append(box)
  for (const b of box.querySelectorAll('button')) b.addEventListener('click', () => pick(box, b))
  box.addEventListener('keydown', e => { if (e.key === 'Escape') pick(box, box.querySelector(`button[data-theme="${root.dataset.theme}"]`)) })
  box.querySelector(`button[data-theme="${root.dataset.theme}"]`).focus()
}

function pick(box, button) {
  if (box.classList.contains('going')) return
  const theme = button.dataset.theme, from = button.getBoundingClientRect()
  apply(theme)
  try { sessionStorage.setItem('asked', '1') } catch (e) {}
  const finish = () => {
    box.remove()
    root.classList.remove('choosing')
    corner.classList.add('hint')
    corner.focus({ preventScroll: true })
    setTimeout(() => corner.classList.remove('hint'), 6000)
  }
  if (still) { finish(); return }

  // The chosen design opens out across the window; then the real page takes over from its picture.
  box.querySelector(`iframe[data-theme="${theme}"]`).classList.add('chosen')
  box.classList.add('going')
  setTimeout(() => box.classList.add('gone'), 650)
  setTimeout(finish, 900)

  // The chosen half of the button flies to the corner, to show where the choice now lives.
  root.classList.remove('choosing')
  corner.style.visibility = 'hidden'
  const to = corner.getBoundingClientRect()
  root.classList.add('choosing')
  const fly = document.createElement('div')
  fly.className = 'fly'
  fly.textContent = corner.textContent
  Object.assign(fly.style, { width: from.width + 'px', height: from.height + 'px', transform: `translate(${from.left}px, ${from.top}px)` })
  document.body.append(fly)
  requestAnimationFrame(() => requestAnimationFrame(() => {
    fly.style.transform = `translate(${to.left}px, ${to.top}px) scale(${to.width / from.width}, ${to.height / from.height})`
    fly.style.opacity = '0'
  }))
  setTimeout(() => { fly.remove(); corner.style.visibility = '' }, 760)
}

// Inside the chooser's own previews (index.html?preview=…) there is nothing to choose.
if (!root.classList.contains('preview')) {
  corner.addEventListener('click', () => apply(root.dataset.theme === 'paper' ? 'mono' : 'paper'))
  corner.textContent = `Switch to ${designs[root.dataset.theme === 'paper' ? 'mono' : 'paper'].name}`
  if (root.classList.contains('choosing')) choose()
}
