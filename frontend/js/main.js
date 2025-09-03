// Main JavaScript for FindMe Application

// DOM Ready Function
document.addEventListener('DOMContentLoaded', function() {
    console.log('FindMe application loaded successfully');
    
    // Initialize application
    initApp();
});

// Application Initialization
function initApp() {
    // Check if user is logged in (for pages other than login)
    if (!window.location.pathname.includes('index.html')) {
        checkLoginStatus();
    }
    
    // Initialize common functionality
    initCommonComponents();
}

// Check if user is logged in
function checkLoginStatus() {
    // In a real application, this would check cookies or session storage
    const isLoggedIn = localStorage.getItem('findme_logged_in') === 'true';
    
    if (!isLoggedIn && !window.location.pathname.includes('index.html')) {
        // Redirect to login if not authenticated
        window.location.href = 'index.html';
        return;
    }
}

// Initialize common components
function initCommonComponents() {
    // Initialize tooltips
    initTooltips();
    
    // Initialize notifications
    initNotifications();
    
    // Initialize logout functionality
    initLogout();
}

// Tooltip initialization
function initTooltips() {
    const elements = document.querySelectorAll('[data-tooltip]');
    
    elements.forEach(element => {
        element.addEventListener('mouseenter', showTooltip);
        element.addEventListener('mouseleave', hideTooltip);
    });
}

function showTooltip(e) {
    const tooltipText = this.getAttribute('data-tooltip');
    const tooltip = document.createElement('div');
    tooltip.className = 'tooltip';
    tooltip.textContent = tooltipText;
    document.body.appendChild(tooltip);
    
    const rect = this.getBoundingClientRect();
    tooltip.style.top = (rect.top - tooltip.offsetHeight - 10) + 'px';
    tooltip.style.left = (rect.left + (rect.width - tooltip.offsetWidth) / 2) + 'px';
}

function hideTooltip() {
    const tooltip = document.querySelector('.tooltip');
    if (tooltip) {
        tooltip.remove();
    }
}

// Notification system
function initNotifications() {
    // Create notification container if it doesn't exist
    if (!document.querySelector('.notification-container')) {
        const container = document.createElement('div');
        container.className = 'notification-container';
        document.body.appendChild(container);
    }
}

function showNotification(message, type = 'info') {
    const container = document.querySelector('.notification-container');
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    container.appendChild(notification);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        notification.classList.add('fade-out');
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 5000);
}

// Logout functionality
function initLogout() {
    const logoutButtons = document.querySelectorAll('.logout-btn, [data-action="logout"]');
    
    logoutButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            performLogout();
        });
    });
}

function performLogout() {
    // Clear authentication data
    localStorage.removeItem('findme_logged_in');
    localStorage.removeItem('findme_user');
    
    // Redirect to login page
    window.location.href = 'index.html';
}

// Form handling utilities
function handleFormSubmit(formId, callback) {
    const form = document.getElementById(formId);
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Basic form validation
            if (validateForm(this)) {
                // Get form data
                const formData = new FormData(this);
                const data = Object.fromEntries(formData.entries());
                
                // Execute callback with form data
                if (typeof callback === 'function') {
                    callback(data);
                }
            }
        });
    }
}

function validateForm(form) {
    let isValid = true;
    const inputs = form.querySelectorAll('input[required], select[required], textarea[required]');
    
    inputs.forEach(input => {
        if (!input.value.trim()) {
            isValid = false;
            highlightError(input);
        } else {
            removeErrorHighlight(input);
        }
    });
    
    return isValid;
}

function highlightError(element) {
    element.style.borderColor = '#dc3545';
    
    // Add error message if it doesn't exist
    if (!element.nextElementSibling || !element.nextElementSibling.classList.contains('error-message')) {
        const errorMsg = document.createElement('div');
        errorMsg.className = 'error-message';
        errorMsg.textContent = 'This field is required';
        errorMsg.style.color = '#dc3545';
        errorMsg.style.fontSize = '0.8rem';
        errorMsg.style.marginTop = '0.25rem';
        element.parentNode.insertBefore(errorMsg, element.nextSibling);
    }
}

function removeErrorHighlight(element) {
    element.style.borderColor = '';
    
    // Remove error message if it exists
    const errorMsg = element.nextElementSibling;
    if (errorMsg && errorMsg.classList.contains('error-message')) {
        errorMsg.remove();
    }
}

// API utility functions
async function apiRequest(endpoint, options = {}) {
    const baseUrl = 'http://localhost/findme-website/backend/api/';
    const url = baseUrl + endpoint;
    
    const defaultOptions = {
        headers: {
            'Content-Type': 'application/json',
        },
    };
    
    try {
        const response = await fetch(url, { ...defaultOptions, ...options });
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'API request failed');
        }
        
        return data;
    } catch (error) {
        console.error('API request error:', error);
        showNotification(error.message, 'error');
        throw error;
    }
}

// Local storage utilities
function getStorageItem(key, defaultValue = null) {
    try {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
        console.error('Error reading from localStorage:', error);
        return defaultValue;
    }
}

function setStorageItem(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
        console.error('Error writing to localStorage:', error);
    }
}

// Export functions for use in other modules
window.FindMe = {
    showNotification,
    apiRequest,
    getStorageItem,
    setStorageItem,
    handleFormSubmit
};