<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }

include 'db_connect.php';

if (isset($_GET['worker_id'])) {
    $stmt = $conn->prepare("SELECT a.id AS application_id, a.job_id, a.status, a.applied_at, j.title AS job_title, u.id AS client_id, u.full_name AS client_name FROM applications a JOIN jobs j ON j.id = a.job_id JOIN users u ON u.id = j.client_id WHERE a.worker_id = ? ORDER BY a.applied_at DESC");
    $stmt->bind_param("i", $_GET['worker_id']);
    $stmt->execute();
    $result = $stmt->get_result();
    $apps = [];
    while ($row = $result->fetch_assoc()) { $apps[] = $row; }

    http_response_code(200);
    echo json_encode(["success" => true, "count" => count($apps), "applications" => $apps]);
    $stmt->close();
} else {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Missing worker_id."]);
}
$conn->close();
?>