import { useEffect, useState } from 'react'
import { Volume2, VolumeX } from 'lucide-react'
import { isMuted, isUnlocked, onSoundChange, setMuted } from './sfx'

/** Small sound on/off button. Before the first tap it pulses, because phones keep sound off until then. */
export default function SoundToggle({ className = '' }: { className?: string }) {
  const [, force] = useState(0)
  useEffect(() => { const off = onSoundChange(() => force((n) => n + 1)); return () => { off() } }, [])
  const on = isUnlocked() && !isMuted()
  return (
    <button
      type="button"
      onClick={() => { if (isUnlocked()) setMuted(!isMuted()) }}
      className={`flex items-center gap-1.5 rounded-full border border-black/10 bg-white/85 px-3 py-2 text-[12px] font-bold text-ink shadow-sm backdrop-blur ${className}`}
      aria-label={on ? 'اقفل الصوت' : 'شغّل الصوت'}
    >
      {on ? <Volume2 size={16} /> : <VolumeX size={16} />}
      <span>{on ? 'الصوت شغال' : isUnlocked() ? 'الصوت مقفول' : 'دوس لتشغيل الصوت'}</span>
      {!isUnlocked() && <span className="relative ml-0.5 flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-500 opacity-75" /><span className="relative inline-flex h-2 w-2 rounded-full bg-brand-600" /></span>}
    </button>
  )
}
