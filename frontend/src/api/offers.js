import api from './axiosClient'
import { mockOffers } from '../data/mockOffers'

// Convertit une ligne SQL (offer + structure) en objet utilisé par le front
export function normalizeOffer(row) {
  return {
    id: row.id ?? row.offer_id,
    title: row.title,
    company: row.company_name ?? row.structure_name ?? row.company ?? 'Entreprise',
    logo: row.logo ?? null,
    city: row.city,
    contractType: row.contract_type ?? row.contractType, // CDI | CDD | ALT | STAGE
    salary: row.salary,
    shortDescription: row.short_description ?? row.shortDescription ?? (row.description || '').slice(0, 140) + '…',
    description: row.description,
    workingTime: row.working_time ?? row.workingTime,
    createdAt: row.created_at ?? row.createdAt,
  }
}

// GET /api/offers -> liste des annonces
export async function getOffers(params = {}) {
  try {
    const { data } = await api.get('/offers', { params })
    return { offers: data.map(normalizeOffer), fromApi: true }
  } catch {
    return { offers: filterMock(params), fromApi: false } // mode démo
  }
}

// GET /api/offers/:id -> détail ("En savoir plus")
export async function getOfferById(id) {
  try {
    const { data } = await api.get(`/offers/${id}`)
    return normalizeOffer(data)
  } catch {
    return mockOffers.find((o) => o.id === id)
  }
}

// POST /api/applications -> enregistre une candidature
export async function applyToOffer(payload) {
  const { data } = await api.post('/applications', payload)
  return data
}

// Filtre les offres de démo
function filterMock({ q = '', city = '', contract = '' }) {
  const s = (v) => (v || '').toLowerCase()
  return mockOffers.filter(
    (o) =>
      (!q || s(o.title + o.company + o.description).includes(s(q))) &&
      (!city || s(o.city).includes(s(city))) &&
      (!contract || o.contractType === contract),
  )
}