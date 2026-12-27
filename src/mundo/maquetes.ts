import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

/* Maquetes dos sistemas: cada peça cai no lugar quando a maquete chega na frente. */
export type Maquete = { g: T.Group; monta: (b: number) => void }
const std = (color: number, roughness = 0.6, metalness = 0, extra = {}) => new T.MeshStandardMaterial({ color, roughness, metalness, ...extra })
const M = {
  base: std(0x1b2225, 0.42, 0.5), bronze: std(0xc07a42, 0.28, 1), aco: std(0x7b868b, 0.34, 0.9), madeira: std(0x7a4a2a, 0.72), madeira2: std(0x9b643b, 0.7),
  creme: std(0xf0e2d2, 0.75), barro: std(0xcf9a68, 0.65), papelao: std(0xb98a5a, 0.85), papelao2: std(0x9d7045, 0.85), fita: std(0xe6cfae, 0.4),
  verde: std(0x5f7f3a, 0.5), laranja: std(0xd9772b, 0.5), vinho: std(0x8c2f22, 0.5), escuro: std(0x101517, 0.5), tinta: std(0x2f2016, 0.7),
}
const cx = (w: number, h: number, d: number, m: T.Material, r = 0.02) => new T.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), m)
const luzinha = (cor: number) => new T.MeshStandardMaterial({ color: cor, emissive: cor, emissiveIntensity: 1.4 })

export function pintura(w: number, h: number, f: (c: CanvasRenderingContext2D) => void) {
  const cv = document.createElement('canvas')
  cv.width = w
  cv.height = h
  f(cv.getContext('2d')!)
  const t = new T.CanvasTexture(cv)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  return t
}
const letra = (px: number, forte = true) => `${forte ? '' : '600 '}${px}px ${forte ? 'Unlock' : '"Familjen Grotesk Variable"'}, sans-serif`
const linhas = (c: CanvasRenderingContext2D, x: number, y: number, ws: number[], cor: string, passo = 26) => {
  c.fillStyle = cor
  ws.forEach((w, i) => c.fillRect(x, y + i * passo, w, 9))
}
// cartão com frente impressa
const cartao = (w: number, h: number, tex: T.Texture, lado: T.Material = M.creme, d = 0.03) => {
  const g = new T.Group()
  const frente = new T.Mesh(new T.PlaneGeometry(w * 0.97, h * 0.97), std(0xffffff, 0.7, 0, { map: tex }))
  frente.position.z = d / 2 + 0.002
  g.add(cx(w, h, d, lado, 0.012), frente)
  return g
}
const pessoa = (c: CanvasRenderingContext2D, x: number, y: number, r: number, cor: string) => {
  c.save()
  c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = '#2b2119'; c.fill(); c.clip()
  c.fillStyle = cor
  c.beginPath(); c.arc(x, y - r * 0.2, r * 0.38, 0, 7); c.fill()
  c.beginPath(); c.ellipse(x, y + r * 0.95, r * 0.75, r * 0.72, 0, 0, 7); c.fill()
  c.restore()
}

function junta(pecas: [T.Object3D, number, number, number, number?][]): Maquete {
  const g = new T.Group()
  const base = cx(2.7, 0.12, 1.8, M.base, 0.05)
  base.position.y = -0.06
  const fio = cx(2.74, 0.025, 1.84, M.bronze, 0.012)
  fio.position.y = -0.1
  g.add(base, fio)
  pecas.forEach(([o, x, y, z, ry]) => {
    o.position.set(x, y, z)
    o.rotation.y = ry ?? 0
    o.userData = { y, ry: ry ?? 0 }
    g.add(o)
  })
  const n = pecas.length
  return {
    g,
    monta(b) {
      pecas.forEach(([o], i) => {
        const k = Math.min(1, Math.max(0, (b * (1 + 0.65) - (i / n)) / 0.65))
        const s = k <= 0 ? 0 : 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2) // chega e assenta
        o.visible = s > 0.002
        o.scale.setScalar(Math.max(0.001, s))
        o.position.y = o.userData.y + (1 - k) * (1 - k) * 1.5
        o.rotation.y = o.userData.ry + (1 - k) * 1.6
      })
    },
  }
}

