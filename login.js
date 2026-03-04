// Login functionality

// Initialize users if not exists
function initializeUsers() {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    if (users.length === 0) {
        const defaultUsers = [
            { id: 1, companyId: 1, name: 'Shiny', email: 'shinydora753152@gmail.com', password: 'Shiny@08', role: 'Admin', status: 'Active' }
        ];
        localStorage.setItem('users', JSON.stringify(defaultUsers));
        console.log('✅ User initialized: shinydora753152@gmail.com');
    }
}

// Initialize on page load
initializeUsers();

document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const errorDiv = document.getElementById('loginError');
    
    // Clear previous error
    errorDiv.textContent = '';
    
    // Get all users from storage
    const allUsers = JSON.parse(localStorage.getItem('users') || '[]');
    
    console.log('🔍 Attempting login with:', email);
    console.log('📋 Available users:', allUsers.map(u => u.email));
    console.log('🔑 Password entered:', password.length + ' characters');
    
    // Find user by email and password
    const user = allUsers.find(u => u.email === email && u.password === password);
    
    if (user) {
        console.log('✅ Login successful for:', user.name);
        
        // Store user info
        const userData = { 
            id: user.id,
            name: user.name, 
            email: user.email, 
            role: user.role,
            companyId: user.companyId
        };
        localStorage.setItem('currentUser', JSON.stringify(userData));
        localStorage.setItem('authToken', 'demo-token-' + Date.now());
        
        // Set company context
        if (user.companyId) {
            localStorage.setItem('currentCompanyId', user.companyId);
        }
        
        // Redirect to dashboard
        window.location.href = 'index.html';
    } else {
        console.log('❌ Login failed - user not found or wrong password');
        console.log('Expected email:', allUsers[0]?.email);
        console.log('Expected password:', allUsers[0]?.password);
        errorDiv.textContent = 'Invalid email or password';
    }
});
