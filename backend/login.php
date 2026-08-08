<?php
// ============================================================
// File: backend/login.php
// Purpose: API endpoint for validating admin login credentials against MySQL database
// Note: Beginner-friendly with line-by-line explanations
// ============================================================

// Line 1: Include database connection script db.php
require_once __DIR__ . '/db.php';

// Line 2: Ensure request method is POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    // Line 3: Set HTTP status code 405 (Method Not Allowed)
    http_response_code(405);
    // Line 4: Output error JSON response
    echo json_encode(["success" => false, "message" => "Only POST requests are allowed"]);
    // Line 5: Stop script execution
    exit();
}

// Line 6: Read raw JSON input from HTTP request body
$inputJSON = file_get_contents('php://input');

// Line 7: Decode JSON payload into PHP array
$input = json_decode($inputJSON, true) ?? [];

// Line 8: Extract username string from input or POST body
$username = trim($input['username'] ?? $input['user'] ?? $_POST['username'] ?? '');

// Line 9: Extract password string from input or POST body
$password = trim($input['password'] ?? $input['pass'] ?? $_POST['password'] ?? '');

// Line 10: Check if username or password inputs are blank
if (empty($username) || empty($password)) {
    // Line 11: Set HTTP 400 Bad Request
    http_response_code(400);
    // Line 12: Output error JSON response
    echo json_encode(["success" => false, "message" => "Username and password are required"]);
    // Line 13: Exit script execution
    exit();
}

// Line 14: Try block to query MySQL database for matching admin user
try {
    // Line 15: Prepare SQL SELECT query statement
    $stmt = $pdo->prepare("SELECT * FROM `admin_users` WHERE `username` = :username LIMIT 1");
    
    // Line 16: Execute query with bound username parameter
    $stmt->execute([':username' => $username]);
    
    // Line 17: Fetch admin record from query result
    $admin = $stmt->fetch();

    // Line 18: Verify if admin user exists and password matches (handles plain text or password_hash)
    if ($admin && ($password === $admin['password'] || password_verify($password, $admin['password']))) {
        // Line 19: Return success response JSON
        echo json_encode([
            "success" => true,
            "message" => "Authentication successful",
            "username" => $admin['username']
        ]);
        // Line 20: Exit script execution
        exit();
    } else {
        // Line 21: Return HTTP 401 Unauthorized status code if credentials do not match
        http_response_code(401);
        // Line 22: Output error JSON response
        echo json_encode([
            "success" => false,
            "message" => "Invalid username or password"
        ]);
        // Line 23: Exit script execution
        exit();
    }

} 
// Line 24: Catch database exception
catch (PDOException $e) {
    // Line 25: Set HTTP 500 status code
    http_response_code(500);
    // Line 26: Output error JSON response
    echo json_encode(["success" => false, "message" => "Authentication failed: " . $e->getMessage()]);
    // Line 27: Exit script execution
    exit();
}
?>
