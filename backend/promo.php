<?php
// ============================================================
// File: backend/promo.php
// Purpose: API endpoint for retrieving and updating promo popup configuration in MySQL
// Note: Beginner-friendly with line-by-line explanations
// ============================================================

// Line 1: Include database connection script db.php
require_once __DIR__ . '/db.php';

// Line 2: Read HTTP request method (GET / POST)
$method = $_SERVER['REQUEST_METHOD'];

// Line 3: Read raw JSON input from HTTP request body
$inputJSON = file_get_contents('php://input');

// Line 4: Decode JSON payload into PHP array
$input = json_decode($inputJSON, true) ?? [];

// Line 5: Handle GET requests (Fetch current promotion configuration)
if ($method === 'GET') {
    // Line 6: Try block to query database for promotion record
    try {
        // Line 7: Prepare SQL query to select promo settings from promotions table
        $stmt = $pdo->prepare("SELECT * FROM `promotions` WHERE `id` = 1 LIMIT 1");
        // Line 8: Execute query
        $stmt->execute();
        // Line 9: Fetch single row
        $promo = $stmt->fetch();

        // Line 10: If no row exists yet, return default promo structure
        if (!$promo) {
            echo json_encode([
                "enabled" => false,
                "text" => "",
                "link" => "",
                "type" => "manual",
                "duration" => 5,
                "productIds" => []
            ]);
            exit();
        }

        // Line 11: Parse product IDs comma-separated string into integer array
        $productIds = !empty($promo['product_ids']) ? array_map('intval', explode(',', $promo['product_ids'])) : [];

        // Line 12: Output formatted JSON response object for frontend JS
        echo json_encode([
            "enabled" => (bool)$promo['enabled'],
            "text" => $promo['text'],
            "link" => $promo['link'],
            "type" => $promo['type'],
            "duration" => (int)$promo['duration'],
            "productIds" => $productIds
        ]);
        // Line 13: Exit script execution
        exit();

    } 
    // Line 14: Catch database exception
    catch (PDOException $e) {
        // Line 15: Set HTTP 500 error status
        http_response_code(500);
        // Line 16: Output error JSON response
        echo json_encode(["success" => false, "message" => "Failed to load promotion: " . $e->getMessage()]);
        // Line 17: Exit script
        exit();
    }
}

// Line 18: Handle POST requests (Save/Update promotion configuration from Admin Panel)
elseif ($method === 'POST') {
    // Line 19: Extract enabled boolean state (1 or 0)
    $enabled = isset($input['enabled']) ? ($input['enabled'] ? 1 : 0) : 0;
    // Line 20: Extract promo message text
    $text = trim($input['text'] ?? '');
    // Line 21: Extract link URL
    $link = trim($input['link'] ?? '');
    // Line 22: Extract display mode type ('manual' or 'auto')
    $type = trim($input['type'] ?? 'manual');
    // Line 23: Extract duration in seconds
    $duration = (int)($input['duration'] ?? 5);
    
    // Line 24: Format product IDs array into comma-separated string for database storage
    $productIdsStr = is_array($input['productIds'] ?? null) ? implode(',', $input['productIds']) : '';

    // Line 25: Try block to update promotion settings in MySQL
    try {
        // Line 26: Construct SQL query statement (Insert or update row ID 1)
        $sql = "INSERT INTO `promotions` (`id`, `enabled`, `text`, `link`, `type`, `duration`, `product_ids`)
                VALUES (1, :enabled, :text, :link, :type, :duration, :product_ids)
                ON DUPLICATE KEY UPDATE 
                `enabled` = VALUES(`enabled`),
                `text` = VALUES(`text`),
                `link` = VALUES(`link`),
                `type` = VALUES(`type`),
                `duration` = VALUES(`duration`),
                `product_ids` = VALUES(`product_ids`)";
                
        // Line 27: Prepare SQL statement
        $stmt = $pdo->prepare($sql);
        
        // Line 28: Execute query with bound parameter values
        $stmt->execute([
            ':enabled' => $enabled,
            ':text' => $text,
            ':link' => $link,
            ':type' => $type,
            ':duration' => $duration,
            ':product_ids' => $productIdsStr
        ]);

        // Line 29: Output success response JSON
        echo json_encode(["success" => true, "message" => "✦ Promotion banner settings saved to MySQL database"]);
        // Line 30: Exit script execution
        exit();

    } 
    // Line 31: Catch database exception
    catch (PDOException $e) {
        // Line 32: Set HTTP 500 status code
        http_response_code(500);
        // Line 33: Output error JSON response
        echo json_encode(["success" => false, "message" => "Failed to save promotion: " . $e->getMessage()]);
        // Line 34: Exit script execution
        exit();
    }
}
?>
