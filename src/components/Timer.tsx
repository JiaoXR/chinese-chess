import React from 'react'
import { useGameStore, fmtTime } from '../store/gameStore'
import { Side } from '../logic/game'

export default function Timer({ side }: { side: Side }){
  const { timers, settings } = useGameStore(s=>({ timers: s.timers, settings: s.settings }))
  const t = timers[side]
  const isActive = timers.running && timers.active === side
  const label = side === 'r' ? '红方（你）' : '黑方（AI）'
  const step = Math.ceil(t.stepMs/1000)
  const stepPct = Math.max(0, Math.min(1, t.stepMs / (settings.stepSeconds*1000)))
  const ringStyle = {
    background: `conic-gradient(${isActive? '#4caf50' : '#bbb'} ${stepPct*360}deg, #eee 0)`
  } as React.CSSProperties
  return (
    <div className={`timer ${isActive ? 'active' : ''}`}>
      <div style={{ display:'flex', alignItems:'center' }}>
        <span className="ring" style={ringStyle} />
        <div>
          <div>{label}</div>
          <div className="tag">步时 {Math.max(0, step)}s</div>
        </div>
      </div>
      <div className="big">剩余 {fmtTime(t.totalMs)}</div>
    </div>
  )
}
