import { create, legal, commit, bot, trappedTigers, GOATS, CAPTURES_TO_WIN, NEIGHBOURS } from './engine.js?v=69b67c47'

const NS = 'http://www.w3.org/2000/svg'
const $ = (id) => document.getElementById(id)
const board = $('board')

let history = []
let state = create()
let side = read('bc-side', ['G', 'T'])
let level = read('bc-level', ['medium', 'easy', 'hard'])
let picked = null
let timer = null
let lastMove = null

function read(key, allowed) {
  try {
    const v = localStorage.getItem(key)
    return allowed.includes(v) ? v : allowed[0]
  } catch {
    return allowed[0]
  }
}
const save = (key, v) => {
  try {
    localStorage.setItem(key, v)
  } catch {}
}

const xy = (p) => [50 + (p % 5) * 100, 50 + Math.floor(p / 5) * 100]
function el(name, attrs = {}, ...children) {
  const node = document.createElementNS(NS, name)
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v)
  node.append(...children)
  return node
}

// Lines and the 25 tap targets are drawn once.
const lines = el('g', { class: 'lines' })
for (let p = 0; p < 25; p++)
  for (const { to } of NEIGHBOURS[p])
    if (to > p) {
      const [x1, y1] = xy(p)
      const [x2, y2] = xy(to)
      lines.append(el('line', { x1, y1, x2, y2 }))
    }
const pieces = el('g')
const spots = Array.from({ length: 25 }, (_, p) => {
  const [cx, cy] = xy(p)
  const spot = el('circle', { cx, cy, r: 44, class: 'spot', tabindex: 0, role: 'button', 'data-point': p })
  spot.addEventListener('click', () => tap(p))
  spot.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      tap(p)
    }
  })
  return spot
})
board.append(lines, pieces, ...spots)

function piece(kind, p) {
  const [x, y] = xy(p)
  const g = el('g', { class: `piece ${kind === 'T' ? 'tiger' : 'goat'}`, transform: `translate(${x} ${y})` })
  if (kind === 'T')
    g.append(
      el('circle', { cx: -20, cy: -22, r: 10, class: 'fur' }),
      el('circle', { cx: 20, cy: -22, r: 10, class: 'fur' }),
      el('circle', { r: 30, class: 'fur' }),
      el('path', { d: 'M0-29v15M-12-27l4 12M12-27l-4 12M-29 2h11M29 2h-11', class: 'stripe' }),
      el('path', { d: 'M-12-4v4M12-4v4M-7 12q7 8 14 0', class: 'face' }),
    )
  else
    g.append(
      el('path', { d: 'M-10-20q-6-18-20-14M10-20q6-18 20-14', class: 'horn' }),
      el('ellipse', { rx: 22, ry: 27, class: 'coat' }),
      el('path', { d: 'M-21-8l-15 6M21-8l15 6', class: 'horn' }),
      el('path', { d: 'M-9-5v4M9-5v4M-5 13h10', class: 'face' }),
    )
  return g
}

const NAMES = { T: 'Tiger', G: 'Goat' }
const yourTurn = () => !state.winner && state.turn === side

function render() {
  const moves = yourTurn() ? legal(state) : []
  const targets = new Map(moves.filter((m) => (m.from === undefined ? true : m.from === picked)).map((m) => [m.to, m]))
  const movable = new Set(moves.filter((m) => m.from !== undefined).map((m) => m.from))

  pieces.replaceChildren(
    ...state.board.flatMap((kind, p) => {
      const marks = []
      const [cx, cy] = xy(p)
      if (lastMove && (p === lastMove.to || p === lastMove.from)) marks.push(el('circle', { cx, cy, r: 36, class: 'last' }))
      if (p === picked) marks.push(el('circle', { cx, cy, r: 40, class: 'picked' }))
      if (kind) marks.push(piece(kind, p))
      if (targets.has(p) && (picked !== null || state.placed >= GOATS || side === 'T')) marks.push(el('circle', { cx, cy, r: 13, class: 'target' }))
      return marks
    }),
  )
  spots.forEach((spot, p) => {
    const can = targets.has(p) || movable.has(p)
    spot.classList.toggle('can', can)
    spot.setAttribute('aria-disabled', String(!can))
    spot.setAttribute('aria-label', `Row ${Math.floor(p / 5) + 1} column ${(p % 5) + 1}: ${state.board[p] ? NAMES[state.board[p]] : 'empty'}`)
  })

  $('to-place').textContent = GOATS - state.placed
  $('captured').textContent = `${state.captured} / ${CAPTURES_TO_WIN}`
  $('trapped').textContent = `${trappedTigers(state.board)} / 4`
  $('status').textContent = status()
  $('undo').disabled = !history.length || timer !== null
  for (const b of document.querySelectorAll('[data-side]')) b.setAttribute('aria-pressed', String(b.dataset.side === side))
  $('level').value = level
}

function status() {
  if (state.winner === 'draw') return 'Draw. The same moves kept repeating.'
  if (state.winner) return state.winner === side ? `You win! ${state.winner === 'T' ? 'Five goats captured.' : 'The tigers cannot move.'}` : `The computer wins. ${state.winner === 'T' ? (state.captured >= CAPTURES_TO_WIN ? 'Five goats were captured.' : 'The goats cannot move.') : 'Your tigers cannot move.'}`
  if (!yourTurn()) return 'Computer is thinking…'
  if (side === 'T') return picked === null ? 'Your turn. Pick a tiger.' : 'Choose where to move, or jump over a goat.'
  if (state.placed < GOATS) return 'Your turn. Tap an empty point to place a goat.'
  return picked === null ? 'Your turn. Pick a goat to move.' : 'Choose a neighbouring point.'
}

function tap(p) {
  if (!yourTurn() || timer !== null) return
  const moves = legal(state)
  const move = moves.find((m) => m.to === p && (m.from === undefined || m.from === picked))
  if (move) {
    history.push({ state, lastMove })
    apply(move)
    return computer()
  }
  picked = moves.some((m) => m.from === p) && p !== picked ? p : null
  render()
}

function apply(move) {
  state = commit(state, move)
  lastMove = move
  picked = null
}

function computer() {
  if (state.winner || state.turn === side) return render()
  timer = setTimeout(() => {
    timer = null
    apply(bot(state, level))
    render()
  }, 450)
  render()
}

function restart() {
  clearTimeout(timer)
  timer = null
  history = []
  state = create()
  picked = lastMove = null
  computer()
}

for (const b of document.querySelectorAll('[data-side]'))
  b.addEventListener('click', () => {
    side = b.dataset.side
    save('bc-side', side)
    restart()
  })
$('level').addEventListener('change', (e) => {
  level = e.target.value
  save('bc-level', level)
})
$('new').addEventListener('click', restart)
$('undo').addEventListener('click', () => {
  const prev = history.pop()
  if (!prev) return
  state = prev.state
  lastMove = prev.lastMove
  picked = null
  render()
})

$('game').hidden = false
restart()
