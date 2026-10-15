-- Migration: 002_create_notification_table.sql
-- Description: Notifications in-app (ex : candidature acceptée / refusée par le recruteur)
-- Le contenu (titre de l'offre, entreprise) est lu par jointure : rien n'est dupliqué ici.

USE `job_board`;

CREATE TABLE IF NOT EXISTS `notification` (
	`id` INTEGER NOT NULL AUTO_INCREMENT,
	`user_id` INTEGER NOT NULL,
	`application_id` INTEGER NOT NULL,
	`type` VARCHAR(50) NOT NULL,
	`is_read` BOOLEAN NOT NULL DEFAULT FALSE,
	`created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
	PRIMARY KEY(`id`),
	INDEX `idx_notification_user` (`user_id`, `is_read`, `created_at`),
	FOREIGN KEY (`user_id`) REFERENCES `User`(`id`) ON UPDATE NO ACTION ON DELETE CASCADE,
	FOREIGN KEY (`application_id`) REFERENCES `application`(`id`) ON UPDATE NO ACTION ON DELETE CASCADE
);
