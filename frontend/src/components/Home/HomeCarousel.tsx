//les rangée qui défile
import { useRef, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

type Props = { children: ReactNode }

// Rangée qui défile horizontalement, avec flèches gauche / droite
export default function Carousel({ children }: Props) {
  const trackRef = useRef<HTMLDivElement>(null)

  const scroll = (direction: number) => {
    const track = trackRef.current
    if (!track) return
    track.scrollBy({ left: direction * track.clientWidth * 0.8, behavior: 'smooth' })
  }

  return (
    <div className="relative">
      <div
        ref={trackRef}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </div>

      <div className="mt-4 flex justify-end gap-2">
        <button onClick={() => scroll(-1)} aria-label="Précédent" className="grid h-10 w-10 place-items-center rounded-full border border-slate-300 bg-white hover:bg-slate-100">
          <ChevronLeft size={20} />
        </button>
        <button onClick={() => scroll(1)} aria-label="Suivant" className="grid h-10 w-10 place-items-center rounded-full border border-slate-300 bg-white hover:bg-slate-100">
          <ChevronRight size={20} />
        </button>
      </div>
    </div>
  )
}