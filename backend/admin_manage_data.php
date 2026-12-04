<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }

include 'db_connect.php';

$type = isset($_GET['type']) ? $_GET['type'] : '';

if ($type === 'users') {
    $result = $conn->query("SELECT id, full_name, phone, role FROM users ORDER BY id DESC");
    $users = [];
    if ($result) {
        while ($row = $result->fetch_assoc()) { $users[] = $row; }
        echo json_encode(["success" => true, "data" => $users]);
    } else {
        echo json_encode(["success" => false, "message" => "Database error: " . $conn->error]);
    }
} elseif ($type === 'jobs') {
    $result = $conn->query("SELECT id, title, location, pay FROM jobs ORDER BY id DESC");
    $jobs = [];
    if ($result) {
        while ($row = $result->fetch_assoc()) { $jobs[] = $row; }
        echo json_encode(["success" => true, "data" => $jobs]);
    } else {
        echo json_encode(["success" => false, "message" => "Database error: " . $conn->error]);
    }
} else {
    echo json_encode(["success" => false, "message" => "Invalid type requested."]);
}
$conn->close();
?>