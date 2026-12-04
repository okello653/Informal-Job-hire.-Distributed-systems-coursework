<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }

include 'db_connect.php';

if (isset($_GET['job_id'], $_GET['user1'], $_GET['user2'])) {
    $stmt = $conn->prepare("SELECT m.id, m.sender_id, m.receiver_id, m.message, m.is_read, m.created_at, u.full_name AS sender_name FROM messages m JOIN users u ON u.id = m.sender_id WHERE m.job_id = ? AND ((m.sender_id = ? AND m.receiver_id = ?) OR (m.sender_id = ? AND m.receiver_id = ?)) ORDER BY m.created_at ASC");
    $stmt->bind_param("iiiii", $_GET['job_id'], $_GET['user1'], $_GET['user2'], $_GET['user2'], $_GET['user1']);
    $stmt->execute();
    $result = $stmt->get_result();
    $messages = [];
    while ($row = $result->fetch_assoc()) { $messages[] = $row; }
    $stmt->close();

    $update = $conn->prepare("UPDATE messages SET is_read = 1 WHERE job_id = ? AND sender_id = ? AND receiver_id = ?");
    $update->bind_param("iii", $_GET['job_id'], $_GET['user2'], $_GET['user1']);
    $update->execute();
    $update->close();

    http_response_code(200);
    echo json_encode(["success" => true, "count" => count($messages), "messages" => $messages]);
} else {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Missing parameters."]);
}
$conn->close();
?>