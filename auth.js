// Authentication and Authorization Module

// Check if user is logged in
function checkAuth() {
    const user = localStorage.getItem('currentUser');
    if (!user && !window.location.pathname.includes('login.html')) {
        window.location.href = 'login.html';
        return null;
    }
    
    // Set company context if user exists
    if (user) {
        const userData = JSON.parse(user);
        if (userData.companyId && !localStorage.getItem('currentCompanyId')) {
            localStorage.setItem('currentCompanyId', userData.companyId);
        }
    }
    
    return user ? JSON.parse(user) : null;
}

// Logout function
function logout() {
    localStorage.removeItem('currentUser');
    localStorage.removeItem('authToken');
    localStorage.removeItem('currentCompanyId');
    window.location.href = 'login.html';
}

// Check permissions
function hasPermission(permission) {
    const user = checkAuth();
    if (!user) return false;
    
    const rolePermissions = {
        'Super Admin': ['all'],
        'Admin': ['create_lead', 'edit_lead', 'delete_lead', 'view_reports', 'export_data', 'manage_users'],
        'Manager': ['create_lead', 'edit_lead', 'view_reports', 'export_data'],
        'Sales Executive': ['create_lead', 'edit_lead'],
        'Support': ['view_reports']
    };
    
    if (user.role === 'Super Admin') return true;
    return rolePermissions[user.role]?.includes(permission) || false;
}

// Toggle sidebar on mobile
function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    sidebar.classList.toggle('active');
}

// Get current company info
async function loadCompanyInfo() {
    try {
        const company = await api.getCurrentCompany();
        const companyNameElements = document.querySelectorAll('.company-name-display');
        companyNameElements.forEach(el => el.textContent = company.name);
    } catch (error) {
        console.error('Error loading company info:', error);
    }
}

// Initialize user info on page load
document.addEventListener('DOMContentLoaded', () => {
    const user = checkAuth();
    if (user) {
        const userNameElements = document.querySelectorAll('#userName');
        const userRoleElements = document.querySelectorAll('#userRole');
        
        userNameElements.forEach(el => el.textContent = user.name);
        userRoleElements.forEach(el => el.textContent = user.role);
        
        // Load company info
        if (typeof api !== 'undefined') {
            loadCompanyInfo();
        }
    }
});
