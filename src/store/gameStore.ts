import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import { initBoard, Side, Move, Piece, applyMoveOnBoard, generateLegalMoves, generateLegalMovesFrom, isCheckmated, pieceAt, squareOfKing, isInCheck } from '../logic/game'
import { findBestMoveAsync } from '../logic/aiClient'
import { playSound } from '../logic/sound'

export type Difficulty = 'easy' | 'normal' | 'hard'

type Timers = {
  r: { totalMs: number, stepMs: number }
  b: { totalMs: number, stepMs: number }
  active: Side
  running: boolean
}

type UIState = {
  showSettings: boolean
  showResult: boolean
  replayActive: boolean
  replayIndex: number
  replayPlaying: boolean
}

export type GameState = {
  board: (Piece | null)[]
  sideToMove: Side
  selected: number | null
  legalFrom: number[]
  moveHistory: Move[]
  aiThinking: boolean
  statusText: string
  pieceIds: Record<number, string>
  basePieceIds: Record<number, string>
  viewBoard: (Piece | null)[] | null
  viewPieceIds: Record<number, string> | null
  timers: Timers
  settings: {
    difficulty: Difficulty
    stepSeconds: number
    totalMinutes: number
    sound: boolean
    theme: 'flat' | 'ink' | 'wood'
  }
  ui: UIState

  initialize: () => void
  startGame: () => void
  restart: () => void
  setSettings: (patch: Partial<GameState['settings']>) => void
  toggleSettings: (show?: boolean) => void
  toggleResult: (show?: boolean) => void
  selectSquare: (idx: number) => void
  playerMove: (to: number) => Promise<void>
  undo: () => void
  pause: () => void
  resume: () => void
  enterReplay: (index?: number) => void
  exitReplay: () => void
  setReplayIndex: (idx: number) => void
  first: () => void
  prev: () => void
  next: () => void
  last: () => void
  playReplay: () => void
  pauseReplay: () => void
}

const stepMs = (s: number) => Math.max(5, s) * 1000
const totalMs = (m: number) => Math.max(1, m) * 60 * 1000

