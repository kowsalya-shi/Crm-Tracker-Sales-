// Order Management System
checkAuth();

let orders = [];

// Load Orders
function loadOrders() {
    console.log('🔍 Loading orders...');
    const saved = localStorage.getItem('orders');
    console.log('📦 Raw localStorage data:', saved);
    
    if (saved) {
        orders = JSON.parse(saved);
        console.log('✅ Loaded orders from localStorage:', orders);
    } else {
        orders = [];
        console.log('⚠️ No orders in localStorage, starting with empty array');
    }
    
    console.log('📊 Total orders:', orders.length);
    displayOrders();
    updateStats();
}

function displayOrders() {
    const tbody = document.getElementById('ordersTableBody');
    
    if (!tbody) {
        console.error('❌ ordersTableBody element not found');
        return;
    }
    
    if (orders.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; padding: 40px; color: var(--text-secondary);">No orders found. Create an order from RFQ Management.</td></tr>';
        return;
    }
    
    tbody.innerHTML = orders.map(order => `
        <tr onclick="viewOrder(${order.id})" style="cursor: pointer;">
            <td><strong>${order.orderNumber}</strong></td>
            <td>${order.customer}</td>
            <td>${formatDate(order.orderDate)}</td>
            <td>${formatCurrency(order.totalAmount)}</td>
            <td><span class="status-badge status-${order.status.toLowerCase()}">${order.status}</span></td>
            <td><span class="status-badge status-${order.paymentStatus.toLowerCase()}">${order.paymentStatus}</span></td>
            <td>
                <button class="action-btn" onclick="event.stopPropagation(); viewOrder(${order.id})" title="View">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="action-btn" onclick="event.stopPropagation(); editOrder(${order.id})" title="Edit">
                    <i class="fas fa-edit"></i>
                </button>
                ${order.status === 'Pending' ? `
                    <button class="action-btn" onclick="event.stopPropagation(); processOrder(${order.id})" title="Process">
                        <i class="fas fa-cog"></i>
                    </button>
                ` : ''}
                ${order.status === 'Processing' ? `
                    <button class="action-btn" onclick="event.stopPropagation(); shipOrder(${order.id})" title="Ship">
                        <i class="fas fa-shipping-fast"></i>
                    </button>
                ` : ''}
                ${order.status === 'Shipped' ? `
                    <button class="action-btn" onclick="event.stopPropagation(); deliverOrder(${order.id})" title="Deliver">
                        <i class="fas fa-check-circle"></i>
                    </button>
                ` : ''}
            </td>
        </tr>
    `).join('');
}

function updateStats() {
    const totalOrders = orders.length;
    const pendingOrders = orders.filter(o => o.status === 'Pending' || o.status === 'Processing').length;
    const completedOrders = orders.filter(o => o.status === 'Delivered').length;
    const totalRevenue = orders.reduce((sum, o) => sum + (parseFloat(o.totalAmount) || 0), 0);
    
    document.getElementById('totalOrders').textContent = totalOrders;
    document.getElementById('pendingOrders').textContent = pendingOrders;
    document.getElementById('completedOrders').textContent = completedOrders;
    document.getElementById('totalRevenue').textContent = formatCurrency(totalRevenue);
}

function viewOrder(id) {
    const order = orders.find(o => o.id === id);
    if (!order) return;
    
    // Show order details in modal or navigate to detail page
    alert(`Order Details:\n\nOrder Number: ${order.orderNumber}\nCustomer: ${order.customer}\nAmount: ${formatCurrency(order.totalAmount)}\nStatus: ${order.status}\nPayment: ${order.paymentStatus}`);
}

function editOrder(id) {
    const order = orders.find(o => o.id === id);
    if (!order) return;
    
    // TODO: Implement edit functionality
    showNotification('Edit functionality coming soon', 'info');
}

function processOrder(id) {
    const order = orders.find(o => o.id === id);
    if (!order) return;
    
    if (confirm(`Process order ${order.orderNumber}?`)) {
        order.status = 'Processing';
        localStorage.setItem('orders', JSON.stringify(orders));
        showNotification(`Order ${order.orderNumber} is now being processed`, 'success');
        loadOrders();
    }
}

function shipOrder(id) {
    const order = orders.find(o => o.id === id);
    if (!order) return;
    
    if (confirm(`Mark order ${order.orderNumber} as shipped?`)) {
        order.status = 'Shipped';
        order.shippedDate = new Date().toISOString().split('T')[0];
        localStorage.setItem('orders', JSON.stringify(orders));
        showNotification(`Order ${order.orderNumber} has been shipped`, 'success');
        loadOrders();
    }
}

function deliverOrder(id) {
    const order = orders.find(o => o.id === id);
    if (!order) return;
    
    if (confirm(`Mark order ${order.orderNumber} as delivered?`)) {
        order.status = 'Delivered';
        order.deliveredDate = new Date().toISOString().split('T')[0];
        localStorage.setItem('orders', JSON.stringify(orders));
        showNotification(`Order ${order.orderNumber} has been delivered`, 'success');
        loadOrders();
    }
}

function filterOrders() {
    const search = document.getElementById('searchOrder').value.toLowerCase();
    const status = document.getElementById('statusFilter').value;
    const paymentStatus = document.getElementById('paymentFilter')?.value;
    
    let filtered = orders.filter(order => {
        const matchSearch = order.orderNumber.toLowerCase().includes(search) || 
                          order.customer.toLowerCase().includes(search);
        const matchStatus = !status || order.status === status;
        const matchPayment = !paymentStatus || order.paymentStatus === paymentStatus;
        
        return matchSearch && matchStatus && matchPayment;
    });
    
    // Temporarily replace orders array for display
    const originalOrders = orders;
    orders = filtered;
    displayOrders();
    orders = originalOrders;
}

function exportOrders() {
    if (typeof XLSX === 'undefined') {
        showNotification('Excel library not loaded', 'error');
        return;
    }
    
    const data = orders.map(o => ({
        'Order Number': o.orderNumber,
        'Customer': o.customer,
        'Order Date': o.orderDate,
        'Amount': o.totalAmount,
        'Status': o.status,
        'Payment Status': o.paymentStatus,
        'Payment Terms': o.paymentTerms || '',
        'RFQ Number': o.rfqNumber || '',
        'Items': o.items.length
    }));
    
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Orders');
    XLSX.writeFile(wb, `Orders_${new Date().toISOString().split('T')[0]}.xlsx`);
    
    showNotification('Orders exported successfully', 'success');
}

// Utility functions
function formatDate(dateStr) {
    if (!dateStr) return 'N/A';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function formatCurrency(amount) {
    if (!amount) return '$0';
    return '$' + parseFloat(amount).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

// Search functionality
document.getElementById('searchOrder')?.addEventListener('input', filterOrders);

// Initialize
console.log('🚀 Initializing orders page...');
loadOrders();
