// ──────────────────────────────────────────────────
// Types partagés du frontend
// ──────────────────────────────────────────────────

/** Types de contrat reconnus par la plateforme */
export type ContractType = "CDI" | "CDD" | "ALT" | "STAGE";

/** Rôles utilisateur */
export type UserRole = "STUDENT" | "RECRUITER" | "ADMIN";

// ── Utilisateur ──────────────────────────────────

export interface User {
  id: number;
  firstname: string;
  lastname: string;
  email: string;
  phone?: string;
  address?: string;
  profile_picture?: string;
  role: UserRole;
}

// ── Authentification ─────────────────────────────

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  firstname: string;
  lastname: string;
  email: string;
  password: string;
  phone?: string;
  role: UserRole;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface AuthContextValue {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (credentials: LoginCredentials) => Promise<AuthResponse>;
  register: (userData: RegisterData) => Promise<AuthResponse>;
  updateUser: (user: User) => void;
  logout: () => void;
}

// ── Offres ───────────────────────────────────────

/** Ligne brute renvoyée par l'API (noms snake_case) */
export interface OfferRow {
  id?: number;
  offer_id?: number;
  title: string;
  company_name?: string;
  structure_name?: string;
  company?: string;
  image?: string | null;
  logo?: string | null;
  city: string;
  contract_type?: ContractType;
  contractType?: ContractType;
  salary?: string;
  short_description?: string;
  shortDescription?: string;
  description: string;
  working_time?: string;
  workingTime?: string;
  created_at?: string;
  createdAt?: string;
}

/** Offre normalisée utilisée côté front */
export interface Offer {
  id: number;
  title: string;
  company: string;
  image: string | null;
  logo: string | null;
  city: string;
  contractType: ContractType;
  salary: string;
  shortDescription: string;
  description: string;
  workingTime: string;
  createdAt: string;
}

/** Paramètres de recherche d'offres */
export interface OfferFilters {
  q?: string;
  city?: string;
  contract?: string;
}

/** Résultat renvoyé par getOffers */
export interface GetOffersResult {
  offers: Offer[];
  fromApi: boolean;
}

/** Payload pour postuler à une offre */
export interface ApplicationPayload {
  offer_id: string | number;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  message?: string;
  /** CV joint (candidat connecté uniquement) */
  resume_id?: number;
}

/** Statut d'une candidature tel que stocké en base */
export type OfferApplicationStatus = "PENDING" | "ACCEPTED" | "REJECTED";

/** Candidature renvoyée par GET /api/applications/me */
export interface Application {
  id: number;
  offer_id: number;
  message: string | null;
  status: OfferApplicationStatus;
  created_at: string;
  title: string;
  city: string;
  contract_type: ContractType;
  company_name: string;
}

// ── Admin ────────────────────────────────────────

export interface AdminUser {
  id: number;
  firstname: string;
  lastname: string;
  email: string;
  role: UserRole;
  date?: string;
  banned_until?: string | null;
  ban_reason?: string | null;
}

export interface AdminCompany {
  id: number;
  firstname: string;
  lastname: string;
  email: string;
  date?: string;
  offers?: number;
  banned_until?: string | null;
  ban_reason?: string | null;
}

export interface AdminOfferApplication {
  id: number;
  user_id?: number | null;
  firstname: string;
  lastname: string;
  email: string;
  phone?: string | null;
  message?: string | null;
  status: OfferApplicationStatus;
  created_at: string;
}

export interface AdminOffer {
  id: number;
  title: string;
  description?: string | null;
  city?: string | null;
  contract_type: ContractType;
  salary_min?: number | null;
  salary_max?: number | null;
  working_time?: string | null;
  isAvailable: boolean;
  created_at: string;
  company_name: string;
  owner: {
    id: number;
    firstname: string;
    lastname: string;
    email: string;
  };
  applications: AdminOfferApplication[];
}

export interface AdminOfferUpdatePayload {
  title?: string;
  description?: string;
  city?: string;
  contract_type?: ContractType;
  salary_min?: number | null;
  salary_max?: number | null;
  working_time?: string;
  isAvailable?: boolean;
}

// ── Espace recruteur ─────────────────────────────

/** Offre renvoyée par GET /api/offers/mine (avec compteurs de candidatures) */
export interface RecruiterOffer {
  id: number;
  title: string;
  description: string | null;
  image: string | null;
  level: string[] | null;
  city: string | null;
  zipcode: string | null;
  sector: string | null;
  salary_min: number | null;
  salary_max: number | null;
  salary: string;
  isAvailable: boolean;
  contract_type: ContractType;
  working_time: string | null;
  structure_id: number;
  owner_id: number;
  created_at: string;
  company_name: string;
  logo: string | null;
  applications_count: number;
  pending_count: number;
}

/** Entreprise du recruteur (GET /api/offers/mine/company) */
export interface RecruiterCompany {
  id: number;
  name: string;
  city: string | null;
  sector: string | null;
  logo: string | null;
}

/** Corps envoyé pour créer (POST) ou modifier (PATCH) une offre */
export interface OfferFormPayload {
  title: string;
  description: string;
  /** Chemin de l'image de bandeau (renvoyé par POST /api/offers/images), null pour la retirer */
  image: string | null;
  contract_type: ContractType;
  city: string;
  zipcode: string;
  sector: string;
  working_time: string;
  salary_min: number | null;
  salary_max: number | null;
  level: string[];
  isAvailable: boolean;
  /** Uniquement à la création, si le recruteur n'a pas encore d'entreprise */
  company_name?: string;
}

/** Candidature reçue sur une offre (GET /api/applications/offer/:offerId) */
export interface OfferApplication {
  id: number;
  user_id: number | null;
  offer_id: number;
  firstname: string;
  lastname: string;
  email: string;
  phone: string | null;
  message: string | null;
  status: OfferApplicationStatus;
  created_at: string;
  resume_id: number | null;
  resume_name: string | null;
  resume_path: string | null;
}

// ── Notifications ─────────────────────────────────

export type NotificationType = "APPLICATION_ACCEPTED" | "APPLICATION_REJECTED";

/** Notification in-app (nommée ainsi pour ne pas masquer l'API Notification du DOM) */
export interface AppNotification {
  id: number;
  type: NotificationType;
  is_read: boolean;
  created_at: string;
  application_id: number;
  offer_id: number;
  offer_title: string;
  company_name: string;
}

/** Réponse de GET /api/notifications */
export interface NotificationsResponse {
  notifications: AppNotification[];
  unread_count: number;
}

// ── CV / Resume ───────────────────────────────────

export interface Resume {
  id: number;
  user_id: number;
  original_name: string;
  file_path: string;
  file_size: number;
  created_at: string;
}
