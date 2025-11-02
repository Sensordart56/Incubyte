// API Configuration
const API_BASE_URL = 'http://localhost:8000';
let authToken = localStorage.getItem('authToken');
let currentUser = null;

// Utility Functions
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

function formatPrice(price) {
    return `$${parseFloat(price).toFixed(2)}`;
}

function getCategoryIcon(category) {
    const icons = {
        'Chocolate': 'fas fa-cookie',
        'Gummy': 'fas fa-wine-glass',
        'Hard Candy': 'fas fa-circle',
        'Chewy': 'fas fa-square',
        'Jelly': 'fas fa-gem',
        'Marshmallow': 'fas fa-cloud'
    };
    return icons[category] || 'fas fa-candy-cane';
}

// Authentication Functions
async function login(username, password) {
    try {
        const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ username, password })
        });

        if (!response.ok) {
            throw new Error('Invalid credentials');
        }

        const data = await response.json();
        authToken = data.access_token;
        localStorage.setItem('authToken', authToken);
        
        // Get user info
        await getCurrentUser();
        
        showNotification('Login successful!', 'success');
        showDashboard();
        updateNavigation();
        
    } catch (error) {
        showNotification('Login failed: ' + error.message, 'error');
    }
}

async function register(email, username, password) {
    try {
        const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, username, password })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.detail || 'Registration failed');
        }

        showNotification('Registration successful! Please login.', 'success');
        showLoginForm();
        
    } catch (error) {
        showNotification('Registration failed: ' + error.message, 'error');
    }
}

async function getCurrentUser() {
    if (!authToken) return null;
    
    try {
        const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        if (response.ok) {
            currentUser = await response.json();
            return currentUser;
        }
    } catch (error) {
        console.error('Failed to get current user:', error);
    }
    
    return null;
}

function logout() {
    authToken = null;
    currentUser = null;
    localStorage.removeItem('authToken');
    showLogin();
    updateNavigation();
    showNotification('Logged out successfully', 'success');
}

// Sweet Management Functions
async function loadSweets() {
    if (!authToken) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/api/sweets/`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });

        if (!response.ok) {
            throw new Error('Failed to load sweets');
        }

        const sweets = await response.json();
        displaySweets(sweets);
        
    } catch (error) {
        showNotification('Failed to load sweets: ' + error.message, 'error');
    }
}

async function searchSweets() {
    if (!authToken) return;
    
    const searchTerm = document.getElementById('searchInput').value;
    const category = document.getElementById('categoryFilter').value;
    const minPrice = document.getElementById('minPrice').value;
    const maxPrice = document.getElementById('maxPrice').value;
    
    let url = `${API_BASE_URL}/api/sweets/search?`;
    if (searchTerm) url += `name=${encodeURIComponent(searchTerm)}&`;
    if (category) url += `category=${encodeURIComponent(category)}&`;
    if (minPrice) url += `min_price=${minPrice}&`;
    if (maxPrice) url += `max_price=${maxPrice}&`;
    
    try {
        const response = await fetch(url, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });

        if (!response.ok) {
            throw new Error('Search failed');
        }

        const sweets = await response.json();
        displaySweets(sweets);
        
    } catch (error) {
        showNotification('Search failed: ' + error.message, 'error');
    }
}

function displaySweets(sweets) {
    const grid = document.getElementById('sweetsGrid');
    grid.innerHTML = '';
    
    if (sweets.length === 0) {
        grid.innerHTML = '<div class="loading">No sweets found</div>';
        return;
    }
    
    sweets.forEach(sweet => {
        const card = createSweetCard(sweet);
        grid.appendChild(card);
    });
}

function createSweetCard(sweet) {
    const card = document.createElement('div');
    card.className = 'sweet-card';
    
    const isLowStock = sweet.quantity <= 10;
    const quantityClass = isLowStock ? 'quantity-badge low' : 'quantity-badge';
    
    card.innerHTML = `
        <div class="sweet-card-header">
            <i class="${getCategoryIcon(sweet.category)}"></i>
        </div>
        <div class="sweet-card-body">
            <h3 class="sweet-name">${sweet.name}</h3>
            <span class="sweet-category">${sweet.category}</span>
            <p class="sweet-description">${sweet.description || 'No description available'}</p>
            <div class="sweet-price">${formatPrice(sweet.price)}</div>
            <div class="sweet-actions">
                <span class="${quantityClass}">${sweet.quantity} in stock</span>
                <button class="btn btn-primary" onclick="purchaseSweet(${sweet.id})" ${sweet.quantity === 0 ? 'disabled' : ''}>
                    <i class="fas fa-shopping-cart"></i> Purchase
                </button>
            </div>
        </div>
    `;
    
    return card;
}

async function purchaseSweet(sweetId) {
    if (!authToken) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/api/sweets/${sweetId}/purchase`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });

        if (!response.ok) {
            throw new Error('Purchase failed');
        }

        const result = await response.json();
        showNotification(result.message, 'success');
        loadSweets();
        
    } catch (error) {
        showNotification('Purchase failed: ' + error.message, 'error');
    }
}

