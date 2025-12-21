<?php
// ======================================
// SMART ROOM - updateControl.php
// Update status kontrol dari dashboard
// ======================================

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
// AMBIL INPUT
// ============================
$kipas = $_POST['kipas'] ?? $_GET['kipas'] ?? null;
$lampu = $_POST['lampu'] ?? $_GET['lampu'] ?? null;

// ============================
// VALIDASI
// ============================
if ($kipas === null && $lampu === null) {
    die("NO VALUE");
}

// ============================
// NORMALISASI NILAI
// ============================
if ($kipas !== null) {
    $kipas = ($kipas == 1) ? 1 : 0;
}
if ($lampu !== null) {
    $lampu = ($lampu == 1) ? 1 : 0;
}

// ============================
// BUILD QUERY DINAMIS
// ============================
$fields = [];
$params = [];
$types  = "";

if ($kipas !== null) {
    $fields[] = "kipas = ?";
    $params[] = $kipas;
    $types   .= "i";
}
if ($lampu !== null) {
    $fields[] = "lampu = ?";
    $params[] = $lampu;
    $types   .= "i";
}

$sql = "UPDATE control SET " . implode(", ", $fields) . " WHERE id = 1";
$stmt = $conn->prepare($sql);

$stmt->bind_param($types, ...$params);

// ============================
// EKSEKUSI
// ============================
if ($stmt->execute()) {
    echo "UPDATED";
} else {
    echo "UPDATE ERROR: " . $stmt->error;
}

$stmt->close();
$conn->close();
?>
