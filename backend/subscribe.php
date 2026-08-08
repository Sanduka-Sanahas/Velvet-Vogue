<?php
// ============================================================
// File: backend/subscribe.php
// Purpose: API endpoint for saving customer newsletter subscriptions in MySQL
// Note: Beginner-friendly with line-by-line explanations
// ============================================================

// Line 1: Include database connection script db.php
require_once __DIR__ . '/db.php';

// Line 2: Verify that request method is POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    // Line 3: Set HTTP status code 405 (Method Not Allowed)
    http_response_code(405);
    // Line 4: Output error message JSON
    echo json_encode(["success" => false, "message" => "Only POST requests are allowed"]);
    // Line 5: Stop script execution
    exit();
}

// Line 6: Read raw JSON input from HTTP request body
$inputJSON = file_get_contents('php://input');

// Line 7: Decode JSON payload into PHP array
$input = json_decode($inputJSON, true) ?? [];

// Line 8: Extract email address from input parameter or form POST
$email = filter_var(trim($input['email'] ?? $_POST['email'] ?? ''), FILTER_VALIDATE_EMAIL);

// Line 9: Validate email format
if (!$email) {
    // Line 10: Set HTTP 400 status code for invalid client input
    http_response_code(400);
    // Line 11: Output error JSON response
    echo json_encode(["success" => false, "message" => "Please provide a valid email address"]);
    // Line 12: Exit script
    exit();
}

// Line 13: Try block to safely insert subscriber into MySQL
try {
    // Line 14: Prepare SQL statement to insert email into subscribers table (ignore duplicates if already subscribed)
    $stmt = $pdo->prepare("INSERT INTO `subscribers` (`email`) VALUES (:email) ON DUPLICATE KEY UPDATE `subscribed_at` = CURRENT_TIMESTAMP");
    
    // Line 15: Execute query with bound parameter
    $stmt->execute([':email' => $email]);

    // Line 16: Output success JSON response
    echo json_encode([
        "success" => true,
        "message" => "✦ Welcome to the inner circle! Your subscription is saved."
    ]);
    // Line 17: Exit script execution
    exit();

} 
// Line 18: Catch database error exception
catch (PDOException $e) {
    // Line 19: Return HTTP 500 status code
    http_response_code(500);
    // Line 20: Output error JSON response
    echo json_encode(["success" => false, "message" => "Failed to save subscription: " . $e->getMessage()]);
    // Line 21: Exit script execution
    exit();
}
?>
