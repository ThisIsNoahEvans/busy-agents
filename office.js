// The shelf owns its header and thread rows. Insert one sibling so collapsing,
// dragging and activating a thread still use T3's native controls.
const office = document.createElement('li')
office.dataset.busyOffice = ''
office.style.cssText = 'list-style:none;margin:2px 8px 8px;min-width:0;flex:none'
const room = document.createElement('div')
office.append(room)
const interior = room.attachShadow({ mode: 'open' })
interior.innerHTML = `<style>
    :host{display:block;position:relative;border-radius:8px;overflow:hidden;background:#24213c;color:#eee;user-select:none}
    canvas{width:100%;display:block;image-rendering:pixelated}
    header{display:flex;align-items:center;gap:6px;background:#19182b;padding:4px 8px;font:600 11px system-ui}
    strong{margin-right:auto;font:inherit}span{color:#b8b3d6;font-variant-numeric:tabular-nums}
    button{background:transparent;color:inherit;border:0;cursor:pointer;font:inherit;padding:2px 5px}
    button:hover,button:focus-visible{background:#ffffff20;border-radius:4px}
    nav{display:flex;position:absolute;bottom:0;left:0;width:100%;height:65%}
    nav button{flex:1}
  </style><header><strong>Office</strong><span></span><button aria-label="Previous desks">‹</button><button aria-label="Next desks">›</button></header>
  <canvas width="180" height="66" aria-hidden="true"></canvas><nav aria-label="Working threads"></nav>`
const floor = interior.querySelector('canvas').getContext('2d')
const desks = interior.querySelector('nav')
let staff = [],
  floorIndex = 0
const arrows = [...interior.querySelectorAll('header button')]
arrows.forEach(
  (button, i) =>
    (button.onclick = () => {
      const pages = Math.ceil(staff.length / 3)
      floorIndex = (floorIndex + pages + (i ? 1 : -1)) % pages
      seat()
    }),
)
function seat() {
  const pages = Math.ceil(staff.length / 3)
  if (floorIndex >= pages) floorIndex = 0
  const count = interior.querySelector('span')
  const label = pages > 1 ? 'Floor ' + (floorIndex + 1) + ' / ' + pages : staff.length + ' active'
  if (count.textContent !== label) count.textContent = label
  for (const button of arrows) button.hidden = pages < 2
  for (let i = 0; i < 3; i++) {
    const entry = staff[floorIndex * 3 + i]
    let button = desks.children[i]
    if (!button) {
      button = document.createElement('button')
      button.onclick = () => staff[floorIndex * 3 + i]?.row.click()
      desks.append(button)
    }
    button.disabled = !entry
    const name = entry?.row.getAttribute('aria-label') || 'Empty desk'
    if (button.title !== name) {
      button.title = name
      button.setAttribute('aria-label', name)
    }
  }
}
function syncOffice(entries) {
  const header = document.querySelector('[data-testid="sidebar-working-header"]')
  const folded = header?.querySelector('[aria-expanded="false"]')
  staff = entries.filter((e) => e.row.closest('[data-sidebar-section="working"]'))
  if (!header || folded || !settings.office || !staff.length) {
    office.remove()
    return
  }
  if (header.nextElementSibling !== office) header.after(office)
  seat()
}
function drawOffice(time) {
  if (!office.isConnected) return
  const r = (x, y, w, h, c) => {
    floor.fillStyle = c
    floor.fillRect(x, y, w, h)
  }
  const tick = Math.floor(time / 350)
  r(0, 0, 180, 66, '#302d50')
  // Skyline with three panes, distant stars and a train.
  r(32, 3, 116, 30, '#181a33')
  for (let i = 0; i < 4; i++) r(34, 5 + 6 * i, 112, 6, ['#464684', '#625b9f', '#a476a3', '#ed9c88'][i])
  for (let i = 0; i < 13; i++) r(36 + ((i * 41) % 108), 6 + (i % 6), 1, 1, '#ffeab7')
  r(117, 7, 6, 6, '#ffe7a4')
  for (let i = 0; i < 16; i++) {
    const h = 5 + ((i * 11) % 12)
    r(34 + 7 * i, 30 - h, 7, h, '#282b52')
    for (let j = 0; j < h - 3; j += 4) r(36 + 7 * i, 32 - h + j, 2, 1, (i + j) % 3 ? '#64688c' : '#ffc582')
  }
  r(35 + (tick % 93), 25, 17, 2, '#c5bde9')
  for (const x of [69, 108]) r(x, 4, 2, 27, '#181a33')
  r(30, 31, 120, 2, '#746389')
  // Bookcase, trailing plant and clock.
  for (let i = 0; i < 6; i++) r(4 + i * 4, 6 + (i % 3) * 2, 3, 10 - (i % 3) * 2, [mint, pink, gold][i % 3])
  r(2, 16, 28, 2, '#ac785c')
  r(9, 24, 7, 7, '#bf725e')
  for (let i = 0; i < 4; i++) r(5 + 3 * i, 22 - (i % 2) * 3, 6, 4, i % 2 ? '#58c399' : '#379586')
  r(158, 5, 12, 12, ink)
  r(159, 6, 10, 10, '#fff1ce')
  r(163, 8, 1, 4, ink)
  r(163, 11, 4, 1, ink)
  r(0, 56, 180, 10, '#19192c')
  for (let i = 0; i < 3; i++) {
    const x = 60 * i + 4,
      person = staff[floorIndex * 3 + i]
    r(x + 3, 54, 4, 11, '#60485b')
    r(x + 45, 54, 4, 11, '#60485b')
    r(x, 53, 52, 3, '#cd916b')
    r(x, 56, 52, 2, '#895763')
    if (person) {
      floor.save()
      floor.translate(x, 29)
      floor.drawImage(sprite(person.detail, time), 0, 0)
      floor.restore()
    } else {
      r(x + 15, 40, 20, 12, ink)
      r(x + 17, 42, 16, 8, '#494365')
      r(x + 19, 52, 12, 1, ink)
    }
  }
}
