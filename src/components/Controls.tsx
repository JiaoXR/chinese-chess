import React from 'react'
import { useGameStore } from '../store/gameStore'

export default function Controls(){
  const { startGame, restart, undo, toggleSettings, pause, resume, aiThinking, timers } = useGameStore(s=>({
    startGame: s.startGame,
    restart: s.restart,
    undo: s.undo,
    toggleSettings: s.toggleSettings,
    pause: s.pause,
    resume: s.resume,
    aiThinking: s.aiThinking,
    timers: s.timers,
  }))

  return (
    <>
      <button className="btn primary" onClick={startGame}>开始</button>
      <button className="btn" onClick={undo} disabled={aiThinking}>悔棋</button>
      <button className="btn" onClick={restart}>重开</button>
      {timers.running ? (
        <button className="btn" onClick={pause}>暂停</button>
      ) : (
        <button className="btn" onClick={resume}>继续</button>
      )}
      <button className="btn ghost" onClick={()=>toggleSettings(true)}>设置</button>
    </>
  )
}
