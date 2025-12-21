-- =====================================
-- DATABASE SMART ROOM (FINAL)
-- =====================================

DROP DATABASE IF EXISTS smartroom;
CREATE DATABASE smartroom;
USE smartroom;

-- =====================================
-- TABEL DATA SENSOR
-- (TANPA HC-SR04 / JARAK)
-- =====================================
CREATE TABLE sensor_data (
    id INT AUTO_INCREMENT PRIMARY KEY,
    suhu FLOAT NOT NULL,
    cahaya INT NOT NULL,
    waktu TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================
-- TABEL KONTROL SISTEM
-- =====================================
CREATE TABLE control (
    id INT PRIMARY KEY,
    lampu TINYINT(1) DEFAULT 0,
    kipas TINYINT(1) DEFAULT 0,
    mode  TINYINT(1) DEFAULT 0,
    last_detect DATETIME NULL
);

-- =====================================
-- DATA AWAL KONTROL
-- =====================================
INSERT INTO control (id, lampu, kipas, mode)
VALUES (1, 0, 0, 0);
