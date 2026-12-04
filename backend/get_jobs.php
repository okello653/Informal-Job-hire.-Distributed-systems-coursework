<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }

include 'db_connect.php';

$sql = "SELECT id, title, category, description, pay, location, duration, deadline, skills, status, created_at FROM jobs ORDER BY created_at DESC";
$result = $conn->query($sql);
$jobs = [];

if ($result && $result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) { $jobs[] = $row; }
}

http_response_code(200);
echo json_encode(["success" => true, "count" => count($jobs), "jobs" => $jobs]);
$conn->close();
?>