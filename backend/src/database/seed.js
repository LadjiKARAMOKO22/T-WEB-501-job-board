/**
 * Script de seed — crée les données initiales en base de données
 * Usage : npm run db:seed
 *
 * Crée un utilisateur ADMIN par défaut si il n'existe pas déjà.
 * Mot de passe : Admin@2026!
 */

const bcrypt = require("bcryptjs");
const db = require("../config/db");

async function seed() {
  try {
    console.log("🌱 Démarrage du seed...\n");

    // ──────────────────────────────────────────────
    // 1. Utilisateur Admin par défaut
    // ──────────────────────────────────────────────
    const adminEmail = "admin@jobboard.com";
    const adminPassword = "Admin@2026!";

    const [existing] = await db.query("SELECT id FROM User WHERE email = ?", [adminEmail]);

    if (existing.length > 0) {
      console.log(`ℹ️  L'admin '${adminEmail}' existe déjà, aucun insert effectué.`);
    } else {
      const hashedPassword = await bcrypt.hash(adminPassword, 10);

      await db.query(
        `INSERT INTO User (firstname, lastname, email, password, role)
         VALUES (?, ?, ?, ?, ?)`,
        ["Admin", "JobBoard", adminEmail, hashedPassword, "ADMIN"]
      );

      console.log("✅ Utilisateur admin créé !");
      console.log(`   Email    : ${adminEmail}`);
      console.log(`   Password : ${adminPassword}`);
      console.log(`   Rôle     : ADMIN\n`);
    }

    console.log("✅ Seed terminé avec succès !");
    process.exit(0);
  } catch (error) {
    console.error("❌ Erreur lors du seed :", error.message);
    process.exit(1);
  }
}

seed();
