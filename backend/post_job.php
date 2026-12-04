<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }

include 'db_connect.php';

$data = json_decode(file_get_contents("php://input"), true);

if (isset($data['title'], $data['category'], $data['description'], $data['pay'], $data['location'], $data['duration'], $data['deadline'], $data['skills'])) {
    $stmt = $conn->prepare("INSERT INTO jobs (title, category, description, pay, location, duration, deadline, skills) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
    $stmt->bind_param("sssissss", $data['title'], $data['category'], $data['description'], $data['pay'], $data['location'], $data['duration'], $data['deadline'], $data['skills']);

    if ($stmt->execute()) {
        http_response_code(201);
        echo json_encode(["success" => true, "message" => "Job posted successfully.", "job_id" => $stmt->insert_id]);
    } else {
        http_response_code(500);
        echo json_encode(["success" => false, "message" => "Error: " . $stmt->error]);
    }
    $stmt->close();
} else {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Incomplete data."]);
}
$conn->close();
?>