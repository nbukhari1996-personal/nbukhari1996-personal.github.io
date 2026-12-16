// A figure with several views: choosing one swaps the picture and its caption.
for (const fig of document.querySelectorAll('.fig')) {
  const link = fig.querySelector('.frame'), cap = fig.querySelector('.cap')
  const buttons = fig.querySelectorAll('.views button')
  buttons.forEach(b => b.addEventListener('click', () => {
    link.href = link.firstElementChild.src = b.dataset.src
    link.firstElementChild.alt = b.dataset.name
    cap.textContent = b.dataset.name
    buttons.forEach(o => o.setAttribute('aria-pressed', o === b))
  }))
}

// Contents: mark the section being read.
const links = [...document.querySelectorAll('.contents a')]
const targets = links.map(a => document.querySelector(a.getAttribute('href')))
function mark() {
  let current = -1
  targets.forEach((t, i) => { if (t.getBoundingClientRect().top < 160) current = i })
  links.forEach((a, i) => a.classList.toggle('on', i === current))
}
addEventListener('scroll', mark, { passive: true })
mark()

// A link to a catalogue entry opens it.
function arrive() {
  const target = location.hash && document.getElementById(location.hash.slice(1))
  if (target && target.matches('details')) target.open = true
}
addEventListener('hashchange', arrive)
arrive()
