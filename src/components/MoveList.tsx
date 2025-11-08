import React from 'react'
import { useGameStore } from '../store/gameStore'
import { rc, Piece, initBoard, applyMoveOnBoard } from '../logic/game'
import { notationForMoves } from '../logic/notation'
import type { Move } from '../logic/game'

const LABEL: Record<string,string> = {
  rK:'帅', bK:'将', rR:'车', bR:'車', rN:'马', bN:'馬', rB:'相', bB:'象', rA:'仕', bA:'士', rC:'炮', bC:'砲', rP:'兵', bP:'卒'
}

export default function MoveList(){
  const { moves } = useGameStore(s=>({ moves: s.moveHistory }))
  const lines = notationForMoves(moves as Move[], initBoard())
  const rendered = pairMovesWithNumbers(lines)
  return (
    <div style={{ width:'100%', maxWidth:920, background:'#fff', border:'1px solid #eee', borderRadius:8, padding:8 }}>
      <div style={{ fontWeight:600, marginBottom:6 }}>棋谱</div>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:4 }}>
        {rendered.map((pair, i)=>{
          const [r, b] = pair
          return (
            <React.Fragment key={i}>
              <div style={{ fontSize:13 }}>{r ?? ''}</div>
              <div style={{ fontSize:13 }}>{b ?? ''}</div>
            </React.Fragment>
          )
        })}
      </div>
    </div>
  )
}

function pairMovesWithNumbers(lines: string[]): [string|undefined, string|undefined][]{
  const res: [string|undefined, string|undefined][] = []
  for (let i=0;i<lines.length;i+=2){
    const n = Math.floor(i/2)+1
    const left = lines[i] ? `${n}. ${lines[i]}` : undefined
    const right = lines[i+1]
    res.push([left, right])
  }
  return res
}
