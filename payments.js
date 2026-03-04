// Payment Management System
checkAuth();

let allPayments = [];
let filteredPayments = [];

// Load all payment data
async function loadPayments() {
    try {
        // Load orders (which contain payment information)
        const orders = JSON.parse(localStorage.getItem('orders') || '[]');
        const rfqs = JSON.parse(localStorage.getItem('rfqs') || '[]');
        
        // Transform orders into payment records
        allPayments = orders.map(order => {
            const rfq = rfqs.find(r => r.id === order.rfqId);
            const dueDate = calculateDueDate(order);
            const isOverdue = new Date(dueDate) < new Date() && order.paymentStatus !== 'Paid';
            
            return {
                id: order.id,
                orderNumber: order.orderNumber,
                rfqNumber: order.rfqNumber || 'N/A',
                quotationNumber: order.quotationNumber || 'N/A',
                customer: order.customer,
                customerId: order.customerId,
                orderDate: order.orderDate,
                totalAmount: order.totalAmount,
                paidAmount: order.paidAmount || 0,
                remainingAmount: order.totalAmount - (order.paidAmount || 0),
                paymentTerms: order.paymentTerms || 'Standard',
                paymentStatus: isOverdue && order.paymentStatus !== 'Paid' ? 'Overdue' : order.paymentStatus || 'Pending',
                dueDate: dueDate,
                paymentHistory: order.paymentHistory || [],
                rfqDetails: rfq,
                created: order.created
            };
        });
        
        filteredPayments = [...allPayments];
        renderPayments();
        updateStatistics();
        loadCustomerFilter();
    } catch (error) {
        console.error('Error loading payments:', error);
        showError('Failed to load payment data');
    }
}

function calculateDueDate(order) {
    const orderDate = new Date(order.orderDate);
    const terms = order.paymentTerms || 'Standard';
    
    switch(terms) {
        case 'Advance':
            return order.orderDate;
        case 'Net-30':
            orderDate.setDate(orderDate.getDate() + 30);
            break;
        case 'Net-60':
            orderDate.setDate(orderDate.getDate() + 60);
            break;
        case 'Quarterly':
            orderDate.setMonth(orderDate.getMonth() + 3);
            break;
        case 'Half-Yearly':
            orderDate.setMonth(orderDate.getMonth() + 6);
            break;
        case 'Annual':
            orderDate.setFullYear(orderDate.getFullYear() + 1);
            break;
        default:
            orderDate.setDate(orderDate.getDate() + 30);
    }
    
    return orderDate.toISOString().split('T')[0];
}

