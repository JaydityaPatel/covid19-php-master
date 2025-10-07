<?php
require_once '../config/database.php';

// Handle login request
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $response = array();
    
    // Get and sanitize input data
    $email = Utils::sanitizeInput($_POST['email'] ?? '');
    $password = $_POST['password'] ?? '';
    
    // Validate input
    $errors = array();
    
    if (empty($email)) {
        $errors[] = 'Email is required';
    } elseif (!Utils::validateEmail($email)) {
        $errors[] = 'Invalid email format';
    }
    
    if (empty($password)) {
        $errors[] = 'Password is required';
    }
    
    // If no validation errors, proceed with login
    if (empty($errors)) {
        try {
            $database = new Database();
            $db = $database->getConnection();
            
            if ($db) {
                // Check if user exists
                $query = "SELECT id, name, email, password FROM users WHERE email = :email";
                $stmt = $db->prepare($query);
                $stmt->bindParam(':email', $email);
                $stmt->execute();
                
                if ($stmt->rowCount() > 0) {
                    $user = $stmt->fetch();
                    
                    // Verify password
                    if (Utils::verifyPassword($password, $user['password'])) {
                        // Login successful
                        $_SESSION['user_id'] = $user['id'];
                        $_SESSION['user_name'] = $user['name'];
                        $_SESSION['user_email'] = $user['email'];
                        
                        // Generate session token for additional security
                        $token = Utils::generateToken();
                        $expires_at = date('Y-m-d H:i:s', strtotime('+24 hours'));
                        
                        // Store session token in database
                        $query = "INSERT INTO user_sessions (user_id, session_token, expires_at) VALUES (:user_id, :token, :expires_at)";
                        $stmt = $db->prepare($query);
                        $stmt->bindParam(':user_id', $user['id']);
                        $stmt->bindParam(':token', $token);
                        $stmt->bindParam(':expires_at', $expires_at);
                        $stmt->execute();
                        
                        $response['success'] = true;
                        $response['message'] = 'Login successful!';
                        $response['user'] = array(
                            'id' => $user['id'],
                            'name' => $user['name'],
                            'email' => $user['email']
                        );
                        
                        // Log the login
                        error_log("User logged in: $email");
                    } else {
                        $response['success'] = false;
                        $response['message'] = 'Invalid email or password';
                    }
                } else {
                    $response['success'] = false;
                    $response['message'] = 'Invalid email or password';
                }
            } else {
                $response['success'] = false;
                $response['message'] = 'Database connection failed';
            }
        } catch (Exception $e) {
            $response['success'] = false;
            $response['message'] = 'An error occurred: ' . $e->getMessage();
            error_log("Login error: " . $e->getMessage());
        }
    } else {
        $response['success'] = false;
        $response['message'] = implode(', ', $errors);
    }
    
    // Send JSON response
    Utils::jsonResponse($response);
}

// Handle logout request
if (isset($_GET['action']) && $_GET['action'] === 'logout') {
    if (Utils::isLoggedIn()) {
        // Remove session token from database
        try {
            $database = new Database();
            $db = $database->getConnection();
            
            if ($db) {
                $query = "DELETE FROM user_sessions WHERE user_id = :user_id";
                $stmt = $db->prepare($query);
                $stmt->bindParam(':user_id', $_SESSION['user_id']);
                $stmt->execute();
            }
        } catch (Exception $e) {
            error_log("Logout error: " . $e->getMessage());
        }
    }
    
    // Destroy session
    session_destroy();
    
    $response = array(
        'success' => true,
        'message' => 'Logged out successfully'
    );
    
    Utils::jsonResponse($response);
}

// Check login status
if (isset($_GET['action']) && $_GET['action'] === 'check') {
    $response = array(
        'logged_in' => Utils::isLoggedIn(),
        'user' => Utils::isLoggedIn() ? array(
            'id' => $_SESSION['user_id'],
            'name' => $_SESSION['user_name'],
            'email' => $_SESSION['user_email']
        ) : null
    );
    
    Utils::jsonResponse($response);
}

// If not a valid request, redirect to home page
Utils::redirect('index.html');
?>

