import type { Move, Piece, Side } from './game'

let worker: Worker | null = null
let workerDisabled = false
let seq = 1
const pending = new Map<number, (m: Move | null) => void>()

function ensureWorker(){
  if (workerDisabled) return null
  if (!worker){
    try{
      // Some browsers block module workers under file:// protocol
      if (typeof window !== 'undefined' && window.location && window.location.protocol === 'file:'){
        workerDisabled = true
        return null
      }
      worker = new Worker(new URL('./aiWorker.ts', import.meta.url), { type: 'module' })
      worker.onerror = () => { workerDisabled = true; worker?.terminate(); worker = null }
      worker.onmessage = (ev: MessageEvent<{ id: number, move: Move | null }>) => {
        const { id, move } = ev.data
        const cb = pending.get(id)
        if (cb){ pending.delete(id); cb(move) }
      }
    } catch {
      workerDisabled = true
      worker = null
    }
  }
  return worker
}

export function findBestMoveAsync(board: (Piece | null)[], side: Side, opts: { depth?: number, timeMs?: number, yieldBetweenDepths?: boolean } = {}): Promise<Move | null> {
  if (typeof window === 'undefined' || typeof Worker === 'undefined'){
    const fopts = { depth: Math.min(3, opts.depth ?? 3), timeMs: Math.min(1200, opts.timeMs ?? 1200), yieldBetweenDepths: true }
    return import('./ai').then(m => m.findBestMove(board, side, fopts))
  }
  const w = ensureWorker()
  if (!w){
    // fallback on environments where worker is disabled (e.g., file://)
    const fopts = { depth: Math.min(3, opts.depth ?? 3), timeMs: Math.min(1200, opts.timeMs ?? 1200), yieldBetweenDepths: true }
    return import('./ai').then(m => m.findBestMove(board, side, fopts))
  }
  const id = seq++
  return new Promise<Move | null>((resolve) => {
    pending.set(id, resolve)
    try{
      w.postMessage({ id, board, side, opts })
    } catch {
      pending.delete(id)
      resolve(null)
    }
  })
}
