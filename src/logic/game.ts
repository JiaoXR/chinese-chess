export type Side = 'r' | 'b'
export type PieceType = 'K' | 'A' | 'B' | 'N' | 'R' | 'C' | 'P'
export type Piece = `${Side}${PieceType}`

export type Move = {
  from: number
  to: number
  capture?: Piece | null
}

export const idx = (row: number, col: number) => row * 9 + col
export const rc = (i: number) => ({ r: Math.floor(i / 9), c: i % 9 })

export function initBoard(): (Piece | null)[] {
  const b: (Piece | null)[] = Array(90).fill(null)
  const place = (row: number, col: number, p: Piece) => { b[idx(row, col)] = p }

  // Black top
  const back: PieceType[] = ['R','N','B','A','K','A','B','N','R']
  back.forEach((t, c) => place(0, c, `b${t}` as Piece))
  place(2, 1, 'bC' as Piece); place(2, 7, 'bC' as Piece)
  for (const c of [0,2,4,6,8]) place(3, c, 'bP' as Piece)

  // Red bottom
  back.forEach((t, c) => place(9, c, `r${t}` as Piece))
  place(7, 1, 'rC' as Piece); place(7, 7, 'rC' as Piece)
  for (const c of [0,2,4,6,8]) place(6, c, 'rP' as Piece)

  return b
}

export function pieceAt(board: (Piece | null)[], i: number): Piece | null { return board[i] ?? null }

export function squareOfKing(board: (Piece | null)[], side: Side): number {
  for (let i=0;i<90;i++) if (board[i] === `${side}K`) return i
  return -1
}

const inPalace = (side: Side, r: number, c: number) => {
  if (side === 'b') return r >= 0 && r <= 2 && c >= 3 && c <= 5
  return r >= 7 && r <= 9 && c >= 3 && c <= 5
}

const onBoard = (r: number, c: number) => r >= 0 && r < 10 && c >= 0 && c < 9

const sameSide = (a?: Piece | null, b?: Piece | null) => !!a && !!b && a[0] === b[0]

export function applyMoveOnBoard(board: (Piece | null)[], mv: Move): (Piece | null)[] {
  const b = board.slice()
  const moving = b[mv.from]!
  b[mv.from] = null
  b[mv.to] = moving
  return b
}

