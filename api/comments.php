<?php
require_once '../config/database.php';

// Handle comment submission
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $response = array();
    
    // Get and sanitize input data
    $name = Utils::sanitizeInput($_POST['name'] ?? '');
    $email = Utils::sanitizeInput($_POST['email'] ?? '');
    $comment = Utils::sanitizeInput($_POST['comment'] ?? '');
    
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
    
    if (empty($comment)) {
        $errors[] = 'Comment is required';
    } elseif (strlen($comment) < 10) {
        $errors[] = 'Comment must be at least 10 characters long';
    } elseif (strlen($comment) > 1000) {
        $errors[] = 'Comment must be less than 1000 characters';
    }
    
    // If no validation errors, proceed with comment submission
    if (empty($errors)) {
        try {
            $database = new Database();
            $db = $database->getConnection();
            
            if ($db) {
                // Get user ID if logged in, otherwise use 0 for anonymous
                $user_id = Utils::getCurrentUserId() ?? 0;
                
                // Insert comment
                $query = "INSERT INTO comments (user_id, name, email, comment) VALUES (:user_id, :name, :email, :comment)";
                $stmt = $db->prepare($query);
                $stmt->bindParam(':user_id', $user_id);
                $stmt->bindParam(':name', $name);
                $stmt->bindParam(':email', $email);
                $stmt->bindParam(':comment', $comment);
                
                if ($stmt->execute()) {
                    $response['success'] = true;
                    $response['message'] = 'Comment submitted successfully!';
                    
                    // Log the comment submission
                    error_log("New comment submitted by: $email");
                } else {
                    $response['success'] = false;
                    $response['message'] = 'Failed to submit comment. Please try again.';
                }
            } else {
                $response['success'] = false;
                $response['message'] = 'Database connection failed';
            }
        } catch (Exception $e) {
            $response['success'] = false;
            $response['message'] = 'An error occurred: ' . $e->getMessage();
            error_log("Comment submission error: " . $e->getMessage());
        }
    } else {
        $response['success'] = false;
        $response['message'] = implode(', ', $errors);
    }
    
    // Send JSON response
    Utils::jsonResponse($response);
}

// Handle get comments request
if ($_SERVER['REQUEST_METHOD'] === 'GET' && isset($_GET['action']) && $_GET['action'] === 'get') {
    try {
        $database = new Database();
        $db = $database->getConnection();
        
        if ($db) {
            // Get comments with pagination
            $page = isset($_GET['page']) ? max(1, intval($_GET['page'])) : 1;
            $limit = 10;
            $offset = ($page - 1) * $limit;
            
            $query = "SELECT c.*, u.name as user_name 
                     FROM comments c 
                     LEFT JOIN users u ON c.user_id = u.id 
                     ORDER BY c.created_at DESC 
                     LIMIT :limit OFFSET :offset";
            $stmt = $db->prepare($query);
            $stmt->bindParam(':limit', $limit, PDO::PARAM_INT);
            $stmt->bindParam(':offset', $offset, PDO::PARAM_INT);
            $stmt->execute();
            
            $comments = $stmt->fetchAll();
            
            // Get total count
            $count_query = "SELECT COUNT(*) as total FROM comments";
            $count_stmt = $db->prepare($count_query);
            $count_stmt->execute();
            $total = $count_stmt->fetch()['total'];
            
            $response = array(
                'success' => true,
                'comments' => $comments,
                'pagination' => array(
                    'current_page' => $page,
                    'total_pages' => ceil($total / $limit),
                    'total_comments' => $total
                )
            );
            
            Utils::jsonResponse($response);
        } else {
            Utils::jsonResponse(array('success' => false, 'message' => 'Database connection failed'), 500);
        }
    } catch (Exception $e) {
        error_log("Get comments error: " . $e->getMessage());
        Utils::jsonResponse(array('success' => false, 'message' => 'An error occurred'), 500);
    }
}

// If not a valid request, redirect to home page
Utils::redirect('index.html');
?>

