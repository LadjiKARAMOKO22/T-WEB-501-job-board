const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");
const dotenv = require("dotenv");

// Charger les variables d'environnement
dotenv.config({ path: path.join(__dirname, "../../.env") });

// Met à jour une table `application` créée avec l'ancien schéma
// (CREATE TABLE IF NOT EXISTS ne modifie pas une table existante)
async function migrateApplicationTable(connection) {
  const [columns] = await connection.query(
    "SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = 'job_board' AND TABLE_NAME = 'application'"
  );
  const existing = columns.map((c) => c.COLUMN_NAME);

  if (existing.includes("email")) return;

  console.log("Migration de la table application (candidatures sans compte)...");
  await connection.query(`
    ALTER TABLE job_board.application
      MODIFY user_id INTEGER NULL,
      ADD COLUMN firstname VARCHAR(255) NOT NULL DEFAULT '' AFTER offer_id,
      ADD COLUMN lastname VARCHAR(255) NOT NULL DEFAULT '' AFTER firstname,
      ADD COLUMN email VARCHAR(255) NOT NULL DEFAULT '' AFTER lastname,
      ADD COLUMN phone VARCHAR(255) AFTER email
  `);
}

async function initDatabase() {
  let connection;
  try {
    console.log("Connexion au serveur MySQL...");
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || "localhost",
      port: Number(process.env.DB_PORT) || 3306,
      user: process.env.DB_USER || "root",
      password: process.env.DB_PASSWORD || "",
      multipleStatements: true,
    });

    console.log("Lecture du fichier schema.sql...");
    const schemaPath = path.join(__dirname, "../../database/schema.sql");
    const schemaSql = fs.readFileSync(schemaPath, "utf-8");

    console.log("Exécution du script de création des tables...");
    await connection.query(schemaSql);

    await migrateApplicationTable(connection);

    console.log(" Base de donnees 'job_board' et tables initialisees avec succes !");

    // Exécuter les migrations incrémentales
    const { runMigrations } = require("./migrate");
    await runMigrations();
  } catch (error) {
    console.error(" Erreur lors de l'initialisation de la base de donnees :", error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

initDatabase();