export function generatePseudoMoves(board: (Piece | null)[], side: Side): Move[] {
  const moves: Move[] = []
  const push = (from: number, to: number) => {
    const cap = board[to]
    if (!cap || cap[0] !== side){
      moves.push({ from, to, capture: cap ?? undefined })
    }
  }

  for (let i=0;i<90;i++){
    const p = board[i]
    if (!p || p[0] !== side) continue
    const { r, c } = rc(i)
    const type = p[1] as PieceType

    if (type === 'R'){
      // rook-like lines
      const dirs: ReadonlyArray<readonly [number, number]> = [[1,0],[-1,0],[0,1],[0,-1]] as const
      for (const [dr,dc] of dirs){
        let rr = r+dr, cc = c+dc
        while (onBoard(rr,cc)){
          const j = idx(rr,cc)
          if (!board[j]){ push(i,j) }
          else { if (!sameSide(board[i], board[j])) push(i,j); break }
          rr+=dr; cc+=dc
        }
      }
    }
    else if (type === 'C'){
      // cannon: move like rook without capture; capture by jumping exactly one piece
      const dirs: ReadonlyArray<readonly [number, number]> = [[1,0],[-1,0],[0,1],[0,-1]] as const
      for (const [dr,dc] of dirs){
        let rr = r+dr, cc = c+dc
        // non-capture moves until a screen piece encountered
        while (onBoard(rr,cc)){
          const j = idx(rr,cc)
          if (!board[j]){ push(i,j) } else { break }
          rr+=dr; cc+=dc
        }
        // jump exactly one screen to capture
        rr+=dr; cc+=dc
        while (onBoard(rr,cc)){
          const j = idx(rr,cc)
          if (board[j]){ if (!sameSide(board[i], board[j])) push(i,j); break }
          rr+=dr; cc+=dc
        }
      }
    }
    else if (type === 'N'){
      // knight with leg block
      const deltas: ReadonlyArray<readonly [number, number, number, number]> = [
        [-2,-1, -1,0],[-2,1, -1,0],
        [2,-1, 1,0],[2,1, 1,0],
        [-1,-2, 0,-1], [1,-2, 0,-1],
        [-1,2, 0,1], [1,2, 0,1]
      ] as const
      for (const [dr,dc, lr,lc] of deltas){
        const br = r+lr, bc = c+lc
        if (!onBoard(br,bc) || board[idx(br,bc)]) continue // leg blocked
        const rr = r+dr, cc = c+dc
        if (!onBoard(rr,cc)) continue
        const j = idx(rr,cc)
        if (!sameSide(board[i], board[j])) push(i,j)
      }
    }
    else if (type === 'B'){
      // elephant: diag 2, eye block, cannot cross river
      const deltas: ReadonlyArray<readonly [number, number]> = [[2,2],[2,-2],[-2,2],[-2,-2]] as const
      for (const [dr,dc] of deltas){
        const mr = r + dr/2, mc = c + dc/2
        const rr = r + dr, cc = c + dc
        if (!onBoard(rr,cc)) continue
        // river restriction
        if (side === 'b' && rr > 4) continue
        if (side === 'r' && rr < 5) continue
        if (board[idx(mr,mc)]) continue
        const j = idx(rr,cc)
        if (!sameSide(board[i], board[j])) push(i,j)
      }
    }
    else if (type === 'A'){
      // advisor: diag 1 inside palace
      const deltas: ReadonlyArray<readonly [number, number]> = [[1,1],[1,-1],[-1,1],[-1,-1]] as const
      for (const [dr,dc] of deltas){
        const rr = r+dr, cc = c+dc
        if (!onBoard(rr,cc) || !inPalace(side, rr, cc)) continue
        const j = idx(rr,cc)
        if (!sameSide(board[i], board[j])) push(i,j)
      }
    }
    else if (type === 'K'){
      const deltas: ReadonlyArray<readonly [number, number]> = [[1,0],[-1,0],[0,1],[0,-1]] as const
      for (const [dr,dc] of deltas){
        const rr = r+dr, cc = c+dc
        if (!onBoard(rr,cc) || !inPalace(side, rr, cc)) continue
        const j = idx(rr,cc)
        if (!sameSide(board[i], board[j])) push(i,j)
      }
      // Note: flying general handled in check detector, not as a move
    }
    else if (type === 'P'){
      const dir = side === 'r' ? -1 : 1
      const forward: [number, number] = [r+dir, c]
      const moveset: Array<[number, number]> = []
      if (onBoard(forward[0], forward[1])) moveset.push([forward[0], forward[1]])
      if ((side === 'r' && r <= 4) || (side === 'b' && r >= 5)){
        for (const [dr,dc] of [[0,1],[0,-1]] as const){
          const rr = r+dr, cc = c+dc
          if (onBoard(rr,cc)) moveset.push([rr,cc])
        }
      }
      for (const [rr,cc] of moveset){
        const j = idx(rr,cc)
        if (!sameSide(board[i], board[j])) push(i,j)
      }
    }
  }

  return moves
}

