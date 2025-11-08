import React, { useMemo } from 'react'
import { useGameStore } from '../store/gameStore'
import { rc, pieceAt, isInCheck, squareOfKing } from '../logic/game'
import PieceView from './Piece'

const gridW = 9, gridH = 10

function River(){
  return (
    <g>
      <rect x={0} y={40} width={100} height={20} fill="transparent" />
      <text x={25} y={53} textAnchor="middle" dominantBaseline="middle" fontSize={28} fill="#6b4f2e" opacity={.4}>楚河</text>
      <text x={75} y={53} textAnchor="middle" dominantBaseline="middle" fontSize={28} fill="#6b4f2e" opacity={.4}>汉界</text>
    </g>
  )
}

function Palace(){
  const lines = [] as JSX.Element[]
  // top palace (columns 3..5, rows 0..2)
  lines.push(<line key="t1" x1={(3/8)*100} y1={(0/9)*100} x2={(5/8)*100} y2={(2/9)*100} stroke="#7a5c3a" strokeWidth={1.5}/>)
  lines.push(<line key="t2" x1={(5/8)*100} y1={(0/9)*100} x2={(3/8)*100} y2={(2/9)*100} stroke="#7a5c3a" strokeWidth={1.5}/>)
  // bottom palace (rows 7..9)
  lines.push(<line key="b1" x1={(3/8)*100} y1={(7/9)*100} x2={(5/8)*100} y2={(9/9)*100} stroke="#7a5c3a" strokeWidth={1.5}/>)
  lines.push(<line key="b2" x1={(5/8)*100} y1={(7/9)*100} x2={(3/8)*100} y2={(9/9)*100} stroke="#7a5c3a" strokeWidth={1.5}/>)
  return <g>{lines}</g>
}

export default function Board(){
  const {
    board, sideToMove, selected, legalFrom, aiThinking, pieceIds, moveHistory,
    viewBoard, viewPieceIds, ui, selectSquare
  } = useGameStore(s=>({
    board: s.board,
    sideToMove: s.sideToMove,
    selected: s.selected,
    legalFrom: s.legalFrom,
    aiThinking: s.aiThinking,
    pieceIds: s.pieceIds,
    moveHistory: s.moveHistory,
    viewBoard: s.viewBoard,
    viewPieceIds: s.viewPieceIds,
    ui: s.ui,
    selectSquare: s.selectSquare,
  }))

  const handleClick = (i: number) => {
    if (aiThinking || ui.replayActive) return
    // only allow selecting red pieces on player's turn
    const p = pieceAt(board, i)
    if (p && p[0] !== 'r' && selected == null) return
    selectSquare(i)
  }

  const lines = [] as JSX.Element[]
  for (let r=0;r<gridH;r++){
    const y = (r/(gridH-1))*100
    lines.push(<line key={`h${r}`} x1={0} y1={y} x2={100} y2={y} stroke="#7a5c3a" strokeWidth={1.5}/>)
  }
  for (let c=0;c<gridW;c++){
    const x = (c/(gridW-1))*100
    if (c===0 || c===gridW-1){
      lines.push(<line key={`v${c}`} x1={x} y1={0} x2={x} y2={100} stroke="#7a5c3a" strokeWidth={1.5}/>)
    } else {
      // split by river
      lines.push(<line key={`v${c}t`} x1={x} y1={0} x2={x} y2={(4/9)*100} stroke="#7a5c3a" strokeWidth={1.5}/>)
      lines.push(<line key={`v${c}b`} x1={x} y1={(5/9)*100} x2={x} y2={100} stroke="#7a5c3a" strokeWidth={1.5}/>)
    }
  }

  // noop

  const highlight = new Set(legalFrom)

  function GridLabels(){
    const colLabels = Array.from({length:9}, (_,i)=>i+1)
    const rowLabels = Array.from({length:10}, (_,i)=>i+1)
    return (
      <g fill="#6b4f2e" opacity={0.7} fontSize={3} textAnchor="middle" pointerEvents="none">
        {colLabels.map((n,i)=>{
          const x = (i/(gridW-1))*100
          return (
            <g key={`cx-${i}`}>
              <text x={x} y={-2}>{n}</text>
              <text x={x} y={102}>{n}</text>
            </g>
          )
        })}
        {rowLabels.map((n,i)=>{
          const y = (i/(gridH-1))*100
          return (
            <g key={`ry-${i}`} textAnchor="end">
              <text x={-3} y={y+1}>{n}</text>
              <text x={103} y={y+1} textAnchor="start">{n}</text>
            </g>
          )
        })}
      </g>
    )
  }

  const currentBoard = ui.replayActive && viewBoard ? viewBoard : board
  const currentIds = ui.replayActive && viewPieceIds ? viewPieceIds : pieceIds
  const last = ui.replayActive ? moveHistory[Math.max(0, ui.replayIndex - 1)] : moveHistory[moveHistory.length - 1]
  const checkSq = isInCheck(currentBoard, sideToMove) ? squareOfKing(currentBoard, sideToMove) : -1

  return (
    <svg viewBox="-5 -5 110 110" preserveAspectRatio="xMidYMid meet" width="100%" height="100%">
      <rect x={0} y={0} width={100} height={100} fill="transparent" />
      {lines}
      <Palace />
      <River />
      <GridLabels />
      {/* clickable cells */}
      {Array.from({ length: 90}).map((_,i)=>{
        const { r, c } = rc(i)
        const x = (c/(gridW-1))*100
        const y = (r/(gridH-1))*100
        const isSel = selected === i
        const isMove = highlight.has(i)
        return (
          <g key={`cell-${i}`} onPointerDown={()=>handleClick(i)} style={{ cursor:'pointer' }}>
            {isSel && <circle cx={x} cy={y} r={3.5} fill="#4caf50" opacity={.25} />}
            {isMove && <circle cx={x} cy={y} r={2.4} fill="#4caf50" opacity={.25} />}
          </g>
        )
      })}

      {/* last move highlight */}
      {last && (
        <>
          {(() => { const { r, c } = rc(last.from); const x = (c/(gridW-1))*100, y = (r/(gridH-1))*100; return <circle className="last-move" cx={x} cy={y} r={2.6} /> })()}
          {(() => { const { r, c } = rc(last.to); const x = (c/(gridW-1))*100, y = (r/(gridH-1))*100; return <circle className="last-move" cx={x} cy={y} r={2.6} /> })()}
        </>
      )}

      {/* in-check highlight */}
      {checkSq >= 0 && (()=>{ const { r, c } = rc(checkSq); const x=(c/(gridW-1))*100, y=(r/(gridH-1))*100; return <circle className="in-check" cx={x} cy={y} r={3.4} /> })()}

      {/* pieces */}
      {currentBoard.map((p, i)=>{
        if (!p) return null
        const { r, c } = rc(i)
        const x = (c/(gridW-1))*100
        const y = (r/(gridH-1))*100
        return (
          <g key={currentIds[i] ?? `p-${i}`} onPointerDown={()=>handleClick(i)}>
            <PieceView x={x} y={y} piece={p} selected={selected===i} blip={last && last.to === i} />
          </g>
        )
      })}
    </svg>
  )
}
