# 🦠 COVID-19 India Dashboard

A dynamic, responsive website displaying real-time COVID-19 statistics and information for India with user authentication, community features, and database integration.

## 🌟 Features

### 📊 **Dashboard Features**
- **Real-time Statistics**: Confirmed, Active, Recovered, Deceased cases
- **Interactive Charts**: Daily cases trend and state-wise distribution
- **State-wise Data**: Comprehensive table with search functionality
- **Latest News**: COVID-19 related news updates
- **Prevention Tips**: Visual cards with safety measures

### 🔐 **User Management**
- **User Registration**: Secure account creation
- **User Login/Logout**: Session management
- **Password Security**: Encrypted password storage
- **User Profiles**: Personalized experience

### 💬 **Community Features**
- **Comments System**: Public comments with user association
- **COVID Relief Registration**: Volunteer, donor, and support seeker registration
- **Real-time Updates**: Dynamic content loading

### 🎨 **Design Features**
- **Dark Theme**: Modern dark UI with gradients
- **Poppins Font**: Clean, modern typography
- **Responsive Design**: Works on all devices
- **Smooth Animations**: Hover effects and transitions
- **Glass Morphism**: Beautiful backdrop blur effects

## 🛠️ **Technology Stack**

### **Frontend**
- **HTML5**: Semantic markup
- **CSS3**: Modern styling with animations
- **JavaScript**: Dynamic functionality and API integration
- **Chart.js**: Interactive data visualization
- **Font Awesome**: Icons

### **Backend**
- **PHP**: Server-side scripting
- **MySQL**: Database management
- **PDO**: Secure database operations
- **Sessions**: User authentication

### **APIs**
- **COVID-19 India API**: Real-time data
- **Fallback Mock Data**: When APIs are unavailable

## 📁 **Project Structure**

```
covid19/
├── index.html              # Main dashboard page
├── styles.css              # All styling and animations
├── script.js               # COVID data handling and charts
├── auth.js                 # Authentication and form management
├── database_schema.sql     # Database setup script
├── SETUP_GUIDE.md          # Detailed setup instructions
├── README.md               # This file
├── config/
│   └── database.php        # Database connection and utilities
└── api/
    ├── login.php           # User login/logout handling
    ├── register.php        # User registration
    ├── comments.php        # Comments system
    └── registration_form.php # COVID relief registration
```

## 🚀 **Quick Start Guide**

### **Prerequisites**
- **XAMPP** (recommended) or **WAMP**
- **Web Browser** (Chrome, Firefox, Edge, Safari)
- **Text Editor** (VS Code, Notepad++, Sublime Text)

### **Installation Steps**

