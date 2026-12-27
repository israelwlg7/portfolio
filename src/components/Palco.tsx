import { useEffect, useRef } from 'react'

export default function Palco() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    let sai = () => {}
    let vivo = true
    const cai = () => document.documentElement.classList.add('sem3d')
    Promise.all([import('../mundo/Mundo'), document.fonts.load('40px Unlock'), document.fonts.load('600 40px "Familjen Grotesk Variable"')])
      .then(([m]) => {
        if (vivo) sai = m.criarMundo(ref.current!)
      })
      .catch((e) => {
        console.error(e)
        cai()
      })
    return () => {
      vivo = false
      sai()
    }
  }, [])
  return <canvas ref={ref} className="mundo" aria-hidden="true" />
}
