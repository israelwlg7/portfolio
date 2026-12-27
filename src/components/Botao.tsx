/* As duas águas: a barrenta fica à direita e invade a escura quando a pessoa aponta ou toca. */
export default function Botao({ href, children, claro = false }: { href: string; children: string; claro?: boolean }) {
  const dentro = (
    <>
      {children}
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2">
        <path d="M3 12c3-4 5 4 8.5 0S17 10 20 12M15.5 7l5 5-5 5" />
      </svg>
    </>
  )
  return (
    <a className={`bt ${claro ? 'claro' : ''}`} href={href} target="_blank" rel="noreferrer">
      <span>{dentro}</span>
      <span className="barro" aria-hidden="true">{dentro}</span>
    </a>
  )
}
