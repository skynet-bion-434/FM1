// Friends JavaScript for FindMe Application

document.addEventListener('DOMContentLoaded', function() {
    console.log('Friends page loaded successfully');
    
    // Initialize friends page
    initFriendsPage();
});

function initFriendsPage() {
    // Initialize tab functionality
    initTabs();
    
    // Initialize search functionality
    initSearch();
    
    // Load friends data
    loadFriendsData();
    
    // Initialize friend actions
    initFriendActions();
}

function initTabs() {
    const tabs = document.querySelectorAll('.tab');
    const containers = document.querySelectorAll('.friends-container');
    
    tabs.forEach(tab => {
        tab.addEventListener('click', function() {
            const tabId = this.getAttribute('data-tab');
            
            // Remove active class from all tabs
            tabs.forEach(t => t.classList.remove('active'));
            
            // Add active class to clicked tab
            this.classList.add('active');
            
            // Hide all containers
            containers.forEach(c => c.style.display = 'none');
            
            // Show selected container
            document.getElementById(tabId).style.display = 'block';
            
            // Load data for the selected tab if needed
            if (tabId === 'requests') {
                loadFriendRequests();
            } else if (tabId === 'suggestions') {
                loadFriendSuggestions();
            }
        });
    });
}

function initSearch() {
    const searchBtn = document.querySelector('.search-btn');
    const searchInput = document.querySelector('.search-input');
    
    searchBtn.addEventListener('click', function() {
        performSearch(searchInput.value);
    });
    
    searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            performSearch(this.value);
        }
    });
}

function performSearch(searchTerm) {
    if (searchTerm.trim()) {
        FindMe.showNotification(`Searching for: ${searchTerm}`);
        
        // In a real app, this would call an API
        simulateApiCall({ results: [] }, 1000)
            .then(() => {
                // Process and display search results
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

async function loadFriendsData() {
    try {
        // Simulate API call to get friends list
        const friends = await simulateApiCall([
            {
                id: 1,
                name: 'Sarah Johnson',
                avatar: 'SJ',
                status: 'online',
                location: 'Library Study Room 4B02'
            },
            {
                id: 2,
                name: 'Mike Rodriguez',
                avatar: 'MR',
                status: 'busy',
                location: 'Computer Lab 5A08'
            },
            {
                id: 3,
                name: 'Emily Parker',
                avatar: 'EP',
                status: 'offline',
                location: 'Cafe Lounge'
            },
            {
                id: 4,
                name: 'David Wilson',
                avatar: 'DW',
                status: 'online',
                location: 'Open Study Area 2C15'
            }
        ], 800);
        
        // In a real app, you would update the DOM with the fetched data
        console.log('Friends data loaded:', friends);
        
    } catch (error) {
        console.error('Error loading friends data:', error);
        FindMe.showNotification('Failed to load friends list', 'error');
    }
}

async function loadFriendRequests() {
    try {
        // Simulate API call to get friend requests
        const requests = await simulateApiCall([
            {
                id: 5,
                name: 'Lisa Thompson',
                avatar: 'LT',
                mutualFriends: 5
            },
            {
                id: 6,
                name: 'Alex Kim',
                avatar: 'AK',
                mutualFriends: 3
            }
        ], 800);
        
        // In a real app, you would update the DOM with the fetched data
        console.log('Friend requests loaded:', requests);
        
    } catch (error) {
        console.error('Error loading friend requests:', error);
        FindMe.showNotification('Failed to load friend requests', 'error');
    }
}

async function loadFriendSuggestions() {
    try {
        // Simulate API call to get friend suggestions
        const suggestions = await simulateApiCall([
            {
                id: 7,
                name: 'Jessica Miller',
                avatar: 'JM',
                mutualFriends: 8
            },
            {
                id: 8,
                name: 'Chris Brown',
                avatar: 'CB',
                mutualFriends: 6
            },
            {
                id: 9,
                name: 'Rachel Green',
                avatar: 'RG',
                mutualFriends: 4
            }
        ], 800);
        
        // In a real app, you would update the DOM with the fetched data
        console.log('Friend suggestions loaded:', suggestions);
        
    } catch (error) {
        console.error('Error loading friend suggestions:', error);
        FindMe.showNotification('Failed to load friend suggestions', 'error');
    }
}

function initFriendActions() {
    // Message button functionality
    const messageButtons = document.querySelectorAll('.action-btn.btn-primary');
    messageButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const friendName = this.closest('.friend-card').querySelector('.friend-name').textContent;
            FindMe.showNotification(`Messaging ${friendName}`);
            // In a real app, this would open a chat interface
        });
    });
    
    // Add friend functionality
    const addFriendButtons = document.querySelectorAll('.suggestion-btn');
    addFriendButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const friendName = this.closest('.suggestion-card').querySelector('.suggestion-name').textContent;
            FindMe.showNotification(`Friend request sent to ${friendName}`, 'success');
            
            // Simulate API call to send friend request
            simulateApiCall({ success: true }, 1000);
        });
    });
    
    // Friend request actions
    const requestActions = document.querySelectorAll('.request-actions .action-btn');
    requestActions.forEach(btn => {
        btn.addEventListener('click', function() {
            const requestCard = this.closest('.request-card');
            const userName = requestCard.querySelector('.request-name').textContent;
            const isAccept = this.classList.contains('btn-primary');
            
            if (isAccept) {
                FindMe.showNotification(`Accepted friend request from ${userName}`, 'success');
            } else {
                FindMe.showNotification(`Declined friend request from ${userName}`, 'info');
            }
            
            // Remove the request card from UI
            requestCard.style.opacity = '0';
            setTimeout(() => {
                requestCard.remove();
            }, 300);
            
            // Simulate API call to respond to friend request
            simulateApiCall({ success: true }, 1000);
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