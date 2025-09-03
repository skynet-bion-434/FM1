// Room Detail JavaScript for FindMe Application

document.addEventListener('DOMContentLoaded', function() {
    console.log('Room detail page loaded successfully');
    
    // Initialize room detail page
    initRoomDetailPage();
});

function initRoomDetailPage() {
    // Load room data
    loadRoomData();
    
    // Initialize action buttons
    initActionButtons();
    
    // Initialize occupancy tracking
    initOccupancyTracking();
    
    // Initialize photo gallery
    initPhotoGallery();
}

async function loadRoomData() {
    try {
        // Get room ID from URL (in a real app)
        const roomId = window.location.search.split('=')[1] || '6A12';
        
        // Simulate API call to get room details
        const roomData = await simulateApiCall({
            id: roomId,
            name: 'Computer Lab 6A12',
            location: 'Level 6, Zone A, Room 12',
            status: 'Available',
            type: 'Computer Lab',
            capacity: 30,
            occupancy: 22,
            amenities: {
                wifi: '100 Mbps',
                outlets: 15,
                computers: 20
            },
            schedule: {
                open: true,
                hours: '8 AM - 10 PM',
                nextClass: '2:00 PM (DBMS Lab)',
                quietHours: 'No restrictions'
            },
            friendsHere: 14
        }, 800);
        
        // Update room information
        updateRoomUI(roomData);
        
    } catch (error) {
        console.error('Error loading room data:', error);
        FindMe.showNotification('Failed to load room details', 'error');
    }
}

function updateRoomUI(data) {
    // Update header
    document.querySelector('.room-title').textContent = data.name;
    document.querySelector('.room-location').textContent = data.location;
    document.querySelector('.room-status').textContent = `${data.status} - ${data.capacity - data.occupancy} seats free`;
    
    // Update basic info
    const infoItems = document.querySelectorAll('.info-item .info-value');
    if (infoItems.length >= 3) {
        infoItems[0].textContent = data.type;
        infoItems[1].textContent = `${data.capacity} people`;
        infoItems[2].textContent = `${data.occupancy} people`;
    }
    
    // Update amenities
    const amenityItems = document.querySelectorAll('.info-card:nth-child(2) .info-value');
    if (amenityItems.length >= 3) {
        amenityItems[0].textContent = data.amenities.wifi;
        amenityItems[1].textContent = `${data.amenities.outlets} available`;
        amenityItems[2].textContent = `${data.amenities.computers} stations`;
    }
    
    // Update schedule
    const scheduleItems = document.querySelectorAll('.info-card:nth-child(3) .info-value');
    if (scheduleItems.length >= 3) {
        scheduleItems[0].textContent = `Yes (${data.schedule.hours})`;
        scheduleItems[1].textContent = data.schedule.nextClass;
        scheduleItems[2].textContent = data.schedule.quietHours;
    }
    
    // Update occupancy
    const occupancyNumbers = document.querySelectorAll('.occupancy-number');
    if (occupancyNumbers.length >= 4) {
        occupancyNumbers[0].textContent = `${data.occupancy}/${data.capacity}`;
        occupancyNumbers[1].textContent = data.capacity - data.occupancy;
        occupancyNumbers[2].textContent = data.friendsHere;
        occupancyNumbers[3].textContent = `${Math.round((data.occupancy / data.capacity) * 100)}%`;
    }
}

function initActionButtons() {
    // "I'm Here!" button
    const imHereBtn = document.querySelector('.btn-primary');
    if (imHereBtn) {
        imHereBtn.addEventListener('click', function() {
            FindMe.showNotification('Your location has been updated to this room!', 'success');
            
            // Update user's current location
            updateUserLocation(this.closest('.container').querySelector('.room-title').textContent);
            
            // Simulate API call
            simulateApiCall({ success: true }, 500);
        });
    }
    
    // Add Photo button
    const addPhotoBtn = document.querySelector('.btn-outline');
    if (addPhotoBtn) {
        addPhotoBtn.addEventListener('click', function() {
            FindMe.showNotification('Redirecting to photo upload...', 'info');
            
            // In a real app, this would open a photo upload modal or redirect
            setTimeout(() => {
                window.location.href = 'memories.html';
            }, 1000);
        });
    }
}

function updateUserLocation(location) {
    // Update localStorage or send to server
    localStorage.setItem('findme_current_location', location);
    
    // Update any other pages that might be open
    if (window.opener) {
        window.opener.postMessage({ type: 'location_update', location: location }, '*');
    }
}

function initOccupancyTracking() {
    // Simulate real-time occupancy updates
    setInterval(() => {
        const occupancyElement = document.querySelector('.occupancy-number');
        if (occupancyElement) {
            const currentOccupancy = parseInt(occupancyElement.textContent.split('/')[0]);
            const newOccupancy = Math.max(1, Math.min(30, currentOccupancy + Math.floor(Math.random() * 3) - 1));
            
            if (newOccupancy !== currentOccupancy) {
                occupancyElement.textContent = `${newOccupancy}/30`;
                
                // Update available seats
                const availableSeats = document.querySelectorAll('.occupancy-number')[1];
                availableSeats.textContent = 30 - newOccupancy;
                
                // Update occupancy rate
                const occupancyRate = document.querySelectorAll('.occupancy-number')[3];
                occupancyRate.textContent = `${Math.round((newOccupancy / 30) * 100)}%`;
                
                FindMe.showNotification(`Occupancy updated: ${newOccupancy}/30 people`, 'info');
            }
        }
    }, 30000); // Update every 30 seconds
}

function initPhotoGallery() {
    const photoItems = document.querySelectorAll('.photo-item');
    const addPhotoBtn = document.querySelector('.add-photo-btn');
    
    // Photo click handler
    photoItems.forEach(photo => {
        photo.addEventListener('click', function() {
            FindMe.showNotification('Opening photo viewer...', 'info');
            // In a real app, this would open a lightbox/modal
        });
    });
    
    // Add photo button
    if (addPhotoBtn) {
        addPhotoBtn.addEventListener('click', function(e) {
            e.preventDefault();
            FindMe.showNotification('Redirecting to photo upload...', 'info');
            
            // In a real app, this would open a photo upload modal
            setTimeout(() => {
                window.location.href = 'memories.html';
            }, 1000);
        });
    }
}

// Utility function to simulate API calls
function simulateApiCall(data, delay = 1000) {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve(data);
        }, delay);
    });
}