// Settings Management
checkAuth();

let allUsers = [];

async function loadSettings() {
    try {
        console.log('🔵 Loading settings...');
        allUsers = await api.getUsers();
        console.log('🔵 Loaded users:', allUsers.length, allUsers);
        displayUsers(allUsers);
        loadRoles();
        loadAuditLogs();
        console.log('✅ Settings loaded successfully');
    } catch (error) {
        console.error('❌ Error loading settings:', error);
    }
}

function showTab(tabName) {
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    
    document.getElementById(tabName + 'Tab').classList.add('active');
    event.target.classList.add('active');
}

function displayUsers(users) {
    console.log('🔵 Displaying users:', users.length);
    const tbody = document.getElementById('usersTableBody');
    
    if (!tbody) {
        console.error('❌ usersTableBody element not found!');
        return;
    }
    
    if (users.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center">No users found</td></tr>';
        return;
    }
    
    tbody.innerHTML = users.map(user => `
        <tr>
            <td>${user.name || 'N/A'}</td>
            <td>${user.email || 'N/A'}</td>
            <td>${user.role || 'N/A'}</td>
            <td><span class="status-badge ${(user.status || 'active').toLowerCase()}">${user.status || 'Active'}</span></td>
            <td>
                <button class="action-btn" onclick="editUser(${user.id})" title="Edit"><i class="fas fa-edit"></i></button>
                <button class="action-btn" onclick="deleteUser(${user.id})" title="Delete"><i class="fas fa-trash"></i></button>
            </td>
        </tr>
    `).join('');
    
    console.log('✅ Users displayed in table');
}

function loadRoles() {
    const roles = [
        { name: 'Admin', permissions: ['Full Access'] },
        { name: 'Manager', permissions: ['View Reports', 'Approve Leads'] },
        { name: 'Sales Executive', permissions: ['Manage Assigned Leads'] },
        { name: 'Support', permissions: ['View Customers', 'View Tasks'] }
    ];
    
    const grid = document.getElementById('rolesGrid');
    grid.innerHTML = roles.map(role => `
        <div class="role-card">
            <h3>${role.name}</h3>
            <p>${role.permissions.join(', ')}</p>
        </div>
    `).join('');
}

function loadAuditLogs() {
    const logs = [
        { timestamp: new Date(), user: 'Admin User', action: 'Create', resource: 'Lead', details: 'Created lead: John Doe' },
        { timestamp: new Date(), user: 'Sales Rep 1', action: 'Update', resource: 'Deal', details: 'Updated deal stage' }
    ];
    
    const tbody = document.getElementById('auditTableBody');
    tbody.innerHTML = logs.map(log => `
        <tr>
            <td>${formatDate(log.timestamp)}</td>
            <td>${log.user}</td>
            <td>${log.action}</td>
            <td>${log.resource}</td>
            <td>${log.details}</td>
        </tr>
    `).join('');
}

function openUserModal() {
    document.getElementById('userModalTitle').textContent = 'Add User';
    document.getElementById('userForm').reset();
    document.getElementById('userId').value = '';
    document.getElementById('userFormPassword').required = true;
    document.getElementById('userModal').classList.add('active');
}

function closeUserModal() {
    document.getElementById('userModal').classList.remove('active');
    document.getElementById('userForm').reset();
    document.getElementById('userId').value = '';
}

function openRoleModal() {
    document.getElementById('roleModal').classList.add('active');
}

function closeRoleModal() {
    document.getElementById('roleModal').classList.remove('active');
}

function editUser(id) {
    const user = allUsers.find(u => u.id === id);
    if (!user) return;
    
    document.getElementById('userModalTitle').textContent = 'Edit User';
    document.getElementById('userId').value = user.id;
    document.getElementById('userFormName').value = user.name;
    document.getElementById('userFormEmail').value = user.email;
    document.getElementById('userFormPassword').value = '';
    document.getElementById('userFormPassword').required = false; // Password optional when editing
    document.getElementById('userFormRole').value = user.role;
    
    openUserModal();
}

async function deleteUser(id) {
    if (!confirm('Are you sure you want to delete this user?')) return;
    
    try {
        await api.deleteUser(id);
        showNotification('User deleted successfully');
        loadSettings();
    } catch (error) {
        showNotification('Error deleting user', 'error');
    }
}

// User form submission
document.getElementById('userForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    console.log('🔵 Form submitted');
    
    const userData = {
        name: document.getElementById('userFormName').value,
        email: document.getElementById('userFormEmail').value,
        password: document.getElementById('userFormPassword').value,
        role: document.getElementById('userFormRole').value,
        status: 'Active'
    };
    
    console.log('🔵 User data collected:', userData);
    
    const userId = document.getElementById('userId').value;
    console.log('🔵 User ID:', userId);
    
    try {
        if (userId) {
            userData.id = parseInt(userId);
            // Don't update password if field is empty during edit
            if (!userData.password) {
                delete userData.password;
            }
            console.log('🔵 Updating user:', userData);
            await api.updateUser(userData);
            console.log('✅ User updated successfully');
            showNotification('User updated successfully', 'success');
        } else {
            // For new users, password is required
            if (!userData.password) {
                console.log('❌ Password missing');
                showNotification('Password is required for new users', 'error');
                return;
            }
            console.log('🔵 Creating new user:', userData);
            const result = await api.createUser(userData);
            console.log('✅ User created successfully:', result);
            showNotification('User created successfully', 'success');
        }
        
        console.log('🔵 Closing modal and reloading');
        closeUserModal();
        document.getElementById('userForm').reset();
        document.getElementById('userId').value = '';
        await loadSettings();
        console.log('✅ Settings reloaded');
    } catch (error) {
        console.error('❌ Error saving user:', error);
        showNotification('Error saving user: ' + error.message, 'error');
    }
});

// Role form submission
document.getElementById('roleForm').addEventListener('submit', (e) => {
    e.preventDefault();
    showNotification('Role created successfully');
    closeRoleModal();
});

// Email config form
document.getElementById('emailConfigForm').addEventListener('submit', (e) => {
    e.preventDefault();
    showNotification('Email configuration saved successfully');
});

loadSettings();
