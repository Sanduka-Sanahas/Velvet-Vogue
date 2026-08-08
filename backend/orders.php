<?php
// ============================================================
// File: backend/orders.php
// Purpose: API endpoint for storing customer checkout orders in MySQL
// Note: Beginner-friendly with line-by-line explanations
// ============================================================

// Line 1: Include database connection script db.php
require_once __DIR__ . '/db.php';

// Line 2: Read HTTP request method
$method = $_SERVER['REQUEST_METHOD'];

// Line 3: Read raw JSON input from HTTP request body
$inputJSON = file_get_contents('php://input');

// Line 4: Convert JSON string into PHP array
$input = json_decode($inputJSON, true) ?? [];

// Line 5: Handle GET requests (Admin dashboard overview of orders)
if ($method === 'GET') {
    // Line 6: Try block to retrieve list of orders
    try {
        // Line 7: Prepare SQL statement to select all orders ordered by ID descending
        $stmt = $pdo->prepare("SELECT * FROM `orders` ORDER BY `id` DESC");
        // Line 8: Execute query
        $stmt->execute();
        // Line 9: Fetch all orders
        $orders = $stmt->fetchAll();
        
        // Line 10: Decode JSON items string for each order record
        foreach ($orders as &$o) {
            $o['items'] = json_decode($o['items_json'], true) ?? [];
        }

        // Line 11: Output JSON array of orders
        echo json_encode($orders);
        // Line 12: Exit execution
        exit();

    } 
    // Line 13: Catch database query exception
    catch (PDOException $e) {
        // Line 14: Set HTTP 500 status
        http_response_code(500);
        // Line 15: Output error JSON response
        echo json_encode(["success" => false, "message" => "Failed to retrieve orders: " . $e->getMessage()]);
        // Line 16: Exit script
        exit();
    }
}

// Line 17: Handle POST requests (Customer places a new order)
elseif ($method === 'POST') {
    // Line 18: Extract items array from JSON payload
    $items = $input['items'] ?? [];
    
    // Line 19: Extract total amount from JSON payload
    $totalAmount = (float)($input['totalAmount'] ?? $input['total'] ?? 0);

    // Line 20: Validate that cart items exist
    if (empty($items) || !is_array($items)) {
        // Line 21: Set HTTP 400 Bad Request
        http_response_code(400);
        // Line 22: Output error JSON response
        echo json_encode(["success" => false, "message" => "Cart is empty or invalid"]);
        // Line 23: Exit script execution
        exit();
    }

    // Line 24: Encode items array into JSON string for database storage
    $itemsJson = json_encode($items);

    // Line 25: Try block to insert order into MySQL database
    try {
        // Line 26: Prepare SQL INSERT statement
        $stmt = $pdo->prepare("INSERT INTO `orders` (`total_amount`, `items_json`, `status`) VALUES (:total_amount, :items_json, 'Pending')");
        
        // Line 27: Execute statement with bound parameter values
        $stmt->execute([
            ':total_amount' => $totalAmount,
            ':items_json' => $itemsJson
        ]);

        // Line 28: Get the newly created auto-increment Order ID
        $orderId = (int)$pdo->lastInsertId();

        // Line 29: Return success response JSON
        echo json_encode([
            "success" => true,
            "message" => "✦ Order #$orderId successfully recorded in database!",
            "orderId" => $orderId
        ]);
        // Line 30: Exit script execution
        exit();

    } 
    // Line 31: Catch database insert exception
    catch (PDOException $e) {
        // Line 32: Set HTTP 500 status code
        http_response_code(500);
        // Line 33: Output error JSON response
        echo json_encode(["success" => false, "message" => "Failed to save order: " . $e->getMessage()]);
        // Line 34: Exit script execution
        exit();
    }
}
?>
