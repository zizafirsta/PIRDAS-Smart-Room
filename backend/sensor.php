<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

header("Content-Type: application/json");

// ============================
// KONEKSI DATABASE
// ============================
$conn = new mysqli("localhost", "root", "", "smartroom", 3306);
if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Koneksi database gagal"
    ]);
    exit;
}

// ============================
// AMBIL DATA DARI ESP32
// ============================
$suhu    = $_POST['suhu']    ?? null;
$cahaya = $_POST['cahaya'] ?? null;

// ============================
// VALIDASI DATA
// ============================
if ($suhu === null || $cahaya === null) {
    http_response_code(400);
    echo json_encode([
        "status" => "error",
        "message" => "Data tidak lengkap"
    ]);
    exit;
}

if (!is_numeric($suhu) || !is_numeric($cahaya)) {
    http_response_code(400);
    echo json_encode([
        "status" => "error",
        "message" => "Format data tidak valid"
    ]);
    exit;
}

// ============================
// SIMPAN KE DATABASE
// ============================
$stmt = $conn->prepare(
    "INSERT INTO sensor_data (suhu, cahaya)
     VALUES (?, ?)"
);

$stmt->bind_param("di", $suhu, $cahaya);

if ($stmt->execute()) {
    echo json_encode([
        "status" => "success",
        "message" => "Data sensor tersimpan"
    ]);
} else {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Gagal menyimpan data"
    ]);
}

// ============================
$stmt->close();
$conn->close();