function renderPayments() {
    const tbody = document.getElementById('paymentTableBody');
    
    if (filteredPayments.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="8" style="text-align: center; padding: 40px; color: var(--text-secondary);">
                    <i class="fas fa-inbox" style="font-size: 48px; margin-bottom: 10px; display: block;"></i>
                    No payments found
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = filteredPayments.map(payment => `
        <tr onclick="viewPaymentDetails(${payment.id})" style="cursor: pointer;">
            <td>
                <strong>${payment.orderNumber}</strong><br>
                <small style="color: var(--text-secondary);">${formatDate(payment.orderDate)}</small>
            </td>
            <td>${payment.customer}</td>
            <td>
                <small style="color: var(--text-secondary);">
                    ${payment.rfqNumber}<br>
                    → ${payment.quotationNumber}
                </small>
            </td>
            <td>
                <strong>$${formatNumber(payment.totalAmount)}</strong><br>
                ${payment.paidAmount > 0 ? `<small style="color: var(--success);">Paid: $${formatNumber(payment.paidAmount)}</small>` : ''}
                ${payment.remainingAmount > 0 && payment.paidAmount > 0 ? `<br><small style="color: var(--text-secondary);">Due: $${formatNumber(payment.remainingAmount)}</small>` : ''}
            </td>
            <td>
                <span style="font-size: 12px;">
                    <i class="fas fa-calendar-check"></i> ${payment.paymentTerms}
                </span>
            </td>
            <td>
                ${formatDate(payment.dueDate)}<br>
                <small style="color: ${isOverdue(payment.dueDate, payment.paymentStatus) ? '#ef4444' : 'var(--text-secondary)'};">
                    ${getDaysUntilDue(payment.dueDate, payment.paymentStatus)}
                </small>
            </td>
            <td>
                <span class="payment-status status-${payment.paymentStatus.toLowerCase()}">
                    ${payment.paymentStatus}
                </span>
            </td>
            <td>
                <div class="payment-actions">
                    <button class="btn-secondary" onclick="event.stopPropagation(); recordPaymentForOrder(${payment.id})" title="Record Payment">
                        <i class="fas fa-dollar-sign"></i>
                    </button>
                    <button class="btn-secondary" onclick="event.stopPropagation(); sendReminder(${payment.id})" title="Send Reminder">
                        <i class="fas fa-bell"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

function updateStatistics() {
    // Total Revenue (all paid amounts)
    const totalRevenue = allPayments.reduce((sum, p) => sum + p.paidAmount, 0);
    document.getElementById('totalRevenue').textContent = '$' + formatNumber(totalRevenue);
    
    // Pending Payments
    const pending = allPayments.filter(p => p.paymentStatus === 'Pending' || p.paymentStatus === 'Partial');
    const pendingAmount = pending.reduce((sum, p) => sum + p.remainingAmount, 0);
    document.getElementById('pendingAmount').textContent = '$' + formatNumber(pendingAmount);
    document.getElementById('pendingCount').textContent = `${pending.length} invoices`;
    
    // Overdue Payments
    const overdue = allPayments.filter(p => p.paymentStatus === 'Overdue');
    const overdueAmount = overdue.reduce((sum, p) => sum + p.remainingAmount, 0);
    document.getElementById('overdueAmount').textContent = '$' + formatNumber(overdueAmount);
    document.getElementById('overdueCount').textContent = `${overdue.length} invoices`;
    
    // Paid This Month
    const thisMonth = new Date();
    const paidThisMonth = allPayments.filter(p => {
        if (p.paymentHistory.length === 0) return false;
        const lastPayment = p.paymentHistory[p.paymentHistory.length - 1];
        const paymentDate = new Date(lastPayment.date);
        return paymentDate.getMonth() === thisMonth.getMonth() && 
               paymentDate.getFullYear() === thisMonth.getFullYear();
    });
    const paidAmount = paidThisMonth.reduce((sum, p) => {
        const lastPayment = p.paymentHistory[p.paymentHistory.length - 1];
        return sum + lastPayment.amount;
    }, 0);
    document.getElementById('paidThisMonth').textContent = '$' + formatNumber(paidAmount);
    document.getElementById('paidCount').textContent = `${paidThisMonth.length} payments`;
    
    // Revenue Growth (placeholder - would need historical data)
    document.getElementById('revenueGrowth').textContent = '+12% from last month';
}$' + formatNumber(totalRevenue);
    
    // Pending Payments
    const pending = allPayments.filter(p => p.paymentStatus === 'Pending' || p.paymentStatus === 'Partial');
    const pendingAmount = pending.reduce((sum, p) => sum + p.remainingAmount, 0);
    document.getElementById('pendingAmount').textContent = '$' + formatNumber(pendingAmount);
    document.getElementById('pendingCount').textContent = `${pending.length} invoices`;
    
    // Overdue Payments
    const overdue = allPayments.filter(p => p.paymentStatus === 'Overdue');
    const overdueAmount = overdue.reduce((sum, p) => sum + p.remainingAmount, 0);
    document.getElementById('overdueAmount').textContent = '$' + formatNumber(overdueAmount);
    document.getElementById('overdueCount').textContent = `${overdue.length} invoices`;
    
    // Paid This Month
    const thisMonth = new Date();
    const paidThisMonth = allPayments.filter(p => {
        if (p.paymentHistory.length === 0) return false;
        const lastPayment = p.paymentHistory[p.paymentHistory.length - 1];
        const paymentDate = new Date(lastPayment.date);
        return paymentDate.getMonth() === thisMonth.getMonth() && 
               paymentDate.getFullYear() === thisMonth.getFullYear();
    });
    const paidAmount = paidThisMonth.reduce((sum, p) => {
        const lastPayment = p.paymentHistory[p.paymentHistory.length - 1];
        return sum + lastPayment.amount;
    }, 0);
    document.getElementById('paidThisMonth').textContent = '$' + formatNumber(paidAmount);
    document.getElementById('paidCount').textContent = `${paidThisMonth.length} payments`;
    
    // Revenue Growth (placeholder - would need historical data)
    document.getElementById('revenueGrowth').textContent = '+12% from last month';
}

function loadCustomerFilter() {
    const customers = [...new Set(allPayments.map(p => p.customer))];
    const select = document.getElementById('customerFilter');
    select.innerHTML = '<option value="">All Customers</option>' + 
        customers.map(c => `<option value="${c}">${c}</option>`).join('');
}

function filterPayments() {
    const statusFilter = document.getElementById('statusFilter').value;
    const customerFilter = document.getElementById('customerFilter').value;
    const termsFilter = document.getElementById('termsFilter').value;
    const dateFilter = document.getElementById('dateFilter').value;
    const searchTerm = document.getElementById('searchPayment').value.toLowerCase();
    
    filteredPayments = allPayments.filter(payment => {
        // Status filter
        if (statusFilter && payment.paymentStatus !== statusFilter) return false;
        
        // Customer filter
        if (customerFilter && payment.customer !== customerFilter) return false;
        
        // Terms filter
        if (termsFilter && payment.paymentTerms !== termsFilter) return false;
        
        // Date filter
        if (dateFilter !== 'all') {
            const paymentDate = new Date(payment.orderDate);
            const now = new Date();
            const daysDiff = Math.floor((now - paymentDate) / (1000 * 60 * 60 * 24));
            
            if (dateFilter === 'today' && daysDiff !== 0) return false;
            if (dateFilter === 'week' && daysDiff > 7) return false;
            if (dateFilter === 'month' && daysDiff > 30) return false;
            if (dateFilter === 'quarter' && daysDiff > 90) return false;
        }
        
        // Search filter
        if (searchTerm) {
            const searchableText = `${payment.orderNumber} ${payment.customer} ${payment.rfqNumber} ${payment.quotationNumber}`.toLowerCase();
            if (!searchableText.includes(searchTerm)) return false;
        }
        
        return true;
    });
    
    renderPayments();
}

function viewPaymentDetails(paymentId) {
    const payment = allPayments.find(p => p.id === paymentId);
    if (!payment) return;
    
    const modalBody = document.getElementById('paymentModalBody');
    modalBody.innerHTML = `
        <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; margin-bottom: 20px;">
            <div>
                <h3 style="margin-bottom: 15px;">Order Information</h3>
                <p><strong>Order Number:</strong> ${payment.orderNumber}</p>
                <p><strong>Order Date:</strong> ${formatDate(payment.orderDate)}</p>
                <p><strong>Customer:</strong> ${payment.customer}</p>
                <p><strong>RFQ Number:</strong> ${payment.rfqNumber}</p>
                <p><strong>Quotation Number:</strong> ${payment.quotationNumber}</p>
            </div>
            <div>
                <h3 style="margin-bottom: 15px;">Payment Information</h3>
                <p><strong>Total Amount:</strong> $${formatNumber(payment.totalAmount)}</p>
                <p><strong>Paid Amount:</strong> <span style="color: var(--success);">$${formatNumber(payment.paidAmount)}</span></p>
                <p><strong>Remaining:</strong> <span style="color: ${payment.remainingAmount > 0 ? '#ef4444' : 'var(--success)'};">$${formatNumber(payment.remainingAmount)}</span></p>
                <p><strong>Payment Terms:</strong> ${payment.paymentTerms}</p>
                <p><strong>Due Date:</strong> ${formatDate(payment.dueDate)}</p>
                <p><strong>Status:</strong> <span class="payment-status status-${payment.paymentStatus.toLowerCase()}">${payment.paymentStatus}</span></p>
            </div>
        </div>
        
        ${payment.rfqDetails ? `
            <div style="background: var(--bg-main); padding: 15px; border-radius: 8px; margin-bottom: 20px;">
                <h3 style="margin-bottom: 10px;">RFQ Details</h3>
                <p><strong>Request Date:</strong> ${formatDate(payment.rfqDetails.requestDate)}</p>
                <p><strong>Required By:</strong> ${formatDate(payment.rfqDetails.requiredByDate)}</p>
                <p><strong>Items:</strong> ${payment.rfqDetails.items.length} items</p>
                <p><strong>Description:</strong> ${payment.rfqDetails.description || 'N/A'}</p>
            </div>
        ` : ''}
        
        <h3 style="margin-bottom: 15px;">Payment History</h3>
        ${payment.paymentHistory.length > 0 ? `
            <div class="payment-timeline">
                ${payment.paymentHistory.map(history => `
                    <div class="timeline-item">
                        <div class="timeline-content">
                            <strong>$${formatNumber(history.amount)} received</strong>
                            <p style="margin: 5px 0; font-size: 14px; color: var(--text-secondary);">
                                Payment method: ${history.method || 'N/A'}<br>
                                Reference: ${history.reference || 'N/A'}
                            </p>
                            <div class="timeline-date">${formatDate(history.date)}</div>
                        </div>
                    </div>
                `).join('')}
            </div>
        ` : '<p style="color: var(--text-secondary);">No payment history yet</p>'}
        
        <div style="margin-top: 20px; display: flex; gap: 10px; justify-content: flex-end;">
            <button class="btn-secondary" onclick="closePaymentModal()">Close</button>
            ${payment.paymentStatus !== 'Paid' ? `
                <button class="btn-primary" onclick="closePaymentModal(); recordPaymentForOrder(${payment.id})">
                    <i class="fas fa-dollar-sign"></i> Record Payment
                </button>
            ` : ''}
        </div>
    `;
    
    document.getElementById('paymentModal').classList.add('active');
}

function recordPayment() {
    showInfo('Please select an order from the table to record a payment');
}

function recordPaymentForOrder(paymentId) {
    const payment = allPayments.find(p => p.id === paymentId);
    if (!payment) return;
    
    const amount = prompt(`Enter payment amount for ${payment.orderNumber}\nRemaining: $${formatNumber(payment.remainingAmount)}`);
    if (!amount || isNaN(amount) || parseFloat(amount) <= 0) return;
    
    const paymentAmount = parseFloat(amount);
    if (paymentAmount > payment.remainingAmount) {
        showError('Payment amount cannot exceed remaining balance');
        return;
    }
    
    const method = prompt('Payment method (e.g., Bank Transfer, Credit Card, Cash):') || 'Not specified';
    const reference = prompt('Payment reference/transaction ID:') || 'N/A';
    
    // Update order in localStorage
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    const orderIndex = orders.findIndex(o => o.id === payment.id);
    
    if (orderIndex >= 0) {
        orders[orderIndex].paidAmount = (orders[orderIndex].paidAmount || 0) + paymentAmount;
        orders[orderIndex].paymentHistory = orders[orderIndex].paymentHistory || [];
        orders[orderIndex].paymentHistory.push({
            date: new Date().toISOString(),
            amount: paymentAmount,
            method: method,
            reference: reference
        });
        
        // Update payment status
        if (orders[orderIndex].paidAmount >= orders[orderIndex].totalAmount) {
            orders[orderIndex].paymentStatus = 'Paid';
        } else if (orders[orderIndex].paidAmount > 0) {
            orders[orderIndex].paymentStatus = 'Partial';
        }
        
        localStorage.setItem('orders', JSON.stringify(orders));
        showNotification(`Payment of $${formatNumber(paymentAmount)} recorded successfully`, 'success');
        loadPayments();
    }
}

function sendReminder(paymentId) {
    const payment = allPayments.find(p => p.id === paymentId);
    if (!payment) return;
    
    showNotification(`Payment reminder sent to ${payment.customer}`, 'success');
    // In a real system, this would send an email/SMS
}

function exportPayments() {
    showInfo('Exporting payments to Excel...');
    // Would implement Excel export here
}

function closePaymentModal() {
    document.getElementById('paymentModal').classList.remove('active');
}

// Helper functions
function formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

function formatDate(dateStr) {
    if (!dateStr) return 'N/A';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function isOverdue(dueDate, status) {
    if (status === 'Paid') return false;
    return new Date(dueDate) < new Date();
}

function getDaysUntilDue(dueDate, status) {
    if (status === 'Paid') return 'Paid';
    
    const due = new Date(dueDate);
    const now = new Date();
    const diffTime = due - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return `${Math.abs(diffDays)} days overdue`;
    if (diffDays === 0) return 'Due today';
    if (diffDays === 1) return 'Due tomorrow';
    return `Due in ${diffDays} days`;
}

// Initialize
loadPayments();
