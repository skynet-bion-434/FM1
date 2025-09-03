// Search JavaScript for FindMe Application

document.addEventListener('DOMContentLoaded', function() {
    console.log('Search page loaded successfully');
    
    // Initialize search page
    initSearchPage();
});

function initSearchPage() {
    // Initialize search functionality
    initSearchFunctionality();
    
    // Initialize filter chips
    initFilterChips();
    
    // Load recent searches
    loadRecentSearches();
    
    // Initialize result cards
    initResultCards();
}

function initSearchFunctionality() {
    const searchBtn = document.querySelector('.search-btn');
    const searchInput = document.querySelector('.search-input');
    
    // Button click search
    searchBtn.addEventListener('click', function() {
        performSearch(searchInput.value);
    });
    
    // Enter key search
    searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            performSearch(this.value);
        }
    });
    
    // Input suggestions (debounced)
    let timeout;
    searchInput.addEventListener('input', function() {
        clearTimeout(timeout);
        timeout = setTimeout(() => {
            if (this.value.length > 2) {
                showSearchSuggestions(this.value);
            }
        }, 300);
    });
}

function performSearch(searchTerm) {
    if (searchTerm.trim()) {
        FindMe.showNotification(`Searching for: ${searchTerm}`);
        
        // Save to recent searches
        saveToRecentSearches(searchTerm);
        
        // Simulate API call
        simulateApiCall({ results: [] }, 1000)
            .then((data) => {
                displaySearchResults(data.results, searchTerm);
                FindMe.showNotification('Search completed', 'success');
            })
            .catch(error => {
                console.error('Search error:', error);
                FindMe.showNotification('Search failed', 'error');
            });
    } else {
        FindMe.showNotification('Please enter a search term', 'warning');
    }
}

function showSearchSuggestions(term) {
    // In a real app, this would fetch suggestions from an API
    const suggestions = [
        'Computer labs',
        'Study rooms',
        'Quiet spaces',
        'Sarah Johnson',
        'Mike Rodriguez'
    ].filter(s => s.toLowerCase().includes(term.toLowerCase()));
    
    console.log('Search suggestions:', suggestions);
    // You would display these in a dropdown under the search input
}

function initFilterChips() {
    const filterChips = document.querySelectorAll('.filter-chip');
    
    filterChips.forEach(chip => {
        chip.addEventListener('click', function() {
            // Remove active class from all chips
            filterChips.forEach(c => c.classList.remove('active'));
            
            // Add active class to clicked chip
            this.classList.add('active');
            
            // Get the selected filter
            const filter = this.textContent.trim();
            
            // Apply filter to search results
            applySearchFilter(filter);
        });
    });
}

function applySearchFilter(filter) {
    const resultSections = document.querySelectorAll('.results-section');
    FindMe.showNotification(`Filtering by: ${filter}`);
    
    // Show/hide sections based on filter
    resultSections.forEach(section => {
        const sectionTitle = section.querySelector('.results-title').textContent;
        
        if (filter === 'All Results') {
            section.style.display = 'block';
        } else if (filter === 'Locations' && sectionTitle === 'Locations') {
            section.style.display = 'block';
        } else if (filter === 'People' && sectionTitle === 'People') {
            section.style.display = 'block';
        } else if (filter === 'Photos' && sectionTitle === 'Photos') {
            section.style.display = 'block';
        } else if (filter === 'Available Now' && sectionTitle === 'Locations') {
            section.style.display = 'block';
            // Additional filtering for availability would happen here
        } else {
            section.style.display = 'none';
        }
    });
}

function loadRecentSearches() {
    // Load from localStorage
    const recentSearches = JSON.parse(localStorage.getItem('findme_recent_searches') || '[]');
    
    if (recentSearches.length > 0) {
        updateRecentSearchesUI(recentSearches);
    } else {
        // Hide recent searches section if empty
        document.querySelector('.recent-searches').style.display = 'none';
    }
}

function updateRecentSearchesUI(searches) {
    const recentList = document.querySelector('.recent-list');
    recentList.innerHTML = '';
    
    searches.slice(0, 5).forEach((search, index) => {
        const listItem = document.createElement('li');
        listItem.className = 'recent-item';
        
        // Calculate time ago (simplified)
        const timeAgo = index === 0 ? '2 hours ago' : 
                        index === 1 ? 'Yesterday' : 
                        `${index + 1} days ago`;
        
        listItem.innerHTML = `
            <div class="recent-text">
                <i class="fas fa-search recent-icon"></i>
                <span class="recent-query">${search}</span>
            </div>
            <span class="recent-time">${timeAgo}</span>
        `;
        
        // Click to search again
        listItem.addEventListener('click', () => {
            document.querySelector('.search-input').value = search;
            performSearch(search);
        });
        
        recentList.appendChild(listItem);
    });
}

