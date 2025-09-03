// Locations JavaScript for FindMe Application

document.addEventListener('DOMContentLoaded', function() {
    console.log('Locations page loaded successfully');
    
    // Initialize locations page
    initLocationsPage();
});

function initLocationsPage() {
    // Initialize floor selection
    initFloorSelection();
    
    // Load location data
    loadLocationData();
    
    // Initialize zone cards
    initZoneCards();
}

function initFloorSelection() {
    const floorButtons = document.querySelectorAll('.floor-btn');
    
    floorButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Remove active class from all buttons
            floorButtons.forEach(btn => btn.classList.remove('active'));
            
            // Add active class to clicked button
            this.classList.add('active');
            
            // Get the selected floor
            const selectedFloor = this.textContent;
            
            // Update page title
            const pageTitle = document.querySelector('.page-title p');
            const originalText = pageTitle.textContent;
            pageTitle.textContent = `Loading data for ${selectedFloor}...`;
            
            // Load data for the selected floor
            loadFloorData(selectedFloor)
                .then(() => {
                    pageTitle.textContent = `Showing available spaces on ${selectedFloor}`;
                })
                .catch(error => {
                    console.error('Error loading floor data:', error);
                    pageTitle.textContent = originalText;
                    FindMe.showNotification('Failed to load floor data', 'error');
                });
        });
    });
}

async function loadFloorData(floor) {
    try {
        // Simulate API call to get floor data
        const floorData = await simulateApiCall({
            floor: floor,
            zones: [
                {
                    name: 'Zone A',
                    type: 'Classrooms & Lecture Halls',
                    rooms: 12,
                    available: 8,
                    features: ['WiFi Available', 'Power Outlets', 'Group Study Areas']
                },
                {
                    name: 'Zone B',
                    type: 'Computer Labs & Tech Spaces',
                    rooms: 6,
                    available: 3,
                    features: ['Computer Stations', 'Printing Facilities', 'High-Speed Internet']
                },
                {
                    name: 'Zone C',
                    type: 'Study Lounges & Common Areas',
                    rooms: 9,
                    available: 5,
                    features: ['Comfortable Seating', 'Refreshment Area', 'Quiet Zones']
                }
            ]
        }, 800);
        
        // Update the UI with the floor data
        updateZoneDisplay(floorData.zones);
        
    } catch (error) {
        console.error('Error loading floor data:', error);
        throw error;
    }
}

function updateZoneDisplay(zones) {
    const zoneGrid = document.querySelector('.zone-grid');
    
    // Clear existing zones (except the first one as template)
    const zoneCards = zoneGrid.querySelectorAll('.zone-card');
    for (let i = 1; i < zoneCards.length; i++) {
        zoneCards[i].remove();
    }
    
    // Add new zones (skipping the first template card)
    zones.forEach((zone, index) => {
        if (index > 0) {
            const template = zoneCards[0].cloneNode(true);
            updateZoneCard(template, zone);
            zoneGrid.appendChild(template);
        } else {
            updateZoneCard(zoneCards[0], zone);
        }
    });
}

function updateZoneCard(card, zoneData) {
    // Update zone header
    const header = card.querySelector('.zone-header');
    header.querySelector('h3').textContent = zoneData.name;
    header.querySelector('p').textContent = zoneData.type;
    
    // Update stats
    const stats = card.querySelectorAll('.stat-value');
    stats[0].textContent = zoneData.rooms;
    stats[1].textContent = zoneData.available;
    
    // Update features
    const featuresContainer = card.querySelector('.zone-features');
    featuresContainer.innerHTML = '';
    
    zoneData.features.forEach(feature => {
        const featureElement = document.createElement('div');
        featureElement.className = 'feature';
        
        // Add appropriate icon based on feature
        let iconClass = 'fas fa-check';
        if (feature.includes('WiFi')) iconClass = 'fas fa-wifi';
        if (feature.includes('Power')) iconClass = 'fas fa-plug';
        if (feature.includes('Group')) iconClass = 'fas fa-user-friends';
        if (feature.includes('Computer')) iconClass = 'fas fa-desktop';
        if (feature.includes('Printing')) iconClass = 'fas fa-print';
        if (feature.includes('Internet')) iconClass = 'fas fa-network-wired';
        if (feature.includes('Seating')) iconClass = 'fas fa-couch';
        if (feature.includes('Refreshment')) iconClass = 'fas fa-mug-hot';
        if (feature.includes('Quiet')) iconClass = 'fas fa-volume-mute';
        
        featureElement.innerHTML = `
            <i class="${iconClass}"></i>
            <span>${feature}</span>
        `;
        
        featuresContainer.appendChild(featureElement);
    });
}

async function loadLocationData() {
    try {
        // Load initial data for the default floor (Level 1)
        await loadFloorData('Level 1');
        
    } catch (error) {
        console.error('Error loading location data:', error);
        FindMe.showNotification('Failed to load location data', 'error');
    }
}

function initZoneCards() {
    // Add click animation to zone cards
    const zoneCards = document.querySelectorAll('.zone-card');
    
    zoneCards.forEach(card => {
        card.addEventListener('click', function() {
            this.style.transform = 'translateY(-8px)';
            this.style.boxShadow = '0 10px 25px rgba(0,0,0,0.15)';
            
            setTimeout(() => {
                this.style.transform = 'translateY(-5px)';
                this.style.boxShadow = '0 5px 15px rgba(0,0,0,0.1)';
            }, 150);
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

// Refresh location data
function refreshLocations() {
    const activeFloor = document.querySelector('.floor-btn.active').textContent;
    loadFloorData(activeFloor)
        .then(() => {
            FindMe.showNotification('Location data refreshed', 'success');
        })
        .catch(error => {
            console.error('Error refreshing locations:', error);
            FindMe.showNotification('Failed to refresh locations', 'error');
        });
}

// Add refresh capability
window.refreshLocations = refreshLocations;