// Smooth scrolling for navigation links
function scrollToSection(sectionId) {
    const element = document.getElementById(sectionId);
    if (element) {
        element.scrollIntoView({ 
            behavior: 'smooth',
            block: 'start'
        });
    }
}

// Registration redirect function
function redirectRegister() {
    console.log('Redirecting to register...');
    // Add your registration page URL here
    window.location.href = 'register.html';
}

// Login redirect function
function redirectLogIn() {
    console.log('Redirecting to login...');
    // Add your login page URL here
    window.location.href = 'login.html';
}

// Add event listeners when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Add click events for navigation links
    const featureLink = document.querySelector('a[href="#features"]');
    const catalogLink = document.querySelector('a[href="#catalogs"]');
    
    if (featureLink) {
        featureLink.addEventListener('click', function(e) {
            e.preventDefault();
            scrollToSection('features');
        });
    }
    
    if (catalogLink) {
        catalogLink.addEventListener('click', function(e) {
            e.preventDefault();
            scrollToSection('catalogs');
        });
    }

    // Add hover effects for feature items
    const featureItems = document.querySelectorAll('.feature .item');
    featureItems.forEach(item => {
        item.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px)';
        });
        
        item.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });

    // Add hover effects for catalog companies
    const companyItems = document.querySelectorAll('.catalog .company');
    companyItems.forEach(item => {
        item.addEventListener('mouseenter', function() {
            this.style.transform = 'scale(1.02)';
        });
        
        item.addEventListener('mouseleave', function() {
            this.style.transform = 'scale(1)';
        });
    });

    // Add phone call functionality
    const phoneButton = document.querySelector('header .left a');
    if (phoneButton) {
        phoneButton.addEventListener('click', function(e) {
            e.preventDefault();
            // You can replace this with actual phone number
            window.location.href = 'tel:+1234567890';
        });
    }

    // Add loading animation
    document.body.style.opacity = '0';
    setTimeout(() => {
        document.body.style.transition = 'opacity 0.5s ease-in-out';
        document.body.style.opacity = '1';
    }, 100);

    // Add scroll effects
    window.addEventListener('scroll', function() {
        const navbar = document.querySelector('nav');
        if (window.scrollY > 50) {
            navbar.style.backgroundColor = 'rgba(240, 255, 255, 0.95)';
            navbar.style.backdropFilter = 'blur(10px)';
        } else {
            navbar.style.backgroundColor = 'transparent';
            navbar.style.backdropFilter = 'none';
        }
    });
});

// Add some utility functions
function toggleMobileMenu() {
    // For future mobile menu implementation
    console.log('Mobile menu toggle');
}

function showNotification(message) {
    // Simple notification system
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #333;
        color: white;
        padding: 10px 20px;
        border-radius: 5px;
        z-index: 1000;
        opacity: 0;
        transition: opacity 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.opacity = '1';
    }, 100);
    
    setTimeout(() => {
        notification.style.opacity = '0';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}