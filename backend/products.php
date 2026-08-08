<?php
// ============================================================
// File: backend/products.php
// Purpose: API endpoint for fetching, adding, updating, and deleting products
// Note: Beginner-friendly with line-by-line explanations
// ============================================================

// Line 1: Include the database connection file to get access to the $pdo object
require_once __DIR__ . '/db.php';

// Line 2: Read the incoming request HTTP method (GET, POST, etc.)
$method = $_SERVER['REQUEST_METHOD'];

// Line 3: Read any raw JSON input sent in the HTTP request body
$inputJSON = file_get_contents('php://input');

// Line 4: Convert the raw JSON string into a PHP associative array
$input = json_decode($inputJSON, true) ?? [];

// Line 5: Check if an action parameter was passed via URL query string or JSON payload
$action = $_GET['action'] ?? $input['action'] ?? '';

// Line 6: Branch logic based on whether the browser is asking to GET data or POST data
if ($method === 'GET') {
    
    // Line 7: Try block to safely execute database queries for retrieving products
    try {
        // Line 8: Prepare SQL statement to select all products ordered by ID descending
        $stmt = $pdo->prepare("SELECT * FROM `products` ORDER BY `id` DESC");
        
        // Line 9: Execute the SQL statement on the MySQL database
        $stmt->execute();
        
        // Line 10: Fetch all database rows into a PHP array
        $rawProducts = $stmt->fetchAll();
        
        // Line 11: Initialize an empty array to hold formatted product objects for JavaScript
        $formattedProducts = [];
        
        // Line 12: Loop through each product row retrieved from the database
        foreach ($rawProducts as $p) {
            // Line 13: Convert comma-separated sizes string into a clean PHP array
            $sizesArray = !empty($p['sizes']) ? array_map('trim', explode(',', $p['sizes'])) : ['XS', 'S', 'M', 'L', 'XL'];
            
            // Line 14: Decode JSON images string back into a PHP array
            $imagesArray = !empty($p['images']) ? json_decode($p['images'], true) : [];

            // Line 15: Construct a cleanly formatted product array matching the frontend properties
            $formattedProducts[] = [
                // Line 16: Convert database string ID into an integer
                'id' => (int)$p['id'],
                // Line 17: Assign product name string
                'name' => $p['name'],
                // Line 18: Assign category string
                'category' => $p['category'],
                // Line 19: Assign brand string
                'brand' => $p['brand'],
                // Line 20: Convert price string into a float number
                'price' => (float)$p['price'],
                // Line 21: Convert old price to float if present, otherwise set to null
                'oldPrice' => $p['old_price'] !== null ? (float)$p['old_price'] : null,
                // Line 22: Assign badge tag string or null
                'badge' => !empty($p['badge']) ? $p['badge'] : null,
                // Line 23: Convert database tinyint stock value (1/0) into a true boolean
                'inStock' => (bool)$p['in_stock'],
                // Line 24: Assign colour name string
                'colourName' => $p['colour_name'],
                // Line 25: Assign colour hex string
                'colourHex' => $p['colour_hex'],
                // Line 26: Assign description text string
                'description' => $p['description'],
                // Line 27: Attach prepared sizes array
                'sizes' => is_array($sizesArray) ? $sizesArray : ['ONE'],
                // Line 28: Attach prepared images array
                'images' => is_array($imagesArray) ? $imagesArray : [],
                // Line 29: Format SVG palette object for fallback illustrations
                'svgPalette' => [
                    'bg' => $p['svg_bg'] ?? '#1a1209',
                    'figure' => $p['svg_figure'] ?? '#c9a96e',
                    'accent' => $p['svg_bg'] ?? '#2d1f0e'
                ]
            ];
        }

        // Line 30: Output the formatted array of products as JSON to the client
        echo json_encode($formattedProducts);
        // Line 31: Exit execution successfully
        exit();

    } 
    // Line 32: Catch any SQL execution exceptions
    catch (PDOException $e) {
        // Line 33: Return HTTP 500 error code
        http_response_code(500);
        // Line 34: Output error JSON response
        echo json_encode(["success" => false, "message" => "Failed to fetch products: " . $e->getMessage()]);
        // Line 35: Exit execution
        exit();
    }
}

