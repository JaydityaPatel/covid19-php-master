<?php
// Database configuration
class Database {
    private $host = 'localhost';
    private $db_name = 'covid_portal';
    private $username = 'root'; // Change this to your MySQL username
    private $password = ''; // Change this to your MySQL password
    private $conn;

    // Get database connection
    public function getConnection() {
        $this->conn = null;
        
        try {
            $this->conn = new PDO(
                "mysql:host=" . $this->host . ";dbname=" . $this->db_name,
                $this->username,
                $this->password,
                array(
                    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                    PDO::MYSQL_ATTR_INIT_COMMAND => "SET NAMES utf8"
                )
            );
        } catch(PDOException $exception) {
            echo "Connection error: " . $exception->getMessage();
        }
        
        return $this->conn;
    }
}

// Utility functions
class Utils {
    // Sanitize input data
    public static function sanitizeInput($data) {
        $data = trim($data);
        $data = stripslashes($data);
        $data = htmlspecialchars($data);
        return $data;
    }
    
    // Generate random session token
    public static function generateToken($length = 32) {
        return bin2hex(random_bytes($length));
    }
    
    // Hash password
    public static function hashPassword($password) {
        return password_hash($password, PDO::PARAM_STR);
    }
    
    // Verify password
    public static function verifyPassword($password, $hash) {
        return password_verify($password, $hash);
    }
    
    // Check if user is logged in
    public static function isLoggedIn() {
        return isset($_SESSION['user_id']) && !empty($_SESSION['user_id']);
    }
    
    // Get current user ID
    public static function getCurrentUserId() {
        return $_SESSION['user_id'] ?? null;
    }
    
    // Redirect function
    public static function redirect($url) {
        header("Location: $url");
        exit();
    }
    
    // JSON response
    public static function jsonResponse($data, $status = 200) {
        http_response_code($status);
        header('Content-Type: application/json');
        echo json_encode($data);
        exit();
    }
    
    // Validate email
    public static function validateEmail($email) {
        return filter_var($email, FILTER_VALIDATE_EMAIL);
    }
    
    // Validate password strength
    public static function validatePassword($password) {
        return strlen($password) >= 6;
    }
}

// Start session if not already started
if (session_status() == PHP_SESSION_NONE) {
    session_start();
}

// Error reporting (disable in production)
error_reporting(E_ALL);
ini_set('display_errors', 1);
?>

