// Utility function to get CSRF token from cookies
function getCookie(name) {
    let cookieValue = null;
    if (document.cookie && document.cookie !== '') {
        const cookies = document.cookie.split(';');
        for (let i = 0; i < cookies.length; i++) {
            const cookie = cookies[i].trim();
            // Does this cookie string begin with the name we want?
            if (cookie.substring(0, name.length + 1) === (name + '=')) {
                cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                break;
            }
        }
    }
    return cookieValue;
}

// Login form functionality
document.addEventListener('DOMContentLoaded', function() {
    // Get form elements
    const loginForm = document.getElementById('loginForm');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const togglePasswordBtn = document.getElementById('togglePassword');
    const loginButton = document.getElementById('loginButton');
    const forgotBtn = document.querySelector('.forgot-btn');
    const googleBtn = document.querySelector('.google-btn');
    const twitterBtn = document.querySelector('.twitter-btn');
    const signupBtn = document.querySelector('.signup-btn');

    // Password visibility toggle
    togglePasswordBtn.addEventListener('click', function() {
        const passwordField = passwordInput;
        const icon = this.querySelector('i');
        
        if (passwordField.type === 'password') {
            passwordField.type = 'text';
            icon.className = 'fas fa-eye-slash';
        } else {
            passwordField.type = 'password';
            icon.className = 'fas fa-eye';
        }
    });

    // Email validation function
    function validateEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    // Real-time validation
    emailInput.addEventListener('input', function() {
        const email = this.value.trim();
        if (email && !validateEmail(email)) {
            this.style.borderColor = 'rgba(239, 68, 68, 0.5)';
        } else {
            this.style.borderColor = 'rgba(255, 255, 255, 0.2)';
        }
    });

    // Show loading state
    function showLoading(button, loadingText) {
        const btnText = button.querySelector('.btn-text');
        const spinner = button.querySelector('.loading-spinner');
        
        btnText.style.display = 'none';
        spinner.style.display = 'flex';
        button.disabled = true;
    }

    // Hide loading state
    function hideLoading(button) {
        const btnText = button.querySelector('.btn-text');
        const spinner = button.querySelector('.loading-spinner');
        
        btnText.style.display = 'block';
        spinner.style.display = 'none';
        button.disabled = false;
    }

    // Show notification
    function showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'error' ? '#ef4444' : type === 'success' ? '#10b981' : '#3b82f6'};
            color: white;
            padding: 12px 20px;
            border-radius: 8px;
            font-weight: 500;
            z-index: 1000;
            opacity: 0;
            transform: translateX(100px);
            transition: all 0.3s ease;
            box-shadow: 0 10px 25px rgba(0,0,0,0.2);
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.opacity = '1';
            notification.style.transform = 'translateX(0)';
        }, 100);
        
        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transform = 'translateX(100px)';
            setTimeout(() => {
                if (document.body.contains(notification)) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    // Handle form submission
    loginForm.addEventListener('submit', async function(e) { // Added 'async' keyword
        e.preventDefault();
        
        const email = emailInput.value.trim();
        const password = passwordInput.value.trim();
        
        // Basic validation
        if (!email || !password) {
            showNotification('Please fill in all required fields', 'error');
            return;
        }
        
        if (!validateEmail(email)) {
            showNotification('Please enter a valid email address', 'error');
            return;
        }
        
        // Show loading state
        showLoading(loginButton, 'Signing in...');
        
        try {
            const response = await fetch('http://localhost:8000/api/login/', { // <--- UPDATED URL
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRFToken': getCookie('csrftoken') // <--- ADDED CSRF TOKEN
                },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json(); // Parse JSON response

            if (response.ok) { // Check if the response status is 2xx
                showNotification(data.message || 'Login successful! Redirecting...', 'success');
                console.log('Login successful:', data);
                
                // Simulate redirect after successful login
                setTimeout(() => {
                    window.location.href = 'index.html'; // Redirect to your main page
                }, 1500);
            } else {
                // Handle API errors (e.g., invalid credentials, server errors)
                showNotification(data.message || 'An error occurred during login.', 'error');
                console.error('Login failed:', data);
            }
        } catch (error) {
            console.error('Network or server error:', error);
            showNotification('Network error. Please try again.', 'error');
        } finally {
            hideLoading(loginButton); // Always hide loading regardless of success or failure
        }
    });

    // Forgot password handler
    forgotBtn.addEventListener('click', function() {
        const email = emailInput.value.trim();
        
        if (!email) {
            showNotification('Please enter your email address first', 'error');
            emailInput.focus();
            return;
        }
        
        if (!validateEmail(email)) {
            showNotification('Please enter a valid email address', 'error');
            emailInput.focus();
            return;
        }
        
        console.log('Password reset requested for:', email);
        showNotification('Password reset link sent to your email!', 'success');
    });

    // Social login handlers
    googleBtn.addEventListener('click', function() {
        console.log('Google login clicked');
        showNotification('Redirecting to Google...', 'info');
        // Implement Google OAuth login here
    });

    twitterBtn.addEventListener('click', function() {
        console.log('Twitter login clicked');
        showNotification('Redirecting to Twitter...', 'info');
        // Implement Twitter OAuth login here
    });

    // Sign up redirect
    signupBtn.addEventListener('click', function() {
        console.log('Redirecting to signup...');
        // This would typically redirect to the register page
        window.location.href = 'register.html'; // <--- Ensure this redirects to your register page
        showNotification('Redirecting to signup...', 'info');
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', function(e) {
        // Enter key to submit form
        if (e.key === 'Enter' && !e.shiftKey) {
            const activeElement = document.activeElement;
            if (activeElement === emailInput || activeElement === passwordInput) {
                e.preventDefault();
                loginForm.dispatchEvent(new Event('submit'));
            }
        }
    });

    // Add focus effects
    const inputs = [emailInput, passwordInput];
    inputs.forEach(input => {
        input.addEventListener('focus', function() {
            this.parentElement.style.transform = 'scale(1.02)';
            this.parentElement.style.transition = 'transform 0.2s ease';
        });
        
        input.addEventListener('blur', function() {
            this.parentElement.style.transform = 'scale(1)';
        });
    });

    // Add smooth animations for social buttons
    const socialButtons = [googleBtn, twitterBtn];
    socialButtons.forEach(btn => {
        btn.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-2px)';
            this.style.boxShadow = '0 8px 25px rgba(0,0,0,0.15)';
        });
        
        btn.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
            this.style.boxShadow = 'none';
        });
    });

    // Page load animation
    document.body.style.opacity = '0';
    setTimeout(() => {
        document.body.style.transition = 'opacity 0.5s ease-in-out';
        document.body.style.opacity = '1';
    }, 100);

    console.log('Login page initialized successfully');
});

// Utility functions (moved outside DOMContentLoaded for global access if needed)
function redirectToRegister() {
    console.log('Redirecting to register page...');
    window.location.href = 'register.html';
}

// Auto-focus on email field when page loads
window.addEventListener('load', function() {
    const emailInput = document.getElementById('email');
    if (emailInput) {
        setTimeout(() => {
            emailInput.focus();
        }, 500);
    }
});