// Line 36: Branch logic for POST requests (Add, Edit, Delete actions)
elseif ($method === 'POST') {
    
    // Line 37: Check if the requested action is 'delete'
    if ($action === 'delete') {
        // Line 38: Extract product ID to delete from request input
        $productId = (int)($input['id'] ?? $_GET['id'] ?? 0);
        
        // Line 39: Ensure a valid product ID was provided
        if ($productId <= 0) {
            // Line 40: Return HTTP 400 Bad Request error code
            http_response_code(400);
            // Line 41: Output error JSON response
            echo json_encode(["success" => false, "message" => "Invalid Product ID provided for deletion"]);
            // Line 42: Exit script execution
            exit();
        }

        // Line 43: Try block to execute DELETE database query
        try {
            // Line 44: Prepare SQL statement to delete product matching the specified ID
            $stmt = $pdo->prepare("DELETE FROM `products` WHERE `id` = :id");
            // Line 45: Bind and execute the query safely using prepared parameters
            $stmt->execute([':id' => $productId]);

            // Line 46: Output success response JSON
            echo json_encode(["success" => true, "message" => "Product deleted successfully from MySQL"]);
            // Line 47: Exit script
            exit();
        } 
        // Line 48: Catch database deletion errors
        catch (PDOException $e) {
            // Line 49: Set HTTP 500 status code
            http_response_code(500);
            // Line 50: Output error JSON response
            echo json_encode(["success" => false, "message" => "Failed to delete product: " . $e->getMessage()]);
            // Line 51: Exit script
            exit();
        }
    }
    
    // Line 52: Check if the action is 'edit' or 'update'
    elseif ($action === 'edit' || $action === 'update') {
        // Line 53: Extract existing product ID
        $productId = (int)($input['id'] ?? 0);
        
        // Line 54: Validate product ID
        if ($productId <= 0) {
            // Line 55: Return HTTP 400 error status
            http_response_code(400);
            // Line 56: Output error message JSON
            echo json_encode(["success" => false, "message" => "Invalid Product ID for edit operation"]);
            // Line 57: Exit script
            exit();
        }

        // Line 58: Extract variables from input payload or set safe defaults
        $name = trim($input['name'] ?? '');
        $category = trim($input['category'] ?? 'outerwear');
        $brand = trim($input['brand'] ?? 'Velvet Vogue Core');
        $price = (float)($input['price'] ?? 0);
        $oldPrice = isset($input['oldPrice']) && $input['oldPrice'] !== '' ? (float)$input['oldPrice'] : null;
        $badge = !empty($input['badge']) ? trim($input['badge']) : null;
        $inStock = isset($input['inStock']) ? ($input['inStock'] ? 1 : 0) : 1;
        $colourName = trim($input['colourName'] ?? 'Black');
        $colourHex = trim($input['colourHex'] ?? '#000000');
        $description = trim($input['description'] ?? '');
        
        // Line 59: Convert sizes array to comma-separated string for database storage
        $sizesStr = is_array($input['sizes'] ?? null) ? implode(', ', $input['sizes']) : ($input['sizes'] ?? 'XS, S, M, L, XL');
        // Line 60: Encode images array into JSON string for database storage
        $imagesJson = is_array($input['images'] ?? null) ? json_encode($input['images']) : json_encode([]);
        // Line 61: Extract SVG background color
        $svgBg = $input['svgPalette']['bg'] ?? '#1a1209';
        // Line 62: Extract SVG figure color
        $svgFigure = $input['svgPalette']['figure'] ?? '#c9a96e';

        // Line 63: Try block to safely update the database record
        try {
            // Line 64: Prepare SQL UPDATE query statement with placeholders
            $sql = "UPDATE `products` SET 
                `name` = :name,
                `category` = :category,
                `brand` = :brand,
                `price` = :price,
                `old_price` = :old_price,
                `badge` = :badge,
                `in_stock` = :in_stock,
                `colour_name` = :colour_name,
                `colour_hex` = :colour_hex,
                `description` = :description,
                `sizes` = :sizes,
                `images` = :images,
                `svg_bg` = :svg_bg,
                `svg_figure` = :svg_figure
                WHERE `id` = :id";
                
            // Line 65: Prepare the SQL query statement
            $stmt = $pdo->prepare($sql);
            
            // Line 66: Bind parameters and execute update query
            $stmt->execute([
                ':name' => $name,
                ':category' => $category,
                ':brand' => $brand,
                ':price' => $price,
                ':old_price' => $oldPrice,
                ':badge' => $badge,
                ':in_stock' => $inStock,
                ':colour_name' => $colourName,
                ':colour_hex' => $colourHex,
                ':description' => $description,
                ':sizes' => $sizesStr,
                ':images' => $imagesJson,
                ':svg_bg' => $svgBg,
                ':svg_figure' => $svgFigure,
                ':id' => $productId
            ]);

            // Line 67: Return success JSON message
            echo json_encode(["success" => true, "message" => "Product updated successfully in MySQL"]);
            // Line 68: Exit script
            exit();

        } 
        // Line 69: Catch database update error
        catch (PDOException $e) {
            // Line 70: Return HTTP 500 error code
            http_response_code(500);
            // Line 71: Output error JSON response
            echo json_encode(["success" => false, "message" => "Failed to update product: " . $e->getMessage()]);
            // Line 72: Exit script
            exit();
        }
    }

    // Line 73: Default POST action: Add a new product
    else {
        // Line 74: Extract values from input payload
        $name = trim($input['name'] ?? '');
        $category = trim($input['category'] ?? 'outerwear');
        $brand = trim($input['brand'] ?? 'Velvet Vogue Core');
        $price = (float)($input['price'] ?? 0);
        $oldPrice = isset($input['oldPrice']) && $input['oldPrice'] !== '' ? (float)$input['oldPrice'] : null;
        $badge = !empty($input['badge']) ? trim($input['badge']) : null;
        $inStock = isset($input['inStock']) ? ($input['inStock'] ? 1 : 0) : 1;
        $colourName = trim($input['colourName'] ?? 'Black');
        $colourHex = trim($input['colourHex'] ?? '#000000');
        $description = trim($input['description'] ?? '');
        
        // Line 75: Validate required product fields
        if (empty($name) || $price <= 0) {
            // Line 76: Return HTTP 400 Bad Request
            http_response_code(400);
            // Line 77: Output error message
            echo json_encode(["success" => false, "message" => "Product name and price are required"]);
            // Line 78: Exit script
            exit();
        }

        // Line 79: Prepare sizes string
        $sizesStr = is_array($input['sizes'] ?? null) ? implode(', ', $input['sizes']) : ($input['sizes'] ?? 'XS, S, M, L, XL');
        // Line 80: Prepare images JSON string
        $imagesJson = is_array($input['images'] ?? null) ? json_encode($input['images']) : json_encode([]);
        // Line 81: Extract SVG background color
        $svgBg = $input['svgPalette']['bg'] ?? '#1a1209';
        // Line 82: Extract SVG figure color
        $svgFigure = $input['svgPalette']['figure'] ?? '#c9a96e';

        // Line 83: Try block for INSERT database operation
        try {
            // Line 84: Construct SQL INSERT statement
            $sql = "INSERT INTO `products` 
                (`name`, `category`, `brand`, `price`, `old_price`, `badge`, `in_stock`, `colour_name`, `colour_hex`, `description`, `sizes`, `images`, `svg_bg`, `svg_figure`) 
                VALUES 
                (:name, :category, :brand, :price, :old_price, :badge, :in_stock, :colour_name, :colour_hex, :description, :sizes, :images, :svg_bg, :svg_figure)";
                
            // Line 85: Prepare the SQL query statement
            $stmt = $pdo->prepare($sql);
            
            // Line 86: Execute query with bound parameter values
            $stmt->execute([
                ':name' => $name,
                ':category' => $category,
                ':brand' => $brand,
                ':price' => $price,
                ':old_price' => $oldPrice,
                ':badge' => $badge,
                ':in_stock' => $inStock,
                ':colour_name' => $colourName,
                ':colour_hex' => $colourHex,
                ':description' => $description,
                ':sizes' => $sizesStr,
                ':images' => $imagesJson,
                ':svg_bg' => $svgBg,
                ':svg_figure' => $svgFigure
            ]);

            // Line 87: Get the auto-increment ID generated by MySQL for the new product
            $newId = (int)$pdo->lastInsertId();

            // Line 88: Return success response JSON along with the new product ID
            echo json_encode([
                "success" => true, 
                "message" => "Product added successfully to MySQL database",
                "id" => $newId
            ]);
            // Line 89: Exit script
            exit();

        } 
        // Line 90: Catch database insert exceptions
        catch (PDOException $e) {
            // Line 91: Return HTTP 500 status
            http_response_code(500);
            // Line 92: Output error JSON response
            echo json_encode(["success" => false, "message" => "Failed to add product: " . $e->getMessage()]);
            // Line 93: Exit script
            exit();
        }
    }
}
?>
