// Bagh Chal rules and computer player. Points are 0-24 on a 5x5 grid, row by row.
export const GOATS = 20
export const CAPTURES_TO_WIN = 5

const STEPS = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [-1, 1], [1, -1], [1, 1]]
const at = (r, c) => (r >= 0 && r < 5 && c >= 0 && c < 5 ? r * 5 + c : -1)

// NEIGHBOURS[p] = [{to, over}] : `over` is the point two steps on, for a tiger jump.
export const NEIGHBOURS = Array.from({ length: 25 }, (_, p) => {
  const r = Math.floor(p / 5)
  const c = p % 5
  // Diagonal lines only run through points where row + column is even.
  return STEPS.filter(([dr, dc]) => !(dr && dc) || (r + c) % 2 === 0)
    .map(([dr, dc]) => ({ to: at(r + dr, c + dc), jump: at(r + 2 * dr, c + 2 * dc) }))
    .filter((n) => n.to >= 0)
})

export function create() {
  const board = Array(25).fill('')
  for (const p of [0, 4, 20, 24]) board[p] = 'T'
  return { board, turn: 'G', placed: 0, captured: 0, winner: null, quiet: 0, seen: {} }
}

function tigerMoves(board) {
  const moves = []
  for (let from = 0; from < 25; from++) {
    if (board[from] !== 'T') continue
    for (const { to, jump } of NEIGHBOURS[from]) {
      if (board[to] === '') moves.push({ from, to })
      else if (board[to] === 'G' && jump >= 0 && board[jump] === '') moves.push({ from, to: jump, take: to })
    }
  }
  return moves
}

function goatMoves(s) {
  const moves = []
  for (let p = 0; p < 25; p++) {
    if (s.placed < GOATS) {
      if (s.board[p] === '') moves.push({ to: p })
    } else if (s.board[p] === 'G') {
      for (const { to } of NEIGHBOURS[p]) if (s.board[to] === '') moves.push({ from: p, to })
    }
  }
  return moves
}

export function legal(s) {
  if (s.winner) return []
  return s.turn === 'T' ? tigerMoves(s.board) : goatMoves(s)
}

export const trappedTigers = (board) =>
  [...board.keys()].filter((p) => board[p] === 'T' && NEIGHBOURS[p].every(({ to, jump }) => board[to] !== '' && (board[to] === 'T' || jump < 0 || board[jump] !== ''))).length

// Returns a new state. The move must come from legal(s).
export function play(s, move) {
  const board = s.board.slice()
  const n = { ...s, board, seen: s.seen }
  if (move.from === undefined) {
    board[move.to] = 'G'
    n.placed++
  } else {
    board[move.to] = board[move.from]
    board[move.from] = ''
  }
  if (move.take !== undefined) {
    board[move.take] = ''
    n.captured++
  }
  n.turn = s.turn === 'G' ? 'T' : 'G'
  n.quiet = move.from === undefined || move.take !== undefined ? 0 : s.quiet + 1
  if (n.captured >= CAPTURES_TO_WIN) n.winner = 'T'
  else if (!legal(n).length) n.winner = n.turn === 'T' ? 'G' : 'T'
  return n
}

// play() plus the draw rules, for moves actually made in a game.
export function commit(s, move) {
  const n = play(s, move)
  if (n.winner || n.placed < GOATS) return n
  const key = n.board.map((c) => c || '.').join('') + n.turn
  n.seen = { ...s.seen, [key]: (s.seen[key] ?? 0) + 1 }
  if (n.seen[key] >= 3 || n.quiet >= 80) n.winner = 'draw'
  return n
}

// Positive is good for the tigers.
function score(s, depth) {
  if (s.winner === 'T') return 10000 + depth
  if (s.winner === 'G') return -10000 - depth
  const jumps = tigerMoves(s.board)
  const takes = jumps.filter((m) => m.take !== undefined).length
  // A goat that can be jumped is as good as lost when it is the tigers' move.
  const hanging = takes && s.turn === 'T' ? 90 : 0
  return s.captured * 100 + hanging + takes * 12 + jumps.length * 3 - trappedTigers(s.board) * 25
}

function search(s, depth, alpha, beta) {
  if (depth === 0 || s.winner) return score(s, depth)
  const max = s.turn === 'T'
  let best = max ? -Infinity : Infinity
  // Captures first so alpha-beta cuts off sooner.
  const moves = legal(s).sort((a, b) => (b.take !== undefined) - (a.take !== undefined))
  for (const move of moves) {
    const v = search(play(s, move), depth - 1, alpha, beta)
    if (max) {
      if (v > best) best = v
      if (v > alpha) alpha = v
    } else {
      if (v < best) best = v
      if (v < beta) beta = v
    }
    if (alpha >= beta) break
  }
  return best
}

export const LEVELS = { easy: { depth: 1, slip: 0.35 }, medium: { depth: 3, slip: 0.05 }, hard: { depth: 5, slip: 0 } }

export function bot(s, level, rand = Math.random) {
  const moves = legal(s)
  const { depth, slip } = LEVELS[level]
  if (rand() < slip) return moves[Math.floor(rand() * moves.length)]
  const sign = s.turn === 'T' ? 1 : -1
  let best
  let bestValue = -Infinity
  for (const move of moves) {
    const next = commit(s, move)
    // A repeated position heads towards a draw, so make it slightly less attractive.
    const repeat = next.winner === 'draw' ? -50 : 0
    const value = sign * search(play(s, move), depth - 1, -Infinity, Infinity) + repeat + rand()
    if (value > bestValue) [best, bestValue] = [move, value]
  }
  return best
}
