<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }

include 'db_connect.php';

if (isset($_GET['user_id'])) {
    $user_id = (int) $_GET['user_id'];
    $stmt = $conn->prepare("SELECT m.job_id, m.sender_id, m.receiver_id, m.message, m.is_read, m.created_at, j.title AS job_title FROM messages m JOIN jobs j ON j.id = m.job_id WHERE m.sender_id = ? OR m.receiver_id = ? ORDER BY m.created_at DESC");
    $stmt->bind_param("ii", $user_id, $user_id);
    $stmt->execute();
    $result = $stmt->get_result();
    $raw_messages = [];
    while ($row = $result->fetch_assoc()) { $raw_messages[] = $row; }
    $stmt->close();

    $conversations = [];
    $seen = []; 

    foreach ($raw_messages as $msg) {
        $other_id = ($msg['sender_id'] == $user_id) ? $msg['receiver_id'] : $msg['sender_id'];
        $key = $msg['job_id'] . '-' . $other_id;

        if (!isset($seen[$key])) {
            $seen[$key] = true;
            $u_stmt = $conn->prepare("SELECT full_name FROM users WHERE id = ?");
            $u_stmt->bind_param("i", $other_id);
            $u_stmt->execute();
            $u_result = $u_stmt->get_result();
            $u_row = $u_result->fetch_assoc();
            $u_stmt->close();

            $unread_count = ($msg['receiver_id'] == $user_id && $msg['is_read'] == 0) ? 1 : 0;

            $conversations[] = [
                'job_id' => $msg['job_id'], 'job_title' => $msg['job_title'],
                'other_user_id' => $other_id, 'other_user_name' => $u_row ? $u_row['full_name'] : 'Unknown User',
                'last_message' => $msg['message'], 'last_time' => $msg['created_at'], 'unread_count' => $unread_count
            ];
        } else {
            if ($msg['receiver_id'] == $user_id && $msg['is_read'] == 0) {
                foreach ($conversations as &$c) {
                    if ($c['job_id'] == $msg['job_id'] && $c['other_user_id'] == $other_id) { $c['unread_count']++; break; }
                }
            }
        }
    }

    http_response_code(200);
    echo json_encode(["success" => true, "count" => count($conversations), "conversations" => $conversations]);
} else {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Missing user_id."]);
}
$conn->close();
?>