# 🗄️ Backend - Guide de Gestion des Migrations SQL

Ce projet utilise un système de migrations incrémentales basé sur des fichiers SQL pour faire évoluer le schéma de la base de données de manière fiable au sein de l'équipe.

---

## 📌 Principe Général

- **Ne jamais modifier** les migrations déjà appliquées ni le fichier `schema.sql` d'origine.
- Chaque évolution de la base de données (ajout d'une colonne, suppression d'un champ, création d'une table, etc.) doit faire l'objet d'un **nouveau fichier de migration** dans `backend/database/migrations/`.
- La table interne `_migrations` enregistre automatiquement les fichiers déjà exécutés afin d'éviter tout doublon.

---

## 🚀 Commandes Disponibles

Depuis le dossier `backend` :

| Commande | Rôle |
|---|---|
| `npm run db:make <nom>` | Génère un nouveau fichier de migration horodaté/numéroté |
| `npm run db:migrate` | Applique toutes les nouvelles migrations en attente |
| `npm run db:init` | Initialise la base de données complète (`schema.sql` + toutes les migrations) |
| `npm run db:seed` | Injecte les données de test |

---

## 🛠️ Workflow Pas-à-Pas

### 1. Créer une nouvelle migration
Utilisez la commande `db:make` en précisant l'intention de la modification :

```bash
npm run db:make add_skills_to_user
```

👉 Cela crée automatiquement un fichier numéroté dans `backend/database/migrations/` (ex: `002_add_skills_to_user.sql`) avec le template SQL.

---

### 2. Écrire la requête SQL
Ouvrez le fichier généré dans `backend/database/migrations/` et ajoutez vos requêtes SQL.

#### Exemples courants :

- **Ajouter une colonne :**
  ```sql
  ALTER TABLE `User` ADD COLUMN `skills` JSON NULL;
  ```

- **Supprimer une colonne :**
  ```sql
  ALTER TABLE `User` DROP COLUMN `old_field`;
  ```

- **Modifier ou renommer une colonne :**
  ```sql
  ALTER TABLE `User` MODIFY COLUMN `address` TEXT;
  ```

- **Créer une nouvelle table :**
  ```sql
  CREATE TABLE IF NOT EXISTS `tags` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(100) NOT NULL UNIQUE,
    PRIMARY KEY(`id`)
  );
  ```

---

### 3. Appliquer la migration sur votre base locale
Exécutez :

```bash
npm run db:migrate
```

La console vous indiquera les migrations appliquées avec succès :
```text
 Connexion au serveur MySQL pour les migrations...
 Exécution de la migration : 002_add_skills_to_user.sql...
 Migration validée : 002_add_skills_to_user.sql
 1 migration(s) appliquée(s) avec succès !
```

---

## 👥 Pour l'Équipe & les Collaborateurs

Quand un membre de l'équipe fait un `git pull` avec de nouveaux fichiers de migration :
Il lui suffit d'exécuter :

```bash
cd backend
npm run db:migrate
```

Sa base locale sera instantanément mise à jour **sans perte de données existantes**.
