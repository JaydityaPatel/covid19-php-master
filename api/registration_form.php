<?php
require_once '../config/database.php';

// Handle registration form submission
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $response = array();
    
    // Get and sanitize input data
    $full_name = Utils::sanitizeInput($_POST['full_name'] ?? '');
    $email = Utils::sanitizeInput($_POST['email'] ?? '');
    $phone = Utils::sanitizeInput($_POST['phone'] ?? '');
    $age = intval($_POST['age'] ?? 0);
    $state = Utils::sanitizeInput($_POST['state'] ?? '');
    $city = Utils::sanitizeInput($_POST['city'] ?? '');
    $vaccination_status = Utils::sanitizeInput($_POST['vaccination_status'] ?? 'not_vaccinated');
    $registration_type = Utils::sanitizeInput($_POST['registration_type'] ?? '');
    $additional_info = Utils::sanitizeInput($_POST['additional_info'] ?? '');
    
    // Validate input
    $errors = array();
    
    if (empty($full_name)) {
        $errors[] = 'Full name is required';
    } elseif (strlen($full_name) < 2) {
        $errors[] = 'Full name must be at least 2 characters long';
    }
    
    if (empty($email)) {
        $errors[] = 'Email is required';
    } elseif (!Utils::validateEmail($email)) {
        $errors[] = 'Invalid email format';
    }
    
    if (empty($phone)) {
        $errors[] = 'Phone number is required';
    } elseif (!preg_match('/^[0-9+\-\s()]{10,15}$/', $phone)) {
        $errors[] = 'Invalid phone number format';
    }
    
    if ($age < 18 || $age > 100) {
        $errors[] = 'Age must be between 18 and 100';
    }
    
    if (empty($state)) {
        $errors[] = 'State is required';
    }
    
    if (empty($city)) {
        $errors[] = 'City is required';
    }
    
    if (!in_array($vaccination_status, ['vaccinated', 'not_vaccinated', 'partially_vaccinated'])) {
        $errors[] = 'Invalid vaccination status';
    }
    
    if (!in_array($registration_type, ['volunteer', 'donor', 'support_seeker'])) {
        $errors[] = 'Invalid registration type';
    }
    
    // If no validation errors, proceed with registration
    if (empty($errors)) {
        try {
            $database = new Database();
            $db = $database->getConnection();
            
            if ($db) {
                // Get user ID if logged in, otherwise use null
                $user_id = Utils::getCurrentUserId();
                
                // Insert registration
                $query = "INSERT INTO registrations (user_id, full_name, email, phone, age, state, city, vaccination_status, registration_type, additional_info) 
                         VALUES (:user_id, :full_name, :email, :phone, :age, :state, :city, :vaccination_status, :registration_type, :additional_info)";
                $stmt = $db->prepare($query);
                $stmt->bindParam(':user_id', $user_id);
                $stmt->bindParam(':full_name', $full_name);
                $stmt->bindParam(':email', $email);
                $stmt->bindParam(':phone', $phone);
                $stmt->bindParam(':age', $age, PDO::PARAM_INT);
                $stmt->bindParam(':state', $state);
                $stmt->bindParam(':city', $city);
                $stmt->bindParam(':vaccination_status', $vaccination_status);
                $stmt->bindParam(':registration_type', $registration_type);
                $stmt->bindParam(':additional_info', $additional_info);
                
                if ($stmt->execute()) {
                    $response['success'] = true;
                    $response['message'] = 'Registration submitted successfully! We will contact you soon.';
                    
                    // Log the registration
                    error_log("New registration submitted: $email - $registration_type");
                } else {
                    $response['success'] = false;
                    $response['message'] = 'Failed to submit registration. Please try again.';
                }
            } else {
                $response['success'] = false;
                $response['message'] = 'Database connection failed';
            }
        } catch (Exception $e) {
            $response['success'] = false;
            $response['message'] = 'An error occurred: ' . $e->getMessage();
            error_log("Registration form error: " . $e->getMessage());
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

