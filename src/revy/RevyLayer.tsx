import { useCallback, useState } from 'react'
import { createPortal } from 'react-dom'
import Intro from './Intro'
import RevyJourney from './RevyJourney'
import SoundToggle from './SoundToggle'
import { initSfx } from './sfx'
import gsap from 'gsap'
import './revy.css'

initSfx()
if (location.search.includes('debug')) (window as any).__gsap = gsap

// The intro always plays (it is the point of the page); ?nointro skips it for testing.
const wantsIntro = () => !new URLSearchParams(location.search).has('nointro')

/**
 * Everything Revy does, in the layer App.tsx keeps for him (#revy-mascot-layer):
 * the intro (falls in, gets up, "أنا جاهز!", pulls the screen up), then the walk on the road.
 */
export default function RevyLayer() {
  const [showIntro, setShowIntro] = useState(wantsIntro)
  const [introDone, setIntroDone] = useState(!showIntro)
  const finish = useCallback(() => {
    setIntroDone(true)
    setTimeout(() => setShowIntro(false), 50)
  }, [])
  return (
    <>
      <RevyJourney introDone={introDone} />
      {/* the intro and the sound button sit outside the (aria-hidden) mascot layer, so they can be used */}
      {createPortal(
        <>
          {introDone && <SoundToggle className="fixed bottom-4 left-4 z-40" />}
          {showIntro && <Intro onDone={finish} />}
        </>,
        document.body,
      )}
    </>
  )
}
