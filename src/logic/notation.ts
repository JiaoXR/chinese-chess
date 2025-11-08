import { Piece, Side, rc, applyMoveOnBoard } from './game'

const CN_NUM = ['一','二','三','四','五','六','七','八','九']

const NAME: Record<Piece, string> = {
  rK:'帅', rR:'车', rN:'马', rB:'相', rA:'仕', rC:'炮', rP:'兵',
  bK:'将', bR:'車', bN:'馬', bB:'象', bA:'士', bC:'砲', bP:'卒'
}

function fileNum(side: Side, c: number){
  const n = side === 'r' ? (9 - c) : (c + 1)
  return CN_NUM[n - 1]
}

function isForward(side: Side, fromR: number, toR: number){
  if (side === 'r') return toR < fromR
  return toR > fromR
}

function steps(fromR: number, toR: number){
  const d = Math.abs(toR - fromR)
  return CN_NUM[Math.max(1, Math.min(9, d)) - 1]
}

function disambiguateFrontBack(board: (Piece | null)[], from: number){
  const p = board[from] as Piece
  const { r: fr, c } = rc(from)
  // count same type pieces at same file
  const sameFile: number[] = []
  for (let i=0;i<90;i++){
    if (board[i] === p){ const { c: cc } = rc(i); if (cc === c) sameFile.push(i) }
  }
  if (sameFile.length <= 1) return ''
  // Front means closer to opponent
  const side = p[0] as Side
  const isFront = side === 'r'
    ? sameFile.every(i => rc(i).r >= fr)
    : sameFile.every(i => rc(i).r <= fr)
  return isFront ? '前' : '后'
}

export function moveToNotation(board: (Piece | null)[], from: number, to: number): string {
  const p = board[from] as Piece | null
  if (!p) return ''
  const side = p[0] as Side
  const type = p[1]
  const fromRC = rc(from), toRC = rc(to)
  const prefix = disambiguateFrontBack(board, from)
  const name = NAME[p as Piece]
  const fromFile = fileNum(side, fromRC.c)
  if (toRC.r === fromRC.r){
    // horizontal move
    const action = '平'
    const target = fileNum(side, toRC.c)
    return `${prefix}${name}${fromFile}${action}${target}`
  }
  const action = isForward(side, fromRC.r, toRC.r) ? '进' : '退'
  // pieces using step count: 車炮帅将兵卒
  if (type === 'R' || type === 'C' || type === 'K' || type === 'P'){
    const s = steps(fromRC.r, toRC.r)
    return `${prefix}${name}${fromFile}${action}${s}`
  }
  // pieces using target file numeral: 馬相仕象士
  const target = fileNum(side, toRC.c)
  return `${prefix}${name}${fromFile}${action}${target}`
}

export function notationForMoves(moves: { from:number, to:number, capture?: Piece | null }[], baseBoard: (Piece | null)[]): string[]{
  let b = baseBoard.slice()
  const lines: string[] = []
  for (let i=0;i<moves.length;i++){
    const m = moves[i]
    const text = moveToNotation(b, m.from, m.to)
    lines.push(text)
    b = applyMoveOnBoard(b, m)
  }
  return lines
}

