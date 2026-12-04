<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }

include 'db_connect.php';

if (isset($_GET['job_id'])) {
    $stmt = $conn->prepare("SELECT a.id AS application_id, a.status, a.message, a.applied_at, u.id AS worker_id, u.full_name, u.phone, u.email, u.location FROM applications a JOIN users u ON u.id = a.worker_id WHERE a.job_id = ? ORDER BY a.applied_at DESC");
    $stmt->bind_param("i", $_GET['job_id']);
    $stmt->execute();
    $result = $stmt->get_result();
    $apps = [];
    while ($row = $result->fetch_assoc()) { $apps[] = $row; }

    http_response_code(200);
    echo json_encode(["success" => true, "count" => count($apps), "applications" => $apps]);
    $stmt->close();
} else {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Missing job_id."]);
}
$conn->close();
?>