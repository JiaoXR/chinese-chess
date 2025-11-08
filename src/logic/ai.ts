import { Move, Piece, Side, generateLegalMoves, applyMoveOnBoard } from './game'

type AIOptions = { depth?: number, timeMs?: number, yieldBetweenDepths?: boolean }

const pieceValues: Record<string, number> = {
  'K': 10000,
  'R': 500,
  'N': 300,
  'B': 250,
  'A': 200,
  'C': 350,
  'P': 100,
}

function evaluate(board: (Piece | null)[]): number {
  // Positive is good for Red, negative for Black
  let score = 0
  for (const p of board){
    if (!p) continue
    const idx = p[1] as string
    const val = pieceValues[idx] ?? 0
    score += p[0] === 'r' ? val : -val
  }
  return score
}

function orderMoves(board: (Piece | null)[], moves: Move[], side: Side): Move[] {
  // Simple MVV/LVA: prioritize captures with higher victim value
  return moves.slice().sort((a,b) => {
    const pa = board[a.to] as Piece | null
    const pb = board[b.to] as Piece | null
    const ca = pa ? (pieceValues[pa[1] as string] ?? 0) : 0
    const cb = pb ? (pieceValues[pb[1] as string] ?? 0) : 0
    return cb - ca
  })
}

export async function findBestMove(board: (Piece | null)[], side: Side, opts: AIOptions = {}): Promise<Move | null> {
  const maxDepth = Math.max(1, Math.min(8, opts.depth ?? 3))
  const deadline = performance.now() + (opts.timeMs ?? 3000)

  let best: Move | null = null
  let bestScore = side === 'r' ? -Infinity : Infinity

  // Iterative deepening
  for (let depth=1; depth<=maxDepth; depth++){
    if (opts.yieldBetweenDepths){
      const res = await searchDepthAsync(board, side, depth, deadline)
      if (res) { best = res.move; bestScore = res.score }
    } else {
      const res = searchDepth(board, side, depth, deadline)
      if (res) { best = res.move; bestScore = res.score }
    }
    if (performance.now() > deadline) break
    if (opts.yieldBetweenDepths){
      // yield to event loop to keep UI responsive when running on main thread
      await new Promise<void>(r => setTimeout(r, 0))
    }
  }

  return best
}

async function searchDepthAsync(board: (Piece | null)[], side: Side, depth: number, deadline: number): Promise<{ move: Move, score: number } | null> {
  const moves = orderMoves(board, generateLegalMoves(board, side), side)
  if (moves.length === 0) return null
  let bestMove: Move = moves[0]!
  let bestScore = side === 'r' ? -Infinity : Infinity
  let lastYield = performance.now()
  for (const m of moves){
    if (performance.now() > deadline) break
    const b2 = applyMoveOnBoard(board, m)
    const s = -(await alphabetaAsync(b2, opponent(side), depth-1, -Infinity, Infinity, deadline))
    if (side === 'r'){
      if (s > bestScore){ bestScore = s; bestMove = m }
    } else {
      if (s < bestScore){ bestScore = s; bestMove = m }
    }
    if (performance.now() - lastYield > 8){ await new Promise<void>(r => setTimeout(r,0)); lastYield = performance.now() }
  }
  return { move: bestMove, score: bestScore }
}

async function alphabetaAsync(board: (Piece | null)[], side: Side, depth: number, alpha: number, beta: number, deadline: number): Promise<number> {
  if (performance.now() > deadline) return evaluate(board)
  if (depth === 0) return quiescence(board, side, alpha, beta, deadline)
  const moves = orderMoves(board, generateLegalMoves(board, side), side)
  if (moves.length === 0){
    return evaluate(board)
  }
  let lastYield = performance.now()
  if (side === 'r'){
    let value = -Infinity
    for (const m of moves){
      const b2 = applyMoveOnBoard(board, m)
      const score = -(await alphabetaAsync(b2, opponent(side), depth-1, -beta, -alpha, deadline))
      value = Math.max(value, score)
      alpha = Math.max(alpha, value)
      if (alpha >= beta) break
      if (performance.now() - lastYield > 8){ await new Promise<void>(r => setTimeout(r,0)); lastYield = performance.now() }
    }
    return value
  } else {
    let value = Infinity
    for (const m of moves){
      const b2 = applyMoveOnBoard(board, m)
      const score = -(await alphabetaAsync(b2, opponent(side), depth-1, -beta, -alpha, deadline))
      value = Math.min(value, score)
      beta = Math.min(beta, value)
      if (alpha >= beta) break
      if (performance.now() - lastYield > 8){ await new Promise<void>(r => setTimeout(r,0)); lastYield = performance.now() }
    }
    return value
  }
}