export function generatePseudoMovesFrom(board: (Piece | null)[], from: number): Move[] {
  const p = board[from]
  if (!p) return []
  const side = p[0] as Side
  const { r, c } = rc(from)
  const type = p[1] as PieceType
  const moves: Move[] = []
  const push = (to: number) => {
    const cap = board[to]
    if (!cap || cap[0] !== side){ moves.push({ from, to, capture: cap ?? undefined }) }
  }
  if (type === 'R'){
    const dirs: ReadonlyArray<readonly [number, number]> = [[1,0],[-1,0],[0,1],[0,-1]] as const
    for (const [dr,dc] of dirs){
      let rr = r+dr, cc = c+dc
      while (onBoard(rr,cc)){
        const j = idx(rr,cc)
        if (!board[j]) push(j); else { if (!sameSide(board[from], board[j])) push(j); break }
        rr+=dr; cc+=dc
      }
    }
  }
  else if (type === 'C'){
    const dirs: ReadonlyArray<readonly [number, number]> = [[1,0],[-1,0],[0,1],[0,-1]] as const
    for (const [dr,dc] of dirs){
      let rr = r+dr, cc = c+dc
      while (onBoard(rr,cc)){
        const j = idx(rr,cc)
        if (!board[j]) push(j); else { break }
        rr+=dr; cc+=dc
      }
      rr+=dr; cc+=dc
      while (onBoard(rr,cc)){
        const j = idx(rr,cc)
        if (board[j]){ if (!sameSide(board[from], board[j])) push(j); break }
        rr+=dr; cc+=dc
      }
    }
  }
  else if (type === 'N'){
    const deltas: ReadonlyArray<readonly [number, number, number, number]> = [
      [-2,-1, -1,0],[-2,1, -1,0],
      [2,-1, 1,0],[2,1, 1,0],
      [-1,-2, 0,-1], [1,-2, 0,-1],
      [-1,2, 0,1], [1,2, 0,1]
    ] as const
    for (const [dr,dc, lr,lc] of deltas){
      const br = r+lr, bc = c+lc
      if (!onBoard(br,bc) || board[idx(br,bc)]) continue
      const rr = r+dr, cc = c+dc
      if (!onBoard(rr,cc)) continue
      const j = idx(rr,cc)
      if (!sameSide(board[from], board[j])) push(j)
    }
  }
  else if (type === 'B'){
    const deltas: ReadonlyArray<readonly [number, number]> = [[2,2],[2,-2],[-2,2],[-2,-2]] as const
    for (const [dr,dc] of deltas){
      const mr = r + dr/2, mc = c + dc/2
      const rr = r + dr, cc = c + dc
      if (!onBoard(rr,cc)) continue
      if (side === 'b' && rr > 4) continue
      if (side === 'r' && rr < 5) continue
      if (board[idx(mr,mc)]) continue
      const j = idx(rr,cc)
      if (!sameSide(board[from], board[j])) push(j)
    }
  }
  else if (type === 'A'){
    const deltas: ReadonlyArray<readonly [number, number]> = [[1,1],[1,-1],[-1,1],[-1,-1]] as const
    for (const [dr,dc] of deltas){
      const rr = r+dr, cc = c+dc
      if (!onBoard(rr,cc) || !inPalace(side, rr, cc)) continue
      const j = idx(rr,cc)
      if (!sameSide(board[from], board[j])) push(j)
    }
  }
  else if (type === 'K'){
    const deltas: ReadonlyArray<readonly [number, number]> = [[1,0],[-1,0],[0,1],[0,-1]] as const
    for (const [dr,dc] of deltas){
      const rr = r+dr, cc = c+dc
      if (!onBoard(rr,cc) || !inPalace(side, rr, cc)) continue
      const j = idx(rr,cc)
      if (!sameSide(board[from], board[j])) push(j)
    }
  }
  else if (type === 'P'){
    const dir = side === 'r' ? -1 : 1
    const forward: [number, number] = [r+dir, c]
    const moveset: Array<[number, number]> = []
    if (onBoard(forward[0], forward[1])) moveset.push([forward[0], forward[1]])
    if ((side === 'r' && r <= 4) || (side === 'b' && r >= 5)){
      for (const [dr,dc] of [[0,1],[0,-1]] as const){
        const rr = r+dr, cc = c+dc
        if (onBoard(rr,cc)) moveset.push([rr,cc])
      }
    }
    for (const [rr,cc] of moveset){
      const j = idx(rr,cc)
      if (!sameSide(board[from], board[j])) push(j)
    }
  }
  return moves
}

export function generateLegalMovesFrom(board: (Piece | null)[], from: number): Move[] {
  const p = board[from]
  if (!p) return []
  const side = p[0] as Side
  const pseudo = generatePseudoMovesFrom(board, from)
  const legal: Move[] = []
  for (const m of pseudo){
    const { legal: ok } = makeMove(board, m)
    if (ok) legal.push(m)
  }
  return legal
}

export function isSquareAttacked(board: (Piece | null)[], sq: number, by: Side): boolean {
  // Explicit flying general check
  const { c } = rc(sq)
  const enemyKing = `${by}K` as Piece
  // look up and down on the same file for enemy king with no pieces between
  let rr = rc(sq).r - 1
  while (rr >= 0){
    const p = board[idx(rr,c)]
    if (p){
      if (p === enemyKing) return true
      break
    }
    rr--
  }
  rr = rc(sq).r + 1
  while (rr < 10){
    const p = board[idx(rr,c)]
    if (p){
      if (p === enemyKing) return true
      break
    }
    rr++
  }

  // General attacks via pseudo moves
  const pseudo = generatePseudoMoves(board, by)
  for (const m of pseudo) if (m.to === sq) return true
  return false
}

export function makeMove(board: (Piece | null)[], mv: Move): { board: (Piece | null)[], legal: boolean }{
  const b2 = applyMoveOnBoard(board, mv)
  const moverSide = (board[mv.from] as Piece)[0] as Side
  // illegal if own king in check
  const kingSq = squareOfKing(b2, moverSide)
  const inCheck = isSquareAttacked(b2, kingSq, moverSide === 'r' ? 'b' : 'r')
  return { board: b2, legal: !inCheck }
}

export function generateLegalMoves(board: (Piece | null)[], side: Side): Move[] {
  const pseudo = generatePseudoMoves(board, side)
  const legal: Move[] = []
  for (const m of pseudo){
    const { legal: ok } = makeMove(board, m)
    if (ok) legal.push(m)
  }
  return legal
}

export function isInCheck(board: (Piece | null)[], side: Side): boolean {
  const k = squareOfKing(board, side)
  if (k < 0) return false
  return isSquareAttacked(board, k, side === 'r' ? 'b' : 'r')
}

export function isCheckmated(board: (Piece | null)[], side: Side): boolean {
  if (!isInCheck(board, side)) return false
  const legal = generateLegalMoves(board, side)
  return legal.length === 0
}
