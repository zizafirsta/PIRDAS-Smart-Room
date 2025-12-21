-- =====================================
-- DATABASE SMART ROOM (FINAL & SYNC)
-- =====================================

DROP DATABASE IF EXISTS smartroom;
CREATE DATABASE smartroom
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_general_ci;

USE smartroom;

-- =====================================
-- TABEL DATA SENSOR
-- =====================================
CREATE TABLE sensor_data (
    id INT AUTO_INCREMENT PRIMARY KEY,
    suhu FLOAT NOT NULL,
    cahaya TINYINT(1) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================
-- TABEL KONTROL SISTEM
-- =====================================
CREATE TABLE control (
    id INT AUTO_INCREMENT PRIMARY KEY,
    fan  TINYINT(1) DEFAULT 0,
    lamp TINYINT(1) DEFAULT 0
);

-- =====================================
-- DATA AWAL KONTROL (WAJIB ADA)
-- =====================================
INSERT INTO control (fan, lamp)
VALUES (0, 0);

-- =====================================
-- TABEL SETTING (THRESHOLD SUHU)
-- =====================================
CREATE TABLE setting (
    id INT AUTO_INCREMENT PRIMARY KEY,
    temp_threshold FLOAT DEFAULT 33.0
);

-- =====================================
-- DATA AWAL SETTING
-- =====================================
INSERT INTO setting (temp_threshold)
VALUES (33.0);
