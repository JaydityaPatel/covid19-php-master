<?php
echo "PHP is working!<br>";

// Test basic MySQL connection
$host = 'localhost';
$dbname = 'covid_portal';
$username = 'root';
$password = '';

try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname", $username, $password);
    echo "✅ Database connection successful!<br>";
    
    // Test if we can query the database
    $result = $pdo->query("SELECT COUNT(*) as count FROM users");
    $row = $result->fetch();
    echo "✅ Users table has " . $row['count'] . " records<br>";
    
} catch(PDOException $e) {
    echo "❌ Database error: " . $e->getMessage() . "<br>";
}

// Test if PDO extension is loaded
if (extension_loaded('pdo_mysql')) {
    echo "✅ PDO MySQL extension is loaded<br>";
} else {
    echo "❌ PDO MySQL extension is NOT loaded<br>";
}
?>