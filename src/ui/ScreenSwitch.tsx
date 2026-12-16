import { useEffect, useRef } from 'react'

export function ScreenSwitch({ onComplete }: { onComplete: () => void }) {
  const splashLogo = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = splashLogo.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return

    const logo = new Image()
    logo.onload = () => context.drawImage(logo, 0, 0, canvas.width, canvas.height)
    logo.src = '/images/rat-tech-systems-logo.svg'
    return () => { logo.onload = null }
  }, [])

  return (
    <div className="portal-splash" aria-hidden="true" onAnimationEnd={event => {
      if (event.target === event.currentTarget) onComplete()
    }}>
      <canvas ref={splashLogo} width="72" height="72" />
      <div className="portal-sweep" />
    </div>
  )
}
