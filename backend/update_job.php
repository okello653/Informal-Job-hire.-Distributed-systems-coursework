<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }

include 'db_connect.php';

$data = json_decode(file_get_contents("php://input"), true);

if (isset($data['job_id'], $data['title'], $data['category'], $data['description'], $data['pay'], $data['location'], $data['duration'], $data['deadline'], $data['skills'])) {
    $stmt = $conn->prepare("UPDATE jobs SET title = ?, category = ?, description = ?, pay = ?, location = ?, duration = ?, deadline = ?, skills = ? WHERE id = ?");
    $stmt->bind_param("sssissssi", $data['title'], $data['category'], $data['description'], $data['pay'], $data['location'], $data['duration'], $data['deadline'], $data['skills'], $data['job_id']);

    if ($stmt->execute()) {
        http_response_code(200);
        echo json_encode(["success" => true, "message" => "Job updated successfully."]);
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