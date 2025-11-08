import React from 'react'
import { Piece } from '../logic/game'

const TEXT_MAP: Record<string, string> = {
  rK: '帅', bK: '将',
  rR: '车', bR: '車',
  rN: '马', bN: '馬',
  rB: '相', bB: '象',
  rA: '仕', bA: '士',
  rC: '炮', bC: '砲',
  rP: '兵', bP: '卒',
}

export default function PieceView({ x, y, piece, selected, blip }: { x: number, y: number, piece: Piece, selected?: boolean, blip?: boolean }){
  const isRed = piece[0] === 'r'
  const fill = '#fff8e1'
  const stroke = isRed ? '#c0392b' : '#2c3e50'
  const text = TEXT_MAP[piece]
  return (
    <g className={`piece${blip ? ' piece-blip':''}`} transform={`translate(${x}, ${y})`}>
      <circle cx={0} cy={0} r={3.6} fill={fill} stroke={stroke} strokeWidth={1.4} />
      <circle cx={0} cy={0} r={3.2} fill="transparent" stroke={stroke} strokeWidth={0.6} />
      <text x={0} y={0.4} textAnchor="middle" fontSize={3.2} fill={stroke} fontWeight={700}>{text}</text>
      {selected && <circle cx={0} cy={0} r={4.2} fill="none" stroke="#4caf50" strokeWidth={0.8} opacity={.8} />}
    </g>
  )
}
