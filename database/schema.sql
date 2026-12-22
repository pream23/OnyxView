-- ============================================
-- OnyxView Furniture Configuration Database
-- ============================================

CREATE DATABASE IF NOT EXISTS onyxview
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE onyxview;

-- --------------------------------------------
-- Table 1: furniture
-- Stores the master catalog of furniture items
-- and their realistic default dimensions (mm).
-- --------------------------------------------
CREATE TABLE IF NOT EXISTS furniture (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  length INT NOT NULL,
  width INT NOT NULL,
  height INT NOT NULL
);

-- --------------------------------------------
-- Table 2: configurations
-- Stores the latest saved customization for
-- each furniture item (one row per product).
-- --------------------------------------------
CREATE TABLE IF NOT EXISTS configurations (
  id INT PRIMARY KEY AUTO_INCREMENT,
  furniture_id INT NOT NULL,
  length INT NOT NULL,
  width INT NOT NULL,
  height INT NOT NULL,
  texture VARCHAR(100) NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT uq_configurations_furniture_id UNIQUE (furniture_id),
  CONSTRAINT fk_configurations_furniture
    FOREIGN KEY (furniture_id)
    REFERENCES furniture (id)
    ON DELETE CASCADE
    ON UPDATE CASCADE
);

-- --------------------------------------------
-- Seed Data: Initial 4 furniture products
-- Idempotent so re-running schema.sql will not
-- create duplicate catalog records.
-- --------------------------------------------
INSERT INTO furniture (id, name, length, width, height)
VALUES
  (1, 'Sofa', 2100, 900, 850),
  (2, 'Bed', 2050, 1600, 950),
  (3, 'Wardrobe', 1800, 600, 2100),
  (4, 'Study Table', 1200, 600, 750)
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  length = VALUES(length),
  width = VALUES(width),
  height = VALUES(height);