function barraca(p: [T.Object3D, number, number, number, number?][], k = 1) {
  for (const x of [-1.05, 1.05]) for (const z of [-0.5, 0.6]) p.push([cx(0.06, 1.65, 0.06, M.madeira), x * k, 0.82, z])
  p.push([cx(2.2 * k, 0.62, 0.62, M.madeira2), 0, 0.31, 0.35])
  p.push([cx(2.3 * k, 0.05, 0.74, M.madeira), 0, 0.645, 0.35])
  const toldo = new T.Group()
  for (let i = 0; i < 8; i++) {
    const f = cx(0.3 * k, 0.035, 1.5, i % 2 ? M.creme : M.vinho, 0.015)
    f.position.set((i - 3.5) * 0.3 * k, 0, 0)
    const aba = new T.Mesh(new T.CylinderGeometry(0.15 * k, 0.15 * k, 0.03, 20, 1, false, -Math.PI / 2, Math.PI), i % 2 ? M.creme : M.vinho)
    aba.rotation.x = Math.PI / 2
    aba.position.set((i - 3.5) * 0.3 * k, -0.01, 0.75)
    toldo.add(f, aba)
  }
  toldo.children.forEach((c) => (c.position.applyAxisAngle(new T.Vector3(1, 0, 0), 0.24), c.rotateOnWorldAxis(new T.Vector3(1, 0, 0), 0.24)))
  p.push([toldo, 0, 1.74, 0.1])
}

