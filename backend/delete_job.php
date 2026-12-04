<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { 
    http_response_code(200); 
    exit; 
}

include 'db_connect.php';

// ✅ Change: Read job_id from URL parameter instead of JSON body
if (isset($_GET['job_id'])) {
    $job_id = (int) $_GET['job_id'];

    $stmt = $conn->prepare("DELETE FROM jobs WHERE id = ?");
    $stmt->bind_param("i", $job_id);
    
    if ($stmt->execute()) {
        if ($stmt->affected_rows > 0) {
            http_response_code(200);
            echo json_encode(["success" => true, "message" => "Job deleted successfully."]);
        } else {
            http_response_code(404);
            echo json_encode(["success" => false, "message" => "Job not found or already deleted."]);
        }
    } else {
        http_response_code(500);
        echo json_encode(["success" => false, "message" => "Error: " . $stmt->error]);
    }
    $stmt->close();
} else {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Missing job_id parameter in URL."]);
}
$conn->close();
?>