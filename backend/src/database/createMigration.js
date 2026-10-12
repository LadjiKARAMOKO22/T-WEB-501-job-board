const fs = require("fs");
const path = require("path");

function createMigration() {
  const migrationName = process.argv[2];
  if (!migrationName) {
    console.error(" Erreur : Veuillez fournir un nom pour la migration.");
    console.error("Exemple : npm run db:make add_skills_to_user");
    process.exit(1);
  }

  // Nettoyage du nom (minuscules, tirets bas)
  const cleanName = migrationName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, "_");

  const migrationsDir = path.join(__dirname, "../../database/migrations");
  if (!fs.existsSync(migrationsDir)) {
    fs.mkdirSync(migrationsDir, { recursive: true });
  }

  // Calcul du prochain numéro de migration
  const existingFiles = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith(".sql"));

  let nextIndex = 1;
  if (existingFiles.length > 0) {
    const numbers = existingFiles.map((file) => {
      const match = file.match(/^(\d+)_/);
      return match ? parseInt(match[1], 10) : 0;
    });
    nextIndex = Math.max(...numbers) + 1;
  }

  const prefix = String(nextIndex).padStart(3, "0");
  const fileName = `${prefix}_${cleanName}.sql`;
  const filePath = path.join(migrationsDir, fileName);

  const template = `-- Migration: ${fileName}
-- Description: ${cleanName.replace(/_/g, " ")}

USE \`job_board\`;

-- Écrivez votre requête SQL ici (Exemple : ALTER TABLE, CREATE TABLE, etc.)

`;

  fs.writeFileSync(filePath, template, "utf-8");
  console.log(` Fichier de migration créé : database/migrations/${fileName}`);
  console.log(` Modifiez-le puis exécutez : npm run db:migrate`);
}

createMigration();
