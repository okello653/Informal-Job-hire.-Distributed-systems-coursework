<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }

include 'db_connect.php';

$data = json_decode(file_get_contents("php://input"), true);

if (isset($data['full_name'], $data['phone'], $data['password'], $data['role'])) {
    $hashed = password_hash($data['password'], PASSWORD_DEFAULT);
    $stmt = $conn->prepare("INSERT INTO users (full_name, phone, email, location, role, password) VALUES (?, ?, ?, ?, ?, ?)");
    $stmt->bind_param("ssssss", $data['full_name'], $data['phone'], $data['email'], $data['location'], $data['role'], $hashed);

    if ($stmt->execute()) {
        echo json_encode(["success" => true, "message" => "User created"]);
    } else {
        echo json_encode(["success" => false, "message" => "Error: " . $stmt->error]);
    }
    $stmt->close();
} else {
    echo json_encode(["success" => false, "message" => "Incomplete data"]);
}
$conn->close();
?>