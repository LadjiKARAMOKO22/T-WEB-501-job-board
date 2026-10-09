// les dernières Offres 
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart, MapPin } from 'lucide-react'
import Carousel from './HomeCarousel'
import type { Offer } from '../../types'

type Props = { offers: Offer[] }

const contractLabel: Record<string, string> = { CDI: 'CDI', CDD: 'CDD', ALT: 'Alternance', STAGE: 'Stage' }

export default function LatestOffersCarousel({ offers }: Props) {
  const [saved, setSaved] = useState<number[]>([])

  // Les 8 offres les plus récentes
  const latest = [...offers]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 8)

  const toggleSaved = (id: number) =>
    setSaved(saved.includes(id) ? saved.filter((s) => s !== id) : [...saved, id])

  if (latest.length === 0) return null

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-14">
      <h2 className="text-2xl text-slate-900 md:text-3xl">
        Consultez
        <span className="block font-extrabold">les dernières offres d’emploi</span>
      </h2>

      <div className="mt-8">
        <Carousel>
          {latest.map((offer) => (
            <article key={offer.id} className="flex w-72 shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              {/* Bandeau du haut : logo + favori */}
              <div className="relative h-24 bg-gradient-to-br from-brand-light to-indigo-100">
                <div className="absolute left-4 top-4 grid h-12 w-12 place-items-center overflow-hidden rounded-lg bg-white text-lg font-bold text-brand shadow-sm">
                  {offer.logo ? <img src={offer.logo} alt={offer.company} className="h-full w-full object-cover" /> : offer.company?.[0]}
                </div>
                <button
                  onClick={() => toggleSaved(offer.id)}
                  aria-label="Sauvegarder"
                  className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-white shadow-sm"
                >
                  <Heart size={16} className={saved.includes(offer.id) ? 'fill-red-500 text-red-500' : 'text-slate-500'} />
                </button>
              </div>

              {/* Contenu */}
              <div className="flex flex-1 flex-col p-4">
                <h3 className="line-clamp-2 font-semibold text-slate-900">{offer.title}</h3>
                <p className="text-sm text-slate-500">{offer.company}</p>

                <div className="mt-3 flex flex-wrap gap-2 text-xs">
                  {offer.city && (
                    <span className="flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1"><MapPin size={12} />{offer.city}</span>
                  )}
                  <span className="rounded-md bg-slate-100 px-2 py-1">{contractLabel[offer.contractType] ?? offer.contractType}</span>
                  {offer.salary && <span className="rounded-md bg-slate-100 px-2 py-1 font-semibold">{offer.salary}</span>}
                </div>

                <div className="flex-1" />
                <Link
                  to={`/jobs?q=${encodeURIComponent(offer.title)}`}
                  className="mt-4 self-start rounded-full border border-slate-800 px-4 py-1.5 text-sm font-semibold text-slate-800 hover:bg-slate-100"
                >
                  Voir l'offre
                </Link>
              </div>
            </article>
          ))}
        </Carousel>
      </div>
    </section>
  )
}