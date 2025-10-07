# COVID-19 Portal Setup Guide

## 🗄️ Database Setup (MySQL)

### 1. Install MySQL
- Download and install MySQL from [mysql.com](https://dev.mysql.com/downloads/)
- Or use XAMPP/WAMP for easy setup with Apache and PHP

### 2. Create Database
```bash
# Login to MySQL
mysql -u root -p

# Run the SQL script
source database_schema.sql
```

### 3. Database Configuration
Update `config/database.php` with your MySQL credentials:
```php
private $host = 'localhost';
private $db_name = 'covid_portal';
private $username = 'root';        // Your MySQL username
private $password = 'your_password'; // Your MySQL password
```

## 🐘 PHP Setup

### 1. Install PHP
- Download PHP from [php.net](https://www.php.net/downloads.php)
- Or use XAMPP/WAMP which includes PHP

### 2. Enable Extensions
Make sure these PHP extensions are enabled:
- `pdo_mysql`
- `session`
- `json`

### 3. Web Server Setup
- **Apache**: Place files in `htdocs` folder
- **Nginx**: Configure PHP-FPM
- **XAMPP**: Use `htdocs` folder

## 📁 File Structure
```
covid19/
├── index.html              # Main dashboard
├── styles.css              # Styling
├── script.js               # COVID data handling
├── auth.js                 # Authentication
├── database_schema.sql     # Database setup
├── config/
│   └── database.php        # Database connection
└── api/
    ├── login.php           # Login/logout
    ├── register.php        # User registration
    ├── comments.php        # Comments system
    └── registration_form.php # Relief registration
```

## 🚀 Setup Steps

### Step 1: Database Setup
1. Install MySQL
2. Create database using `database_schema.sql`
3. Update database credentials in `config/database.php`

### Step 2: Web Server Setup
1. Install Apache/Nginx with PHP
2. Place all files in web root directory
3. Ensure PHP can connect to MySQL

### Step 3: Test Installation
1. Open `index.html` in browser
2. Try registering a new user
3. Test login functionality
4. Submit a comment
5. Fill out registration form

## 🔧 Configuration Options

### Database Settings
- **Host**: Usually `localhost`
- **Database**: `covid_portal`
- **Username**: Your MySQL username
- **Password**: Your MySQL password

### Security Settings
- Change default admin password
- Use HTTPS in production
- Set proper file permissions
- Enable PHP error logging

## 🛠️ Troubleshooting

### Common Issues

1. **Database Connection Failed**
   - Check MySQL is running
   - Verify credentials in `config/database.php`
   - Ensure database exists

2. **PHP Errors**
   - Check PHP error logs
   - Enable error reporting in development
   - Verify PHP extensions are loaded

3. **Permission Issues**
   - Set proper file permissions (644 for files, 755 for directories)
   - Ensure web server can read files

4. **Session Issues**
   - Check session directory is writable
   - Verify session configuration

### Debug Mode
Enable debug mode in `config/database.php`:
```php
error_reporting(E_ALL);
ini_set('display_errors', 1);
```

## 📊 Features Included

### ✅ User Management
- User registration and login
- Session management
- Password hashing
- User profiles

### ✅ Comments System
- Public comments
- User association
- Real-time updates
- Input validation

### ✅ Registration Forms
- COVID relief registration
- Volunteer/donor/support seeker options
- Form validation
- Data persistence

### ✅ Security Features
- Password hashing
- SQL injection prevention
- XSS protection
- Session management
- Input sanitization

## 🌐 Production Deployment

### Security Checklist
- [ ] Change default passwords
- [ ] Use HTTPS
- [ ] Set proper file permissions
- [ ] Enable error logging
- [ ] Disable debug mode
- [ ] Use environment variables for credentials
- [ ] Regular database backups

### Performance Optimization
- [ ] Enable MySQL query caching
- [ ] Use CDN for static assets
- [ ] Enable Gzip compression
- [ ] Optimize database indexes
- [ ] Use PHP opcache

## 📞 Support

For issues or questions:
1. Check error logs
2. Verify configuration
3. Test database connection
4. Check PHP extensions
5. Review file permissions

---

**Note**: This setup creates a fully functional COVID-19 portal with user authentication, comments, and registration forms. All data is stored securely in MySQL database with proper validation and security measures.

