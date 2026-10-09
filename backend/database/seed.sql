-- ==============================================
-- SEED — Données initiales pour le projet
-- ==============================================
-- Pour exécuter : npm run db:seed
-- ⚠️  Le mot de passe admin est haché avec bcrypt (10 rounds)
-- Mot de passe en clair : Admin@2026!
-- ==============================================

USE `job_board`;

-- Admin par défaut (mot de passe : Admin@2026!)
INSERT INTO `User` (firstname, lastname, email, password, role)
SELECT 'Admin', 'JobBoard', 'admin@jobboard.com',
  '$2a$10$92CJWi6zXdNSPj7p3CHHBO9k4Ey9aL6bRxHoHBFB1pIy7bqI7Z2Mi',
  'ADMIN'
WHERE NOT EXISTS (
  SELECT 1 FROM `User` WHERE email = 'admin@jobboard.com'
);
