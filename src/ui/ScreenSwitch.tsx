import { useEffect, useRef } from 'react'

export function screenSwitchDuration(compact: boolean) {
  return compact ? 1.5 : .72
}

export function ScreenSwitch({ active, duration, cover = false }: { active: boolean; duration: number; cover?: boolean }) {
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
    <div className="screen-switch" data-switching={active || undefined} data-cover={cover || undefined} aria-hidden="true">
      <div className="portal-splash" style={{ animationDuration: `${duration}s` }}>
        <canvas ref={splashLogo} width="72" height="72" />
      </div>
      <div className="portal-sweep" />
    </div>
  )
}
