<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

// ============================
// KONEKSI DATABASE
// ============================
$conn = new mysqli("localhost", "root", "", "smartroom", 3306);
if ($conn->connect_error) {
    die("DB CONNECTION ERROR: " . $conn->connect_error);
}

// ============================
// AMBIL DATA SENSOR TERBARU
// ============================
$sensorQuery = $conn->query("
    SELECT suhu, cahaya
    FROM sensor_data
    ORDER BY id DESC
    LIMIT 1
");

if (!$sensorQuery || $sensorQuery->num_rows == 0) {
    echo json_encode([
        "lampu" => 0,
        "kipas" => 0
    ]);
    exit;
}

$sensor = $sensorQuery->fetch_assoc();

// ============================
// LOGIKA OTOMATIS
// ============================

// KIPAS: panas / dingin
if (!is_null($sensor['suhu']) && $sensor['suhu'] >= 33) {
    $kipas = 1;
} else {
    $kipas = 0;
}

// LAMPU: gelap / terang
// asumsi: cahaya = 1 → GELAP (digitalRead HIGH)
if ($sensor['cahaya'] == 1) {
    $lampu = 1;
} else {
    $lampu = 0;
}

// ============================
// SIMPAN KEPUTUSAN KE DATABASE
// ============================
$conn->query("
    UPDATE control
    SET lampu = $lampu,
        kipas = $kipas
    WHERE id = 1
");

// ============================
// KIRIM KE ESP32 / DASHBOARD
// ============================
echo json_encode([
    "lampu" => $lampu,
    "kipas" => $kipas
]);

$conn->close();
?>