// Admin Functions
async function loadInventory() {
    if (!authToken || !currentUser?.is_admin) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/api/sweets/`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });

        if (!response.ok) {
            throw new Error('Failed to load inventory');
        }

        const sweets = await response.json();
        displayInventory(sweets);
        
    } catch (error) {
        showNotification('Failed to load inventory: ' + error.message, 'error');
    }
}

function displayInventory(sweets) {
    const tbody = document.getElementById('inventoryTableBody');
    tbody.innerHTML = '';
    
    sweets.forEach(sweet => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${sweet.name}</td>
            <td>${sweet.category}</td>
            <td>${formatPrice(sweet.price)}</td>
            <td>${sweet.quantity}</td>
            <td>
                <button class="btn btn-secondary" onclick="editSweet(${sweet.id})">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-primary" onclick="showRestockModal(${sweet.id})">
                    <i class="fas fa-plus"></i> Restock
                </button>
                <button class="btn btn-danger" onclick="deleteSweet(${sweet.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

async function addSweet(sweetData) {
    if (!authToken || !currentUser?.is_admin) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/api/sweets/`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(sweetData)
        });

        if (!response.ok) {
            throw new Error('Failed to add sweet');
        }

        showNotification('Sweet added successfully!', 'success');
        closeAddSweetModal();
        loadInventory();
        loadSweets();
        
    } catch (error) {
        showNotification('Failed to add sweet: ' + error.message, 'error');
    }
}

async function updateSweet(sweetId, sweetData) {
    if (!authToken || !currentUser?.is_admin) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/api/sweets/${sweetId}`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(sweetData)
        });

        if (!response.ok) {
            throw new Error('Failed to update sweet');
        }

        showNotification('Sweet updated successfully!', 'success');
        closeEditSweetModal();
        loadInventory();
        loadSweets();
        
    } catch (error) {
        showNotification('Failed to update sweet: ' + error.message, 'error');
    }
}

async function deleteSweet(sweetId) {
    if (!authToken || !currentUser?.is_admin) return;
    
    if (!confirm('Are you sure you want to delete this sweet?')) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/api/sweets/${sweetId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });

        if (!response.ok) {
            throw new Error('Failed to delete sweet');
        }

        showNotification('Sweet deleted successfully!', 'success');
        loadInventory();
        loadSweets();
        
    } catch (error) {
        showNotification('Failed to delete sweet: ' + error.message, 'error');
    }
}

async function restockSweet(sweetId, quantity) {
    if (!authToken || !currentUser?.is_admin) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/api/sweets/${sweetId}/restock`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ quantity })
        });

        if (!response.ok) {
            throw new Error('Restock failed');
        }

        showNotification('Sweet restocked successfully!', 'success');
        closeRestockModal();
        loadInventory();
        loadSweets();
        
    } catch (error) {
        showNotification('Restock failed: ' + error.message, 'error');
    }
}

// UI Navigation Functions
function showLogin() {
    document.getElementById('loginSection').style.display = 'block';
    document.getElementById('dashboardSection').style.display = 'none';
    document.getElementById('inventorySection').style.display = 'none';
}

function showDashboard() {
    if (!authToken) {
        showLogin();
        return;
    }
    
    document.getElementById('loginSection').style.display = 'none';
    document.getElementById('dashboardSection').style.display = 'block';
    document.getElementById('inventorySection').style.display = 'none';
    
    loadSweets();
}

function showInventory() {
    if (!authToken || !currentUser?.is_admin) {
        showNotification('Access denied. Admin privileges required.', 'error');
        return;
    }
    
    document.getElementById('loginSection').style.display = 'none';
    document.getElementById('dashboardSection').style.display = 'none';
    document.getElementById('inventorySection').style.display = 'block';
    
    loadInventory();
}

function showLoginForm() {
    document.getElementById('loginForm').style.display = 'block';
    document.getElementById('registerForm').style.display = 'none';
    
    // Update active tab
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelector('.tab-btn').classList.add('active');
}

function showRegisterForm() {
    document.getElementById('loginForm').style.display = 'none';
    document.getElementById('registerForm').style.display = 'block';
    
    // Update active tab
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.tab-btn')[1].classList.add('active');
}

