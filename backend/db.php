<?php
// ============================================================
// File: backend/db.php
// Purpose: Connect PHP to MySQL in XAMPP & automatically setup database
// Note: Beginner-friendly with line-by-line explanations
// ============================================================

// Line 1: Allow any web browser or domain to access this backend API
header("Access-Control-Allow-Origin: *");

// Line 2: Allow standard HTTP methods (GET, POST, PUT, DELETE, OPTIONS)
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");

// Line 3: Allow JSON content-type and custom request headers
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");

// Line 4: Set API default response content type to JSON
header("Content-Type: application/json; charset=UTF-8");

// Line 5: Handle browser preflight OPTIONS requests immediately
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    // Line 6: Send HTTP status 200 OK
    http_response_code(200);
    // Line 7: Exit preflight request handling cleanly
    exit();
}

// Line 8: Specify MySQL server host (localhost in XAMPP)
$host = "localhost";

// Line 9: Specify database name for Velvet Vogue
$db_name = "velvet_vogue_db";

// Line 10: Specify XAMPP default MySQL username
$username = "root";

// Line 11: Specify XAMPP default MySQL password (blank/empty)
$password = "";

// Line 12: Specify UTF-8 character encoding set
$charset = "utf8mb4";

// Line 13: Define connection configuration options array for PDO
$options = [
    // Line 14: Throw exceptions on SQL errors for clean error handling
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    // Line 15: Return query rows as associative arrays
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    // Line 16: Disable emulated prepared statements for security
    PDO::ATTR_EMULATE_PREPARES => false,
];

// Line 17: Try block to connect to MySQL server and set up database
try {
    // Line 18: Connect to MySQL server host without selecting a database first
    $pdo = new PDO("mysql:host=$host;charset=$charset", $username, $password, $options);
    
    // Line 19: Execute SQL command to create database velvet_vogue_db if it does not exist yet
    $pdo->exec("CREATE DATABASE IF NOT EXISTS `$db_name` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
    
    // Line 20: Select and use the database
    $pdo->exec("USE `$db_name`");
    
    // Line 21: Check if admin_users table exists in database
    $checkTable = $pdo->query("SHOW TABLES LIKE 'admin_users'");
    
    // Line 22: If table does not exist, auto-import schema.sql tables and sample data
    if ($checkTable->rowCount() === 0) {
        // Line 23: Read schema.sql content from backend folder
        $sqlPath = __DIR__ . '/schema.sql';
        // Line 24: Verify schema.sql file exists
        if (file_exists($sqlPath)) {
            // Line 25: Read SQL queries content from file
            $sqlContent = file_get_contents($sqlPath);
            // Line 26: Execute all table creation and initial data insert queries
            $pdo->exec($sqlContent);
        }
    }
} 
// Line 27: Catch database connection failure or MySQL server offline exception
catch (PDOException $e) {
    // Line 28: Return HTTP status 500 (Server Error)
    http_response_code(500);
    // Line 29: Return error JSON explaining XAMPP MySQL must be started
    echo json_encode([
        "success" => false,
        "message" => "Database Connection Failed: Please ensure MySQL is started in XAMPP Control Panel. Error: " . $e->getMessage()
    ]);
    // Line 30: Stop script execution immediately
    exit();
}
?>
