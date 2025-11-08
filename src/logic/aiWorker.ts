// Web Worker that runs AI search off the main thread
import { findBestMove } from './ai'
import type { Move, Piece, Side } from './game'

type Req = { id: number, board: (Piece | null)[], side: Side, opts?: { depth?: number, timeMs?: number, yieldBetweenDepths?: boolean } }
type Res = { id: number, move: Move | null }

self.onmessage = (ev: MessageEvent<Req>) => {
  const { id, board, side, opts } = ev.data
  Promise.resolve(findBestMove(board, side, opts)).then((move) => {
    const res: Res = { id, move }
    ;(self as any).postMessage(res)
  })
}