function searchDepth(board: (Piece | null)[], side: Side, depth: number, deadline: number): { move: Move, score: number } | null {
  const moves = orderMoves(board, generateLegalMoves(board, side), side)
  if (moves.length === 0) return null
  let bestMove: Move = moves[0]!
  let bestScore = side === 'r' ? -Infinity : Infinity

  for (const m of moves){
    if (performance.now() > deadline) break
    const b2 = applyMoveOnBoard(board, m)
    const s = -alphabeta(b2, opponent(side), depth-1, -Infinity, Infinity, deadline)
    if (side === 'r'){
      if (s > bestScore){ bestScore = s; bestMove = m }
    } else {
      if (s < bestScore){ bestScore = s; bestMove = m }
    }
  }
  return { move: bestMove, score: bestScore }
}

function opponent(s: Side): Side { return s === 'r' ? 'b' : 'r' }

function alphabeta(board: (Piece | null)[], side: Side, depth: number, alpha: number, beta: number, deadline: number): number {
  if (performance.now() > deadline) return evaluate(board)
  if (depth === 0) return quiescence(board, side, alpha, beta, deadline)

  const moves = orderMoves(board, generateLegalMoves(board, side), side)
  if (moves.length === 0){
    // Checkmate or stalemate approximated by evaluation
    return evaluate(board)
  }

  if (side === 'r'){
    let value = -Infinity
    for (const m of moves){
      const b2 = applyMoveOnBoard(board, m)
      const score = -alphabeta(b2, opponent(side), depth-1, -beta, -alpha, deadline)
      value = Math.max(value, score)
      alpha = Math.max(alpha, value)
      if (alpha >= beta) break
    }
    return value
  } else {
    let value = Infinity
    for (const m of moves){
      const b2 = applyMoveOnBoard(board, m)
      const score = -alphabeta(b2, opponent(side), depth-1, -beta, -alpha, deadline)
      value = Math.min(value, score)
      beta = Math.min(beta, value)
      if (alpha >= beta) break
    }
    return value
  }
}

function quiescence(board: (Piece | null)[], side: Side, alpha: number, beta: number, deadline: number): number {
  // Stand pat
  let stand = evaluate(board)
  if (side === 'r'){
    if (stand >= beta) return beta
    if (stand > alpha) alpha = stand
  } else {
    if (stand <= alpha) return alpha
    if (stand < beta) beta = stand
  }
  // Only capture moves to resolve tactical instability
  const captures = generateLegalMoves(board, side).filter(m => board[m.to])
  const ordered = captures.sort((a,b)=>{
    const pa = board[a.to] as Piece | null
    const pb = board[b.to] as Piece | null
    const va = pa ? (pieceValues[pa[1] as string] ?? 0) : 0
    const vb = pb ? (pieceValues[pb[1] as string] ?? 0) : 0
    return vb - va
  })
  if (side === 'r'){
    for (const m of ordered){
      if (performance.now() > deadline) break
      const b2 = applyMoveOnBoard(board, m)
      const opp = opponent(side)
      const score = -quiescence(b2, opp, -beta, -alpha, deadline)
      if (score >= beta) return beta
      if (score > alpha) alpha = score
    }
    return alpha
  } else {
    for (const m of ordered){
      if (performance.now() > deadline) break
      const b2 = applyMoveOnBoard(board, m)
      const opp = opponent(side)
      const score = -quiescence(b2, opp, -beta, -alpha, deadline)
      if (score <= alpha) return alpha
      if (score < beta) beta = score
    }
    return beta
  }
}
