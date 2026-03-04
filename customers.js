// Customers Management
checkAuth();

let allCustomers = [];

async function loadCustomers() {
    try {
        allCustomers = await api.getCustomers();
        displayCustomers(allCustomers);
    } catch (error) {
        console.error('Error loading customers:', error);
    }
}

function displayCustomers(customers) {
    const grid = document.getElementById('customersGrid');
    
    if (customers.length === 0) {
        grid.innerHTML = '<div style="text-align:center; padding:40px; color:#94a3b8;"><i class="fas fa-users" style="font-size:48px; margin-bottom:20px;"></i><p>No customers found.</p><p>Convert leads to create customers or add manually.</p></div>';
        return;
    }
    
    grid.innerHTML = customers.map(customer => `
        <div class="customer-card" onclick="viewCustomer(${customer.id})">
            <div class="customer-header">
                <div class="customer-avatar">${customer.name.charAt(0)}</div>
                <div>
                    <div class="customer-name">${customer.name}</div>
                    <div class="customer-email">${customer.email}</div>
                </div>
            </div>
            <div style="margin-top: 15px;">
                <p style="margin: 5px 0;"><i class="fas fa-phone" style="width: 20px;"></i> ${customer.phone || 'N/A'}</p>
                <p style="margin: 5px 0;"><i class="fas fa-building" style="width: 20px;"></i> ${customer.company || 'N/A'}</p>
                <p style="margin: 5px 0;"><i class="fas fa-industry" style="width: 20px;"></i> ${customer.industry || 'N/A'}</p>
                <p style="margin: 5px 0;"><i class="fas fa-dollar-sign" style="width: 20px;"></i> ${formatCurrency(customer.totalRevenue || 0)}</p>
            </div>
            <div style="margin-top: 15px; padding-top: 15px; border-top: 1px solid var(--border); font-size: 12px; color: var(--text-secondary);">
                <span><i class="fas fa-calendar"></i> Since ${customer.customerSince || 'N/A'}</span>
            </div>
        </div>
    `).join('');
}

function openCustomerModal() {
    document.getElementById('modalTitle').textContent = 'Add New Customer';
    document.getElementById('customerForm').reset();
    document.getElementById('customerId').value = '';
    document.getElementById('purchaseHistory').innerHTML = '<p class="small">No purchase history yet</p>';
    document.getElementById('documentsList').innerHTML = '<p class="small">No documents uploaded</p>';
    document.getElementById('customerModal').classList.add('active');
}

function closeCustomerModal() {
    document.getElementById('customerModal').classList.remove('active');
}

function viewCustomer(id) {
    const customer = allCustomers.find(c => c.id === id);
    if (!customer) return;
    
    document.getElementById('modalTitle').textContent = 'Customer Profile';
    document.getElementById('customerId').value = customer.id;
    document.getElementById('customerName').value = customer.name;
    document.getElementById('customerEmail').value = customer.email;
    document.getElementById('customerPhone').value = customer.phone || '';
    document.getElementById('customerCompany').value = customer.company || '';
    document.getElementById('customerAddress').value = customer.address || '';
    document.getElementById('customerNotes').value = customer.notes || '';
    
    loadPurchaseHistory(customer);
    loadDocuments(customer.id);
    
    openCustomerModal();
}

function loadPurchaseHistory(customer) {
    const container = document.getElementById('purchaseHistory');
    
    if (!customer.totalPurchases || customer.totalPurchases === 0) {
        container.innerHTML = '<p class="small" style="color: var(--text-secondary);">No purchase history yet</p>';
        return;
    }
    
    // Demo purchase data based on customer
    const purchases = [];
    for (let i = 0; i < Math.min(customer.totalPurchases, 5); i++) {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        purchases.push({
            product: ['Product A', 'Service B', 'Solution C', 'Package D'][i % 4],
            amount: Math.floor(Math.random() * 5000) + 1000,
            date: date.toISOString().split('T')[0]
        });
    }
    
    container.innerHTML = purchases.map(p => `
        <div class="purchase-item">
            <strong>${p.product}</strong> - ${formatCurrency(p.amount)}<br>
            <small><i class="fas fa-calendar"></i> ${formatDate(p.date)}</small>
        </div>
    `).join('');
    
    if (customer.totalPurchases > 5) {
        container.innerHTML += `<p class="small" style="margin-top: 10px; color: var(--text-secondary);">+ ${customer.totalPurchases - 5} more purchases</p>`;
    }
}

function loadDocuments(customerId) {
    const container = document.getElementById('documentsList');
    container.innerHTML = '<p class="small">No documents uploaded</p>';
}

async function saveCustomer() {
    const customerId = document.getElementById('customerId').value;
    const customerData = {
        id: customerId || Date.now(),
        name: document.getElementById('customerName').value,
        email: document.getElementById('customerEmail').value,
        phone: document.getElementById('customerPhone').value,
        company: document.getElementById('customerCompany').value,
        address: document.getElementById('customerAddress').value,
        notes: document.getElementById('customerNotes').value,
        status: 'Active',
        customerSince: customerId ? undefined : new Date().toISOString().split('T')[0],
        totalPurchases: customerId ? undefined : 0,
        totalRevenue: customerId ? undefined : 0,
        created: customerId ? undefined : new Date().toISOString()
    };
    
    try {
        if (customerId) {
            await api.updateCustomer(customerData);
            alert('Customer updated successfully!');
        } else {
            await api.createCustomer(customerData);
            alert('Customer added successfully!');
        }
        closeCustomerModal();
        loadCustomers();
    } catch (error) {
        alert('Error saving customer: ' + error.message);
    }
}

// Search
document.getElementById('searchCustomer').addEventListener('input', (e) => {
    const search = e.target.value.toLowerCase();
    const filtered = allCustomers.filter(c => 
        c.name.toLowerCase().includes(search) || 
        c.email.toLowerCase().includes(search) ||
        (c.company && c.company.toLowerCase().includes(search))
    );
    displayCustomers(filtered);
});

loadCustomers();
