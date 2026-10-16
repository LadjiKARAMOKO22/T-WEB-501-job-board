-- Migration: 003_resume_cv.sql
-- Description: Lier une candidature au CV choisi par le candidat (optionnel)

USE `job_board`;

ALTER TABLE `application`
	ADD COLUMN `resume_id` INTEGER NULL AFTER `message`,
	ADD CONSTRAINT `fk_application_resume`
		FOREIGN KEY (`resume_id`) REFERENCES `resume`(`id`)
		ON UPDATE NO ACTION ON DELETE SET NULL;
