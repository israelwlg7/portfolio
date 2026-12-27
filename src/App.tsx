import { useEffect, useRef, useState } from 'react'
import { CONTATO, CURSOS, PASSOS, PEDIDOS, SISTEMAS, TRABALHOS, zap } from './data'
import { useSmoothScroll } from './hooks/useSmoothScroll'
import Palco from './components/Palco'
import Monta from './components/Monta'
import Botao from './components/Botao'

const OI = 'Oi, Israel! Vi seu portfólio e quero conversar sobre um projeto.'

function Abertura() {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current!
    let id = 0
    const ve = () => {
      id = 0
      const p = scrollY / Math.max(1, el.offsetHeight - innerHeight)
      el.classList.toggle('saiu', p > 0.07)
      el.classList.toggle('aguas', p > 0.42 && p < 0.8)
    }
    const on = () => (id ||= requestAnimationFrame(ve))
    addEventListener('scroll', on, { passive: true })
    ve()
    return () => {
      removeEventListener('scroll', on)
      cancelAnimationFrame(id)
    }
  }, [])
  return (
    <section ref={ref} className="abertura" id="inicio">
      <div className="palco">
        <h1>Israel Shalon</h1>
        <div className="apoio">
          <p>Desenvolvedor em Manaus. Crio sites que prendem a atenção e sistemas que organizam o trabalho.</p>
          <div className="acoes">
            <Botao href={zap(OI)}>Falar no WhatsApp</Botao>
            <a className="onda" href="#trabalhos">Ver trabalhos</a>
          </div>
        </div>
        <div className="agua negro">
          <h2>Python</h2>
          <p>A parte que ninguém vê: dados, regras e sistemas em Django.</p>
        </div>
        <div className="agua solimoes">
          <h2>Web</h2>
          <p>A parte que todo mundo vê: páginas em React, 3D e movimento.</p>
        </div>
      </div>
    </section>
  )
}

/* A mensagem se escreve sozinha quando o pedido muda (o leitor de tela recebe inteira) */
function Digita({ texto }: { texto: string }) {
  const [n, setN] = useState(texto.length)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return setN(texto.length)
    let i = 0
    setN(0)
    const id = setInterval(() => {
      setN((i += 2))
      if (i >= texto.length) clearInterval(id)
    }, 28)
    return () => clearInterval(id)
  }, [texto])
  return (
    <p className="digita">
      <span className="so-leitor" aria-live="polite">{texto}</span>
      <span aria-hidden="true">{texto.slice(0, n)}<i className={n < texto.length ? 'cursor' : 'cursor fim'} /><span className="resto">{texto.slice(n)}</span></span>
    </p>
  )
}

function Contato() {
  const ref = useRef<HTMLElement>(null)
  const [i, setI] = useState(0)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && ref.current!.classList.add('chegou'), { rootMargin: '0px 0px -45% 0px' })
    io.observe(ref.current!)
    return () => io.disconnect()
  }, [])
  const pede = (n: number) => {
    setI(n)
    dispatchEvent(new CustomEvent('pedido', { detail: n }))
  }
  return (
    <section ref={ref} className="contato" id="contato">
      <div className="miolo">
        <h2 className="titulo" aria-label="O que você precisa?">
          {['O que', 'você', 'precisa?'].map((p, n) => (
            <span key={p} className="onda-sobe" aria-hidden="true"><b style={{ transitionDelay: `${n * 110}ms` }}>{p}</b></span>
          ))}
        </h2>
        <div className="escolha">
          <div className="pedidos" role="radiogroup" aria-label="Tipo de projeto">
            {PEDIDOS.map((o, n) => (
              <label key={o.nome} className={n === i ? 'sel' : ''} style={{ transitionDelay: `${250 + n * 80}ms` }}>
                <input type="radio" name="pedido" checked={n === i} onChange={() => pede(n)} />
                <span>{o.nome}</span>
              </label>
            ))}
          </div>
          <div id="oferta" aria-hidden="true" />
        </div>
        <div className="envio">
          <Digita texto={`“${PEDIDOS[i].msg}”`} />
          <Botao claro href={zap(PEDIDOS[i].msg)}>Enviar no WhatsApp</Botao>
        </div>
        <footer>
          <span>Israel Shalon, Manaus</span>
          <a href={`mailto:${CONTATO.email}`}>{CONTATO.email}</a>
          <a href={CONTATO.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
          <a href={CONTATO.github} target="_blank" rel="noreferrer">GitHub</a>
        </footer>
      </div>
    </section>
  )
}

