# 💼 Job Board - T-WEB-501

Plateforme web de recherche et de publication d'offres d'emploi développée dans le cadre du projet Epitech **T-WEB-501**.

---

## 🛠️ Stack Technique

### Frontend

- **Framework** : [React](https://react.dev/) (via [Vite](https://vitejs.dev/))
- **Routing** : [React Router DOM](https://reactrouter.com/) (avec `ProtectedRoute` par rôles)
- **State & Auth** : React Context API (`AuthContext`, `useAuth`)
- **Client HTTP** : [Axios](https://axios-http.com/) (avec intercepteur Bearer token automatique)
- **Styles & Icônes** : [Tailwind CSS](https://tailwindcss.com/) & [Lucide Icons](https://lucide.dev/)

### Backend

- **Runtime** : [Node.js](https://nodejs.org/)
- **Framework** : [Express](https://expressjs.com/)
- **Base de données** : [MySQL](https://www.mysql.com/) (avec `mysql2/promise`)
- **Authentification & Sécurité** : [JWT (`jsonwebtoken`)](https://jwt.io/), [Bcryptjs](https://github.com/dcodeIO/bcrypt.js)
- **Middlewares** : `cors`, `dotenv`, `authMiddleware`, `adminMiddleware`

---

## 📂 Structure du Projet

```text
.
├── backend/
│   ├── database/
│   │   ├── schema.sql       # Schéma SQL des tables et relations
│   │   └── seed.sql         # Seed SQL alternatif
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js        # Pool de connexion MySQL
│   │   ├── controllers/
│   │   │   └── authController.js # Logique inscription, connexion, profil
│   │   ├── database/
│   │   │   ├── initDb.js    # Script d'initialisation de la BDD
│   │   │   └── seed.js      # Script de peuplement initial (Admin par défaut)
│   │   ├── middlewares/
│   │   │   ├── authMiddleware.js  # Vérification du token JWT
│   │   │   └── adminMiddleware.js # Vérification du rôle ADMIN
│   │   ├── routes/
│   │   │   └── authRoutes.js # Endpoints d'authentification (/api/auth)
│   │   └── index.js         # Point d'entrée de l'API Express
│   ├── .env.example         # Modèle des variables d'environnement
│   └── package.json
│
├── frontend/
│   ├── public/              # Assets publics
│   ├── src/
│   │   ├── api/             # Clients API Axios (authApi, axiosClient...)
│   │   ├── components/      # Composants réutilisables (Navbar...)
│   │   ├── context/         # AuthContext & useAuth
│   │   ├── layouts/         # Gabarits de pages (MainLayout...)
│   │   ├── pages/
│   │   │   ├── Admin/       # Dashboard Admin (/admin)
│   │   │   ├── Auth/        # Pages Connexion & Inscription
│   │   │   ├── Errors/      # Pages 403 (Unauthorized), etc.
│   │   │   ├── Home/        # Page d'accueil
│   │   │   ├── Jobs/        # Liste des offres
│   │   │   └── NotFound/    # Page 404
│   │   ├── router/          # ProtectedRoute (garde selon auth et rôle)
│   │   ├── styles/          # Tailwind CSS global
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
└── README.md
```

---

## 📋 Prérequis

Avant de démarrer, assurez-vous d'avoir installé sur votre machine :

- **Node.js** (v18 ou supérieur) & **npm**
- **MySQL Server** (actif et accessible en local sur le port 3306)

---

## 🚀 Installation & Démarrage

### 1. Cloner le projet

```bash
git clone <URL_DU_DEPOT> //! mettre url
cd T-WEB-501-PAR-5-1-job_board-2
```

---

### 2. Configuration & Lancement du Backend

1. **Accéder au dossier backend :**

   ```bash
   cd backend
   ```

2. **Installer les dépendances :**

   ```bash
   npm install
   ```

3. **Configurer les variables d'environnement :**
   Créez un fichier `.env` à la racine de `backend/` (ou copiez `.env.example`) :

   ```bash
   cp .env.example .env
   ```

   Adaptez les valeurs selon votre configuration locale :

   ```env
   PORT=5001

   # Configuration Base de données MySQL
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=
   DB_NAME=job_board

   # Clé secrète JWT
   JWT_SECRET=votre_cle_secrete_ici
   ```

4. **Initialiser la base de données :**
   Crée la base de données `job_board` ainsi que l'ensemble des tables :

   ```bash
   npm run db:init
   ```

5. **Insérer les données de base (Admin par défaut) :**
   Crée automatiquement un compte administrateur si absent :

   ```bash
   npm run db:seed
   ```

6. **Démarrer le serveur backend :**

   ```bash
   # Mode développement (avec nodemon)
   npm run dev

   # Mode production
   npm start
   ```

   Le serveur sera accessible sur **`http://localhost:5001`** (test de santé : `http://localhost:5001/api/health`).

---

### 3. Configuration & Lancement du Frontend

1. **Accéder au dossier frontend (dans un nouveau terminal) :**

   ```bash
   cd frontend
   ```

2. **Installer les dépendances :**

   ```bash
   npm install
   ```

3. **Démarrer le serveur de développement Vite :**
   ```bash
   npm run dev
   ```
   L'application sera accessible sur **`http://localhost:5173`**.

---

## 🔐 Identifiants par Défaut (Seed)

Après avoir exécuté `npm run db:seed`, un compte avec les privilèges `ADMIN` est disponible :

| Rôle      | Email                | Mot de passe  | Accès réservé                                     |
| --------- | -------------------- | ------------- | ------------------------------------------------- |
| **ADMIN** | `admin@jobboard.com` | `Admin@2026!` | Dashboard [`/admin`](http://localhost:5173/admin) |

---

## 🚦 Routes & Contrôle d'Accès Frontend

- **Public** :
  - `/` : Accueil
  - `/jobs` : Liste des offres d'emploi
  - `/login` : Connexion
  - `/register` : Inscription (rôles `STUDENT` ou `RECRUITER`)
- **Protégé (ADMIN)** :
  - `/admin` : Panneau d'administration (bloqué via `ProtectedRoute allowedRoles={["ADMIN"]}`)
  - Redirige vers `/login` si non connecté, ou vers `/unauthorized` si rôle insuffisant.

---

## 🗄️ Schéma de la Base de Données

La base de données relationnelle est composée de 4 tables principales :

- **`structure`** : Informations sur les entreprises ou organisations (nom, adresse, ville, secteur, logo...).
- **`User`** : Comptes utilisateurs avec rôles (`STUDENT`, `RECRUITER`, `ADMIN`), mot de passe haché avec `bcrypt`, reliés optionnellement à une `structure`.
- **`offer`** : Annonces d'emploi publiées par un recruteur (type de contrat `CDI`/`CDD`/`ALT`/`STAGE`, salaire, ville, description...).
- **`application`** : Candidatures déposées par les étudiants pour une offre (`PENDING`, `ACCEPTED`, `REJECTED`, message de motivation).

---

## 📜 Scripts Disponibles

### Backend (`/backend`)

| Commande          | Description                                                            |
| ----------------- | ---------------------------------------------------------------------- |
| `npm run dev`     | Lance le serveur en mode dev avec rechargement automatique (`nodemon`) |
| `npm start`       | Lance le serveur avec Node                                             |
| `npm run db:init`    | Exécute `schema.sql` et toutes les migrations MySQL                    |
| `npm run db:migrate` | Applique les nouvelles migrations SQL incrémentales                    |
| `npm run db:make`    | Génère un nouveau fichier de migration (ex: `npm run db:make nom`)     |
| `npm run db:seed`    | Insère les données initiales (compte Admin par défaut)                 |

### Frontend (`/frontend`)

| Commande          | Description                                                  |
| ----------------- | ------------------------------------------------------------ |
| `npm run dev`     | Lance l'application React avec Vite en mode développement    |
| `npm run build`   | Compile le projet pour la production dans le dossier `dist/` |
| `npm run preview` | Prévisualise le build de production en local                 |
| `npm run lint`    | Lance l'analyseur ESLint                                     |
