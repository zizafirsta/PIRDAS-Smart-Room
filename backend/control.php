<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

// ================= KONEKSI DATABASE =================
$host = "localhost";
$user = "root";
$pass = "";
$db   = "smartroom";

$conn = new mysqli($host, $user, $pass, $db);

if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Koneksi database gagal"
    ]);
    exit;
}

// ================= AMBIL DATA CONTROL =================
$sql = "SELECT fan, lamp FROM control WHERE id = 1 LIMIT 1";
$result = $conn->query($sql);

if (!$result || $result->num_rows === 0) {
    http_response_code(404);
    echo json_encode([
        "status" => "error",
        "message" => "Data control tidak ditemukan"
    ]);
    exit;
}

$data = $result->fetch_assoc();

// ================= RESPONSE KE ESP32 =================
header("Content-Type: application/json");

echo json_encode([
    "fan"  => (int)$data['fan'],
    "lamp" => (int)$data['lamp']
]);

$conn->close();