function saveToRecentSearches(searchTerm) {
    let recentSearches = JSON.parse(localStorage.getItem('findme_recent_searches') || '[]');
    
    // Remove if already exists
    recentSearches = recentSearches.filter(s => s !== searchTerm);
    
    // Add to beginning
    recentSearches.unshift(searchTerm);
    
    // Keep only last 10 searches
    recentSearches = recentSearches.slice(0, 10);
    
    // Save back to localStorage
    localStorage.setItem('findme_recent_searches', JSON.stringify(recentSearches));
    
    // Update UI
    updateRecentSearchesUI(recentSearches);
}

function displaySearchResults(results, searchTerm) {
    // In a real app, this would update the DOM with actual results
    const resultsContainer = document.querySelector('.results-grid');
    
    // Simulate some results based on search term
    const simulatedResults = [
        {
            type: 'location',
            title: 'Computer Lab 6A12',
            location: 'Level 6, Zone A',
            description: 'Computer lab with 30 stations, high-speed internet, and printing facilities.',
            resultType: 'Lab'
        },
        {
            type: 'location',
            title: 'Library Study Room 4B02',
            location: 'Level 4, Zone B',
            description: 'Quiet study room with whiteboard, large table, and power outlets.',
            resultType: 'Study Room'
        },
        {
            type: 'person',
            title: 'Sarah Johnson',
            location: 'Online - Library',
            description: 'Computer Science Major • 15 mutual friends',
            resultType: 'Friend'
        },
        {
            type: 'person',
            title: 'Mike Rodriguez',
            location: 'Busy - In Class',
            description: 'Electrical Engineering • 8 mutual friends',
            resultType: 'Suggested'
        }
    ].filter(result => 
        result.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        result.description.toLowerCase().includes(searchTerm.toLowerCase())
    );
    
    // Clear previous results
    resultsContainer.innerHTML = '';
    
    // Add new results
    simulatedResults.forEach(result => {
        const resultCard = document.createElement('div');
        resultCard.className = 'result-card';
        
        // Set appropriate icon
        let iconClass = 'fas fa-map-marker-alt';
        if (result.type === 'person') iconClass = 'fas fa-user';
        
        resultCard.innerHTML = `
            <div class="result-image">
                <i class="${iconClass}"></i>
            </div>
            <div class="result-content">
                <h3 class="result-title">${result.title}</h3>
                <div class="result-location">
                    <i class="fas fa-map-marker-alt"></i> ${result.location}
                </div>
                <p class="result-description">${result.description}</p>
                <div class="result-meta">
                    <span class="result-type">${result.resultType}</span>
                    <div class="result-actions">
                        <button class="action-btn btn-primary">View Details</button>
                    </div>
                </div>
            </div>
        `;
        
        resultsContainer.appendChild(resultCard);
    });
    
    // Initialize the new result cards
    initResultCards();
}

function initResultCards() {
    const resultCards = document.querySelectorAll('.result-card');
    const actionButtons = document.querySelectorAll('.action-btn');
    
    // Card click animation
    resultCards.forEach(card => {
        card.addEventListener('click', function() {
            this.style.transform = 'translateY(-8px)';
            this.style.boxShadow = '0 10px 25px rgba(0,0,0,0.15)';
            
            setTimeout(() => {
                this.style.transform = 'translateY(-5px)';
                this.style.boxShadow = '0 5px 15px rgba(0,0,0,0.1)';
            }, 150);
        });
    });
    
    // Action button functionality
    actionButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.stopPropagation();
            const card = this.closest('.result-card');
            const title = card.querySelector('.result-title').textContent;
            
            if (this.textContent === 'View Details') {
                FindMe.showNotification(`Viewing details for ${title}`);
                // In a real app, this would navigate to the detail page
                
                if (card.querySelector('.result-type').textContent === 'Lab' || 
                    card.querySelector('.result-type').textContent === 'Study Room') {
                    window.location.href = 'room-detail.html';
                }
            } else if (this.textContent === 'Message') {
                FindMe.showNotification(`Opening chat with ${title}`);
            } else if (this.textContent === 'Add Friend') {
                FindMe.showNotification(`Friend request sent to ${title}`, 'success');
            }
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