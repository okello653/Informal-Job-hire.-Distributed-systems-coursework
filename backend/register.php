<?php
// ✅ 1. Set CORS headers immediately
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");
header("Content-Type: application/json; charset=UTF-8");

// ✅ 2. Catch any fatal PHP errors
set_exception_handler(function($e) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Server Error: " . $e->getMessage()]);
    exit;
});

// ✅ 3. Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { 
    http_response_code(200); 
    exit; 
}

// ✅ 4. Turn on error reporting
error_reporting(E_ALL);
ini_set('display_errors', 1);

try {
    include 'db_connect.php';

    $data = json_decode(file_get_contents("php://input"), true);

    if (isset($data['full_name'], $data['phone'], $data['password'], $data['role'])) {
        $hashed_password = password_hash($data['password'], PASSWORD_DEFAULT);
        
        // Handle optional fields safely
        $email = isset($data['email']) ? $data['email'] : '';
        $location = isset($data['location']) ? $data['location'] : '';

        $stmt = $conn->prepare("INSERT INTO users (full_name, phone, email, location, role, password) VALUES (?, ?, ?, ?, ?, ?)");
        
        if (!$stmt) {
            throw new Exception("Database query failed: " . $conn->error);
        }

        $stmt->bind_param("ssssss", $data['full_name'], $data['phone'], $email, $location, $data['role'], $hashed_password);

        if ($stmt->execute()) {
            http_response_code(201);
            echo json_encode(["success" => true, "message" => "User created successfully."]);
        } else {
            http_response_code(500);
            echo json_encode(["success" => false, "message" => "Error: " . $stmt->error]);
        }
        $stmt->close();
    } else {
        http_response_code(400);
        echo json_encode(["success" => false, "message" => "Incomplete data. Please provide name, phone, password, and role."]);
    }
    $conn->close();

} catch (Throwable $e) {
    // Catch all errors
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "PHP Error: " . $e->getMessage()]);
}
?>