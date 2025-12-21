<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

$conn = new mysqli("localhost", "root", "", "smartroom", 3306);
if ($conn->connect_error) {
    die("Koneksi gagal: " . $conn->connect_error);
}

$q = $conn->query(
    "SELECT suhu, kelembaban, cahaya, waktu
     FROM sensor_data
     ORDER BY id DESC
     LIMIT 1"
);

if ($q && $q->num_rows > 0) {
    echo json_encode($q->fetch_assoc());
} else {
    echo json_encode(null);
}

$conn->close();
?>
