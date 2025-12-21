<?php
// ======================================
// SMART ROOM - updateControl.php (FINAL)
// ======================================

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
// AMBIL INPUT
// ============================
$mode = $_POST['mode'] ?? null;   // 0 = AUTO, 1 = MANUAL
$fan  = $_POST['fan']  ?? null;
$lamp = $_POST['lamp'] ?? null;

// =====================================================
// PRIORITAS 1: JIKA TOMBOL AUTO / MANUAL DIKLIK
// =====================================================
if ($mode !== null) {
    $mode = ($mode == 1) ? 1 : 0;

    $conn->query("UPDATE control SET mode = $mode WHERE id = 1");

    echo json_encode([
        "status" => "success",
        "mode"   => $mode
    ]);
    $conn->close();
    exit;
}

// =====================================================
// PRIORITAS 2: JIKA KONTROL MANUAL (FAN / LAMP)
// → PAKSA MODE = MANUAL
// =====================================================
$conn->query("UPDATE control SET mode = 1 WHERE id = 1");

// ============================
// NORMALISASI NILAI
// ============================
$updates = [];

if ($fan !== null) {
    $fan = ($fan == 1) ? 1 : 0;
    $updates[] = "fan = $fan";
}

if ($lamp !== null) {
    $lamp = ($lamp == 1) ? 1 : 0;
    $updates[] = "lamp = $lamp";
}

// ============================
// UPDATE DATABASE
// ============================
if (!empty($updates)) {
    $sql = "UPDATE control SET " . implode(", ", $updates) . " WHERE id = 1";
    $conn->query($sql);
}

echo json_encode([
    "status" => "success",
    "mode"   => 1,
    "fan"    => $fan,
    "lamp"   => $lamp
]);

$conn->close();
