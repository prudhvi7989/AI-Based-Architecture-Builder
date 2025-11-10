-- schema.sql
-- MySQL schema for AI-Based-Architecture-Builder
-- Matches Sequelize models (User, History) defined in backend/src/models

CREATE DATABASE IF NOT EXISTS `ai_arch_builder` DEFAULT CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci;
USE `ai_arch_builder`;

-- Users table (matches model: User)
CREATE TABLE IF NOT EXISTS `Users` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) NOT NULL,
  `passwordHash` VARCHAR(255) NOT NULL,
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_users_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Histories table (matches model: History)
CREATE TABLE IF NOT EXISTS `Histories` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `userId` INT NOT NULL,
  `title` VARCHAR(255) DEFAULT NULL,
  `prompt` TEXT DEFAULT NULL,
  `resultJson` JSON DEFAULT NULL,
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_histories_userId` (`userId`),
  CONSTRAINT `fk_histories_user` FOREIGN KEY (`userId`) REFERENCES `Users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Notes:
-- 1) Sequelize by default pluralizes model names; the project uses `User` and `History` models. If your DB created different table names, adjust accordingly.
-- 2) You can apply this SQL with the mysql client or a GUI tool. Sequelize's `sequelize.sync()` can also create these tables automatically.
-- 3) Ensure the DB credentials in `backend/.env` or your environment match the DATABASE and user settings.
