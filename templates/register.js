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

// Form validation utilities
function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function validatePassword(password) {
    // At least 8 characters, 1 uppercase, 1 lowercase, 1 number
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/;
    return passwordRegex.test(password);
}

function validateForm(formData) {
    const errors = [];
    
    if (!formData.fullName || formData.fullName.trim().length < 2) {
        errors.push('Full name must be at least 2 characters long');
    }
    
    if (!validateEmail(formData.email)) {
        errors.push('Please enter a valid email address');
    }
    
    if (!validatePassword(formData.password)) {
        errors.push('Password must be at least 8 characters with uppercase, lowercase, and number');
    }
    
    if (formData.password !== formData.confirmPassword) {
        errors.push('Passwords do not match');
    }
    
    if (!formData.terms) {
        errors.push('You must agree to the Terms of Service and Privacy Policy');
    }
    
    return errors;
}

// Password visibility toggle functions
function togglePasswordVisibility(inputId, toggleButtonId) {
    const passwordInput = document.getElementById(inputId);
    const toggleButton = document.getElementById(toggleButtonId);
    const icon = toggleButton.querySelector('i');
    
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash');
    } else {
        passwordInput.type = 'password';
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
    }
}

// Show notification function
function showNotification(message, type = 'error') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'error' ? '#dc2626' : '#059669'};
        color: white;
        padding: 12px 20px;
        border-radius: 8px;
        z-index: 1000;
        opacity: 0;
        transform: translateX(100%);
        transition: all 0.3s ease;
        box-shadow: 0 10px 25px rgba(0,0,0,0.2);
        max-width: 300px;
        word-wrap: break-word;
    `;
    
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.style.opacity = '1';
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Animate out and remove
    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (document.body.contains(notification)) {
                document.body.removeChild(notification);
            }
        }, 300);
    }, 4000);
}

// Form submission handler
async function handleFormSubmission(event) { // Added 'async' keyword
    event.preventDefault();
    
    const form = event.target;
    const registerButton = document.getElementById('registerButton');
    const btnText = registerButton.querySelector('.btn-text');
    const loadingSpinner = registerButton.querySelector('.loading-spinner');
    
    // Get form data
    const formData = {
        fullName: document.getElementById('fullName').value.trim(),
        email: document.getElementById('email').value.trim(),
        password: document.getElementById('password').value,
        confirmPassword: document.getElementById('confirmPassword').value,
        terms: document.getElementById('terms').checked
    };
    
    // Validate form
    const errors = validateForm(formData);
    if (errors.length > 0) {
        showNotification(errors[0], 'error');
        return;
    }
    
    // Show loading state
    registerButton.disabled = true;
    btnText.style.display = 'none';
    loadingSpinner.style.display = 'flex';
    
    try {
        const response = await fetch('http://localhost:8000/api/register/', { // <--- UPDATED URL
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': getCookie('csrftoken') // <--- ADDED CSRF TOKEN
            },
            body: JSON.stringify({ 
                full_name: formData.fullName, // Adjust key to match Django backend serializer field if different
                email: formData.email, 
                password: formData.password 
            })
        });

        const data = await response.json(); // Parse JSON response

        if (response.ok) { // Check if the response status is 2xx
            showNotification(data.message || 'Account created successfully! Welcome to NouErr!', 'success');
            console.log('Registration successful:', data);
            
            // Reset form after success
            form.reset();
            
            // Redirect to login or dashboard
            setTimeout(() => {
                window.location.href = 'login.html'; // Redirect to your login page
            }, 1500);
            
        } else {
            // Handle API errors (e.g., duplicate email, validation errors from backend)
            let errorMessage = 'Failed to create account. Please try again.';
            if (data && data.email && data.email.length > 0) {
                errorMessage = `Email error: ${data.email.join(', ')}`;
            } else if (data && data.password && data.password.length > 0) {
                errorMessage = `Password error: ${data.password.join(', ')}`;
            } else if (data && data.full_name && data.full_name.length > 0) {
                errorMessage = `Full name error: ${data.full_name.join(', ')}`;
            } else if (data && data.detail) { // For generic DRF errors like 'Authentication credentials were not provided.'
                errorMessage = data.detail;
            } else if (data && typeof data === 'object') {
                // If backend sends a more generic object with errors, try to display them
                errorMessage = Object.values(data).flat().join(' ');
            }
            showNotification(errorMessage, 'error');
            console.error('Registration failed:', data);
        }
    } catch (error) {
        console.error('Network or server error:', error);
        showNotification('Network error. Please try again.', 'error');
    } finally {
        // Reset button state
        registerButton.disabled = false;
        btnText.style.display = 'block';
        loadingSpinner.style.display = 'none';
    }
}

// Social login handlers
function handleGoogleSignup() {
    console.log('Google signup initiated...');
    showNotification('Google signup would be initiated here', 'info'); // Changed to 'info' for consistency
    // Implement Google OAuth here
    // window.location.href = '/auth/google';
}

function handleTwitterSignup() {
    console.log('Twitter signup initiated...');
    showNotification('Twitter signup would be initiated here', 'info'); // Changed to 'info' for consistency
    // Implement Twitter OAuth here
    // window.location.href = '/auth/twitter';
}

// Navigation functions
function redirectToLogin() {
    console.log('Redirecting to login...');
    window.location.href = 'login.html';
    showNotification('Redirecting to login page...', 'info'); // Changed to 'info' for consistency
}

// Real-time validation feedback
function addInputValidation() {
    const fullNameInput = document.getElementById('fullName');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const confirmPasswordInput = document.getElementById('confirmPassword');
    
    // Full name validation
    fullNameInput.addEventListener('blur', function() {
        if (this.value.trim().length < 2 && this.value.length > 0) {
            this.style.borderColor = '#dc2626';
        } else {
            this.style.borderColor = 'rgba(255, 255, 255, 0.2)';
        }
    });
    
    // Email validation
    emailInput.addEventListener('blur', function() {
        if (!validateEmail(this.value) && this.value.length > 0) {
            this.style.borderColor = '#dc2626';
        } else {
            this.style.borderColor = 'rgba(255, 255, 255, 0.2)';
        }
    });
    
    // Password validation
    passwordInput.addEventListener('input', function() {
        if (!validatePassword(this.value) && this.value.length > 0) {
            this.style.borderColor = '#dc2626';
        } else {
            this.style.borderColor = 'rgba(255, 255, 255, 0.2)';
        }
        
        // Check confirm password match
        const confirmPassword = confirmPasswordInput.value;
        if (confirmPassword && this.value !== confirmPassword) {
            confirmPasswordInput.style.borderColor = '#dc2626';
        } else if (confirmPassword) {
            confirmPasswordInput.style.borderColor = 'rgba(255, 255, 255, 0.2)';
        }
    });
    
    // Confirm password validation
    confirmPasswordInput.addEventListener('input', function() {
        const password = passwordInput.value;
        if (this.value && this.value !== password) {
            this.style.borderColor = '#dc2626';
        } else {
            this.style.borderColor = 'rgba(255, 255, 255, 0.2)';
        }
    });
}

// Initialize page functionality
document.addEventListener('DOMContentLoaded', function() {
    // Add form submission handler
    const registerForm = document.getElementById('registerForm');
    registerForm.addEventListener('submit', handleFormSubmission);
    
    // Add password toggle functionality
    const togglePassword = document.getElementById('togglePassword');
    const toggleConfirmPassword = document.getElementById('toggleConfirmPassword');
    
    togglePassword.addEventListener('click', function() {
        togglePasswordVisibility('password', 'togglePassword');
    });
    
    toggleConfirmPassword.addEventListener('click', function() {
        togglePasswordVisibility('confirmPassword', 'toggleConfirmPassword');
    });
    
    // Add social login handlers
    const googleBtn = document.querySelector('.google-btn');
    const twitterBtn = document.querySelector('.twitter-btn');
    const loginBtn = document.querySelector('.login-btn');
    
    googleBtn.addEventListener('click', handleGoogleSignup);
    twitterBtn.addEventListener('click', handleTwitterSignup);
    loginBtn.addEventListener('click', redirectToLogin);
    
    // Add real-time validation
    addInputValidation();
    
    // Add loading animation on page load
    document.body.style.opacity = '0';
    setTimeout(() => {
        document.body.style.transition = 'opacity 0.5s ease-in-out';
        document.body.style.opacity = '1';
    }, 100);
    
    // Add keyboard shortcuts
    document.addEventListener('keydown', function(event) {
        // Enter key to submit form when focused on inputs
        if (event.key === 'Enter' && !event.shiftKey) {
            const activeElement = document.activeElement;
            // Check if the active element is an input within the form or a button
            if (activeElement.matches('input[type="text"], input[type="email"], input[type="password"], button')) {
                event.preventDefault(); // Prevent default form submission if input
                registerForm.dispatchEvent(new Event('submit'));
            }
        }
        
        // Escape key to clear form
        if (event.key === 'Escape') {
            registerForm.reset();
            // Reset all input border colors
            document.querySelectorAll('input').forEach(input => { // Select all inputs to reset border colors
                input.style.borderColor = 'rgba(255, 255, 255, 0.2)';
            });
        }
    });
    
    // Add smooth hover effects for interactive elements
    const interactiveElements = document.querySelectorAll('button, .terms-link');
    interactiveElements.forEach(element => {
        element.addEventListener('mouseenter', function() {
            this.style.transform = 'scale(1.02)';
        });
        
        element.addEventListener('mouseleave', function() {
            this.style.transform = 'scale(1)';
        });
    });
    
    console.log('Register page initialized successfully');
});

// Utility function for future mobile menu implementation
function toggleMobileMenu() {
    console.log('Mobile menu toggle for register page');
}

// Function to handle terms and privacy policy links
function handleTermsClick(event) {
    event.preventDefault();
    console.log('Terms of Service clicked');
    showNotification('Terms of Service would open here', 'info'); // Changed to 'info' for consistency
}

function handlePrivacyClick(event) {
    event.preventDefault();
    console.log('Privacy Policy clicked');
    showNotification('Privacy Policy would open here', 'info'); // Changed to 'info' for consistency
}

// Add terms link handlers after DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    const termsLinks = document.querySelectorAll('.terms-link');
    termsLinks.forEach(link => {
        if (link.textContent.includes('Terms')) {
            link.addEventListener('click', handleTermsClick);
        } else if (link.textContent.includes('Privacy')) {
            link.addEventListener('click', handlePrivacyClick);
        }
    });
});