<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

$host = "localhost";
$user = "root";
$pass = "";
$db   = "smartroom";

$conn = new mysqli($host, $user, $pass, $db);

if ($conn->connect_error) {
    http_response_code(500);
    die("Koneksi gagal: " . $conn->connect_error);
}

$sql = "SELECT kipas FROM control WHERE id = 1 LIMIT 1";
$result = $conn->query($sql);

if (!$result || $result->num_rows === 0) {
    http_response_code(404);
    die("Data control tidak ditemukan");
}

$data = $result->fetch_assoc();
echo (int)$data['kipas'];

$conn->close();
?>