export function maquetes(): Maquete[] {
  /* 1. mural de vagas */
  const vagas = ['Estágio', 'CLT', 'Remoto', 'Aprendiz', 'Júnior', 'Freela', 'Híbrido', 'PJ']
  const mural: [T.Object3D, number, number, number, number?][] = []
  for (const x of [-1.05, 1.05]) mural.push([cx(0.09, 1.95, 0.09, M.madeira), x, 0.97, -0.25])
  mural.push([cx(2.2, 1.45, 0.07, M.madeira2), 0, 1.15, -0.25], [cx(2.05, 1.3, 0.05, M.tinta), 0, 1.15, -0.22])
  vagas.forEach((v, i) => {
    const claro = i % 3 !== 1
    const t = pintura(200, 256, (c) => {
      c.fillStyle = claro ? '#f0e2d2' : '#cf9a68'
      c.fillRect(0, 0, 200, 256)
      c.fillStyle = '#150c05'
      c.font = letra(v.length > 7 ? 38 : 43)
      c.fillText(v, 16, 66)
      linhas(c, 16, 98, [160, 130, 150, 90], claro ? '#b7a48f' : '#a06f42')
      c.fillStyle = '#8c2f22'
      c.fillRect(16, 212, 82, 24)
    })
    const papel = cartao(0.43, 0.55, t, claro ? M.creme : M.barro, 0.012)
    const pino = new T.Mesh(new T.SphereGeometry(0.03, 12, 10), M.bronze)
    pino.position.set(0, 0.23, 0.03)
    papel.add(pino)
    papel.rotation.z = ((i * 37) % 11) / 90 - 0.055
    mural.push([papel, ((i % 4) - 1.5) * 0.49, i < 4 ? 1.46 : 0.85, -0.175])
  })
  mural.push([cx(1.3, 0.06, 0.34, M.madeira2), 0, 0.36, 0.5], [cx(0.07, 0.33, 0.3, M.aco), -0.5, 0.165, 0.5], [cx(0.07, 0.33, 0.3, M.aco), 0.5, 0.165, 0.5])

  /* 2. estoque */
  const estoque: [T.Object3D, number, number, number, number?][] = []
  for (const x of [-1.12, 1.12]) for (const z of [-0.45, 0.35]) estoque.push([cx(0.06, 1.95, 0.06, M.aco), x, 0.975, z])
  for (const y of [0.14, 0.78, 1.42]) estoque.push([cx(2.32, 0.05, 0.92, M.aco), 0, y, -0.05])
  const caixa = (w: number, h: number, d: number, i: number) => {
    const g = new T.Group()
    const f = cx(w * 0.16, h * 1.004, d * 1.004, M.fita, 0.003)
    const et = new T.Mesh(new T.PlaneGeometry(w * 0.34, h * 0.26), M.creme)
    et.position.set(w * 0.24, -h * 0.16, d / 2 + 0.004)
    g.add(cx(w, h, d, i % 2 ? M.papelao : M.papelao2, 0.012), f, et)
    return g
  }
  ;[[-0.8, 0, 0.5, 0.44], [-0.2, 0, 0.56, 0.34], [0.62, 0, 0.72, 0.46], [-0.72, 1, 0.66, 0.4], [0.05, 1, 0.46, 0.46], [0.72, 1, 0.52, 0.32], [-0.82, 2, 0.42, 0.34], [-0.25, 2, 0.5, 0.44], [0.55, 2, 0.78, 0.36]].forEach(([x, a, w, h], i) =>
    estoque.push([caixa(w, h, 0.6, i), x, 0.165 + a * 0.64 + h / 2, -0.02 + ((i * 13) % 5) * 0.012, (((i * 29) % 7) - 3) * 0.025]),
  )
  estoque.push([caixa(0.46, 0.34, 0.4, 1), 0.85, 0.17, 0.66, -0.3])

  /* 3. chamados */
  const chamados: [T.Object3D, number, number, number, number?][] = [[cx(2.3, 0.08, 1.2, M.madeira2), 0, 0.5, 0], [cx(2.05, 0.46, 0.95, M.escuro), 0, 0.23, -0.02]]
  ;[['Sem internet', 0xd9472b], ['Senha nova', 0xe0a03a], ['Impressora', 0xe0a03a], ['Resolvido', 0x6fae4c]].forEach(([s, cor], i) => {
    const t = pintura(360, 230, (c) => {
      c.fillStyle = '#f0e2d2'
      c.fillRect(0, 0, 360, 230)
      c.fillStyle = '#' + (cor as number).toString(16).padStart(6, '0')
      c.fillRect(0, 0, 20, 230)
      c.fillStyle = '#150c05'
      c.font = letra(47)
      c.fillText(s as string, 42, 74)
      linhas(c, 42, 112, [270, 220, 130], '#b7a48f', 34)
    })
    const k = cartao(0.98, 0.63, t)
    const l = new T.Mesh(new T.SphereGeometry(0.045, 14, 12), luzinha(cor as number))
    l.position.set(0.4, 0.31, 0.02)
    k.add(l)
    k.rotation.x = -0.16
    chamados.push([k, -0.62 + (i % 2) * 1.16, i < 2 ? 1.33 : 0.88, i < 2 ? -0.42 : -0.02, i % 2 ? -0.12 : 0.12])
  })
  const sino = new T.Group()
  const cupula = new T.Mesh(new T.SphereGeometry(0.17, 28, 14, 0, 7, 0, Math.PI / 2), M.bronze)
  const pe = new T.Mesh(new T.CylinderGeometry(0.2, 0.21, 0.035, 28), M.escuro), botao = new T.Mesh(new T.CylinderGeometry(0.025, 0.025, 0.07, 12), M.aco)
  botao.position.y = 0.2
  sino.add(cupula, pe, botao)
  chamados.push([sino, 0, 0.56, 0.42])

  /* 4. mercadinho */
  const mercado: [T.Object3D, number, number, number, number?][] = []
  barraca(mercado)
  const fruta = new T.SphereGeometry(0.082, 14, 12)
  ;[M.laranja, M.verde, M.vinho].forEach((m, i) => {
    const g = new T.Group()
    const cxa = cx(0.64, 0.18, 0.56, M.madeira, 0.01)
    g.add(cxa)
    for (let a = 0; a < 4; a++) for (let b = 0; b < 3; b++) {
      const f = new T.Mesh(fruta, m)
      f.position.set((a - 1.5) * 0.15, 0.12 + ((a * b) % 2) * 0.03, (b - 1) * 0.16)
      g.add(f)
    }
    g.rotation.x = 0.16
    mercado.push([g, (i - 1) * 0.7, 0.79, 0.36])
  })
  const placa = cartao(0.82, 0.3, pintura(410, 150, (c) => {
    c.fillStyle = '#150c05'; c.fillRect(0, 0, 410, 150); c.fillStyle = '#f0e2d2'; c.font = letra(60); c.textAlign = 'center'; c.fillText('Mercadinho', 205, 94)
  }), M.bronze)
  mercado.push([placa, 0, 0.32, 0.69])

  /* 5. cadastro */
  const cadastro: [T.Object3D, number, number, number, number?][] = []
  for (let i = 0; i < 3; i++) {
    const d = new T.Group()
    const a = new T.Mesh(new T.CylinderGeometry(0.42, 0.42, 0.3, 40), i % 2 ? M.aco : M.bronze), l = new T.Mesh(new T.SphereGeometry(0.024, 10, 8), luzinha(0x6fae4c))
    l.position.set(0, 0, 0.425)
    d.add(a, l)
    cadastro.push([d, 0.82, 0.16 + i * 0.36, -0.2])
  }
  ;['Ana', 'Caio', 'Lia', 'Davi', 'Rute', 'Noé'].forEach((s, i) => {
    const t = pintura(330, 200, (c) => {
      c.fillStyle = i % 3 === 1 ? '#cf9a68' : '#f0e2d2'
      c.fillRect(0, 0, 330, 200)
      pessoa(c, 78, 100, 54, '#cf9a68')
      c.fillStyle = '#150c05'
      c.font = letra(50)
      c.fillText(s, 152, 84)
      linhas(c, 152, 112, [140, 100], '#a58c70')
    })
    const k = cartao(0.78, 0.48, t, i % 3 === 1 ? M.barro : M.creme)
    k.rotation.x = -0.1
    cadastro.push([k, -0.85 + (i % 2) * 0.84, 0.3 + Math.floor(i / 2) * 0.55, 0.32 - Math.floor(i / 2) * 0.24, 0.1])
  })
  return [mural, estoque, chamados, mercado, cadastro].map(junta)
}

