// Dashboard JavaScript for FindMe Application

document.addEventListener('DOMContentLoaded', function() {
    console.log('Dashboard loaded successfully');
    
    // Initialize dashboard
    initDashboard();
});

function initDashboard() {
    // Load user data
    loadUserData();
    
    // Load dashboard stats
    loadDashboardStats();
    
    // Initialize feature cards
    initFeatureCards();
    
    // Initialize location sharing
    initLocationSharing();
}

function loadUserData() {
    // In a real app, this would fetch from an API
    const userData = {
        name: 'John Doe',
        avatar: 'JD',
        email: 'john.doe@university.edu'
    };
    
    // Update UI with user data
    const userInfoElements = document.querySelectorAll('.user-info span');
    const avatarElements = document.querySelectorAll('.user-avatar');
    
    userInfoElements.forEach(element => {
        if (element.textContent === 'John Doe') {
            element.textContent = userData.name;
        }
    });
    
    avatarElements.forEach(element => {
        element.textContent = userData.avatar;
    });
    
    // Update welcome message
    const welcomeHeading = document.querySelector('.welcome-section h1');
    if (welcomeHeading) {
        welcomeHeading.textContent = `Welcome to FindMe, ${userData.name.split(' ')[0]}!`;
    }
}

async function loadDashboardStats() {
    try {
        // Simulate API call
        const stats = await simulateApiCall({
            availableRooms: 42,
            onlineUsers: 156,
            friendsOnline: 23,
            newPhotos: 87
        }, 1000);
        
        updateStatsDisplay(stats);
    } catch (error) {
        console.error('Error loading dashboard stats:', error);
        FindMe.showNotification('Failed to load dashboard statistics', 'error');
    }
}

function updateStatsDisplay(stats) {
    const statNumbers = document.querySelectorAll('.stat-number');
    
    if (statNumbers.length >= 4) {
        statNumbers[0].textContent = stats.availableRooms;
        statNumbers[1].textContent = stats.onlineUsers;
        statNumbers[2].textContent = stats.friendsOnline;
        statNumbers[3].textContent = stats.newPhotos;
    }
}

function initFeatureCards() {
    const featureCards = document.querySelectorAll('.feature-card');
    
    featureCards.forEach(card => {
        card.addEventListener('click', function() {
            // Add visual feedback on click
            this.style.transform = 'translateY(-8px)';
            this.style.boxShadow = '0 10px 25px rgba(0,0,0,0.15)';
            
            setTimeout(() => {
                this.style.transform = 'translateY(-5px)';
                this.style.boxShadow = '0 5px 15px rgba(0,0,0,0.1)';
            }, 150);
        });
        
        // Keyboard navigation support
        card.setAttribute('tabindex', '0');
        card.addEventListener('keypress', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                const link = this.querySelector('a');
                if (link) {
                    link.click();
                }
            }
        });
    });
}

function initLocationSharing() {
    const locationElement = document.querySelector('.current-location strong');
    
    if (navigator.geolocation) {
        // Get current location
        navigator.geolocation.getCurrentPosition(
            function(position) {
                // In a real app, this would convert to a location name
                const location = "Library Building";
                locationElement.textContent = location;
                
                // Simulate updating location on server
                updateUserLocation(position.coords);
            },
            function(error) {
                console.error('Geolocation error:', error);
                locationElement.textContent = 'Location access denied';
            }
        );
    } else {
        locationElement.textContent = 'Geolocation not supported';
    }
}

function updateUserLocation(coords) {
    // Simulate API call to update user location
    console.log('Updating user location:', coords);
    // In a real app: FindMe.apiRequest('user/location', { method: 'POST', body: JSON.stringify(coords) });
}

// Utility function to simulate API calls
function simulateApiCall(data, delay = 1000) {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve(data);
        }, delay);
    });
}

// Refresh dashboard data
function refreshDashboard() {
    loadDashboardStats();
    FindMe.showNotification('Dashboard refreshed', 'success');
}

// Add refresh capability (could be triggered by a button)
window.refreshDashboard = refreshDashboard;