#### **Step 1: Download and Install XAMPP**
1. Go to [xampp.org](https://www.apachefriends.org/download.html)
2. Download XAMPP for Windows
3. Install it (usually in `C:\xampp`)

#### **Step 2: Start Services**
1. Open XAMPP Control Panel
2. Start **Apache** and **MySQL** services
3. Both should show green "Running" status

#### **Step 3: Setup Project**
1. Copy your `covid19` folder to `C:\xampp\htdocs\`
2. Your project will be at: `C:\xampp\htdocs\covid19\`

#### **Step 4: Setup Database**
1. Open browser and go to `http://localhost/phpmyadmin`
2. Click "New" to create database
3. Name it `covid_portal`
4. Click "Import" tab
5. Choose your `database_schema.sql` file
6. Click "Go" to import

#### **Step 5: Configure Database**
1. Open `config/database.php`
2. Verify these settings:
```php
private $host = 'localhost';
private $db_name = 'covid_portal';
private $username = 'root';        // Usually 'root' for XAMPP
private $password = '';            // Usually empty for XAMPP
```

#### **Step 6: Run Your Website**
- Open browser and go to: `http://localhost/covid19/`

## 🧪 **Testing Your Setup**

### **Basic Functionality Test**
1. **Website Loads**: Go to `http://localhost/covid19/`
2. **User Registration**: Click "Register" and create an account
3. **User Login**: Login with your credentials
4. **Comments**: Submit a comment in the comments section
5. **Registration Form**: Fill out the COVID relief form
6. **Logout**: Test logout functionality

### **Database Test**
1. Go to: `http://localhost/covid19/test_db.php`
2. Should show:
   - ✅ PHP is working!
   - ✅ Database connection successful!
   - ✅ Users table has X records
   - ✅ PDO MySQL extension is loaded

### **Error Checking**
- Check browser console (F12) for JavaScript errors
- Check PHP error logs in XAMPP Control Panel
- Verify all files are in correct locations

## 🔧 **Configuration Options**

### **Database Settings**
- **Host**: `localhost` (usually)
- **Database**: `covid_portal`
- **Username**: `root` (XAMPP default)
- **Password**: Empty (XAMPP default)

### **API Settings**
The dashboard automatically tries multiple COVID-19 API endpoints:
- `https://api.covid19india.org/v4/data.json`
- `https://data.covid19india.org/data.json`
- `https://api.covid19india.org/data.json`

If APIs fail, it uses comprehensive mock data.

### **Security Settings**
- Password hashing with PHP's `password_hash()`
- SQL injection prevention with prepared statements
- XSS protection with input sanitization
- Session management with database tokens

## 🐛 **Troubleshooting**

### **Common Issues**

#### **"Database connection failed"**
- **Solution**: Check if MySQL is running in XAMPP
- **Solution**: Verify database name is `covid_portal`
- **Solution**: Check credentials in `config/database.php`

#### **"Page not found"**
- **Solution**: Make sure files are in `C:\xampp\htdocs\covid19\`
- **Solution**: Check Apache is running
- **Solution**: Try `http://localhost/covid19/index.html`

#### **"Registration/Login fails"**
- **Solution**: Check PHP error logs
- **Solution**: Verify database tables exist
- **Solution**: Check file permissions

#### **"Comments don't work"**
- **Solution**: Check `api/comments.php` has correct `require_once` path
- **Solution**: Verify database connection
- **Solution**: Check browser console for errors

### **Debug Mode**
Enable debug mode in `config/database.php`:
```php
error_reporting(E_ALL);
ini_set('display_errors', 1);
```

## 📊 **Database Schema**

### **Tables Created**
- **`users`**: User accounts with encrypted passwords
- **`comments`**: Community comments with user association
- **`registrations`**: COVID relief registration forms
- **`user_sessions`**: Secure session management

### **Sample Data**
- Admin user: `admin@covidportal.com` / `admin123`
- All tables have proper indexes for performance

## 🌐 **Browser Compatibility**

- ✅ Chrome 60+
- ✅ Firefox 55+
- ✅ Safari 12+
- ✅ Edge 79+
- ✅ Mobile browsers

## 📱 **Responsive Design**

- **Desktop**: Full layout with all features
- **Tablet**: Optimized grid layouts
- **Mobile**: Touch-friendly interface with collapsible elements

## 🔒 **Security Features**

- **Password Hashing**: Secure password storage
- **SQL Injection Prevention**: Prepared statements
- **XSS Protection**: Input sanitization
- **Session Security**: Database token management
- **Input Validation**: Client and server-side validation

## 🚀 **Deployment**

### **Production Checklist**
- [ ] Change default passwords
- [ ] Use HTTPS
- [ ] Set proper file permissions
- [ ] Enable error logging
- [ ] Disable debug mode
- [ ] Use environment variables for credentials
- [ ] Regular database backups

### **Performance Optimization**
- [ ] Enable MySQL query caching
- [ ] Use CDN for static assets
- [ ] Enable Gzip compression
- [ ] Optimize database indexes
- [ ] Use PHP opcache

## 📞 **Support**

### **Getting Help**
1. Check this README first
2. Check `SETUP_GUIDE.md` for detailed instructions
3. Check PHP error logs
4. Verify configuration
5. Test database connection

### **File Locations**
- **Project Files**: `C:\xampp\htdocs\covid19\`
- **PHP Error Logs**: XAMPP Control Panel → Apache → Logs
- **MySQL Error Logs**: XAMPP Control Panel → MySQL → Logs
- **phpMyAdmin**: `http://localhost/phpmyadmin`

## 🎯 **Features Overview**

| Feature | Status | Description |
|---------|--------|-------------|
| COVID-19 Dashboard | ✅ | Real-time statistics and charts |
| User Authentication | ✅ | Registration, login, logout |
| Comments System | ✅ | Community comments with moderation |
| Registration Forms | ✅ | COVID relief volunteer/donor forms |
| Database Integration | ✅ | MySQL with secure operations |
| Responsive Design | ✅ | Works on all devices |
| Dark Theme | ✅ | Modern UI with animations |
| Security Features | ✅ | Password hashing, SQL injection prevention |

## 🏆 **What You've Built**

You now have a **professional-grade COVID-19 dashboard** with:
- Complete user management system
- Community features
- Database integration
- Beautiful modern UI
- Security best practices
- Responsive design

**This is portfolio-worthy work!** 🎉

---

## 📝 **License**

This project is open source and available under the MIT License.

## 🤝 **Contributing**

Feel free to contribute by:
- Adding new features
- Improving the design
- Optimizing performance
- Adding more data sources
- Enhancing accessibility

---

**Stay Safe, Stay Informed!** 🛡️

*This dashboard is created for educational and informational purposes. Always refer to official government sources for the most accurate and up-to-date information.*