export default function App() {
  useSmoothScroll()
  const maior = CURSOS[0].horas
  return (
    <>
      <Palco />
      <header className="topo">
        <a href="#inicio">Israel Shalon</a>
        <nav aria-label="Seções">
          <a href="#trabalhos">Trabalhos</a>
          <a href="#sistemas">Sistemas</a>
          <a href="#formacao">Formação</a>
          <a href="#contato">Contato</a>
        </nav>
      </header>
      <main>
        <Abertura />

        <section className="trabalhos" id="trabalhos" aria-label="Trabalhos no ar">
          <div className="palco">
            {TRABALHOS.map((t) => (
              <article key={t.id} className="ficha">
                <img className="reserva" src={`/img/${t.id}.webp`} width={1440} height={900} alt="" loading="lazy" />
                <p className="tipo">{t.tipo}</p>
                <h2>{t.nome}</h2>
                <p>{t.texto}</p>
                <p className="feito">{t.feito.join(', ')}</p>
                <a className="onda" href={t.link} target="_blank" rel="noreferrer">{t.dominio}</a>
                <i className="traco" aria-hidden="true" />
              </article>
            ))}
          </div>
        </section>

        <section className="processo" id="processo" aria-labelledby="t-processo">
          <div className="palco">
            <div className="roteiro">
              <h2 id="t-processo">Um site por dentro</h2>
              <ol>
                {PASSOS.map((p) => (
                  <li key={p.nome} className="passo">
                    <h3>{p.nome}</h3>
                    <p>{p.texto}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section className="sistemas" id="sistemas" aria-labelledby="t-sistemas">
          <div className="palco">
            <div className="abre-sistemas">
              <h2 id="t-sistemas">Sistemas em Django</h2>
              <p>Projetos de estudo, com o código aberto.</p>
            </div>
            {SISTEMAS.map((s) => (
              <article key={s.nome} className="sist">
                <h3>{s.nome}</h3>
                <p>{s.texto}</p>
                <a className="onda" href={s.link} target="_blank" rel="noreferrer">Ver o código</a>
                <i className="traco" aria-hidden="true" />
              </article>
            ))}
          </div>
        </section>

        <section className="miolo formacao" id="formacao">
          <div className="premio">
            <div id="tres" role="img" aria-label="3º"><b aria-hidden="true">3º</b></div>
            <Monta>
              <h2>lugar no SENAC Capacitar 2026</h2>
              <p>Sexta edição, em outubro, com um projeto prático desenvolvido e apresentado lá. Também participei do hackathon do Ocean Brasil sobre a previsão da seca do Rio Negro.</p>
            </Monta>
          </div>
          <Monta className="cursos">
            <ul>
              {CURSOS.map((c) => (
                <li key={c.nome}>
                  <span className="curso">{c.link ? <a className="onda" href={c.link} target="_blank" rel="noreferrer">{c.nome}</a> : c.nome}</span>
                  <span className="onde">{c.onde}</span>
                  <span className="trilho"><i style={{ width: `${(c.horas / maior) * 100}%` }} /></span>
                  <span className="horas">{c.horas} h</span>
                </li>
              ))}
            </ul>
          </Monta>
          <Monta className="jeito">
            <p>Uso inteligência artificial como ferramenta de trabalho e continuo estudando. Você fala direto comigo, do primeiro rascunho até o site no ar.</p>
          </Monta>
        </section>
      </main>
      <Contato />
    </>
  )
}
