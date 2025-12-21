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
// AMBIL MODE & STATUS TERAKHIR
// ============================
$ctrlQ = $conn->query(
    "SELECT mode, fan, lamp FROM control WHERE id = 1 LIMIT 1"
);

if (!$ctrlQ || $ctrlQ->num_rows === 0) {
    echo json_encode([
        "status" => "error",
        "message" => "Data control tidak ditemukan"
    ]);
    exit;
}

$ctrl = $ctrlQ->fetch_assoc();

// ============================
// MODE MANUAL → STOP TOTAL
// ============================
if ((int)$ctrl['mode'] === 1) {
    echo json_encode([
        "status" => "manual",
        "fan"  => (int)$ctrl['fan'],
        "lamp" => (int)$ctrl['lamp']
    ]);
    $conn->close();
    exit;
}

// ============================
// MODE AUTO → LANJUT
// ============================

// Ambil data sensor terbaru
$sensorQ = $conn->query(
    "SELECT suhu, cahaya
     FROM sensor_data
     ORDER BY id DESC
     LIMIT 1"
);

if (!$sensorQ || $sensorQ->num_rows === 0) {
    echo json_encode([
        "status" => "empty",
        "fan" => 0,
        "lamp" => 0
    ]);
    $conn->close();
    exit;
}

$sensor = $sensorQ->fetch_assoc();

// ============================
// AMBIL THRESHOLD
// ============================
$threshold = 33.0;
$thQ = $conn->query(
    "SELECT temp_threshold FROM setting WHERE id = 1 LIMIT 1"
);

if ($thQ && $thQ->num_rows > 0) {
    $threshold = (float)$thQ->fetch_assoc()['temp_threshold'];
}

// ============================
// LOGIKA OTOMATIS
// ============================

// KIPAS → suhu
$fan = (!is_null($sensor['suhu']) && $sensor['suhu'] >= $threshold) ? 1 : 0;

// LAMPU → cahaya (1 = gelap)
$lamp = ($sensor['cahaya'] == 1) ? 1 : 0;

// ============================
// SIMPAN HASIL AUTO
// ============================
$conn->query(
    "UPDATE control
     SET fan = $fan,
         lamp = $lamp
     WHERE id = 1"
);

// ============================
// RESPONSE
// ============================
echo json_encode([
    "status"    => "success",
    "mode"      => "auto",
    "fan"       => $fan,
    "lamp"      => $lamp,
    "threshold" => $threshold
]);

$conn->close();
