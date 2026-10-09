//les villes 
import { Link } from 'react-router-dom'
import Carousel from './HomeCarousel'

// Mettez vos photos dans frontend/public/cities/ (ex : paris.jpg).
// Si la photo manque, un dégradé de couleur s'affiche à la place.
const cities = [
  { name: 'Paris', image: '/cities/paris.jpg' },
  { name: 'Lyon', image: '/cities/lyon.jpg' },
  { name: 'Toulouse', image: '/cities/toulouse.jpg' },
  { name: 'Marseille', image: '/cities/marseille.jpg' },
  { name: 'Lille', image: '/cities/lille.jpg' },
  { name: 'Bordeaux', image: '/cities/bordeaux.jpg' },
  { name: 'Nantes', image: '/cities/nantes.jpg' },
]

export default function CitiesCarousel() {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-14">
      <h2 className="text-2xl text-slate-900 md:text-3xl">
        Explorez les jobs
        <span className="block font-extrabold">par villes les plus recherchées</span>
      </h2>

      <div className="mt-8">
        <Carousel>
          {cities.map((city) => (
            <Link
              key={city.name}
              to={`/jobs?city=${encodeURIComponent(city.name)}`}
              className="group relative h-56 w-64 shrink-0 snap-start overflow-hidden rounded-2xl bg-gradient-to-br from-brand-dark to-brand"
            >
              <img
                src={city.image}
                alt={city.name}
                onError={(e) => { e.currentTarget.style.display = 'none' }}
                className="absolute inset-0 h-full w-full object-cover transition duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/30" />
              <p className="absolute left-5 top-4 text-xl font-bold text-white">{city.name}</p>
              <span className="absolute bottom-4 left-5 rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-slate-800 group-hover:bg-slate-100">
                Voir les offres
              </span>
            </Link>
          ))}
        </Carousel>
      </div>
    </section>
  )
}