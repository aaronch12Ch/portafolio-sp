import Link from "next/link"
import { Linkedin, Mail, Phone } from "lucide-react"
import { AutoLogout } from "@/components/auto-logout"
import { Constelacion } from "@/components/constelacion"
import { Nombre3D } from "@/components/nombre-3d"
import { BotonMovimiento } from "@/components/boton-movimiento"
import { Cinta, Ola, PalabraRotativa, TextoEncendido, Titular } from "@/components/textos-animados"
import { Trabajo } from "@/components/trabajo"
import { TECNOLOGIAS } from "@/lib/tecnologias"
import { Button } from "@/components/ui/button"

const CORREO = "cordovah.aaron@gmail.com"
const TELEFONO = "+525570739258"
const LINKEDIN = "https://www.linkedin.com/in/aarón-córdova-hernández-a317661ba"

const redes = [
  { nombre: "Perfil de LinkedIn", href: LINKEDIN, Icono: Linkedin },
  { nombre: "Enviar correo", href: `mailto:${CORREO}`, Icono: Mail },
  { nombre: "Llamar por teléfono", href: `tel:${TELEFONO}`, Icono: Phone },
]

const colaboracion = [
  {
    titulo: "Planeación",
    texto: "Planeación técnica de sprints bajo SCRUM en Grupo Financiero Inbursa.",
  },
  {
    titulo: "Coordinación",
    texto:
      "Coordinación de dependencias con otros equipos para el login de varias apps automotrices, cubriendo flujos principales, alternos y de excepción.",
  },
  {
    titulo: "Despliegue",
    texto: "Versionado y despliegues en DEV, QA y Master siguiendo normativas internas del banco.",
  },
  {
    titulo: "Documentación",
    texto: "Documentación técnica clara para transferir conocimiento al equipo.",
  },
]

export default function HomePage() {
  return (
    <>
      <AutoLogout />
      <Constelacion />

      <header className="sticky top-0 z-40 border-b bg-background">
        <div className="contenedor flex h-16 items-center justify-between gap-4">
          <Link href="/" className="font-semibold text-lg whitespace-nowrap">
            Aarón Córdova
          </Link>
          <nav aria-label="Principal" className="flex gap-5 sm:gap-8">
            <a href="#proyectos" className="py-2 hover:text-primary">Proyectos</a>
            <a href="#tecnologias" className="hidden sm:block py-2 hover:text-primary">Tecnologías</a>
            <a href="#equipo" className="hidden sm:block py-2 hover:text-primary">En equipo</a>
            <a href="#contacto" className="py-2 hover:text-primary">Contacto</a>
          </nav>
        </div>
      </header>

      <main className="overflow-x-clip">
        <section className="@container flex min-h-[calc(100svh-4rem)] flex-col items-center justify-center px-5 py-10 text-center sm:px-8">
          <div className="h-24 w-24 overflow-hidden rounded-full ring-2 ring-primary ring-offset-4 ring-offset-background sm:h-28 sm:w-28">
            <img
              src="https://portafoliovideo.s3.us-east-1.amazonaws.com/videos/perfil.jpg"
              alt="Aarón Córdova sonriendo, con lentes y camisa azul claro"
              width={1848}
              height={2521}
              fetchPriority="high"
              className="h-full w-full scale-[1.9] object-cover object-[50%_13%]"
            />
          </div>
          <Nombre3D />
          <PalabraRotativa
            inicio="Desarrollo software para"
            palabras={["créditos", "inventarios", "ventas"]}
            completa="créditos, inventarios y ventas"
          />
          <p className="mt-3 max-w-[34rem] text-lg leading-relaxed text-muted-foreground">
            Ingeniero en sistemas y desarrollador fullstack. Trabajo con Angular, .NET, Spring Boot y SQL Server.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Button asChild size="lg"><a href="#proyectos">Ver proyectos</a></Button>
            {redes.map(({ nombre, href, Icono }) => (
              <a
                key={nombre}
                href={href}
                aria-label={nombre}
                title={nombre}
                {...(href.startsWith("https") && { target: "_blank", rel: "noopener noreferrer" })}
                className="flex h-11 w-11 items-center justify-center rounded-full transition hover:-translate-y-1 hover:text-primary focus-visible:outline-2 focus-visible:outline-ring"
              >
                <Icono className="h-6 w-6" />
              </a>
            ))}
          </div>
        </section>

        <Cinta textos={Object.values(TECNOLOGIAS).flat()} />

        <Trabajo />

        <section id="equipo" className="contenedor py-20 lg:py-28">
          <div className="mx-auto max-w-3xl text-center">
            <Titular texto="Cómo trabajo en equipo" className="text-5xl sm:text-6xl" />
            <TextoEncendido
              texto="Respondo por mis funcionalidades de punta a punta, desde la planeación hasta el despliegue."
              className="mt-6 text-2xl font-medium leading-snug"
            />
          </div>
          <dl className="mt-12 grid gap-5 sm:grid-cols-2">
            {colaboracion.map(({ titulo, texto }, i) => (
              <div
                key={titulo}
                className={`tarjeta rounded-lg border bg-card p-6 sm:p-8 ${i % 2 ? "desde-derecha" : "desde-izquierda"}`}
              >
                <dt className="text-2xl font-semibold text-primary">{titulo}</dt>
                <dd className="mt-2 leading-relaxed text-muted-foreground">{texto}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="contacto" className="contenedor py-20 text-center lg:py-32">
          <Titular texto="Hablemos" className="text-6xl sm:text-8xl" />
          <p className="mx-auto mt-4 max-w-xl text-lg text-muted-foreground">
            Estoy abierto a nuevas oportunidades como desarrollador fullstack.
          </p>
          <a
            href={`mailto:${CORREO}`}
            className="enlace mt-10 inline-block break-all text-[clamp(1.35rem,4.6vw,3.25rem)] font-semibold leading-tight text-primary"
          >
            <Ola texto={CORREO} />
          </a>
          <div className="mt-8 flex flex-wrap justify-center gap-x-10 gap-y-4 text-lg">
            <a href={`tel:${TELEFONO}`} className="enlace">55 7073 9258</a>
            <a href={LINKEDIN} target="_blank" rel="noopener noreferrer" className="enlace">Perfil de LinkedIn</a>
          </div>
        </section>
      </main>

      <footer className="border-t">
        <div className="contenedor flex flex-wrap justify-between gap-4 pt-8 pb-24 text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} Aarón Córdova Hernández</p>
          <Link href="/login" className="enlace">Acceso al panel</Link>
        </div>
      </footer>

      <BotonMovimiento />
    </>
  )
}
