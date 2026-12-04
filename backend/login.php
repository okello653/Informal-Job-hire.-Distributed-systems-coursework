<?php
// ✅ 1. Set CORS headers immediately
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");
header("Content-Type: application/json; charset=UTF-8");

// ✅ 2. Catch any fatal PHP errors and send them as JSON (prevents CORS blocks)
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

    if (isset($data['identifier'], $data['password'])) {
        $identifier = trim(strtolower($data['identifier'])); 
        $password   = trim($data['password']);

        // --- Admin Login ---
        if ($identifier === 'admin' && $password === '123456') {
            http_response_code(200);
            echo json_encode([
                "success" => true,
                "message" => "Admin login successful",
                "user" => ["id" => 9999, "full_name" => "Administrator", "phone" => "admin", "role" => "admin"]
            ]);
            exit; 
        }

        // --- Regular User Login ---
        $stmt = $conn->prepare("SELECT id, full_name, phone, email, location, role, password FROM users WHERE phone = ? OR full_name = ?");
        
        if (!$stmt) {
            throw new Exception("Database query failed: " . $conn->error);
        }

        $stmt->bind_param("ss", $data['identifier'], $data['identifier']);
        $stmt->execute();
        $result = $stmt->get_result();

        if ($result->num_rows === 1) {
            $user = $result->fetch_assoc();
            if (password_verify($password, $user['password'])) {
                unset($user['password']);
                http_response_code(200);
                echo json_encode(["success" => true, "message" => "Login successful", "user" => $user]);
            } else {
                http_response_code(401);
                echo json_encode(["success" => false, "message" => "Incorrect password"]);
            }
        } else {
            http_response_code(404);
            echo json_encode(["success" => false, "message" => "User not found"]);
        }
        $stmt->close();
    } else {
        http_response_code(400);
        echo json_encode(["success" => false, "message" => "Incomplete data"]);
    }
    $conn->close();

} catch (Throwable $e) {
    // Catch all errors and send them as JSON
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "PHP Error: " . $e->getMessage()]);
}
?>