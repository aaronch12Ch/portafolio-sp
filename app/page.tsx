import Link from "next/link"
import { AutoLogout } from "@/components/auto-logout"
import { Nombre3D } from "@/components/nombre-3d"
import { BotonMovimiento } from "@/components/boton-movimiento"
import { Cinta, Ola, PalabraRotativa, TextoEncendido, Titular } from "@/components/textos-animados"
import { Trabajo } from "@/components/trabajo"
import { TECNOLOGIAS } from "@/lib/tecnologias"
import { Button } from "@/components/ui/button"

const CORREO = "cordovah.aaron@gmail.com"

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

      <main>
        <section className="@container lg:grid lg:grid-cols-[1.2fr_1fr] lg:min-h-[min(44rem,calc(100svh-4rem))]">
          <div className="relative flex flex-col justify-center overflow-hidden px-5 py-12 sm:px-8 lg:py-16 lg:pr-12 lg:pl-[max(2rem,calc((100cqw-80rem)/2+2rem))]">
            <Nombre3D />
            <div className="relative mt-8">
              <PalabraRotativa
                inicio="Desarrollo software para"
                palabras={["créditos", "inventarios", "ventas"]}
                completa="créditos, inventarios y ventas"
              />
            </div>
            <p className="relative mt-4 max-w-[34rem] text-lg leading-relaxed text-muted-foreground">
              Ingeniero en sistemas y desarrollador fullstack. Trabajo con Angular, .NET, Spring Boot y SQL Server.
            </p>
            <div className="relative mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg"><a href="#proyectos">Ver proyectos</a></Button>
              <Button asChild size="lg" variant="outline"><a href="#contacto">Contactarme</a></Button>
            </div>
          </div>
          <img
            src="https://portafoliovideo.s3.us-east-1.amazonaws.com/videos/perfil.jpg"
            alt="Aarón Córdova sonriendo, con lentes y camisa azul claro"
            width={1848}
            height={2521}
            fetchPriority="high"
            className="block h-[26rem] w-full transition-[filter] duration-500 [@media(hover:hover)]:grayscale hover:grayscale-0 object-cover object-[50%_72%] sm:h-[34rem] lg:h-full lg:max-h-[52rem]"
          />
        </section>

        <Cinta textos={Object.values(TECNOLOGIAS).flat()} />

        <Trabajo />

        <section id="equipo">
          <div className="contenedor grid gap-10 py-20 lg:grid-cols-[1fr_1.6fr] lg:gap-20 lg:py-28">
            <div>
              <Titular texto="Cómo trabajo en equipo" className="text-5xl sm:text-6xl" />
              <TextoEncendido
                texto="Respondo por mis funcionalidades de punta a punta, desde la planeación hasta el despliegue."
                className="mt-6 max-w-md text-2xl font-medium leading-snug"
              />
            </div>
            <dl className="grid gap-x-12 gap-y-10 sm:grid-cols-2">
              {colaboracion.map(({ titulo, texto }) => (
                <div key={titulo}>
                  <dt className="text-2xl font-semibold text-primary">{titulo}</dt>
                  <dd className="mt-2 leading-relaxed text-muted-foreground">{texto}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section id="contacto" className="contenedor py-20 lg:py-28">
          <Titular texto="Hablemos" className="text-6xl sm:text-8xl" />
          <p className="mt-4 max-w-xl text-lg text-muted-foreground">
            Estoy abierto a nuevas oportunidades como desarrollador fullstack.
          </p>
          <a
            href={`mailto:${CORREO}`}
            className="enlace mt-10 inline-block break-all text-[clamp(1.35rem,4.6vw,3.25rem)] font-semibold leading-tight text-primary"
          >
            <Ola texto={CORREO} />
          </a>
          <div className="mt-8 flex flex-wrap gap-x-10 gap-y-4 text-lg">
            <a href="tel:+525570739258" className="enlace">55 7073 9258</a>
            <a
              href="https://www.linkedin.com/in/aarón-córdova-hernández-a317661ba"
              target="_blank"
              rel="noopener noreferrer"
              className="enlace"
            >
              Perfil de LinkedIn
            </a>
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
