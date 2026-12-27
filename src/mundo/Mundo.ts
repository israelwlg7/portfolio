import * as T from 'three'
import { AGUA } from './agua'
import { celular, folhas, grao, notebook, peixe, tela, texto, TELA_H, TELA_W } from './pecas'
import { maquetes, ofertas, pintura } from './maquetes'
import { TRABALHOS } from '../data'

/*
  Um palco 3D só, fixo atrás da página inteira. A rolagem leva a câmera:
  rio ao pôr do sol > vista de cima > mergulho > notebook > camadas > 3º lugar > água barrenta.
*/
const suave = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const FOV = 2 * Math.atan(0.5 / 1.35) * T.MathUtils.RAD2DEG
const CAM_Z = 7

type Alvo = { el: Element; fim: number }

export function criarMundo(canvas: HTMLCanvasElement) {
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches
  const toque = matchMedia('(pointer: coarse)').matches
  const R = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  R.autoClear = false
  R.localClippingEnabled = true
  R.toneMapping = T.ACESFilmicToneMapping
  R.toneMappingExposure = 1.1
  let pr = Math.min(devicePixelRatio, toque ? 1.5 : 1.25)

  // luz de estúdio: brilho quente em cima, frio atrás (só para reflexos no metal)
  const amb = new T.Scene()
  const painel = (cor: number, f: number, w: number, h: number, p: [number, number, number]) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(cor).multiplyScalar(f), side: T.DoubleSide }))
    m.position.set(...p)
    m.lookAt(0, 0, 0)
    amb.add(m)
  }
  amb.background = new T.Color(0x0a0d0f)
  painel(0xffd2ab, 8, 7, 2.4, [1, 6, 2])
  painel(0xdfeaf0, 5, 1.6, 6, [-6, 1, 3])
  painel(0x9cc4d6, 5, 2.4, 7, [7, 0, 1])
  painel(0xff9d62, 2, 8, 0.8, [0, -5, 4])
  painel(0xb9cdd6, 1.6, 9, 3, [0, 2, 8])
  const pm = new T.PMREMGenerator(R)
  const env = pm.fromScene(amb, 0.03).texture
  pm.dispose()

  /* ---------- rio ---------- */
  const camR = new T.PerspectiveCamera(FOV, 1, 0.05, 80)
  const rio = new T.Scene()
  rio.environment = env
  rio.environmentIntensity = 0.55
  const sol = new T.DirectionalLight(0xff9a55, 3.2)
  sol.position.set(4, 2.2, -10)
  const frente = new T.DirectionalLight(0xffe3c8, 1.5)
  frente.position.set(-3, 3, 6)
  rio.add(sol, frente)
  const cima = new T.Plane(new T.Vector3(0, 1, 0), 0.004), baixo = new T.Plane(new T.Vector3(0, -1, 0), 0.02)
  const mats = (pl: T.Plane) => [
    new T.MeshStandardMaterial({ color: 0xf6e9da, roughness: 0.42, metalness: 0, emissive: 0xf0d6bd, emissiveIntensity: 0.2, clippingPlanes: [pl] }),
    new T.MeshStandardMaterial({ color: 0xb8622c, roughness: 0.3, metalness: 0.55, clippingPlanes: [pl] }),
  ]
  const mCima = mats(cima), mBaixo = mats(baixo)
  const partes = ['ISRAEL', 'SHALON'].map((s) => texto(s, 0.16, 0.012, 0.03))
  const nome = new T.Group(), espelho = new T.Group()
  partes.forEach((p) => {
    nome.add(new T.Mesh(p.geo, mCima))
    espelho.add(new T.Mesh(p.geo, mBaixo))
  })
  rio.add(nome, espelho)
  const alvoRef = new T.WebGLRenderTarget(4, 4, { samples: toque ? 0 : 2, type: T.HalfFloatType })

  const u = {
    uRes: { value: new T.Vector2() }, uT: { value: 0 }, uE: { value: 0 }, uL: { value: 0 }, uFim: { value: 0 }, uFundo: { value: 0 },
    uPos: { value: camR.position }, uCam: { value: new T.Matrix3() }, uRef: { value: alvoRef.texture }, uRefOn: { value: 0 }, uToque: { value: new T.Vector3(0, 6, 0) }, uAnel: { value: new T.Vector4(0, 0, 9, 0) },
  }
  const tri = new T.BufferGeometry()
  tri.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3))
  const quadro = new T.Mesh(tri, new T.RawShaderMaterial({ uniforms: u, vertexShader: 'attribute vec3 position;void main(){gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: AGUA, depthTest: false, depthWrite: false }))
  quadro.frustumCulled = false
  const cenaAgua = new T.Scene()
  cenaAgua.add(quadro)

  /* ---------- fundo do rio ---------- */
  const cam = new T.PerspectiveCamera(FOV, 1, 0.1, 40)
  cam.position.z = CAM_Z
  const cena = new T.Scene()
  cena.environment = env
  cena.environmentIntensity = 0.9
  cena.fog = new T.Fog(0x040506, 7.6, 11.4) // quem está longe some na água
  const luz = new T.DirectionalLight(0xffd0a4, 2.2)
  luz.position.set(2, 6, 3)
  cena.add(luz, new T.HemisphereLight(0xb9c6cc, 0x0a1216, 0.6))

  const carga = new T.TextureLoader()
  const foto = (f: string) => {
    const t = carga.load(f, (x) => R.initTexture(x)) // já sobe para a placa de vídeo
    t.colorSpace = T.SRGBColorSpace
    t.anisotropy = 4
    return t
  }
  const obras = TRABALHOS.map((o) => {
    let video: HTMLVideoElement | null = null
    let vt: T.VideoTexture | null = null
    const img = foto(`/img/${o.id}.webp`)
    return {
      cel: foto(`/img/${o.id}-cel.webp`),
      img,
      tex: () => (vt && video!.readyState >= 2 ? vt : img),
      toca(sim: boolean) {
        if (!o.video || calmo) return
        if (sim && !video) {
          video = document.createElement('video')
          Object.assign(video, { muted: true, loop: true, playsInline: true, preload: 'auto', src: `/img/${o.id}.mp4` })
          video.setAttribute('playsinline', '')
          vt = new T.VideoTexture(video)
          vt.colorSpace = T.SRGBColorSpace
        }
        if (!video) return
        if (sim && video.paused) video.play().catch(() => {})
        else if (!sim && !video.paused) video.pause()
      },
    }
  })
  const nb = notebook(), cel = celular()
  const banca = new T.Group()
  banca.add(nb.g, cel.g)
  cena.add(banca)

  const pilha = new T.Group()
  const fTela = tela(TELA_W, TELA_H, 0.03)
  const placas = [...folhas(), null].map((t, i) => {
    const m = new T.Mesh(fTela, new T.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, fog: false, side: T.DoubleSide, depthWrite: false }))
    m.renderOrder = 4 - i
    pilha.add(m)
    return m
  })
  placas.forEach((m, i) => (m.renderOrder = 10 - i))
  cena.add(pilha)

  const tres = texto('3º', 0.2, 0.025)
  const medalha = new T.Mesh(tres.geo.translate(0, -tres.altura / 2, 0), new T.MeshStandardMaterial({ color: 0xc07a42, metalness: 1, roughness: 0.27 }))
  cena.add(medalha)

  // maquetes dos sistemas em roda
  const roda = maquetes()
  roda.forEach((m) => cena.add(m.g))

  // objetos do final
  const nb2 = notebook()
  nb2.tampa.rotation.x = -0.2
  nb2.visor.material.map = obras[1].img
  const objetos = ofertas(nb2.g)
  const mSombra = new T.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false, toneMapped: false, opacity: 0.55, map: pintura(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, 'rgba(40,18,6,1)'); g.addColorStop(0.5, 'rgba(40,18,6,.45)'); g.addColorStop(1, 'rgba(40,18,6,0)')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  }) })
  const mancha = new T.Mesh(new T.PlaneGeometry(1, 1), mSombra)
  mancha.renderOrder = -1
  cena.add(mancha, ...objetos)
  let pedido = 0, mostra = -1, troca = -9, noFinal = false
  const onPedido = (e: Event) => { pedido = (e as CustomEvent<number>).detail }
  addEventListener('pedido', onPedido)

  // partículas em suspensão
  const NP = toque ? 150 : 320
  const pp = new Float32Array(NP * 3)
  for (let i = 0; i < NP; i++) pp.set([(Math.random() - 0.5) * 13, (Math.random() - 0.5) * 7, Math.random() * 7 - 3.5], i * 3)
  const pg = new T.BufferGeometry()
  pg.setAttribute('position', new T.BufferAttribute(pp, 3))
  const po = new T.Points(pg, new T.PointsMaterial({ color: 0xe0a877, size: 0.05, map: grao(), transparent: true, opacity: 0.5, depthWrite: false, blending: T.AdditiveBlending }))
  po.frustumCulled = false
  cena.add(po)

  // cardume
  const N = calmo ? 0 : toque ? 26 : 52
  const uNado = { value: 0 }
  const mp = new T.MeshStandardMaterial({ vertexColors: true, metalness: 0.45, roughness: 0.36, side: T.DoubleSide })
  const nado = (s: T.WebGLProgramParametersWithUniforms) => {
    s.uniforms.uNado = uNado
    s.vertexShader = 'uniform float uNado;\n' + s.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
       float fase=float(gl_InstanceID)*1.7; float cd=.5-position.x;
       transformed.z+=sin(position.x*6.+uNado*9.+fase)*.075*cd*cd*1.6;`,
    )
  }
  mp.onBeforeCompile = nado
  // vistos de cima, no final, são só vultos sob a água barrenta
  const mv = new T.MeshBasicMaterial({ color: 0x3b1c0a, transparent: true, opacity: 0.26, depthWrite: false, fog: false, toneMapped: false, side: T.DoubleSide })
  mv.onBeforeCompile = nado
  const cardume = new T.InstancedMesh(peixe(), mp, Math.max(1, N))
  cardume.count = N
  cardume.frustumCulled = false
  cena.add(cardume)
  const vultos = new T.InstancedMesh(cardume.geometry, mv, Math.max(1, N))
  vultos.instanceMatrix = cardume.instanceMatrix
  vultos.count = N
  vultos.frustumCulled = false
  vultos.renderOrder = -2
  cena.add(vultos)
  const F = Array.from({ length: N }, (_, i) => ({
    p: new T.Vector3((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 4, Math.random() * 2.4 - 1.6),
    v: new T.Vector3(Math.random() - 0.5, 0, 0).setLength(0.8), t: 0.32 + Math.random() * 0.3, g: i % 2, k: Math.random(),
  }))
  const alvos: Alvo[] = []
  const onMonta = (e: Event) => alvos.push({ el: (e as CustomEvent<Element>).detail, fim: performance.now() + 1900 })
  addEventListener('monta', onMonta)

  /* ---------- medidas da página ---------- */
  let W = 1, H = 1, larg = 1, alt = 1, retrato = false
  const sec: Record<string, { t: number; h: number }> = {}
  const mede = () => {
    for (const id of ['inicio', 'trabalhos', 'processo', 'contato', 'tres', 'sistemas']) {
      const el = document.getElementById(id)
      if (el) {
        const r = el.getBoundingClientRect()
        sec[id] = { t: r.top + scrollY, h: r.height }
      }
    }
  }
  const redimensiona = () => {
    W = canvas.clientWidth
    H = canvas.clientHeight
    const a = W / H
    retrato = a < 0.9
    R.setPixelRatio(pr)
    R.setSize(W, H, false)
    R.getDrawingBufferSize(u.uRes.value)
    alvoRef.setSize(Math.round(u.uRes.value.x / 2), Math.round(u.uRes.value.y / 2))
    camR.aspect = cam.aspect = a
    camR.updateProjectionMatrix()
    cam.updateProjectionMatrix()
    alt = (CAM_Z / 1.35)
    larg = alt * a
    // nome em uma linha no computador, em duas no celular
    const [i, s] = partes
    for (const g of [nome, espelho]) {
      const [mi, ms] = g.children as T.Mesh[]
      if (a < 1.05) {
        const zi = -8.4, zs = -5.7
        const ei = ((-zi / 1.35) * a * 0.9) / i.largura, es = ((-zs / 1.35) * a * 0.9) / s.largura
        mi.position.set(0, 0, zi); mi.scale.setScalar(ei)
        ms.position.set(0, 0, zs); ms.scale.setScalar(es)
      } else {
        const z = -6.2, vao = 0.26, tot = i.largura + s.largura + vao
        const e = Math.min(((-z / 1.35) * a * 0.92) / tot, 1.55)
        mi.position.set((-tot / 2 + i.largura / 2) * e, 0, z); mi.scale.setScalar(e)
        ms.position.set((tot / 2 - s.largura / 2) * e, 0, z); ms.scale.setScalar(e)
      }
    }
    mede()
  }
  const ro = new ResizeObserver(redimensiona)
  ro.observe(canvas)
  ro.observe(document.body)

  let mx = 0, my = 0, ax = 0, ay = 0, forca = 0
  const mover = (e: PointerEvent) => {
    ax = (e.clientX / W) * 2 - 1
    ay = 1 - (e.clientY / H) * 2
    forca = Math.min(1, forca + 0.12)
  }
  addEventListener('pointermove', mover, { passive: true })

  const v1 = new T.Vector3(), v2 = new T.Vector3(), v3 = new T.Vector3(), M = new T.Matrix4(), Up = new T.Vector3(0, 1, 0), E = new T.Vector3()
  const rato = new T.Vector3()

  function nada(dt: number, t: number, some: number, deCima: boolean) {
    Up.set(0, deCima ? 0 : 1, deCima ? 1 : 0)
    const agora = performance.now()
    while (alvos.length && (alvos[0].fim < agora || alvos.length > 4)) alvos.shift()
    const ret = alvos.map((a) => a.el.getBoundingClientRect())
    rato.set((ax * larg) / 2, (ay * alt) / 2, 0)
    for (let i = 0; i < N; i++) {
      const f = F[i]
      const n = alvos.length
      const serve = n && f.k < 0.75
      let vmax = 1.15
      if (serve) {
        // contorna o bloco que está sendo montado
        const r = ret[i % n], per = (f.k * 5 + t * 0.32 + i / N) % 1
        const w = r.width, h = r.height, s = per * 2 * (w + h)
        const x = s < w ? s : s < w + h ? w : s < 2 * w + h ? 2 * w + h - s : 0
        const y = s < w ? 0 : s < w + h ? s - w : s < 2 * w + h ? h : 2 * (w + h) - s
        v1.set(((r.left + x) / W - 0.5) * larg, (0.5 - (r.top + y) / H) * alt, -0.1).sub(f.p)
        const d = v1.length()
        v1.multiplyScalar(Math.min(6, d * 5) / (d + 0.001))
        vmax = 3.4
      } else {
        const a = t * (0.13 + f.g * 0.05) + f.g * 3.1
        v1.set(Math.cos(a) * larg * 0.46, Math.sin(a * 1.7) * alt * 0.3, (deCima ? -1.6 : -2.5) + Math.sin(a * 0.9) * (deCima ? 0.2 : 0.9)).sub(f.p).multiplyScalar(0.35)
      }
      for (let j = 0; j < N; j++) {
        if (j === i) continue
        const o = F[j], dx = f.p.x - o.p.x, dy = f.p.y - o.p.y, dz = f.p.z - o.p.z, q = dx * dx + dy * dy + dz * dz
        if (q < 0.1) v1.add(v2.set(dx, dy, dz).multiplyScalar(0.16 / (q + 0.01)))
        else if (q < 0.9 && o.g === f.g && !serve) v1.addScaledVector(v2.copy(o.v).sub(f.v), 0.05)
      }
      if (!toque) {
        const d = v2.copy(f.p).sub(rato).setZ(0).length()
        if (d < 0.9) v1.addScaledVector(v2, ((0.9 - d) * 14) / (d + 0.05))
      }
      f.v.addScaledVector(v1, dt * (serve ? 3.2 : 1.5))
      f.v.z *= 0.985
      const s = f.v.length()
      f.v.multiplyScalar(Math.min(vmax, Math.max(0.35, s)) / (s + 1e-5))
      f.p.addScaledVector(f.v, dt)
      v2.copy(f.v).normalize()
      v3.crossVectors(v2, Up).normalize()
      E.crossVectors(v3, v2)
      M.makeBasis(v2, E, v3).scale(v1.setScalar(f.t * (retrato ? 0.72 : 1) * some)).setPosition(f.p)
      cardume.setMatrixAt(i, M)
    }
    cardume.instanceMatrix.needsUpdate = true
  }

  const fichas = () => [...document.querySelectorAll<HTMLElement>('.ficha')]
  let ficha = -2, passo = -2, sist = -2
  const marca = (sel: string, i: number) => {
    const l = sel === '.ficha' ? fichas() : [...document.querySelectorAll<HTMLElement>(sel)]
    l.forEach((e, n) => e.classList.toggle('on', n === i))
    if (l[i] && sel !== '.passo') dispatchEvent(new CustomEvent('monta', { detail: l[i] }))
  }

  let id = 0, ant = 0, sy = scrollY, nasce = -1, lento = 16, cont = 0, vivo = true
  const mira = new T.Vector3(), rot = new T.Vector3()

  function quadroAQuadro(ms: number) {
    id = requestAnimationFrame(quadroAQuadro)
    const bruto = ms - ant
    ant = ms
    if (bruto <= 0) return
    const dt = Math.min(0.05, bruto / 1000), t = calmo ? 8 : ms / 1000
    // se o aparelho não acompanha, a resolução cai antes da animação travar
    if (bruto < 200 && ++cont > 40) {
      lento = lento * 0.94 + bruto * 0.06
      if (lento > 23 && pr > 0.6) {
        pr = Math.max(0.6, pr * 0.8)
        cont = 0
        lento = 16
        redimensiona()
      }
    }
    sy += (scrollY - sy) * Math.min(1, dt * 14)
    const pag = (s: { t: number; h: number }) => (sy - s.t) / Math.max(1, s.h - H)
    const I = pag(sec.inicio), Tr = pag(sec.trabalhos), P = pag(sec.processo)
    const cTopo = sec.contato.t - scrollY
    const fim = cTopo < H * 1.1
    const e = suave(0.04, 0.46, I)
    const mergulho = suave(0.76, 0.985, I)
    mx += (ax - mx) * 0.05
    my += (ay - my) * 0.05
    forca *= 0.985

    u.uT.value = t % 3600
    u.uE.value = e
    u.uFim.value = fim ? 1 : 0
    u.uL.value = fim ? 1 - cTopo / H : mix(-0.08, 1.08, mergulho)
    u.uFundo.value = suave(0, 1, (sy - sec.trabalhos.t) / (sec.contato.t - sec.trabalhos.t))
    uNado.value = t

    /* rio */
    const vista = !fim && mergulho < 1
    const h0 = retrato ? 1.42 : 1.12
    const ef = fim ? 1 : e
    camR.position.set(mx * 0.12 * (1 - ef), mix(h0, 10.5, ef) - (fim ? 0 : mergulho * 4), 0)
    camR.rotation.set(-mix(retrato ? 0.15 : 0.1, 1.36, ef) + my * 0.012, -mx * 0.02, 0, 'YXZ')
    camR.updateMatrixWorld()
    u.uCam.value.setFromMatrix4(camR.matrixWorld)
    const comNome = vista && e < 0.8
    u.uRefOn.value = comNome ? 1 : 0
    if (comNome) {
      if (nasce < 0) nasce = t
      const sobe = calmo ? 1 : 1 - Math.pow(1 - Math.min(1, (t - nasce) / 2.6), 4)
      nome.children.forEach((m, i) => {
        const y = mix(-1.5, 0, sobe) - suave(0.1, 0.62, e) * 1.9 + Math.sin(t * 0.7 + i * 2) * 0.012 - 0.03
        m.position.y = y
        m.rotation.x = Math.sin(t * 0.5 + i) * 0.012
        espelho.children[i].position.y = -y
        espelho.children[i].scale.y = -m.scale.x
        espelho.children[i].rotation.x = -m.rotation.x
      })
      // ondas onde o ponteiro toca a água
      v1.set(ax, ay, 0.5).unproject(camR).sub(camR.position)
      if (v1.y < -0.01) {
        const k = -camR.position.y / v1.y
        u.uToque.value.set(camR.position.x + v1.x * k, -(camR.position.z + v1.z * k), forca)
      }
      nome.visible = false
      espelho.visible = true
      R.setRenderTarget(alvoRef)
      R.setClearColor(0, 0)
      R.clear()
      R.render(rio, camR)
      R.setRenderTarget(null)
      nome.visible = true
      espelho.visible = false
    }
    R.clear()
    R.render(cenaAgua, camR)
    if (comNome) R.render(rio, camR)

    /* fundo */
    if (fim) {
      v1.set(ax, ay, 0.5).unproject(camR).sub(camR.position)
      if (v1.y < -0.01) u.uToque.value.set(camR.position.x - (v1.x * camR.position.y) / v1.y, -(camR.position.z - (v1.z * camR.position.y) / v1.y), forca)
    }
    const noFim = fim && cTopo < H * 0.55
    const dentro = fim ? suave(0.15, 0.7, cTopo / H) : suave(0.35, 0.95, mergulho)
    if (dentro > 0.001 || noFim) {
      const vemT = suave(-0.9, 0.05, (sy - sec.trabalhos.t) / H)
      const saiT = suave(0.9, 1, Tr)
      const k = Math.min(2.999, Math.max(0, Tr / 0.92) * 3)
      const giro = suave(0.84, 1.16, k) + suave(1.84, 2.16, k)
      const qual = giro < 0.5 ? 0 : giro < 1.5 ? 1 : 2
      const noT = vemT > 0.01 && saiT < 1
      obras.forEach((o, i) => o.toca((noT && i === qual) || (i === 0 && mergulho > 0.02 && Tr < 0.4) || (i === 2 && Tr > 0.5 && P < 1.4)))

      banca.visible = noT
      if (noT) {
        const o = obras[qual]
        const abre = suave(-0.35, 0.1, Tr)
        const escala = retrato ? Math.min(0.62, larg / 4.1) : Math.min(1, larg / 8.4)
        mira.set(retrato ? 0 : larg * 0.19, retrato ? alt * 0.08 : -0.95, 0)
        // no fim a câmera entra na tela
        const inc = 0.21
        banca.scale.setScalar(mix(escala, 1, saiT))
        banca.position.set(mix(mira.x, 0, saiT), mix(mira.y - (1 - vemT) * 5 + Math.sin(t * 0.6) * 0.04, -1.055, saiT), mix(-0.6, 5.3, saiT))
        rot.set(mix(0.2 + my * -0.04, inc, saiT), mix((retrato ? -0.2 : -0.42) + mx * 0.1 + (1 - vemT) * -1.4, 0, saiT), 0)
        banca.rotation.set(rot.x, rot.y + giro * Math.PI * 2, 0)
        nb.tampa.rotation.x = mix(Math.PI / 2 - 0.02, -inc, abre)
        const vm = nb.visor.material as T.MeshBasicMaterial
        const tx = o.tex()
        if (vm.map !== tx) { vm.map = tx; vm.needsUpdate = true }
        vm.color.setScalar(0.1 + 0.9 * suave(0.3, 1, abre))
        const cm = cel.visor.material as T.MeshBasicMaterial
        if (cm.map !== o.cel) { cm.map = o.cel; cm.needsUpdate = true }
        const c = suave(0.02, 0.2, Tr) * (1 - saiT)
        cel.g.visible = c > 0.01
        cel.g.position.set(retrato ? 1.45 : -1.75, mix(retrato ? 5 : -3.5, 0.72 + Math.sin(t * 0.8 + 1) * 0.05, c), 1.35)
        cel.g.rotation.set(-0.08, retrato ? 0.05 : 0.5, retrato ? -0.06 : 0.07)
      }

      /* camadas de um site */
      const saiP = suave(1, 1 + (H * 0.9) / Math.max(1, sec.processo.h - H), P)
      const noP = saiT >= 1 && saiP < 1
      pilha.visible = noP
      const vemP = suave(-0.32, 0.06, P)
      if (noP) {
        const junta = suave(0.8, 0.97, P)
        const aberto = vemP * (1 - junta)
        const etapa = Math.min(3.99, Math.max(0, P / 0.84) * 4)
        const esc = retrato ? Math.min(0.72, larg / 4) : Math.min(1.25, larg / 6.7)
        pilha.scale.setScalar(mix(1, esc, vemP))
        pilha.position.set(mix(0, retrato ? 0 : -larg * 0.19, vemP), mix(0, retrato ? alt * 0.17 : 0, vemP) + saiP * 4.4, mix(5.3, 0, vemP))
        pilha.rotation.set(0.2 * aberto - my * 0.05 * vemP, (retrato ? 0.62 : 0.68) * aberto + mx * 0.1 * vemP, 0)
        placas.forEach((m, i) => {
          const foco = 1 - Math.min(1, Math.abs(etapa - 0.5 - i))
          const passou = suave(i + 0.75, i + 1.25, etapa)
          m.position.set(0, 0, (1.5 - i) * 0.62 * aberto + foco * 0.12 * aberto)
          const mt = m.material as T.MeshBasicMaterial
          if (i === 3) {
            const tx = etapa > 2.7 || aberto < 0.5 ? obras[2].tex() : obras[2].img
            if (mt.map !== tx) { mt.map = tx; mt.needsUpdate = true }
            mt.opacity = 1
            mt.color.setScalar(mix(1, 0.3 + 0.7 * suave(2.7, 3.2, etapa), aberto))
          } else {
            mt.opacity = aberto * mix(0.18 + 0.82 * suave(i - 0.3, i + 0.2, etapa), 0.04, passou)
            m.visible = mt.opacity > 0.01
          }
        })
      }
      /* maquetes: a roda gira e a da frente se constrói */
      const S = pag(sec.sistemas)
      const vemS = suave(-0.75, 0.02, (sy - sec.sistemas.t) / H), saiS = suave(0, 0.9, (sy - sec.sistemas.t - sec.sistemas.h + H) / H)
      const nR = roda.length
      const pos = Math.min(nR - 1, Math.max(0, S * nR - 0.5))
      const ia = Math.round(pos), foc = ia + Math.sign(pos - ia) * suave(0.26, 0.5, Math.abs(pos - ia)) * 0.5
      roda.forEach((m, i) => {
        const d = i - foc, on = vemS > 0.01 && saiS < 1 && Math.abs(d) < 1.6
        m.g.visible = on
        if (!on) return
        const a = d * 1.15, raio = retrato ? 3.2 : 4.6
        const esc = retrato ? Math.min(1, larg / 3.8) : Math.min(1.35, larg / 6.6)
        m.g.scale.setScalar(esc)
        m.g.position.set((retrato ? 0 : larg * 0.2) + Math.sin(a) * raio, (retrato ? alt * 0.045 : -1.05 * esc) - (1 - vemS) * 4 + saiS * 4.5 + Math.sin(t * 0.7 + i) * 0.03, (Math.cos(a) - 1) * raio)
        m.g.rotation.set(0.3 - my * 0.05, -0.42 - d * 1.5 + mx * 0.22 + Math.sin(t * 0.35) * 0.07, 0)
        m.monta(calmo ? 1 : suave(0.62, 0.05, Math.abs(d)) * suave(0.3, 1, vemS))
      })
      const si = vemS > 0.75 && saiS < 0.35 ? ia : -1
      if (si !== sist) marca('.sist', (sist = si))

      /* final: o objeto do pedido sai da água */
      if (noFim && !noFinal) { noFinal = true; mostra = pedido; troca = t - 0.3 }
      if (!noFim) noFinal = false
      if (noFinal && pedido !== mostra && t - troca > 0.45) troca = t
      const idade = t - troca
      if (noFinal && idade >= 0.28) mostra = pedido
      const q = Math.min(1, Math.max(0, (idade - 0.3) / 0.95))
      const surge = !noFinal ? 0 : calmo ? 1 : idade < 0.28 ? 1 - idade / 0.28 : 1 + 2.4 * Math.pow(q - 1, 3) + 1.4 * Math.pow(q - 1, 2)
      objetos.forEach((o, i) => (o.visible = noFinal && i === mostra && surge > 0.01))
      mancha.visible = noFinal
      if (noFinal) {
        const r = document.getElementById('oferta')!.getBoundingClientRect()
        const ox = ((r.left + r.width / 2) / W - 0.5) * larg, oy = (0.5 - (r.top + r.height / 2) / H) * alt
        const e3 = Math.min((r.height / H) * alt / 2.5, (r.width / W) * larg / 2.75) * Math.max(0.001, surge)
        const o = objetos[mostra]
        o.position.set(ox, oy + Math.sin(t * 1.1) * 0.06, 0.2)
        o.scale.setScalar(e3)
        o.rotation.set(0.16 + Math.sin(t * 0.8) * 0.05 - my * 0.16, (1 - Math.min(1, surge)) * 3 - 0.36 + Math.sin(t * 0.55) * 0.3 + mx * 0.3, Math.sin(t * 0.9) * 0.035)
        mancha.position.set(ox - 0.18 * e3, oy - 0.75 * e3, -1)
        mancha.scale.set(4.2 * e3, 2.8 * e3, 1)
        u.uAnel.value.set((ox / alt), (oy - 0.4 * e3) / alt, calmo ? 9 : Math.max(0, idade - 0.22), 1)
      } else u.uAnel.value.w = 0

      // textos que acompanham o palco
      const f = Tr > -0.12 && saiT < 0.35 ? (noT ? qual : -1) : -1
      if (f !== ficha) marca('.ficha', (ficha = f))
      const ps = noP && P > -0.1 ? Math.min(3, Math.floor(Math.min(3.99, Math.max(0, P / 0.84) * 4))) : -1
      if (ps !== passo) marca('.passo', (passo = ps))

      /* 3º lugar em bronze, preso ao espaço dele na página */
      const cy = sec.tres.t - scrollY + sec.tres.h / 2
      medalha.visible = Math.abs(cy - H / 2) < H * 1.3
      if (medalha.visible) {
        const r = document.getElementById('tres')!.getBoundingClientRect()
        const d = (cy - H / 2) / H
        medalha.scale.setScalar(Math.min(((r.height / H) * alt) / tres.altura, ((r.width / W) * larg) / tres.largura) * 0.94)
        medalha.position.set(((r.left + r.width / 2) / W - 0.5) * larg, -d * alt, 0)
        medalha.rotation.set(d * 0.5 - my * 0.08, (calmo ? 0 : d * 1.5) + Math.sin(t * 0.5) * 0.16 + mx * 0.14, 0)
      }

      for (let i = 0; i < NP; i++) {
        pp[i * 3 + 1] += dt * (0.05 + (i % 7) * 0.012)
        if (pp[i * 3 + 1] > 3.6) pp[i * 3 + 1] = -3.6
      }
      pg.attributes.position.needsUpdate = true
      po.position.y = ((sy * 0.0006) % 1) * 0.6
      ;(po.material as T.PointsMaterial).opacity = 0.5 * dentro
      const deCima = noFim && dentro < 0.02
      nada(dt, t, deCima ? 1.5 : dentro, deCima)
      cardume.visible = N > 0 && !deCima
      vultos.visible = N > 0 && deCima
      po.visible = !deCima
      R.clearDepth()
      R.render(cena, cam)
    }
    if (vivo) {
      vivo = false
      document.documentElement.classList.add('com3d')
    }
  }

  redimensiona()
  // compila tudo antes, para não engasgar no mergulho
  cardume.setMatrixAt(0, M.makeScale(0, 0, 0))
  R.compile(cena, cam)
  R.compile(rio, camR)
  placas.forEach((m) => { const x = (m.material as T.MeshBasicMaterial).map; if (x) R.initTexture(x) })
  // um desenho de aquecimento com tudo visível, fora da tela
  nb.visor.material.map = obras[0].img
  cel.visor.material.map = obras[0].cel
  placas[3].material.map = obras[2].img
  // vídeo usa outra versão do shader: prepara as duas aqui, com um vídeo vazio
  const vazio = new T.VideoTexture(document.createElement('video'))
  vazio.colorSpace = T.SRGBColorSpace
  const ensaio = [nb.visor.material, placas[3].material].map((m) => {
    const c = m.clone()
    c.map = vazio
    const q = new T.Mesh(fTela, c)
    cena.add(q)
    return q
  })
  for (const alvo of [alvoRef, null]) {
    R.setRenderTarget(alvo)
    R.render(cena, cam)
    R.render(rio, camR)
  }
  R.clear()
  ensaio.forEach((q) => cena.remove(q))
  id = requestAnimationFrame(quadroAQuadro)
  const vis = () => {
    cancelAnimationFrame(id)
    if (!document.hidden) id = requestAnimationFrame(quadroAQuadro)
  }
  document.addEventListener('visibilitychange', vis)
  return () => {
    cancelAnimationFrame(id)
    ro.disconnect()
    removeEventListener('pointermove', mover)
    removeEventListener('monta', onMonta)
    removeEventListener('pedido', onPedido)
    document.removeEventListener('visibilitychange', vis)
    obras.forEach((o) => o.toca(false))
    R.dispose()
  }
}
