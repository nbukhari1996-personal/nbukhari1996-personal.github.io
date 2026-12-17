// Screenshot views within a figure.
function setUpGallery(fig) {
  const link = fig.querySelector('.frame'), img = link.querySelector('img')
  const tabs = fig.querySelectorAll('.tabs button'), cap = fig.querySelector('.cap')
  const title = img.alt.split(':')[0]
  tabs.forEach(tab => tab.addEventListener('click', () => {
    img.src = link.href = tab.dataset.src
    img.alt = title + ': ' + tab.textContent
    cap.textContent = tab.textContent
    tabs.forEach(t => t.setAttribute('aria-pressed', t === tab))
  }))
}

document.querySelectorAll('.shots').forEach(setUpGallery)

// Show one featured project while retaining direct links and browser history.
const choices = [...document.querySelectorAll('.choices a')]
const studies = choices.map(a => document.querySelector(a.hash))
function selectStudy(index) {
  studies.forEach((study, i) => {
    study.hidden = i !== index
    if (i === index) choices[i].setAttribute('aria-current', 'true')
    else choices[i].removeAttribute('aria-current')
  })
}
function linkedStudy() {
  const index = choices.findIndex(a => a.hash === location.hash)
  if (index < 0) return false
  selectStudy(index)
  document.querySelector('#work').scrollIntoView({behavior: 'instant'})
  return true
}
choices.forEach((a, i) => a.addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  selectStudy(i)
  if (location.hash !== a.hash) history.pushState(null, '', a.hash)
}))
selectStudy(0)

// Projects: selecting an entry shows its write-up underneath.
const reading = document.querySelector('#reading')
const cells = [...document.querySelectorAll('.el')]
function show(cell, scroll) {
  cells.forEach(c => c.setAttribute('aria-pressed', c === cell))
  reading.replaceChildren(cell.querySelector('template').content.cloneNode(true))
  const gallery = reading.querySelector('.gallery')
  if (gallery) {
    gallery.parentNode.prepend(gallery)
    setUpGallery(gallery)
  }
  if (scroll) reading.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
}
cells.forEach(cell => cell.addEventListener('click', () => {
  history.replaceState(null, '', '#' + cell.id)
  show(cell, true)
}))
// A link to #project-id (from "Areas of work", or from outside) opens that entry.
function fromHash() {
  if (linkedStudy()) return true
  const cell = location.hash && document.getElementById(location.hash.slice(1))
  if (!cells.includes(cell)) return false
  show(cell, false)
  document.querySelector('#table').scrollIntoView()
  return true
}
addEventListener('hashchange', fromHash)
show(cells[0], false)
fromHash()

// Contents: mark the section being read.
const links = [...document.querySelectorAll('.side nav a')]
const targets = links.map(a => document.querySelector(a.getAttribute('href')))
function mark() {
  let current = 0
  targets.forEach((t, i) => { if (t && t.getBoundingClientRect().top < 140) current = i })
  links.forEach((a, i) => a.classList.toggle('on', i === current))
}
addEventListener('scroll', mark, { passive: true })
mark()
