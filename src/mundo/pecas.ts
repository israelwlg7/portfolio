import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import LETRAS from './letras.json'

type Glifo = { a: number; c: (string | number)[][] }
const G = LETRAS as unknown as Record<string, Glifo>

/* Letras da própria fonte dos títulos, em volume */
export function texto(str: string, fundo: number, bisel: number, espaco = 0.012) {
  const shapes: T.Shape[] = []
  let x = 0
  for (const ch of str) {
    const g = G[ch]
    const p = new T.ShapePath()
    for (const [t, ...v] of g.c) {
      const n = v as number[]
      if (t === 'M') p.moveTo(n[0] + x, n[1])
      else if (t === 'L') p.lineTo(n[0] + x, n[1])
      else if (t === 'Q') p.quadraticCurveTo(n[0] + x, n[1], n[2] + x, n[3])
      else if (t === 'C') p.bezierCurveTo(n[0] + x, n[1], n[2] + x, n[3], n[4] + x, n[5])
    }
    shapes.push(...p.toShapes())
    x += g.a + espaco
  }
  const geo = new T.ExtrudeGeometry(shapes, { depth: fundo, bevelEnabled: true, bevelSize: bisel, bevelThickness: bisel, bevelSegments: 3, curveSegments: 7 })
  geo.computeBoundingBox()
  const b = geo.boundingBox!
  geo.translate(-(b.min.x + b.max.x) / 2, -b.min.y, -fundo / 2)
  return { geo, largura: b.max.x - b.min.x, altura: b.max.y - b.min.y }
}

const retangulo = (w: number, h: number, r: number) => {
  const s = new T.Shape()
  const x = -w / 2, y = -h / 2
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y).absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false)
  s.lineTo(x + w, y + h - r).absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false)
  s.lineTo(x + r, y + h).absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false)
  s.lineTo(x, y + r).absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false)
  return s
}
export function tela(w: number, h: number, r: number) {
  const g = new T.ShapeGeometry(retangulo(w, h, r), 8)
  const p = g.attributes.position, uv = g.attributes.uv
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5)
  return g
}

export const TELA_W = 3.06, TELA_H = 1.9125
export function notebook() {
  const g = new T.Group()
  const metal = new T.MeshStandardMaterial({ color: 0x737d82, metalness: 0.94, roughness: 0.36 })
  const preto = new T.MeshStandardMaterial({ color: 0x0b0e10, metalness: 0.3, roughness: 0.5 })
  const base = new T.Mesh(new RoundedBoxGeometry(3.24, 0.1, 2.16, 4, 0.045), metal)
  base.position.set(0, -0.05, 1.08)
  const vao = new T.Mesh(new T.PlaneGeometry(2.86, 0.98), preto)
  vao.rotation.x = -Math.PI / 2
  vao.position.set(0, 0.0015, 0.72)
  const tecla = new RoundedBoxGeometry(0.168, 0.03, 0.15, 2, 0.012)
  const teclas = new T.InstancedMesh(tecla, new T.MeshStandardMaterial({ color: 0x1a2023, metalness: 0.2, roughness: 0.55 }), 14 * 5)
  const m = new T.Matrix4()
  for (let l = 0; l < 5; l++) for (let c = 0; c < 14; c++) teclas.setMatrixAt(l * 14 + c, m.makeTranslation((c - 6.5) * 0.2, 0.012, 0.35 + l * 0.185))
  const pad = new T.Mesh(new RoundedBoxGeometry(1.05, 0.012, 0.66, 2, 0.006), new T.MeshStandardMaterial({ color: 0x858f94, metalness: 0.9, roughness: 0.22 }))
  pad.position.set(0, 0, 1.64)
  const tampa = new T.Group()
  const costas = new T.Mesh(new RoundedBoxGeometry(3.24, 2.09, 0.06, 4, 0.028), metal)
  costas.position.set(0, 1.045, -0.03)
  const moldura = new T.Mesh(tela(3.18, 2.03, 0.05), preto)
  moldura.position.set(0, 1.045, 0.0012)
  const visor = new T.Mesh(tela(TELA_W, TELA_H, 0.03), new T.MeshBasicMaterial({ toneMapped: false, fog: false }))
  visor.position.set(0, 1.055, 0.003)
  tampa.add(costas, moldura, visor)
  g.add(base, vao, teclas, pad, tampa)
  return { g, tampa, visor }
}
export function celular() {
  const g = new T.Group()
  const geo = new T.ExtrudeGeometry(retangulo(0.8, 1.7, 0.12), { depth: 0.05, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3, curveSegments: 8 })
  geo.translate(0, 0, -0.05)
  const corpo = new T.Mesh(geo, new T.MeshStandardMaterial({ color: 0x4d5357, metalness: 0.95, roughness: 0.25 }))
  const borda = new T.Mesh(tela(0.8, 1.7, 0.12), new T.MeshBasicMaterial({ color: 0x030405 }))
  borda.position.z = 0.0135
  const visor = new T.Mesh(tela(0.75, 1.623, 0.1), new T.MeshBasicMaterial({ toneMapped: false, fog: false }))
  visor.position.z = 0.015
  g.add(corpo, borda, visor)
  return { g, visor }
}

