<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

header("Content-Type: application/json");

// ================= KONEKSI DATABASE =================
$conn = new mysqli("localhost", "root", "", "smartroom");
if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Koneksi database gagal"
    ]);
    exit;
}

// ================= AMBIL DATA CONTROL =================
$q = $conn->query("
    SELECT mode, fan, lamp
    FROM control
    WHERE id = 1
    LIMIT 1
");

if (!$q || $q->num_rows === 0) {
    http_response_code(404);
    echo json_encode([
        "status" => "error",
        "message" => "Data control tidak ditemukan"
    ]);
    exit;
}

$data = $q->fetch_assoc();

// ================= RESPONSE KE ESP32 =================
echo json_encode([
    "status" => "success",
    "mode"   => (int)$data['mode'],   // 0 = AUTO | 1 = MANUAL
    "fan"    => (int)$data['fan'],
    "lamp"   => (int)$data['lamp']
]);

$conn->close();