function updateNavigation() {
    const loginLink = document.getElementById('loginLink');
    const logoutLink = document.getElementById('logoutLink');
    const inventoryLink = document.getElementById('inventoryLink');
    
    if (authToken) {
        loginLink.style.display = 'none';
        logoutLink.style.display = 'flex';
        
        if (currentUser?.is_admin) {
            inventoryLink.style.display = 'flex';
        } else {
            inventoryLink.style.display = 'none';
        }
    } else {
        loginLink.style.display = 'flex';
        logoutLink.style.display = 'none';
        inventoryLink.style.display = 'none';
    }
}

// Modal Functions
function showAddSweetModal() {
    document.getElementById('addSweetModal').style.display = 'block';
}

function closeAddSweetModal() {
    document.getElementById('addSweetModal').style.display = 'none';
    document.getElementById('addSweetForm').reset();
}

function showEditSweetModal(sweet) {
    document.getElementById('editSweetId').value = sweet.id;
    document.getElementById('editSweetName').value = sweet.name;
    document.getElementById('editSweetCategory').value = sweet.category;
    document.getElementById('editSweetPrice').value = sweet.price;
    document.getElementById('editSweetQuantity').value = sweet.quantity;
    document.getElementById('editSweetDescription').value = sweet.description || '';
    
    document.getElementById('editSweetModal').style.display = 'block';
}

function closeEditSweetModal() {
    document.getElementById('editSweetModal').style.display = 'none';
    document.getElementById('editSweetForm').reset();
}

function showRestockModal(sweetId) {
    document.getElementById('restockSweetId').value = sweetId;
    document.getElementById('restockModal').style.display = 'block';
}

function closeRestockModal() {
    document.getElementById('restockModal').style.display = 'none';
    document.getElementById('restockForm').reset();
}

function editSweet(sweetId) {
    // Find the sweet data and show edit modal
    fetch(`${API_BASE_URL}/api/sweets/${sweetId}`, {
        headers: {
            'Authorization': `Bearer ${authToken}`
        }
    })
    .then(response => response.json())
    .then(sweet => showEditSweetModal(sweet))
    .catch(error => showNotification('Failed to load sweet details', 'error'));
}

// Filter Functions
function filterByCategory() {
    searchSweets();
}

function filterByPrice() {
    searchSweets();
}

// Event Listeners
document.addEventListener('DOMContentLoaded', function() {
    // Check if user is already logged in
    if (authToken) {
        getCurrentUser().then(() => {
            updateNavigation();
            showDashboard();
        });
    } else {
        showLogin();
    }
    
    // Login form submission
    document.getElementById('loginForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const username = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        login(username, password);
    });
    
    // Registration form submission
    document.getElementById('registerForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const email = document.getElementById('regEmail').value;
        const username = document.getElementById('regUsername').value;
        const password = document.getElementById('regPassword').value;
        register(email, username, password);
    });
    
    // Add sweet form submission
    document.getElementById('addSweetForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const sweetData = {
            name: document.getElementById('sweetName').value,
            category: document.getElementById('sweetCategory').value,
            price: parseFloat(document.getElementById('sweetPrice').value),
            quantity: parseInt(document.getElementById('sweetQuantity').value),
            description: document.getElementById('sweetDescription').value
        };
        addSweet(sweetData);
    });
    
    // Edit sweet form submission
    document.getElementById('editSweetForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const sweetId = document.getElementById('editSweetId').value;
        const sweetData = {
            name: document.getElementById('editSweetName').value,
            category: document.getElementById('editSweetCategory').value,
            price: parseFloat(document.getElementById('editSweetPrice').value),
            quantity: parseInt(document.getElementById('editSweetQuantity').value),
            description: document.getElementById('editSweetDescription').value
        };
        updateSweet(sweetId, sweetData);
    });
    
    // Restock form submission
    document.getElementById('restockForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const sweetId = document.getElementById('restockSweetId').value;
        const quantity = parseInt(document.getElementById('restockQuantity').value);
        restockSweet(sweetId, quantity);
    });
    
    // Close modals when clicking outside
    window.addEventListener('click', function(e) {
        if (e.target.classList.contains('modal')) {
            e.target.style.display = 'none';
        }
    });
});

// Make functions globally available
window.showDashboard = showDashboard;
window.showInventory = showInventory;
window.showLogin = showLogin;
window.logout = logout;
window.showLoginForm = showLoginForm;
window.showRegisterForm = showRegisterForm;
window.searchSweets = searchSweets;
window.filterByCategory = filterByCategory;
window.filterByPrice = filterByPrice;
window.purchaseSweet = purchaseSweet;
window.showAddSweetModal = showAddSweetModal;
window.closeAddSweetModal = closeAddSweetModal;
window.closeEditSweetModal = closeEditSweetModal;
window.closeRestockModal = closeRestockModal;
window.editSweet = editSweet;
window.deleteSweet = deleteSweet;
window.showRestockModal = showRestockModal;