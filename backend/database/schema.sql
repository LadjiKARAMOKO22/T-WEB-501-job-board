-- Création de la base de données
CREATE DATABASE IF NOT EXISTS `job_board`
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

USE `job_board`;

-- Table 1: Structure (Entreprises / Organisations)
CREATE TABLE IF NOT EXISTS `structure` (
	`id` INTEGER NOT NULL AUTO_INCREMENT,
	`profile_picture` VARCHAR(255),
	`name` VARCHAR(255) NOT NULL,
	`description` TEXT,
	`image` VARCHAR(255),
	`address` VARCHAR(255),
	`city` VARCHAR(255),
	`zipcode` INTEGER,
	`sector` VARCHAR(255),
	`create_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
	`update_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
	PRIMARY KEY(`id`)
);

-- Table 2: Utilisateurs (Étudiants, Recruteurs, Admins)
CREATE TABLE IF NOT EXISTS `User` (
	`id` INTEGER NOT NULL AUTO_INCREMENT,
	`profile_picture` VARCHAR(255),
	`structure_id` INTEGER,
	`firstname` VARCHAR(255) NOT NULL,
	`lastname` VARCHAR(255) NOT NULL,
	`email` VARCHAR(255) NOT NULL UNIQUE,
	`password` VARCHAR(255) NOT NULL,
	`phone` VARCHAR(255),
	`address` VARCHAR(255),
	`role` ENUM('STUDENT', 'RECRUITER', 'ADMIN') DEFAULT 'STUDENT',
	`banned_until` DATETIME DEFAULT NULL,
	`ban_reason` TEXT DEFAULT NULL,
	`create_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
	`update_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
	PRIMARY KEY(`id`),
	FOREIGN KEY (`structure_id`) REFERENCES `structure`(`id`) ON UPDATE NO ACTION ON DELETE SET NULL
);

-- Table 3: Offres d'emploi
CREATE TABLE IF NOT EXISTS `offer` (
	`id` INTEGER NOT NULL AUTO_INCREMENT,
	`structure_id` INTEGER NOT NULL,
	`owner_id` INTEGER NOT NULL,
	`title` VARCHAR(255) NOT NULL,
	`description` TEXT,
	`image` VARCHAR(255),
	`level` JSON,
	`city` VARCHAR(255),
	`zipcode` VARCHAR(255),
	`sector` VARCHAR(255),
	`salary_min` INTEGER,
	`salary_max` INTEGER,
	`isAvailable` BOOLEAN DEFAULT TRUE,
	`contract_type` ENUM('CDI', 'CDD', 'ALT', 'STAGE') NOT NULL,
	`working_time` VARCHAR(255),
	`create_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
	`update_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
	PRIMARY KEY(`id`),
	FOREIGN KEY (`structure_id`) REFERENCES `structure`(`id`) ON UPDATE NO ACTION ON DELETE CASCADE,
	FOREIGN KEY (`owner_id`) REFERENCES `User`(`id`) ON UPDATE NO ACTION ON DELETE CASCADE
);

-- Table 4: Candidatures
-- user_id est NULL quand un visiteur postule sans compte : ses coordonnées sont alors stockées ici
CREATE TABLE IF NOT EXISTS `application` (
	`id` INTEGER NOT NULL AUTO_INCREMENT,
	`user_id` INTEGER NULL,
	`offer_id` INTEGER NOT NULL,
	`firstname` VARCHAR(255) NOT NULL,
	`lastname` VARCHAR(255) NOT NULL,
	`email` VARCHAR(255) NOT NULL,
	`phone` VARCHAR(255),
	`message` TEXT,
	`email_sent` BOOLEAN DEFAULT FALSE,
	`status` ENUM('PENDING', 'ACCEPTED', 'REJECTED') DEFAULT 'PENDING',
	`created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
	PRIMARY KEY(`id`),
	FOREIGN KEY (`user_id`) REFERENCES `User`(`id`) ON UPDATE NO ACTION ON DELETE CASCADE,
	FOREIGN KEY (`offer_id`) REFERENCES `offer`(`id`) ON UPDATE NO ACTION ON DELETE CASCADE
);