/* Objetos do final: um para cada pedido. Todos com ~2 de altura, centrados. */
export function ofertas(notebookPronto: T.Object3D): T.Group[] {
  const g = () => new T.Group()
  const venda = g()
  const forma = new T.Shape([[-0.72, -1], [0.72, -1], [0.8, 0.62], [-0.8, 0.62]].map(([x, y]) => new T.Vector2(x, y)))
  const saco = new T.Mesh(new T.ExtrudeGeometry(forma, { depth: 0.5, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3 }), M.tinta)
  saco.position.z = -0.25
  const selo = new T.Mesh(new T.PlaneGeometry(1.2, 0.8), std(0xffffff, 0.6, 0, { transparent: true, map: pintura(480, 320, (c) => {
    c.fillStyle = '#f0e2d2'; c.textAlign = 'center'; c.font = letra(112); c.fillText('Vendido', 240, 190)
  }) }))
  selo.position.set(0, -0.2, 0.285)
  venda.add(saco, selo)
  for (const z of [-0.14, 0.14]) {
    const alca = new T.Mesh(new T.TorusGeometry(0.33, 0.032, 12, 36, Math.PI), M.bronze)
    alca.position.set(0, 0.62, z)
    venda.add(alca)
  }
  const cruz = g()
  const v = cx(0.34, 2.2, 0.28, M.madeira, 0.03), h = cx(1.42, 0.34, 0.29, M.madeira2, 0.03)
  h.position.y = 0.42
  cruz.add(v, h)
  for (let i = 0; i < 4; i++) {
    const corda = new T.Mesh(new T.TorusGeometry(0.26, 0.024, 8, 28), M.fita)
    corda.position.y = 0.42
    corda.rotation.set(Math.PI / 2, (i % 2 ? 1 : -1) * 0.72, 0)
    corda.scale.set(1.0 + i * 0.04, 0.86, 1)
    cruz.add(corda)
  }
  const loja = g()
  const p: [T.Object3D, number, number, number, number?][] = []
  barraca(p)
  p.forEach(([o, x, y, z]) => { o.position.set(x, y - 0.95, z); loja.add(o) })
  const aberto = cartao(0.95, 0.36, pintura(480, 180, (c) => {
    c.fillStyle = '#150c05'; c.fillRect(0, 0, 480, 180); c.fillStyle = '#cf9a68'; c.textAlign = 'center'; c.font = letra(92); c.fillText('Aberto', 240, 120)
  }), M.bronze)
  aberto.position.set(0, -0.62, 0.69)
  loja.add(aberto)
  const sistema = g()
  notebookPronto.scale.setScalar(0.66)
  notebookPronto.position.set(0, -0.55, -0.5)
  notebookPronto.rotation.x = 0.12
  sistema.add(notebookPronto)
  const vaga = g()
  const cr = cartao(1.25, 1.7, pintura(500, 680, (c) => {
    c.fillStyle = '#f0e2d2'; c.fillRect(0, 0, 500, 680)
    c.fillStyle = '#150c05'; c.fillRect(0, 0, 500, 150)
    pessoa(c, 250, 300, 112, '#cf9a68')
    c.textAlign = 'center'; c.fillStyle = '#f0e2d2'; c.font = letra(64); c.fillText('Seu time', 250, 98)
    c.fillStyle = '#150c05'; c.font = letra(58); c.fillText('Israel Shalon', 250, 512)
    c.font = letra(36, false); c.fillText('Desenvolvedor', 250, 572)
    c.fillStyle = '#cf9a68'; c.fillRect(0, 630, 500, 50)
  }), M.creme, 0.05)
  cr.position.y = -0.28
  const clipe = cx(0.26, 0.2, 0.09, M.aco, 0.03)
  clipe.position.y = 0.62
  vaga.add(cr, clipe)
  for (const s of [-1, 1]) {
    const fita = cx(0.1, 0.85, 0.02, M.vinho, 0.008)
    fita.position.set(s * 0.17, 1.0, 0)
    fita.rotation.z = -s * 0.42
    vaga.add(fita)
  }
  vaga.children.forEach((c) => (c.scale.multiplyScalar(0.8), c.position.multiplyScalar(0.8), (c.position.y -= 0.12)))
  return [venda, cruz, loja, sistema, vaga]
}
