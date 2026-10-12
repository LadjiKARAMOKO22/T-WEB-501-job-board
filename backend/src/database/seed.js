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

    // ──────────────────────────────────────────────
    // 2. Recruteur, entreprises et offres de démonstration
    // ──────────────────────────────────────────────
    const [offerCount] = await db.query("SELECT COUNT(*) AS total FROM offer");

    if (offerCount[0].total > 0) {
      console.log("ℹ️  Des offres existent déjà, aucune offre de démo ajoutée.");
    } else {
      const recruiterEmail = "recruteur@jobboard.com";
      const recruiterPassword = "Recruteur@2026!";

      const [recruiters] = await db.query("SELECT id FROM User WHERE email = ?", [recruiterEmail]);
      let recruiterId = recruiters[0]?.id;
      if (!recruiterId) {
        const hashedPassword = await bcrypt.hash(recruiterPassword, 10);
        const [result] = await db.query(
          `INSERT INTO User (firstname, lastname, email, password, role)
           VALUES (?, ?, ?, ?, ?)`,
          ["Camille", "Recruteur", recruiterEmail, hashedPassword, "RECRUITER"]
        );
        recruiterId = result.insertId;
        console.log(`✅ Recruteur créé : ${recruiterEmail} / ${recruiterPassword}`);
      }

      // [entreprise, logo, ville, secteur, offre] — images servies par frontend/public
      const demo = [
        ["NovaTech", "/logos/novatech.png", "Paris (75)", "Infrastructure", {
          title: "Administrateur Systèmes & Réseaux", image: "/cities/paris.jpg", contract_type: "ALT", salary_min: 1400, salary_max: 1400,
          working_time: "35h - rythme 1 sem. école / 3 sem. entreprise", create_at: "2026-10-04",
          description: "Vous participerez à l'administration des serveurs Linux et Windows, à la gestion de l'Active Directory, au maintien du réseau (VLAN, firewall, VPN) et à l'automatisation des tâches avec Ansible. Profil : bac+3 en informatique, curiosité, rigueur.",
        }],
        ["CloudLine", "/logos/cloudline.png", "Saint-Denis (93)", "Cloud", {
          title: "Ingénieur DevOps Junior", image: "/cities/saint-denis.jpg", contract_type: "CDI", salary_min: 42000, salary_max: 48000,
          working_time: "35h - télétravail 2 j / sem.", create_at: "2026-10-03",
          description: "Mise en place de pipelines GitLab CI, conteneurisation Docker, déploiement sur Kubernetes, infrastructure as code avec Terraform, supervision Prometheus/Grafana. Une première expérience en Linux est indispensable.",
        }],
        ["Helpline Services", "/logos/helpline-services.png", "Aubervilliers (93)", "Support", {
          title: "Technicien Support IT N1/N2", image: "/cities/aubervilliers.jpg", contract_type: "CDD", salary_min: 2100, salary_max: 2100,
          working_time: "35h - du lundi au vendredi", create_at: "2026-10-02",
          description: "Prise en charge des tickets (GLPI), déploiement de postes, gestion des comptes Microsoft 365, diagnostic matériel et réseau de premier niveau. CDD de 6 mois renouvelable.",
        }],
        ["Skyward", "/logos/skyward.png", "Paris (75)", "Cloud", {
          title: "Stage - Cloud Engineer AWS", image: "/cities/paris.jpg", contract_type: "STAGE", salary_min: 1200, salary_max: 1200,
          working_time: "6 mois - début janvier", create_at: "2026-10-01",
          description: "Vous travaillerez sur la migration d'applications vers AWS (EC2, S3, RDS, Lambda), l'écriture de modules Terraform et l'optimisation des coûts. Idéal pour un étudiant en Master cloud.",
        }],
        ["Bricks Studio", "/logos/bricks-studio.png", "Lyon (69)", "Développement", {
          title: "Développeur Full-Stack React / Node", image: "/cities/lyon.jpg", contract_type: "CDI", salary_min: 38000, salary_max: 45000,
          working_time: "35h - hybride", create_at: "2026-09-29",
          description: "Stack : React, Node.js/Express, MySQL, Docker. Vous participez aux revues de code, aux choix techniques et à la mise en production.",
        }],
        ["Metropolis Data", "/logos/metropolis-data.png", "Nanterre (92)", "Réseaux", {
          title: "Administrateur Réseau - Alternance", image: "/cities/nanterre.jpg", contract_type: "ALT", salary_min: null, salary_max: null,
          working_time: "35h - 2 j école / 3 j entreprise", create_at: "2026-09-28",
          description: "Configuration de switchs et routeurs Cisco, gestion des firewalls Fortinet, supervision avec Zabbix, documentation de l'architecture réseau.",
        }],
      ];

      for (const [name, logo, city, sector, offer] of demo) {
        const [structure] = await db.query(
          "INSERT INTO structure (name, profile_picture, city, sector) VALUES (?, ?, ?, ?)",
          [name, logo, city, sector]
        );
        await db.query(
          `INSERT INTO offer (structure_id, owner_id, title, description, image, city, sector,
                              salary_min, salary_max, contract_type, working_time, create_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            structure.insertId, recruiterId, offer.title, offer.description, offer.image, city, sector,
            offer.salary_min, offer.salary_max, offer.contract_type, offer.working_time, offer.create_at,
          ]
        );
      }

      console.log(`✅ ${demo.length} offres de démo créées.\n`);
    }

    console.log("✅ Seed terminé avec succès !");
    process.exit(0);
  } catch (error) {
    console.error("❌ Erreur lors du seed :", error.message);
    process.exit(1);
  }
}

seed();
