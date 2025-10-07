// Authentication and Form Management JavaScript

class AuthManager {
    constructor() {
        this.isLoggedIn = false;
        this.currentUser = null;
        this.init();
    }

    async init() {
        await this.checkLoginStatus();
        this.setupEventListeners();
        this.loadComments();
    }

    async checkLoginStatus() {
        try {
            const response = await fetch('api/login.php?action=check');
            const data = await response.json();
            
            this.isLoggedIn = data.logged_in;
            this.currentUser = data.user;
            
            this.updateUI();
        } catch (error) {
            console.error('Error checking login status:', error);
        }
    }

    updateUI() {
        const loginSection = document.getElementById('loginSection');
        const userSection = document.getElementById('userSection');
        const userName = document.getElementById('userName');

        if (this.isLoggedIn) {
            loginSection.style.display = 'none';
            userSection.style.display = 'flex';
            userName.textContent = `Welcome, ${this.currentUser.name}!`;
        } else {
            loginSection.style.display = 'flex';
            userSection.style.display = 'none';
        }
    }

    setupEventListeners() {
        // Login/Register buttons
        document.getElementById('loginBtn').addEventListener('click', () => this.showModal('loginModal'));
        document.getElementById('registerBtn').addEventListener('click', () => this.showModal('registerModal'));
        document.getElementById('logoutBtn').addEventListener('click', () => this.logout());
        document.getElementById('showRegistrationBtn').addEventListener('click', () => this.showModal('registrationModal'));

        // Modal close buttons
        document.querySelectorAll('.close').forEach(closeBtn => {
            closeBtn.addEventListener('click', (e) => this.closeModal(e.target.closest('.modal')));
        });

        // Close modal when clicking outside
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeModal(modal);
                }
            });
        });

        // Form submissions
        document.getElementById('loginForm').addEventListener('submit', (e) => this.handleLogin(e));
        document.getElementById('registerForm').addEventListener('submit', (e) => this.handleRegister(e));
        document.getElementById('commentForm').addEventListener('submit', (e) => this.handleComment(e));
        document.getElementById('registrationForm').addEventListener('submit', (e) => this.handleRegistration(e));
    }

    showModal(modalId) {
        const modal = document.getElementById(modalId);
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }

    closeModal(modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
        
        // Reset forms
        const form = modal.querySelector('form');
        if (form) {
            form.reset();
        }
    }

    async handleLogin(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        
        try {
            const response = await fetch('api/login.php', {
                method: 'POST',
                body: formData
            });
            
            const data = await response.json();
            
            if (data.success) {
                this.showNotification('Login successful!', 'success');
                this.closeModal(document.getElementById('loginModal'));
                await this.checkLoginStatus();
            } else {
                this.showNotification(data.message, 'error');
            }
        } catch (error) {
            console.error('Login error:', error);
            this.showNotification('Login failed. Please try again.', 'error');
        }
    }

    async handleRegister(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        
        try {
            const response = await fetch('api/register.php', {
                method: 'POST',
                body: formData
            });
            
            const data = await response.json();
            
            if (data.success) {
                this.showNotification('Registration successful! You can now login.', 'success');
                this.closeModal(document.getElementById('registerModal'));
            } else {
                this.showNotification(data.message, 'error');
            }
        } catch (error) {
            console.error('Registration error:', error);
            this.showNotification('Registration failed. Please try again.', 'error');
        }
    }

    async handleComment(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        
        try {
            const response = await fetch('api/comments.php', {
                method: 'POST',
                body: formData
            });
            
            const data = await response.json();
            
            if (data.success) {
                this.showNotification('Comment submitted successfully!', 'success');
                e.target.reset();
                this.loadComments();
            } else {
                this.showNotification(data.message, 'error');
            }
        } catch (error) {
            console.error('Comment submission error:', error);
            this.showNotification('Failed to submit comment. Please try again.', 'error');
        }
    }

    async handleRegistration(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        
        try {
            const response = await fetch('api/registration_form.php', {
                method: 'POST',
                body: formData
            });
            
            const data = await response.json();
            
            if (data.success) {
                this.showNotification('Registration submitted successfully! We will contact you soon.', 'success');
                this.closeModal(document.getElementById('registrationModal'));
            } else {
                this.showNotification(data.message, 'error');
            }
        } catch (error) {
            console.error('Registration form error:', error);
            this.showNotification('Failed to submit registration. Please try again.', 'error');
        }
    }

    async logout() {
        try {
            const response = await fetch('api/login.php?action=logout');
            const data = await response.json();
            
            if (data.success) {
                this.showNotification('Logged out successfully!', 'success');
                await this.checkLoginStatus();
            }
        } catch (error) {
            console.error('Logout error:', error);
            this.showNotification('Logout failed.', 'error');
        }
    }

    async loadComments() {
        try {
            const response = await fetch('api/comments.php?action=get');
            const data = await response.json();
            
            if (data.success) {
                this.displayComments(data.comments);
            }
        } catch (error) {
            console.error('Error loading comments:', error);
        }
    }

    displayComments(comments) {
        const commentsList = document.getElementById('commentsList');
        
        if (comments.length === 0) {
            commentsList.innerHTML = '<p style="text-align: center; color: #b0b0b0; padding: 2rem;">No comments yet. Be the first to share your thoughts!</p>';
            return;
        }
        
        commentsList.innerHTML = comments.map(comment => `
            <div class="comment-item">
                <div class="comment-header">
                    <span class="comment-author">${this.escapeHtml(comment.name)}</span>
                    <span class="comment-date">${this.formatDate(comment.created_at)}</span>
                </div>
                <div class="comment-text">${this.escapeHtml(comment.comment)}</div>
            </div>
        `).join('');
    }

    showNotification(message, type = 'info') {
        // Remove existing notifications
        const existingNotifications = document.querySelectorAll('.notification');
        existingNotifications.forEach(notification => notification.remove());
        
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 1rem 1.5rem;
            border-radius: 10px;
            color: white;
            font-family: 'Poppins', sans-serif;
            font-weight: 500;
            z-index: 3000;
            animation: slideInRight 0.3s ease-out;
            max-width: 300px;
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
        `;
        
        if (type === 'success') {
            notification.style.background = 'linear-gradient(135deg, #4ecdc4, #45b7d1)';
        } else if (type === 'error') {
            notification.style.background = 'linear-gradient(135deg, #ff6b6b, #e74c3c)';
        } else {
            notification.style.background = 'linear-gradient(135deg, #95a5a6, #7f8c8d)';
        }
        
        notification.textContent = message;
        document.body.appendChild(notification);
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease-out';
            setTimeout(() => notification.remove(), 300);
        }, 5000);
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }
}

// Add CSS for notifications
const notificationCSS = `
@keyframes slideInRight {
    from {
        transform: translateX(100%);
        opacity: 0;
    }
    to {
        transform: translateX(0);
        opacity: 1;
    }
}

@keyframes slideOutRight {
    from {
        transform: translateX(0);
        opacity: 1;
    }
    to {
        transform: translateX(100%);
        opacity: 0;
    }
}
`;

// Add notification CSS to head
const style = document.createElement('style');
style.textContent = notificationCSS;
document.head.appendChild(style);

// Initialize AuthManager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const authManager = new AuthManager();
    
    // Make it globally available for debugging
    window.authManager = authManager;
});

