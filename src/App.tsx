import React, { useEffect } from 'react'
import Board from './components/Board'
import Timer from './components/Timer'
import Controls from './components/Controls'
import Settings from './components/Settings'
import { useGameStore } from './store/gameStore'
import MoveList from './components/MoveList'
import ReplayControls from './components/ReplayControls'
import ResultOverlay from './components/ResultOverlay'

export default function App(){
  const {
    statusText,
    aiThinking,
    showSettings,
    startGame,
    initialize,
    theme,
  } = useGameStore(s=>({
    statusText: s.statusText,
    aiThinking: s.aiThinking,
    showSettings: s.ui.showSettings,
    startGame: s.startGame,
    initialize: s.initialize,
    theme: s.settings.theme,
  }))

  useEffect(()=>{ initialize(); }, [initialize])
  useEffect(()=>{ document.documentElement.setAttribute('data-theme', theme) }, [theme])

  return (
    <div className="app">
      <div className="topbar">
        <div className="brand">中国象棋 · 人机对战</div>
        <div className="controls">
          <Controls />
        </div>
      </div>

      <div className="timers">
        <Timer side="b" />
        <Timer side="r" />
      </div>

      <div className="board-wrap">
        <Board />
        {aiThinking && (
          <div className="board-overlay">
            <div className="spinner" />
          </div>
        )}
      </div>

      <div className="status">
        {aiThinking ? '🤖 思考中…' : statusText}
      </div>

      <ReplayControls />
      <MoveList />

      {showSettings && <Settings />}
      <ResultOverlay />
    </div>
  )
}
