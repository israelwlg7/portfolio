import { useEffect, useRef, type ReactNode } from 'react'

/*
  O bloco nasce como um traçado com alças e medidas, vira barras e depois conteúdo.
  O cardume 3D escuta o aviso 'monta' e vem trabalhar em volta dele.
*/
export default function Monta({ children, className = '', atraso = 0 }: { children: ReactNode; className?: string; atraso?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current!
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    el.classList.add('m0')
    let a = 0
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        a = window.setTimeout(() => {
          el.dataset.medida = `${el.offsetWidth} × ${el.offsetHeight}`
          el.classList.replace('m0', 'm1')
          dispatchEvent(new CustomEvent('monta', { detail: el }))
          a = window.setTimeout(() => el.classList.remove('m1'), 2100)
        }, atraso)
      },
      { rootMargin: '0px 0px -12% 0px' },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      clearTimeout(a)
      el.classList.remove('m0', 'm1')
    }
  }, [atraso])
  return (
    <div ref={ref} className={`monta ${className}`}>
      <div className="conteudo">{children}</div>
      <i className="traco" aria-hidden="true" />
    </div>
  )
}
