type SoundType = 'select' | 'move' | 'capture' | 'check'

let ctx: AudioContext | null = null
function ensureCtx(){
  if (ctx) return ctx
  if (typeof window !== 'undefined' && 'AudioContext' in window){
    ctx = new AudioContext()
  }
  return ctx
}

export function playSound(type: SoundType){
  const ac = ensureCtx()
  if (!ac) return
  const osc = ac.createOscillator()
  const gain = ac.createGain()
  osc.type = 'sine'
  const now = ac.currentTime
  let freq = 440
  let dur = 0.08
  switch(type){
    case 'select': freq = 660; dur = 0.05; break
    case 'move': freq = 520; dur = 0.08; break
    case 'capture': freq = 320; dur = 0.12; break
    case 'check': freq = 800; dur = 0.12; break
  }
  osc.frequency.setValueAtTime(freq, now)
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(0.2, now + 0.01)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + dur)
  osc.connect(gain)
  gain.connect(ac.destination)
  osc.start(now)
  osc.stop(now + dur + 0.02)
}

