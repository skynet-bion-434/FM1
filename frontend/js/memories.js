// Memories JavaScript for FindMe Application

document.addEventListener('DOMContentLoaded', function() {
    console.log('Memories page loaded successfully');
    
    // Initialize memories page
    initMemoriesPage();
});

function initMemoriesPage() {
    // Initialize upload functionality
    initUploadFunctionality();
    
    // Initialize filters
    initFilters();
    
    // Load memories data
    loadMemoriesData();
    
    // Initialize memory cards
    initMemoryCards();
}

function initUploadFunctionality() {
    const uploadArea = document.getElementById('uploadArea');
    const uploadBtn = document.querySelector('.upload-btn');
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/jpeg,image/png';
    fileInput.style.display = 'none';
    document.body.appendChild(fileInput);

    // Click to upload
    uploadArea.addEventListener('click', () => fileInput.click());
    uploadBtn.addEventListener('click', () => fileInput.click());

    // Drag and drop functionality
    uploadArea.addEventListener('dragover', function(e) {
        e.preventDefault();
        this.style.borderColor = '#4a6cf7';
        this.style.backgroundColor = '#f8f9ff';
    });

    uploadArea.addEventListener('dragleave', function() {
        this.style.borderColor = '#ddd';
        this.style.backgroundColor = '';
    });

    uploadArea.addEventListener('drop', function(e) {
        e.preventDefault();
        this.style.borderColor = '#ddd';
        this.style.backgroundColor = '';
        
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            handleFileUpload(files[0]);
        }
    });

    // File input change
    fileInput.addEventListener('change', function() {
        if (this.files.length > 0) {
            handleFileUpload(this.files[0]);
        }
    });
}

function handleFileUpload(file) {
    // Validate file
    if (file.size > 5 * 1024 * 1024) { // 5MB limit
        FindMe.showNotification('File size must be less than 5MB', 'error');
        return;
    }

    if (!file.type.match('image/jpeg') && !file.type.match('image/png')) {
        FindMe.showNotification('Only JPG and PNG files are allowed', 'error');
        return;
    }

    // Show upload progress
    FindMe.showNotification('Uploading photo...', 'info');

    // Simulate upload process
    simulateApiCall({ success: true }, 2000)
        .then(() => {
            FindMe.showNotification('Photo uploaded successfully!', 'success');
            // Refresh memories list
            loadMemoriesData();
        })
        .catch(error => {
            console.error('Upload error:', error);
            FindMe.showNotification('Upload failed', 'error');
        });
}

function initFilters() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Remove active class from all buttons
            filterButtons.forEach(btn => btn.classList.remove('active'));
            
            // Add active class to clicked button
            this.classList.add('active');
            
            // Get the selected filter
            const filter = this.textContent;
            
            // Apply filter
            applyMemoryFilter(filter);
        });
    });
}

function applyMemoryFilter(filter) {
    const memoryCards = document.querySelectorAll('.memory-card');
    FindMe.showNotification(`Filtering by: ${filter}`);
    
    // Simulate filtering (in real app, this would be server-side)
    memoryCards.forEach(card => {
        card.style.display = 'block'; // Reset display
        
        if (filter === 'My Uploads') {
            const author = card.querySelector('.author-avatar').textContent;
            if (author !== 'JD') { // Assuming current user is JD
                card.style.display = 'none';
            }
        }
        // Add other filter logic as needed
    });
}

async function loadMemoriesData() {
    try {
        // Simulate API call to get memories
        const memories = await simulateApiCall([
            {
                id: 1,
                location: 'Computer Lab 6A12',
                description: 'Perfect study spot with great natural lighting and plenty of power outlets!',
                author: { name: 'John Doe', avatar: 'JD' },
                likes: 24,
                comments: 8
            },
            {
                id: 2,
                location: 'Library Study Room 4B02',
                description: 'Quiet group study room with whiteboard and large table. Great for team projects!',
                author: { name: 'Sarah Johnson', avatar: 'SJ' },
                likes: 42,
                comments: 12
            },
            {
                id: 3,
                location: 'Cafe Lounge Level 3',
                description: 'Best coffee on campus! Comfortable seating and fast WiFi. Perfect for breaks between classes.',
                author: { name: 'Mike Rodriguez', avatar: 'MR' },
                likes: 67,
                comments: 15
            },
            {
                id: 4,
                location: 'Open Study Area 2C15',
                description: '24/7 access study area with comfortable chairs and plenty of natural light during the day.',
                author: { name: 'Emily Parker', avatar: 'EP' },
                likes: 31,
                comments: 6
            }
        ], 800);
        
        // In a real app, you would update the DOM with the fetched data
        console.log('Memories data loaded:', memories);
        
    } catch (error) {
        console.error('Error loading memories data:', error);
        FindMe.showNotification('Failed to load memories', 'error');
    }
}

function initMemoryCards() {
    // Add click animation to memory cards
    const memoryCards = document.querySelectorAll('.memory-card');
    
    memoryCards.forEach(card => {
        card.addEventListener('click', function() {
            this.style.transform = 'translateY(-8px)';
            this.style.boxShadow = '0 10px 25px rgba(0,0,0,0.15)';
            
            setTimeout(() => {
                this.style.transform = 'translateY(-5px)';
                this.style.boxShadow = '0 5px 15px rgba(0,0,0,0.1)';
            }, 150);
        });
        
        // Like functionality
        const likeButton = card.querySelector('.fa-heart').closest('.stat');
        if (likeButton) {
            likeButton.addEventListener('click', function(e) {
                e.stopPropagation();
                const likesCount = this.querySelector('span');
                const currentLikes = parseInt(likesCount.textContent);
                likesCount.textContent = currentLikes + 1;
                this.style.color = '#dc3545';
                
                // Simulate API call to like the memory
                simulateApiCall({ success: true }, 300);
            });
        }
    });
    
    // Load more functionality
    const loadBtn = document.querySelector('.load-btn');
    if (loadBtn) {
        loadBtn.addEventListener('click', function() {
            FindMe.showNotification('Loading more memories...', 'info');
            simulateApiCall([], 1500)
                .then(() => {
                    FindMe.showNotification('More memories loaded', 'success');
                })
                .catch(error => {
                    console.error('Error loading more memories:', error);
                    FindMe.showNotification('Failed to load more memories', 'error');
                });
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