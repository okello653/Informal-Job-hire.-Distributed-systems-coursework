<?php
// ✅ 1. CORS Headers for Web Support
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");
header("Content-Type: application/json; charset=UTF-8");

// ✅ 2. Handle Preflight Request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { 
    http_response_code(200); 
    exit; 
}

// ✅ 3. Catch Fatal Errors so the browser doesn't block the response
set_exception_handler(function($e) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Server Error: " . $e->getMessage()]);
    exit;
});

try {
    include 'db_connect.php';

    $data = json_decode(file_get_contents("php://input"), true);

    if (isset($data['job_id'], $data['worker_id'])) {
        $job_id = (int) $data['job_id'];
        $worker_id = (int) $data['worker_id'];
        $message = isset($data['message']) ? $data['message'] : '';

        // Check if already applied
        $check = $conn->prepare("SELECT id FROM applications WHERE job_id = ? AND worker_id = ?");
        $check->bind_param("ii", $job_id, $worker_id);
        $check->execute();
        $check->store_result();

        if ($check->num_rows > 0) {
            http_response_code(409);
            echo json_encode(["success" => false, "message" => "You have already applied to this job."]);
            $check->close();
            exit;
        }
        $check->close();

        // Insert application
        $stmt = $conn->prepare("INSERT INTO applications (job_id, worker_id, message) VALUES (?, ?, ?)");
        
        if (!$stmt) {
            throw new Exception("Database query failed: " . $conn->error);
        }

        $stmt->bind_param("iis", $job_id, $worker_id, $message);

        if ($stmt->execute()) {
            http_response_code(201);
            echo json_encode(["success" => true, "message" => "Application submitted.", "application_id" => $stmt->insert_id]);
        } else {
            http_response_code(500);
            echo json_encode(["success" => false, "message" => "Error: " . $stmt->error]);
        }
        $stmt->close();
    } else {
        http_response_code(400);
        echo json_encode(["success" => false, "message" => "Missing job_id or worker_id."]);
    }
    $conn->close();

} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "PHP Error: " . $e->getMessage()]);
}
?>