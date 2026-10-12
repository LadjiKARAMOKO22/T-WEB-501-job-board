const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");
const dotenv = require("dotenv");

dotenv.config({ path: path.join(__dirname, "../../.env") });

async function runMigrations() {
  let connection;
  try {
    console.log(" Connexion au serveur MySQL pour les migrations...");
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || "localhost",
      port: Number(process.env.DB_PORT) || 3306,
      user: process.env.DB_USER || "root",
      password: process.env.DB_PASSWORD || "",
      database: process.env.DB_NAME || "job_board",
      multipleStatements: true,
    });

    // 1. Table de suivi des migrations
    await connection.query(`
      CREATE TABLE IF NOT EXISTS \`_migrations\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`name\` VARCHAR(255) NOT NULL UNIQUE,
        \`applied_at\` DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 2. Récupérer les migrations déjà exécutées
    const [appliedRows] = await connection.query("SELECT name FROM `_migrations`");
    const appliedSet = new Set(appliedRows.map((r) => r.name));

    // 3. Lire les fichiers du dossier migrations
    const migrationsDir = path.join(__dirname, "../../database/migrations");
    if (!fs.existsSync(migrationsDir)) {
      console.log(" Aucun dossier de migration trouvé.");
      return;
    }

    const files = fs
      .readdirSync(migrationsDir)
      .filter((file) => file.endsWith(".sql"))
      .sort();

    let executedCount = 0;

    for (const file of files) {
      if (appliedSet.has(file)) {
        continue;
      }

      console.log(` Exécution de la migration : ${file}...`);
      const filePath = path.join(migrationsDir, file);
      const sql = fs.readFileSync(filePath, "utf-8");

      await connection.query(sql);
      await connection.query("INSERT INTO `_migrations` (name) VALUES (?)", [file]);

      console.log(` Migration validée : ${file}`);
      executedCount++;
    }

    if (executedCount === 0) {
      console.log(" Base de données déjà à jour. Aucune nouvelle migration à exécuter.");
    } else {
      console.log(` ${executedCount} migration(s) appliquée(s) avec succès !`);
    }
  } catch (error) {
    console.error(" Erreur lors de l'exécution des migrations :", error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// Exécuter si appelé directement
if (require.main === module) {
  runMigrations();
}

module.exports = { runMigrations };
