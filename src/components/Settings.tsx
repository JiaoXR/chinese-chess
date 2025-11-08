import React, { useState } from 'react'
import { useGameStore } from '../store/gameStore'

export default function Settings(){
  const { settings, setSettings, toggleSettings, restart } = useGameStore(s=>({
    settings: s.settings,
    setSettings: s.setSettings,
    toggleSettings: s.toggleSettings,
    restart: s.restart,
  }))
  const [local, setLocal] = useState(settings)

  return (
    <div className="overlay" onClick={()=>toggleSettings(false)}>
      <div className="panel" onClick={e=>e.stopPropagation()}>
        <h3>设置</h3>
        <div className="form-row">
          <label>难度</label>
          <select value={local.difficulty} onChange={e=>setLocal({...local, difficulty: e.target.value as any})}>
            <option value="easy">简单（深度2）</option>
            <option value="normal">普通（深度3-4）</option>
            <option value="hard">困难（深度5-6）</option>
          </select>
        </div>
        <div className="form-row">
          <label>步时（秒）</label>
          <input type="number" min={10} max={60} value={local.stepSeconds} onChange={e=>setLocal({...local, stepSeconds: Number(e.target.value)})} />
        </div>
        <div className="form-row">
          <label>总时（分钟）</label>
          <input type="number" min={5} max={20} value={local.totalMinutes} onChange={e=>setLocal({...local, totalMinutes: Number(e.target.value)})} />
        </div>
        <div className="form-row">
          <label>棋盘主题</label>
          <select value={local.theme} onChange={e=>setLocal({...local, theme: e.target.value as any})}>
            <option value="flat">扁平风</option>
            <option value="ink">水墨风</option>
            <option value="wood">木纹风</option>
          </select>
        </div>
        <div className="form-row">
          <label>音效</label>
          <select value={local.sound ? 'on':'off'} onChange={e=>setLocal({...local, sound: e.target.value==='on'})}>
            <option value="on">开启</option>
            <option value="off">关闭</option>
          </select>
        </div>
        <div className="legend">修改设置会在下局对局生效。</div>
        <div style={{ display:'flex', gap:8, marginTop: 12 }}>
          <button className="btn primary" onClick={()=>{ setSettings(local); toggleSettings(false); restart(); }}>保存并重开</button>
          <button className="btn" onClick={()=>{ setSettings(local); toggleSettings(false); }}>保存</button>
          <button className="btn ghost" onClick={()=>toggleSettings(false)}>关闭</button>
        </div>
      </div>
    </div>
  )
}