/* Peixe de escama prateada com cauda bifurcada, na linha do matrinxã. Cabeça em +x, comprimento 1. */
export function peixe() {
  const pos: number[] = [], cor: number[] = [], idx: number[] = []
  // x, topo, base, meia largura
  const perfil: number[][] = [
    [0.5, 0.012, -0.012, 0.008], [0.475, 0.042, -0.034, 0.026], [0.42, 0.08, -0.06, 0.044], [0.34, 0.112, -0.09, 0.057], [0.23, 0.137, -0.118, 0.064],
    [0.1, 0.142, -0.128, 0.063], [-0.04, 0.122, -0.112, 0.053], [-0.16, 0.088, -0.08, 0.038], [-0.26, 0.053, -0.05, 0.022], [-0.33, 0.038, -0.036, 0.012], [-0.36, 0.038, -0.036, 0.006],
  ]
  const S = 14
  const dorso = new T.Color(0x23302f), lado = new T.Color(0x9aa39c), ventre = new T.Color(0xe2d8c4), nadadeira = new T.Color(0x4a2d22), c = new T.Color()
  perfil.forEach(([x, h, b, w], r) => {
    for (let i = 0; i < S; i++) {
      const a = (i / S) * Math.PI * 2, k = Math.cos(a)
      pos.push(x, k > 0 ? k * h : -k * b, Math.sin(a) * w)
      c.copy(ventre).lerp(lado, T.MathUtils.smoothstep(k, -0.9, -0.1)).lerp(dorso, T.MathUtils.smoothstep(k, 0.15, 0.85))
      if ((r + i) % 2) c.multiplyScalar(0.74) // escamas
      cor.push(c.r, c.g, c.b)
    }
  })
  for (let r = 0; r < perfil.length - 1; r++)
    for (let i = 0; i < S; i++) {
      const a = r * S + i, b = r * S + ((i + 1) % S)
      idx.push(a, a + S, b, b, a + S, b + S)
    }
  const forma = (pts: number[][], k: T.Color) => {
    const o = pos.length / 3
    pts.forEach((p, i) => {
      pos.push(p[0], p[1], p[2] ?? 0)
      c.copy(k).multiplyScalar(i ? 0.8 : 1.25)
      cor.push(c.r, c.g, c.b)
    })
    for (let i = 1; i < pts.length - 1; i++) idx.push(o, o + i, o + i + 1)
  }
  forma([[-0.34, 0.012], [-0.35, 0.04], [-0.43, 0.115], [-0.55, 0.165], [-0.5, 0.08], [-0.45, 0]], nadadeira)
  forma([[-0.34, -0.012], [-0.45, 0], [-0.5, -0.08], [-0.55, -0.165], [-0.43, -0.115], [-0.35, -0.04]], nadadeira)
  forma([[0.12, 0.13], [0.06, 0.215], [-0.03, 0.2], [-0.05, 0.115]], nadadeira)
  forma([[-0.08, -0.1], [-0.12, -0.175], [-0.22, -0.13], [-0.24, -0.05]], nadadeira)
  for (const l of [1, -1]) {
    forma([[0.27, -0.06, 0.055 * l], [0.17, -0.1, 0.12 * l], [0.13, -0.06, 0.1 * l]], nadadeira)
    forma(Array.from({ length: 8 }, (_, i) => [0.405 + Math.cos((i / 8) * 6.283) * 0.017, 0.024 + Math.sin((i / 8) * 6.283) * 0.017, 0.049 * l]), new T.Color(0x030303))
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(cor, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}
export function grao() {
  const cv = document.createElement('canvas')
  cv.width = cv.height = 32
  const c = cv.getContext('2d')!, g = c.createRadialGradient(16, 16, 0, 16, 16, 16)
  g.addColorStop(0, '#fff'); g.addColorStop(0.35, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)')
  c.fillStyle = g
  c.fillRect(0, 0, 32, 32)
  return new T.CanvasTexture(cv)
}

/* As folhas do processo: conversa, rascunho, cor e forma */
function folha(pinta: (c: CanvasRenderingContext2D) => void) {
  const cv = document.createElement('canvas')
  cv.width = 1024
  cv.height = 640
  const c = cv.getContext('2d')!
  pinta(c)
  const t = new T.CanvasTexture(cv)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  return t
}
const moldura = (c: CanvasRenderingContext2D, bg: string) => {
  c.fillStyle = bg
  c.fillRect(0, 0, 1024, 640)
  c.strokeStyle = '#cf9a68'
  c.lineWidth = 4
  c.strokeRect(2, 2, 1020, 636)
  c.fillStyle = '#f0e2d2'
  for (const [x, y] of [[0, 0], [1010, 0], [0, 626], [1010, 626]]) c.fillRect(x, y, 14, 14)
}
export function folhas() {
  const conversa = folha((c) => {
    moldura(c, 'rgba(10,14,16,.9)')
    const fala = (x: number, y: number, w: number, t: string, eu: boolean) => {
      c.fillStyle = eu ? '#cf9a68' : '#26343a'
      c.beginPath()
      c.roundRect(x, y, w, 92, eu ? [26, 26, 4, 26] : [26, 26, 26, 4])
      c.fill()
      c.fillStyle = eu ? '#150c05' : '#f0e2d2'
      c.font = '600 38px "Familjen Grotesk Variable", sans-serif'
      c.fillText(t, x + 32, y + 59)
    }
    fala(60, 80, 640, 'Preciso de um site para a igreja', false)
    fala(420, 206, 540, 'Quem precisa achar vocês?', true)
    fala(60, 332, 690, 'Os jovens, e quase todos no celular', false)
    fala(330, 458, 630, 'Fechado. Te mostro um rascunho', true)
  })
  const rascunho = folha((c) => {
    moldura(c, 'rgba(10,14,16,.55)')
    c.strokeStyle = '#8fb4bf'
    c.lineWidth = 3
    const cx = (x: number, y: number, w: number, h: number, x2 = false) => {
      c.strokeRect(x, y, w, h)
      if (x2) {
        c.beginPath()
        c.moveTo(x, y); c.lineTo(x + w, y + h); c.moveTo(x + w, y); c.lineTo(x, y + h)
        c.stroke()
      }
    }
    cx(250, 26, 524, 48)
    cx(200, 210, 624, 160, true)
    cx(330, 400, 364, 22)
    cx(370, 436, 284, 22)
    cx(330, 500, 170, 56)
    cx(524, 500, 170, 56)
    c.setLineDash([10, 10])
    for (const r of [170, 250, 330]) { c.beginPath(); c.arc(512, 300, r, 0, 7); c.stroke() }
  })
  const forma = folha((c) => {
    moldura(c, 'rgba(8,7,16,.6)')
    c.globalCompositeOperation = 'lighter'
    const gr = c.createRadialGradient(512, 300, 0, 512, 300, 260)
    gr.addColorStop(0, 'rgba(255,214,130,.95)'); gr.addColorStop(0.3, 'rgba(214,150,60,.4)'); gr.addColorStop(1, 'rgba(60,50,160,0)')
    c.fillStyle = gr
    c.fillRect(0, 0, 1024, 640)
    for (let i = 0; i < 9; i++) {
      c.strokeStyle = i % 2 ? 'rgba(84,92,235,.7)' : 'rgba(224,170,90,.6)'
      c.lineWidth = 2 + (i % 3)
      c.beginPath()
      c.ellipse(512, 300, 170 + i * 22, 160 + i * 20, i * 0.35, 0, 7)
      c.stroke()
    }
  })
  return [conversa, rascunho, forma]
}
