import {
  AmbientLight,
  Box3,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  MathUtils,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PointLight,
  Raycaster,
  Scene,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three"
import { Font } from "three/examples/jsm/loaders/FontLoader.js"
import letras from "./letras.json"

const LINEAS = ["Aarón", "Córdova"]
const TAMANO = 100
const FONDO = 34
const INTERLINEA = 128
// Posición sin movimiento: deja ver el costado de las letras
const REPOSO = { x: 0.14, y: -0.36 }
// El lienzo es mayor que el hueco del título para que las letras no se corten al girar (ver index.tsx)
const SOBRANTE = 1.4

/** Dibuja el nombre en relieve dentro del contenedor. Devuelve la función que lo limpia. */
export function crearEscena(contenedor: HTMLElement, movimiento: boolean): () => void {
  const renderer = new WebGLRenderer({ alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.domElement.style.display = "block"
  contenedor.appendChild(renderer.domElement)

  const escena = new Scene()
  const camara = new PerspectiveCamera(20, 1, 10, 6000)
  escena.add(new AmbientLight(0xffffff, 1.4))
  const luz = new DirectionalLight(0xffffff, 2.2)
  luz.position.set(-300, 350, 600)
  escena.add(luz)
  // Recorre el nombre y hace brillar cada letra a su paso
  const destello = new PointLight(0xffffff, 60, 0, 1)
  destello.position.set(-150, 40, 150)
  escena.add(destello)

  const frente = new MeshStandardMaterial({ color: 0xf4f5f8, roughness: 0.4 })
  const costado = new MeshStandardMaterial({ color: 0x3f7bff, emissive: 0x12348f, roughness: 0.5 })
  const grupo = new Group()
  escena.add(grupo)

  const fuente = new Font(letras as unknown as ConstructorParameters<typeof Font>[0])
  const escala = TAMANO / letras.resolution
  const mallas: Mesh[] = []
  LINEAS.forEach((linea, fila) => {
    const primera = mallas.length
    let x = 0
    for (const letra of linea) {
      const geometria = new ExtrudeGeometry(fuente.generateShapes(letra, TAMANO), {
        depth: FONDO,
        curveSegments: 14,
        bevelEnabled: true,
        bevelThickness: 1.6,
        bevelSize: 1.2,
        bevelSegments: 3,
      })
      const malla = new Mesh(geometria, [frente, costado])
      malla.position.set(x, -fila * INTERLINEA, 0)
      mallas.push(malla)
      grupo.add(malla)
      x += letras.glyphs[letra as keyof typeof letras.glyphs].ha * escala
    }
    // Cada línea queda centrada sobre la otra
    for (const malla of mallas.slice(primera)) malla.position.x -= x / 2
  })

  // Centra las letras para que el conjunto gire sobre su propio eje
  const caja = new Box3().setFromObject(grupo)
  const centro = caja.getCenter(new Vector3())
  const medida = caja.getSize(new Vector3())
  for (const malla of mallas) malla.position.sub(centro)
  const alturas = mallas.map((malla) => malla.position.y)
  const elevacion = mallas.map(() => 0)

  const puntero = new Vector2()
  let levantada = -1
  let cuadro = 0
  let visible = true
  const inicio = performance.now()
  grupo.rotation.set(REPOSO.x, REPOSO.y, 0)

  const dibujar = (ahora: number) => {
    cuadro = 0
    if (movimiento) {
      const t = (ahora - inicio) / 1000
      // Vaivén continuo, más la inclinación hacia el puntero
      const y = Math.sin(t * 0.8) * 0.42 + puntero.x * 0.25
      const x = 0.1 + Math.sin(t * 0.55) * 0.1 - puntero.y * 0.15
      grupo.rotation.y += (y - grupo.rotation.y) * 0.08
      grupo.rotation.x += (x - grupo.rotation.x) * 0.08
      destello.position.x = Math.sin(t * 0.9) * 280

      mallas.forEach((malla, i) => {
        // Entrada: cada letra se levanta desde el suelo, una tras otra
        const entrada = MathUtils.clamp((t - i * 0.08) / 0.8, 0, 1)
        const falta = (1 - entrada) ** 3
        elevacion[i] += ((i === levantada ? 45 : 0) - elevacion[i]) * 0.14
        malla.rotation.x = falta * -1.7
        malla.scale.setScalar(Math.max(0.001, 1 - falta))
        // Después, una ola recorre el nombre
        malla.position.y = alturas[i] + Math.sin(t * 1.9 - i * 0.55) * 5 * entrada
        malla.position.z = -centro.z + Math.sin(t * 1.9 - i * 0.55) * 9 * entrada + elevacion[i]
      })
      pedir()
    }
    renderer.render(escena, camara)
  }
  const pedir = () => {
    if (visible) cuadro ||= requestAnimationFrame(dibujar)
  }

  const ajustar = () => {
    const { clientWidth: ancho, clientHeight: alto } = contenedor
    if (!ancho || !alto) return
    renderer.setSize(ancho, alto)
    camara.aspect = ancho / alto
    const mitad = Math.tan(MathUtils.degToRad(camara.fov / 2))
    const porAlto = (medida.y * 1.05 * SOBRANTE) / 2 / mitad
    const porAncho = (medida.x * SOBRANTE) / 2 / (mitad * camara.aspect)
    camara.position.z = Math.max(porAlto, porAncho) + FONDO
    camara.updateProjectionMatrix()
    pedir()
  }
  const tamano = new ResizeObserver(ajustar)
  tamano.observe(contenedor)
  // Fuera de pantalla no se dibuja
  const presencia = new IntersectionObserver(([entrada]) => {
    visible = entrada.isIntersecting
    pedir()
  })
  presencia.observe(contenedor)

  const rayo = new Raycaster()
  const punto = new Vector2()
  const alMover = (e: PointerEvent) => {
    if (!visible) return
    const r = contenedor.getBoundingClientRect()
    punto.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
    puntero.set(MathUtils.clamp(punto.x, -1.5, 1.5), MathUtils.clamp(punto.y, -1.5, 1.5))
    rayo.setFromCamera(punto, camara)
    levantada = mallas.indexOf(rayo.intersectObjects(mallas)[0]?.object as Mesh)
  }
  if (movimiento) {
    addEventListener("pointermove", alMover, { passive: true })
    addEventListener("pointerdown", alMover, { passive: true })
  }

  return () => {
    cancelAnimationFrame(cuadro)
    tamano.disconnect()
    presencia.disconnect()
    removeEventListener("pointermove", alMover)
    removeEventListener("pointerdown", alMover)
    for (const malla of mallas) malla.geometry.dispose()
    frente.dispose()
    costado.dispose()
    renderer.dispose()
    renderer.domElement.remove()
  }
}
