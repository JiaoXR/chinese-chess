import React from 'react'
import { useGameStore } from '../store/gameStore'

export default function ResultOverlay(){
  const { show, text, restart, close } = useGameStore(s=>({
    show: s.ui.showResult,
    text: s.statusText,
    restart: s.restart,
    close: () => s.toggleResult(false),
  }))
  if (!show) return null
  return (
    <div className="overlay" style={{ backdropFilter:'blur(2px)' }}>
      <div className="panel" style={{ textAlign:'center' }}>
        <div style={{ fontSize:24, fontWeight:800, marginBottom:12 }}>{text || '对局结束'}</div>
        <div style={{ display:'flex', gap:8, justifyContent:'center' }}>
          <button className="btn primary" onClick={restart}>重新开始</button>
          <button className="btn" onClick={close}>关闭</button>
        </div>
      </div>
    </div>
  )
}

