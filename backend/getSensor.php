<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

header("Content-Type: application/json");

// ================= KONEKSI DATABASE =================
$conn = new mysqli("localhost", "root", "", "smartroom", 3306);

if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Koneksi database gagal"
    ]);
    exit;
}

// ================= AMBIL DATA TERBARU =================
$sql = "
    SELECT suhu, cahaya, created_at
    FROM sensor_data
    ORDER BY id DESC
    LIMIT 1
";

$result = $conn->query($sql);

if ($result && $result->num_rows > 0) {
    $data = $result->fetch_assoc();

    echo json_encode([
        "status" => "success",
        "suhu"   => (float)$data['suhu'],
        "cahaya" => (int)$data['cahaya'],
        "waktu"  => $data['created_at']
    ]);
} else {
    // ⬇️ PENTING: tetap success agar grafik jalan
    echo json_encode([
        "status" => "success",
        "suhu"   => 0,
        "cahaya" => 0,
        "waktu"  => null
    ]);
}

$conn->close();
