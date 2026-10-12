-- Migration: 001_create_resume_table.sql
-- Description: Création de la table 'resume' pour stocker les CVs des candidats (format PDF)

USE `job_board`;

CREATE TABLE IF NOT EXISTS `resume` (
	`id` INTEGER NOT NULL AUTO_INCREMENT,
	`user_id` INTEGER NOT NULL,
	`original_name` VARCHAR(255) NOT NULL,
	`file_path` VARCHAR(255) NOT NULL,
	`file_size` INTEGER NOT NULL,
	`created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
	PRIMARY KEY(`id`),
	FOREIGN KEY (`user_id`) REFERENCES `User`(`id`) ON UPDATE NO ACTION ON DELETE CASCADE
);
