// Profile JavaScript for FindMe Application

document.addEventListener('DOMContentLoaded', function() {
    console.log('Profile page loaded successfully');
    
    // Initialize profile page
    initProfilePage();
});

function initProfilePage() {
    // Initialize tab functionality
    initTabs();
    
    // Load profile data
    loadProfileData();
    
    // Initialize form handling
    initForms();
    
    // Initialize activity tracking
    initActivityTracking();
}

function initTabs() {
    const tabs = document.querySelectorAll('.tab');
    const tabContents = document.querySelectorAll('.tab-content');
    
    tabs.forEach(tab => {
        tab.addEventListener('click', function() {
            const tabId = this.getAttribute('data-tab');
            
            // Remove active class from all tabs
            tabs.forEach(t => t.classList.remove('active'));
            
            // Add active class to clicked tab
            this.classList.add('active');
            
            // Hide all tab contents
            tabContents.forEach(c => c.classList.remove('active'));
            
            // Show selected tab content
            document.getElementById(tabId).classList.add('active');
        });
    });
}

async function loadProfileData() {
    try {
        // Simulate API call to get profile data
        const profileData = await simulateApiCall({
            firstName: 'John',
            lastName: 'Doe',
            email: 'john.doe@university.edu',
            studentId: 'STU2023001',
            department: 'Computer Science',
            statusMessage: 'Currently studying for exams!',
            locationsShared: 42,
            photosUploaded: 18,
            friends: 156,
            recentActivity: [
                {
                    type: 'location',
                    title: 'Location Shared',
                    description: 'You shared your location at Computer Lab 6A12',
                    time: '2 minutes ago'
                },
                {
                    type: 'photo',
                    title: 'Photo Uploaded',
                    description: 'You added a photo to Study Lounge 3B05',
                    time: '1 hour ago'
                },
                {
                    type: 'friend',
                    title: 'Friend Added',
                    description: 'You connected with Sarah Johnson',
                    time: '3 hours ago'
                },
                {
                    type: 'search',
                    title: 'Location Searched',
                    description: 'You searched for available study spaces',
                    time: 'Yesterday'
                }
            ]
        }, 800);
        
        // Update profile information
        updateProfileUI(profileData);
        
    } catch (error) {
        console.error('Error loading profile data:', error);
        FindMe.showNotification('Failed to load profile data', 'error');
    }
}

function updateProfileUI(data) {
    // Update form fields
    document.getElementById('firstName').value = data.firstName;
    document.getElementById('lastName').value = data.lastName;
    document.getElementById('email').value = data.email;
    document.getElementById('studentId').value = data.studentId;
    document.getElementById('department').value = data.department;
    document.getElementById('statusMessage').value = data.statusMessage;
    
    // Update stats
    const statItems = document.querySelectorAll('.stat-item .stat-number');
    if (statItems.length >= 3) {
        statItems[0].textContent = data.locationsShared;
        statItems[1].textContent = data.photosUploaded;
        statItems[2].textContent = data.friends;
    }
    
    // Update activity list
    updateActivityList(data.recentActivity);
}

function updateActivityList(activities) {
    const activityList = document.querySelector('.activity-list');
    activityList.innerHTML = '';
    
    activities.forEach(activity => {
        const activityItem = document.createElement('div');
        activityItem.className = 'activity-item';
        
        // Set appropriate icon
        let iconClass = 'fas fa-info-circle';
        if (activity.type === 'location') iconClass = 'fas fa-map-marker-alt';
        if (activity.type === 'photo') iconClass = 'fas fa-camera';
        if (activity.type === 'friend') iconClass = 'fas fa-user-plus';
        if (activity.type === 'search') iconClass = 'fas fa-search';
        
        activityItem.innerHTML = `
            <div class="activity-icon">
                <i class="${iconClass}"></i>
            </div>
            <div class="activity-content">
                <div class="activity-title">${activity.title}</div>
                <div class="activity-desc">${activity.description}</div>
                <div class="activity-time">${activity.time}</div>
            </div>
        `;
        
        activityList.appendChild(activityItem);
    });
}

function initForms() {
    // Settings form
    const saveBtn = document.querySelector('.save-btn');
    if (saveBtn) {
        saveBtn.addEventListener('click', function() {
            const formData = {
                firstName: document.getElementById('firstName').value,
                lastName: document.getElementById('lastName').value,
                email: document.getElementById('email').value,
                studentId: document.getElementById('studentId').value,
                department: document.getElementById('department').value,
                statusMessage: document.getElementById('statusMessage').value
            };
            
            saveProfileSettings(formData);
        });
    }
}

async function saveProfileSettings(formData) {
    try {
        FindMe.showNotification('Saving changes...', 'info');
        
        // Simulate API call to save settings
        await simulateApiCall({ success: true }, 1000);
        
        FindMe.showNotification('Profile updated successfully!', 'success');
        
    } catch (error) {
        console.error('Error saving profile settings:', error);
        FindMe.showNotification('Failed to save profile settings', 'error');
    }
}

function initActivityTracking() {
    // Track user activity on the page
    const trackActivity = (action, details) => {
        console.log('User activity:', action, details);
        // In a real app, this would send data to analytics
    };
    
    // Track form interactions
    const formElements = document.querySelectorAll('input, select, textarea');
    formElements.forEach(element => {
        element.addEventListener('focus', () => {
            trackActivity('form_field_focus', { field: element.id });
        });
        
        element.addEventListener('change', () => {
            trackActivity('form_field_change', { field: element.id, value: element.value });
        });
    });
    
    // Track tab changes
    const tabs = document.querySelectorAll('.tab');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            trackActivity('tab_change', { tab: tab.getAttribute('data-tab') });
        });
    });
}

// Utility function to simulate API calls
function simulateApiCall(data, delay = 1000) {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve(data);
        }, delay);
    });
}