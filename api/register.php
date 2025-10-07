<?php
require_once '../config/database.php';

// Handle registration request
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $response = array();
    
    // Get and sanitize input data
    $name = Utils::sanitizeInput($_POST['name'] ?? '');
    $email = Utils::sanitizeInput($_POST['email'] ?? '');
    $password = $_POST['password'] ?? '';
    $confirm_password = $_POST['confirm_password'] ?? '';
    
    // Validate input
    $errors = array();
    
    if (empty($name)) {
        $errors[] = 'Name is required';
    } elseif (strlen($name) < 2) {
        $errors[] = 'Name must be at least 2 characters long';
    }
    
    if (empty($email)) {
        $errors[] = 'Email is required';
    } elseif (!Utils::validateEmail($email)) {
        $errors[] = 'Invalid email format';
    }
    
    if (empty($password)) {
        $errors[] = 'Password is required';
    } elseif (!Utils::validatePassword($password)) {
        $errors[] = 'Password must be at least 6 characters long';
    }
    
    if ($password !== $confirm_password) {
        $errors[] = 'Passwords do not match';
    }
    
    // If no validation errors, proceed with registration
    if (empty($errors)) {
        try {
            $database = new Database();
            $db = $database->getConnection();
            
            if ($db) {
                // Check if email already exists
                $query = "SELECT id FROM users WHERE email = :email";
                $stmt = $db->prepare($query);
                $stmt->bindParam(':email', $email);
                $stmt->execute();
                
                if ($stmt->rowCount() > 0) {
                    $errors[] = 'Email already exists';
                } else {
                    // Insert new user
                    $hashed_password = Utils::hashPassword($password);
                    
                    $query = "INSERT INTO users (name, email, password) VALUES (:name, :email, :password)";
                    $stmt = $db->prepare($query);
                    $stmt->bindParam(':name', $name);
                    $stmt->bindParam(':email', $email);
                    $stmt->bindParam(':password', $hashed_password);
                    
                    if ($stmt->execute()) {
                        $response['success'] = true;
                        $response['message'] = 'Registration successful! You can now login.';
                        
                        // Log the registration
                        error_log("New user registered: $email");
                    } else {
                        $response['success'] = false;
                        $response['message'] = 'Registration failed. Please try again.';
                    }
                }
            } else {
                $response['success'] = false;
                $response['message'] = 'Database connection failed';
            }
        } catch (Exception $e) {
            $response['success'] = false;
            $response['message'] = 'An error occurred: ' . $e->getMessage();
            error_log("Registration error: " . $e->getMessage());
        }
    } else {
        $response['success'] = false;
        $response['message'] = implode(', ', $errors);
    }
    
    // Send JSON response
    Utils::jsonResponse($response);
}

// If not POST request, redirect to home page
Utils::redirect('index.html');
?>