export const useGameStore = create<GameState>()(devtools((set, get) => ({
  board: initBoard(),
  sideToMove: 'r',
  selected: null,
  legalFrom: [],
  moveHistory: [],
  aiThinking: false,
  statusText: '欢迎来到中国象棋',
  pieceIds: buildPieceIds(initBoard()),
  basePieceIds: buildPieceIds(initBoard()),
  viewBoard: null,
  viewPieceIds: null,
  timers: {
    r: { totalMs: totalMs(10), stepMs: stepMs(30) },
    b: { totalMs: totalMs(10), stepMs: stepMs(30) },
    active: 'r',
    running: false,
  },
  settings: {
    difficulty: 'normal',
    stepSeconds: 30,
    totalMinutes: 10,
    sound: true,
    theme: 'wood'
  },
  ui: {
    showSettings: false,
    showResult: false,
    replayActive: false,
    replayIndex: 0,
    replayPlaying: false,
  },

  initialize: () => {
    // start ticking timers
    if (typeof window !== 'undefined'){
      let last = performance.now()
      const tick = () => {
        const { timers } = get()
        const now = performance.now()
        const dt = now - last
        last = now
        if (timers.running){
          const active = timers.active
          set(({ timers }) => {
            const t = { ...timers }
            const sideTimer = t[active]
            sideTimer.stepMs = Math.max(0, sideTimer.stepMs - dt)
            sideTimer.totalMs = Math.max(0, sideTimer.totalMs - dt)
            return { timers: t }
          })

          const { timers: nt } = get()
          const sideTimer = nt[active]
          if (sideTimer.stepMs <= 0 || sideTimer.totalMs <= 0){
            // time over
            set({ timers: { ...nt, running: false }, statusText: active === 'r' ? '你超时，AI 获胜' : 'AI 超时，你获胜' })
          }
        }
        requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    }
  },

  startGame: () => {
    const { settings } = get()
    const b = initBoard()
    const ids = buildPieceIds(b)
    set({
      board: b,
      sideToMove: 'r',
      selected: null,
      legalFrom: [],
      moveHistory: [],
      statusText: '对局开始，红方先行',
      pieceIds: ids,
      basePieceIds: ids,
      timers: {
        r: { totalMs: totalMs(settings.totalMinutes), stepMs: stepMs(settings.stepSeconds) },
        b: { totalMs: totalMs(settings.totalMinutes), stepMs: stepMs(settings.stepSeconds) },
        active: 'r',
        running: true,
      }
    })
  },

  restart: () => get().startGame(),

  setSettings: (patch) => set(s => ({ settings: { ...s.settings, ...patch } })),
  toggleSettings: (show) => set(s => ({ ui: { ...s.ui, showSettings: show ?? !s.ui.showSettings } })),
  toggleResult: (show) => set(s => ({ ui: { ...s.ui, showResult: show ?? !s.ui.showResult } })),

  selectSquare: (idx) => {
    const { sideToMove, board } = get()
    const piece = pieceAt(board, idx)
    if (piece && piece[0] === sideToMove){
      const legal = generateLegalMovesFrom(board, idx).map(m => m.to)
      set({ selected: idx, legalFrom: legal })
      if (get().settings.sound) playSound('select')
    } else if (get().selected != null){
      // try move to
      get().playerMove(idx)
    }
  },

  playerMove: async (to) => {
    const { selected, sideToMove, board, aiThinking } = get()
    if (aiThinking || selected == null) return
    const legal = generateLegalMovesFrom(board, selected).find(m => m.to === to)
    if (!legal) return

    const newBoard = applyMoveOnBoard(board, legal)
    const newIds = { ...get().pieceIds }
    // update piece IDs mapping for animation
    const movingId = newIds[legal.from]
    if (movingId){
      delete newIds[legal.from]
      // remove captured piece id at destination if any
      if (newIds[legal.to]) delete newIds[legal.to]
      newIds[legal.to] = movingId
    }
    set(s => ({
      board: newBoard,
      sideToMove: s.sideToMove === 'r' ? 'b' : 'r',
      selected: null,
      legalFrom: [],
      moveHistory: [...s.moveHistory, legal],
      pieceIds: newIds,
      timers: {
        ...s.timers,
        active: s.timers.active === 'r' ? 'b' : 'r',
        [s.timers.active]: { ...s.timers[s.timers.active], stepMs: stepMs(s.settings.stepSeconds) }
      },
      statusText: ''
    }))
    if (get().settings.sound) playSound(legal.capture ? 'capture' : 'move')

    // check victory
    {
      const nextSide: Side = sideToMove === 'r' ? 'b' : 'r'
      const checkmate = isCheckmated(newBoard, nextSide)
      if (checkmate){
        set({ statusText: nextSide === 'r' ? '红方被将死，AI 获胜' : '黑方被将死，你获胜', timers: { ...get().timers, running: false }, ui: { ...get().ui, showResult: true } })
        return
      }
      // check warning
      const oppInCheck = isInCheck(newBoard, nextSide)
      if (oppInCheck){ set({ statusText: '将军！' }); if (get().settings.sound) playSound('check') }
    }

    // AI move if needed
    if (get().sideToMove === 'b'){
      // Allow UI to update immediately before heavy AI search
      set({ aiThinking: true, statusText: '🤖 思考中…' })
      const { difficulty } = get().settings
      const depth = difficulty === 'easy' ? 2 : difficulty === 'normal' ? 4 : 6
      setTimeout(async () => {
        try{
          const best = await findBestMoveAsync(newBoard, 'b', { depth, timeMs: 5000 })
          if (best){
            const b2 = applyMoveOnBoard(newBoard, best)
            const ids2 = { ...get().pieceIds }
            const movingId2 = ids2[best.from]
            if (movingId2){
              delete ids2[best.from]
              if (ids2[best.to]) delete ids2[best.to]
              ids2[best.to] = movingId2
            }
            set(s => ({
              board: b2,
              sideToMove: 'r',
              moveHistory: [...s.moveHistory, best],
              pieceIds: ids2,
              timers: {
                ...s.timers,
                active: 'r',
                b: { ...s.timers.b, stepMs: stepMs(s.settings.stepSeconds) }
              },
              statusText: ''
            }))
            if (get().settings.sound) playSound(best.capture ? 'capture' : 'move')

            const over = isCheckmated(b2, 'r')
            if (over){
              set({ statusText: '红方被将死，AI 获胜', timers: { ...get().timers, running: false }, ui: { ...get().ui, showResult: true } })
            }
            else {
              const inCheck = isInCheck(b2, 'r')
              if (inCheck) { set({ statusText: '被将！小心应对' }); if (get().settings.sound) playSound('check') }
            }
          }
        } finally{
          set({ aiThinking: false })
        }
      }, 0)
    }
  },

  undo: () => {
    const { moveHistory, board, aiThinking } = get()
    if (aiThinking || moveHistory.length === 0) return
    // undo one full ply
    const remaining = moveHistory.slice(0, moveHistory.length - 1)
    const { b, side, ids } = replayWithIds(remaining, get().basePieceIds)
    set(s => ({
      board: b,
      moveHistory: remaining,
      sideToMove: side,
      selected: null,
      legalFrom: [],
      pieceIds: ids,
      timers: {
        ...s.timers,
        active: side,
      },
      statusText: '已悔棋'
    }))
  }
  ,
  pause: () => set(s => ({ timers: { ...s.timers, running: false } })),
  resume: () => set(s => ({ timers: { ...s.timers, running: true } })),
  enterReplay: (index) => {
    const total = get().moveHistory.length
    const idx = Math.min(total, Math.max(0, index ?? total))
    const snap = snapshotAt(get, idx)
    set(s => ({ ui: { ...s.ui, replayActive: true, replayIndex: idx, replayPlaying: false }, viewBoard: snap.board, viewPieceIds: snap.ids }))
  },
  exitReplay: () => set(s => ({ ui: { ...s.ui, replayActive: false, replayPlaying: false }, viewBoard: null, viewPieceIds: null })),
  setReplayIndex: (idx) => {
    const total = get().moveHistory.length
    const i = Math.min(total, Math.max(0, idx))
    const snap = snapshotAt(get, i)
    set(s => ({ ui: { ...s.ui, replayIndex: i }, viewBoard: snap.board, viewPieceIds: snap.ids }))
  },
  first: () => get().setReplayIndex(0),
  prev: () => get().setReplayIndex(get().ui.replayIndex - 1),
  next: () => get().setReplayIndex(get().ui.replayIndex + 1),
  last: () => get().setReplayIndex(get().moveHistory.length),
  playReplay: () => {
    if (!get().ui.replayActive) get().enterReplay()
    set(s => ({ ui: { ...s.ui, replayPlaying: true } }))
    let last = performance.now()
    const tick = () => {
      const { ui, moveHistory } = get()
      if (!ui.replayPlaying) return
      const now = performance.now()
      if (now - last >= 600){
        last = now
        const next = Math.min(moveHistory.length, ui.replayIndex + 1)
        get().setReplayIndex(next)
        if (next === moveHistory.length){ set(s => ({ ui: { ...s.ui, replayPlaying: false } })); return }
      }
      requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  },
  pauseReplay: () => set(s => ({ ui: { ...s.ui, replayPlaying: false } })),
})))

// Utility formatters for UI
export const fmtTime = (ms: number) => {
  const sec = Math.floor(ms/1000)
  const m = Math.floor(sec/60)
  const s = sec % 60
  return `${m}:${s.toString().padStart(2,'0')}`
}

// Build stable IDs per piece from initial board
function buildPieceIds(board: (Piece | null)[]): Record<number, string>{
  const ids: Record<number, string> = {}
  const counters: Record<string, number> = {}
  for (let i=0;i<board.length;i++){
    const p = board[i]
    if (!p) continue
    const key = p
    const n = (counters[key] = (counters[key] ?? 0) + 1)
    ids[i] = `${key}-${n}`
  }
  return ids
}

function replayWithIds(moves: Move[], baseIds: Record<number,string>){
  let b = initBoard()
  let side: Side = 'r'
  let ids: Record<number,string> = { ...baseIds }
  for (const mv of moves){
    b = applyMoveOnBoard(b, mv)
    // update ids
    const movingId = ids[mv.from]
    if (movingId){
      delete ids[mv.from]
      if (ids[mv.to]) delete ids[mv.to]
      ids[mv.to] = movingId
    }
    side = side === 'r' ? 'b' : 'r'
  }
  return { b, side, ids }
}

function snapshotAt(getter: () => GameState, ply: number){
  const st = getter()
  const moves = st.moveHistory.slice(0, ply)
  const { b, ids } = replayWithIds(moves, st.basePieceIds)
  return { board: b, ids }
}
