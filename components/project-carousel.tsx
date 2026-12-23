'use client'
import { ProjectCard } from "@/components/project-card"
import type { Proyecto } from "@/lib/api"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"

interface ProjectCarouselProps {
  proyectos: Proyecto[]
}

export function ProjectCarousel({ proyectos }: ProjectCarouselProps) {
  const [currentPage, setCurrentPage] = useState(0)
  const [isMobile, setIsMobile] = useState(false)
  const [isAnimating, setIsAnimating] = useState(false)
  
  // Estados para touch/swipe
  const [touchStart, setTouchStart] = useState(0)
  const [touchEnd, setTouchEnd] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const carouselRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024)
    }
    
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  // Se avanza por páginas. La última se ajusta para que nunca queden huecos.
  const itemsPerPage = isMobile ? 1 : 3
  const maxIndex = Math.max(0, proyectos.length - itemsPerPage)
  const totalPages = Math.max(1, Math.ceil(proyectos.length / itemsPerPage))
  const page = Math.min(currentPage, totalPages - 1)
  const currentIndex = Math.min(page * itemsPerPage, maxIndex)

  const goToPage = (nextPage: number) => {
    if (isAnimating) return
    setIsAnimating(true)
    setCurrentPage((nextPage + totalPages) % totalPages)
  }

  const nextSlide = () => goToPage(page + 1)
  const prevSlide = () => goToPage(page - 1)

  useEffect(() => {
    if (!isAnimating) return
    const timer = setTimeout(() => setIsAnimating(false), 600)
    return () => clearTimeout(timer)
  }, [isAnimating])

  // Auto-play del carrusel
  useEffect(() => {
    if (isAnimating || isDragging || totalPages <= 1) return
    const timer = setTimeout(() => {
      setIsAnimating(true)
      setCurrentPage((page + 1) % totalPages)
    }, 5000)
    return () => clearTimeout(timer)
  }, [isAnimating, isDragging, page, totalPages])

  // Con 1 o 2 proyectos mostramos el grid normal
  if (proyectos.length <= 2) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {proyectos.map((proyecto, i) => (
          <ProjectCard key={proyecto.idProyecto || i} proyecto={proyecto} />
        ))}
      </div>
    )
  }

  // Funciones para manejar touch/swipe
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientX)
    setIsDragging(true)
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX)
  }

  const handleTouchEnd = () => handleMouseUp()

  // Funciones para mouse drag en desktop
  const handleMouseDown = (e: React.MouseEvent) => {
    setTouchStart(e.clientX)
    setIsDragging(true)
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return
    setTouchEnd(e.clientX)
  }

  const handleMouseUp = () => {
    if (!touchStart || !touchEnd) {
      setIsDragging(false)
      return
    }
    
    const distance = touchStart - touchEnd
    const isLeftSwipe = distance > 50
    const isRightSwipe = distance < -50

    if (isLeftSwipe) {
      nextSlide()
    }
    
    if (isRightSwipe) {
      prevSlide()
    }

    setTouchStart(0)
    setTouchEnd(0)
    setIsDragging(false)
  }

  const handleMouseLeave = () => {
    setIsDragging(false)
    setTouchStart(0)
    setTouchEnd(0)
  }

  return (
    <div className="relative group">
      {/* Botones de navegación - aparecen al hacer hover */}
      <div className="absolute -top-16 right-0 z-10 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <Button
          onClick={prevSlide}
          disabled={isAnimating}
          variant="outline"
          size="icon"
          className="bg-primary-foreground/10 hover:bg-primary-foreground/20 border-primary-foreground/20 backdrop-blur-sm hover:scale-110 transition-all duration-300 disabled:opacity-50"
        >
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <Button
          onClick={nextSlide}
          disabled={isAnimating}
          variant="outline"
          size="icon"
          className="bg-primary-foreground/10 hover:bg-primary-foreground/20 border-primary-foreground/20 backdrop-blur-sm hover:scale-110 transition-all duration-300 disabled:opacity-50"
        >
          <ChevronRight className="h-5 w-5" />
        </Button>
      </div>

      {/* Carrusel */}
      <div 
        ref={carouselRef}
        className="overflow-hidden rounded-lg"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseLeave}
      >
        <div
          className={`flex transition-all duration-700 ease-in-out select-none ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
          style={{
            transform: isMobile 
              ? `translateX(-${currentIndex * 100}%)`
              : `translateX(-${currentIndex * (100 / 3)}%)`,
          }}
        >
          {proyectos.map((proyecto, i) => {
            const isVisible = isMobile 
              ? i === currentIndex
              : i >= currentIndex && i < currentIndex + 3

            return (
              <div
                key={proyecto.idProyecto || i}
                className={`flex-none w-full lg:w-1/3 px-3 transition-all duration-700 ${
                  isVisible 
                    ? 'opacity-100 scale-100' 
                    : 'opacity-50 scale-95'
                }`}
                style={{
                  transitionDelay: isVisible ? `${(i % 3) * 100}ms` : '0ms'
                }}
              >
                <ProjectCard proyecto={proyecto} />
              </div>
            )
          })}
        </div>
      </div>

      {/* Indicadores de puntos con animación */}
      <div className="flex justify-center gap-2 mt-8">
        {Array.from({ length: totalPages }).map((_, i) => {
          const isActive = page === i

          return (
            <button
              key={i}
              onClick={() => goToPage(i)}
              disabled={isAnimating}
              className={`h-2 rounded-full transition-all duration-500 ease-out ${
                isActive
                  ? "w-8 bg-primary-foreground shadow-lg shadow-primary-foreground/50"
                  : "w-2 bg-primary-foreground/30 hover:bg-primary-foreground/60 hover:scale-125"
              } disabled:opacity-50`}
              aria-label={`Ir a la página ${i + 1}`}
            />
          )
        })}
      </div>

      {/* Indicador de progreso */}
      <div className="mt-2 h-1 bg-primary-foreground/20 rounded-full overflow-hidden">
        <div 
          className="h-full bg-primary-foreground rounded-full transition-all duration-5000 ease-linear"
          style={{
            width: `${((currentIndex / maxIndex) * 100) || 0}%`
          }}
        />
      </div>
    </div>
  )
}