import React, { useEffect } from 'react'
import { useGameStore } from '../store/gameStore'

export default function ReplayControls(){
  const {
    ui, moveHistory,
    enterReplay, exitReplay, setReplayIndex, first, prev, next, last, playReplay, pauseReplay
  } = useGameStore(s=>({
    ui: s.ui,
    moveHistory: s.moveHistory,
    enterReplay: s.enterReplay,
    exitReplay: s.exitReplay,
    setReplayIndex: s.setReplayIndex,
    first: s.first,
    prev: s.prev,
    next: s.next,
    last: s.last,
    playReplay: s.playReplay,
    pauseReplay: s.pauseReplay,
  }))

  useEffect(()=>{
    // auto-enter replay when user has at least one move and not active
  },[])

  const active = ui.replayActive
  const idx = ui.replayIndex
  const total = moveHistory.length
  if (total === 0) return null

  return (
    <div style={{ display:'flex', gap:8, alignItems:'center', justifyContent:'space-between', width:'100%', maxWidth:920 }}>
      <div style={{ display:'flex', gap:8 }}>
        {!active ? (
          <button className="btn" onClick={()=>enterReplay(total)}>回放</button>
        ) : (
          <>
            <button className="btn" onClick={first}>|⟸</button>
            <button className="btn" onClick={prev}>⟸</button>
            {ui.replayPlaying ? (
              <button className="btn" onClick={pauseReplay}>暂停</button>
            ) : (
              <button className="btn" onClick={playReplay}>播放</button>
            )}
            <button className="btn" onClick={next}>⟹</button>
            <button className="btn" onClick={last}>⟹|</button>
            <button className="btn" onClick={exitReplay}>退出回放</button>
          </>
        )}
      </div>
      {active && (
        <div style={{ fontSize:12, color:'#666' }}>进度 {idx}/{total}</div>
      )}
    </div>
  )
}

