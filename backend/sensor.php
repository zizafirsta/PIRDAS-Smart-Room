<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

// ============================
// KONEKSI DATABASE
// ============================
$conn = new mysqli("localhost", "root", "", "smartroom", 3306);
if ($conn->connect_error) {
    die("DB ERROR: " . $conn->connect_error);
}

// ============================
// AMBIL DATA DARI ESP32
// ============================
$suhu    = $_REQUEST['suhu'] ?? null;
$cahaya = $_REQUEST['cahaya'] ?? null;
$kelembaban = $_REQUEST['kelembaban'] ?? null;

// ============================
// VALIDASI DATA
// ============================
if ($suhu === null || $cahaya === null) {
    echo "NO DATA RECEIVED";
    exit;
}

// ============================
// SIMPAN KE DATABASE
// ============================
$stmt = $conn->prepare(
    "INSERT INTO sensor_data (suhu, kelembaban, cahaya)
     VALUES (?, ?, ?)"
);

$stmt->bind_param("ddi", $suhu, $kelembaban, $cahaya);
$stmt->execute();

echo "DATA SAVED";

// ============================
$stmt->close();
$conn->close();
?>
