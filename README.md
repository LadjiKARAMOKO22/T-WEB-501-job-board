# 💼 Job Board - T-WEB-501

Plateforme web de recherche et de publication d'offres d'emploi développée dans le cadre du projet Epitech **T-WEB-501**.

---

## 🛠️ Stack Technique

### Frontend
- **Framework** : [React](https://react.dev/) (via [Vite](https://vitejs.dev/))
- **Routing** : [React Router DOM](https://reactrouter.com/)
- **Client HTTP** : [Axios](https://axios-http.com/)
- **Styles** : CSS Vanilla / Modules

### Backend
- **Runtime** : [Node.js](https://nodejs.org/)
- **Framework** : [Express](https://expressjs.com/)
- **Base de données** : [MySQL](https://www.mysql.com/) (avec `mysql2/promise`)
- **Utilitaires** : `dotenv`, `cors`, `nodemon`

---

## 📂 Structure du Projet

```text
.
├── backend/
│   ├── database/
│   │   └── schema.sql       # Schéma SQL des tables et relations
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js        # Pool de connexion MySQL
│   │   ├── database/
│   │   │   └── initDb.js    # Script d'initialisation de la BDD
│   │   └── index.js         # Point d'entrée de l'API Express
│   ├── .env.example         # Modèle des variables d'environnement
│   └── package.json
│
├── frontend/
│   ├── public/              # Assets publics
│   ├── src/
│   │   ├── api/             # Configuration des appels API (Axios)
│   │   ├── components/      # Composants réutilisables
│   │   ├── layouts/         # Gabarits de pages (Public, Admin...)
│   │   ├── pages/           # Vues de l'application
│   │   ├── router/          # Configuration React Router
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
git clone <URL_DU_DEPOT>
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
   Adaptez les valeurs selon votre configuration MySQL :
   ```env
   PORT=5000
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=
   DB_NAME=job_board
   ```

4. **Initialiser la base de données :**
   Cette commande crée la base `job_board` ainsi que l'ensemble des tables :
   ```bash
   npm run db:init
   ```

5. **Démarrer le serveur backend :**
   ```bash
   # Mode développement (avec nodemon)
   npm run dev

   # Mode production
   npm start
   ```
   Le serveur sera accessible sur **`http://localhost:5000`** (vérification sur `http://localhost:5000/api/health`).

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

## 🗄️ Schéma de la Base de Données

La base de données relationnelle est composée de 4 tables principales :

- **`structure`** : Informations sur les entreprises ou organisations (nom, adresse, ville, secteur, logo...).
- **`User`** : Comptes utilisateurs avec rôles (`STUDENT`, `RECRUITER`, `ADMIN`), reliés optionnellement à une `structure`.
- **`offer`** : Annonces d'emploi publiées par un recruteur pour une entreprise (type de contrat `CDI`/`CDD`/`ALT`/`STAGE`, salaire, ville, description...).
- **`application`** : Candidatures déposées par les étudiants pour une offre (`PENDING`, `ACCEPTED`, `REJECTED`, message de motivation).

---

## 📜 Scripts Disponibles

### Backend (`/backend`)
| Commande | Description |
|---|---|
| `npm run dev` | Lance le serveur en mode dev avec rechargement automatique (`nodemon`) |
| `npm start` | Lance le serveur avec Node |
| `npm run db:init` | Exécute `schema.sql` pour créer / réinitialiser la BDD MySQL |

### Frontend (`/frontend`)
| Commande | Description |
|---|---|
| `npm run dev` | Lance l'application React avec Vite en mode développement |
| `npm run build` | Compile le projet pour la production dans le dossier `dist/` |
| `npm run preview` | Prévisualise le build de production en local |
