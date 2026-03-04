// RFQ Management System
checkAuth();

let rfqs = [];
let lineItemCounter = 0;

// Load RFQs
async function loadRFQs() {
    console.log('🔍 Loading RFQs...');
    const saved = localStorage.getItem('rfqs');
    console.log('📦 Raw localStorage data:', saved);
    
    if (saved) {
        rfqs = JSON.parse(saved);
        console.log('✅ Loaded RFQs from localStorage:', rfqs);
    } else {
        rfqs = [];
        console.log('⚠️ No RFQs in localStorage, starting with empty array');
    }
    
    console.log('📊 Total RFQs:', rfqs.length);
    displayRFQs();
    updateWorkflowCounts();
    loadCustomerFilters();
}

function getSampleRFQs() {
    return [
        {
            id: 1,
            rfqNumber: 'RFQ-2024-001',
            customer: 'Tech Corp Inc',
            customerId: 1,
            requestDate: '2024-02-20',
            requiredByDate: '2024-03-15',
            description: 'Software licenses and support',
            status: 'Quoted',
            items: [
                { id: 1, description: 'Enterprise License', quantity: 10, unitPrice: 5000, total: 50000 },
                { id: 2, description: 'Annual Support', quantity: 1, unitPrice: 10000, total: 10000 }
            ],
            subtotal: 60000,
            taxRate: 10,
            taxAmount: 6000,
            totalAmount: 66000,
            quotationNumber: 'QUO-2024-001',
            quotationDate: '2024-02-22',
            validUntil: '2024-03-22',
            created: '2024-02-20T10:00:00'
        },
        {
            id: 2,
            rfqNumber: 'RFQ-2024-002',
            customer: 'Sales Inc',
            customerId: 2,
            requestDate: '2024-02-22',
            requiredByDate: '2024-03-10',
            description: 'Marketing materials',
            status: 'Submitted',
            items: [
                { id: 1, description: 'Brochures', quantity: 1000, unitPrice: 5, total: 5000 },
                { id: 2, description: 'Business Cards', quantity: 500, unitPrice: 2, total: 1000 }
            ],
            subtotal: 6000,
            taxRate: 8,
            taxAmount: 480,
            totalAmount: 6480,
            created: '2024-02-22T14:30:00'
        }
    ];
}

function displayRFQs() {
    const grid = document.getElementById('rfqGrid');
    
    if (rfqs.length === 0) {
        grid.innerHTML = '<p style="text-align:center; color: var(--text-secondary); padding: 40px;">No RFQs found. Create your first RFQ!</p>';
        return;
    }
    
    grid.innerHTML = rfqs.map(rfq => `
        <div class="rfq-card" onclick="viewRFQ(${rfq.id})">
            <div class="rfq-header">
                <div class="rfq-number">${rfq.rfqNumber}</div>
                <span class="rfq-status status-${rfq.status.toLowerCase()}">${rfq.status}</span>
            </div>
            <div class="rfq-details">
                <div class="rfq-detail-row">
                    <span class="rfq-detail-label">Customer:</span>
                    <span class="rfq-detail-value">${rfq.customer}</span>
                </div>
                <div class="rfq-detail-row">
                    <span class="rfq-detail-label">Request Date:</span>
                    <span class="rfq-detail-value">${formatDate(rfq.requestDate)}</span>
                </div>
                <div class="rfq-detail-row">
                    <span class="rfq-detail-label">Required By:</span>
                    <span class="rfq-detail-value">${formatDate(rfq.requiredByDate)}</span>
                </div>
                <div class="rfq-detail-row">
                    <span class="rfq-detail-label">Total Amount:</span>
                    <span class="rfq-detail-value">${formatCurrency(rfq.totalAmount)}</span>
                </div>
                ${rfq.paymentTerms ? `
                    <div class="rfq-detail-row">
                        <span class="rfq-detail-label">Payment Terms:</span>
                        <span class="rfq-detail-value"><i class="fas fa-credit-card"></i> ${rfq.paymentTerms}</span>
                    </div>
                ` : ''}
            </div>
            <div class="rfq-items">
                <strong>${rfq.items.length} items</strong>
                <div style="margin-top: 5px; font-size: 12px; color: var(--text-secondary);">
                    ${rfq.description || 'No description'}
                </div>
            </div>
            <div class="rfq-actions">
                <button class="btn-secondary" onclick="event.stopPropagation(); editRFQ(${rfq.id})">
                    <i class="fas fa-edit"></i> Edit
                </button>
                ${rfq.status === 'Submitted' ? `
                    <button class="btn-primary" onclick="event.stopPropagation(); createQuotation(${rfq.id})">
                        <i class="fas fa-file-invoice-dollar"></i> Quote
                    </button>
                ` : ''}
                ${rfq.status === 'Quoted' ? `
                    <button class="btn-primary" onclick="event.stopPropagation(); approveQuotation(${rfq.id})">
                        <i class="fas fa-check"></i> Approve
                    </button>
                ` : ''}
                ${rfq.status === 'Approved' ? `
                    <button class="btn-primary" onclick="event.stopPropagation(); convertToOrder(${rfq.id})">
                        <i class="fas fa-shopping-cart"></i> Create Order
                    </button>
                ` : ''}
            </div>
        </div>
    `).join('');
}

function updateWorkflowCounts() {
    const counts = {
        draft: rfqs.filter(r => r.status === 'Draft').length,
        submitted: rfqs.filter(r => r.status === 'Submitted').length,
        quoted: rfqs.filter(r => r.status === 'Quoted').length,
        approved: rfqs.filter(r => r.status === 'Approved').length,
        ordered: rfqs.filter(r => r.status === 'Ordered').length
    };
    
    Object.keys(counts).forEach(stage => {
        const countEl = document.getElementById(`count-${stage}`);
        const iconEl = document.getElementById(`stage-${stage}`);
        if (countEl) countEl.textContent = counts[stage];
        if (iconEl && counts[stage] > 0) iconEl.classList.add('active');
    });
}

function loadCustomerFilters() {
    const customers = [...new Set(rfqs.map(r => r.customer))];
    const select = document.getElementById('customerFilter');
    select.innerHTML = '<option value="">All Customers</option>' + 
        customers.map(c => `<option value="${c}">${c}</option>`).join('');
}

function createRFQ() {
    document.getElementById('modalTitle').textContent = 'Create RFQ';
    document.getElementById('rfqForm').reset();
    document.getElementById('rfqId').value = '';
    document.getElementById('rfqNumber').value = generateRFQNumber();
    document.getElementById('requestDate').value = new Date().toISOString().split('T')[0];
    
    lineItemCounter = 0;
    document.getElementById('lineItems').innerHTML = '';
    addLineItem();
    
    loadCustomerDropdown();
    document.getElementById('rfqModal').classList.add('active');
}

function generateRFQNumber() {
    const year = new Date().getFullYear();
    const count = rfqs.length + 1;
    return `RFQ-${year}-${String(count).padStart(3, '0')}`;
}

function loadCustomerDropdown() {
    const customers = JSON.parse(localStorage.getItem('customers') || '[]');
    const select = document.getElementById('rfqCustomer');
    select.innerHTML = '<option value="">Select Customer</option>' + 
        customers.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
}

function addLineItem() {
    lineItemCounter++;
    const container = document.getElementById('lineItems');
    const itemHtml = `
        <div class="item-row" id="item-${lineItemCounter}">
            <div class="form-row" style="flex: 1;">
                <div class="form-group" style="flex: 2;">
                    <label>Description</label>
                    <input type="text" class="item-description" required>
                </div>
                <div class="form-group">
                    <label>Quantity</label>
                    <input type="number" class="item-quantity" value="1" min="1" onchange="calculateTotals()">
                </div>
                <div class="form-group">
                    <label>Unit Price</label>
                    <input type="number" class="item-price" value="0" step="0.01" onchange="calculateTotals()">
                </div>
                <div class="form-group">
                    <label>Total</label>
                    <input type="number" class="item-total" readonly>
                </div>
                <div class="form-group" style="flex: 0;">
                    <label>&nbsp;</label>
                    <button type="button" class="btn-secondary" onclick="removeLineItem(${lineItemCounter})" style="padding: 8px 12px;">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        </div>
    `;
    container.insertAdjacentHTML('beforeend', itemHtml);
}

function removeLineItem(id) {
    const item = document.getElementById(`item-${id}`);
    if (item) {
        item.remove();
        calculateTotals();
    }
}

function calculateTotals() {
    const items = document.querySelectorAll('.item-row');
    let subtotal = 0;
    
    items.forEach(item => {
        const quantity = parseFloat(item.querySelector('.item-quantity').value) || 0;
        const price = parseFloat(item.querySelector('.item-price').value) || 0;
        const total = quantity * price;
        
        item.querySelector('.item-total').value = total.toFixed(2);
        subtotal += total;
    });
    
    const taxRate = parseFloat(document.getElementById('taxRate').value) || 0;
    const taxAmount = (subtotal * taxRate) / 100;
    const totalAmount = subtotal + taxAmount;
    
    document.getElementById('subtotal').value = subtotal.toFixed(2);
    document.getElementById('taxAmount').value = taxAmount.toFixed(2);
    document.getElementById('totalAmount').value = totalAmount.toFixed(2);
}

function saveRFQDraft() {
    const rfqData = collectRFQData();
    rfqData.status = 'Draft';
    saveRFQ(rfqData);
}

document.getElementById('rfqForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const rfqData = collectRFQData();
    rfqData.status = 'Submitted';
    saveRFQ(rfqData);
});

function collectRFQData() {
    const items = [];
    document.querySelectorAll('.item-row').forEach((item, index) => {
        items.push({
            id: index + 1,
            description: item.querySelector('.item-description').value,
            quantity: parseFloat(item.querySelector('.item-quantity').value),
            unitPrice: parseFloat(item.querySelector('.item-price').value),
            total: parseFloat(item.querySelector('.item-total').value)
        });
    });
    
    const customerId = document.getElementById('rfqCustomer').value;
    const customers = JSON.parse(localStorage.getItem('customers') || '[]');
    const customer = customers.find(c => c.id == customerId);
    
    return {
        id: document.getElementById('rfqId').value || Date.now(),
        rfqNumber: document.getElementById('rfqNumber').value,
        customer: customer ? customer.name : 'Unknown',
        customerId: customerId,
        requestDate: document.getElementById('requestDate').value,
        requiredByDate: document.getElementById('requiredByDate').value,
        description: document.getElementById('rfqDescription').value,
        items: items,
        subtotal: parseFloat(document.getElementById('subtotal').value),
        taxRate: parseFloat(document.getElementById('taxRate').value),
        taxAmount: parseFloat(document.getElementById('taxAmount').value),
        totalAmount: parseFloat(document.getElementById('totalAmount').value),
        paymentTerms: document.getElementById('paymentTerms').value,
        paymentNotes: document.getElementById('paymentNotes').value,
        created: new Date().toISOString()
    };
}

function saveRFQ(rfqData) {
    const existingIndex = rfqs.findIndex(r => r.id == rfqData.id);
    
    if (existingIndex >= 0) {
        rfqs[existingIndex] = { ...rfqs[existingIndex], ...rfqData };
    } else {
        rfqs.push(rfqData);
    }
    
    localStorage.setItem('rfqs', JSON.stringify(rfqs));
    displayRFQs();
    updateWorkflowCounts();
    closeRFQModal();
    showNotification(`RFQ ${rfqData.status === 'Draft' ? 'saved as draft' : 'submitted'} successfully`, 'success');
}

function viewRFQ(id) {
    const rfq = rfqs.find(r => r.id === id);
    if (!rfq) return;
    
    // Show detailed view (implement as needed)
    showNotification(`Viewing RFQ: ${rfq.rfqNumber}`, 'info');
}

function editRFQ(id) {
    const rfq = rfqs.find(r => r.id === id);
    if (!rfq) return;
    
    document.getElementById('modalTitle').textContent = 'Edit RFQ';
    document.getElementById('rfqId').value = rfq.id;
    document.getElementById('rfqNumber').value = rfq.rfqNumber;
    document.getElementById('rfqCustomer').value = rfq.customerId;
    document.getElementById('requestDate').value = rfq.requestDate;
    document.getElementById('requiredByDate').value = rfq.requiredByDate;
    document.getElementById('rfqDescription').value = rfq.description;
    document.getElementById('taxRate').value = rfq.taxRate;
    
    // Load line items
    lineItemCounter = 0;
    document.getElementById('lineItems').innerHTML = '';
    rfq.items.forEach(item => {
        addLineItem();
        const itemRow = document.querySelector(`#item-${lineItemCounter}`);
        itemRow.querySelector('.item-description').value = item.description;
        itemRow.querySelector('.item-quantity').value = item.quantity;
        itemRow.querySelector('.item-price').value = item.unitPrice;
    });
    
    calculateTotals();
    loadCustomerDropdown();
    document.getElementById('rfqModal').classList.add('active');
}

function createQuotation(id) {
    const rfq = rfqs.find(r => r.id === id);
    if (!rfq) return;
    
    rfq.status = 'Quoted';
    rfq.quotationNumber = `QUO-${new Date().getFullYear()}-${String(rfqs.filter(r => r.quotationNumber).length + 1).padStart(3, '0')}`;
    rfq.quotationDate = new Date().toISOString().split('T')[0];
    
    const validDate = new Date();
    validDate.setDate(validDate.getDate() + 30);
    rfq.validUntil = validDate.toISOString().split('T')[0];
    
    localStorage.setItem('rfqs', JSON.stringify(rfqs));
    displayRFQs();
    updateWorkflowCounts();
    showNotification(`Quotation ${rfq.quotationNumber} created successfully`, 'success');
}

function approveQuotation(id) {
    const rfq = rfqs.find(r => r.id === id);
    if (!rfq) return;
    
    rfq.status = 'Approved';
    rfq.approvalDate = new Date().toISOString().split('T')[0];
    
    localStorage.setItem('rfqs', JSON.stringify(rfqs));
    displayRFQs();
    updateWorkflowCounts();
    showNotification('Quotation approved successfully', 'success');
}

function convertToOrder(id) {
    console.log('🛒 Converting RFQ to Order, ID:', id);
    const rfq = rfqs.find(r => r.id === id);
    if (!rfq) {
        console.error('❌ RFQ not found:', id);
        return;
    }
    
    console.log('📋 Found RFQ:', rfq);
    
    // Create order
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    console.log('📦 Current orders count:', orders.length);
    
    const order = {
        id: Date.now(),
        orderNumber: `ORD-${new Date().getFullYear()}-${String(orders.length + 1).padStart(3, '0')}`,
        rfqId: rfq.id,
        rfqNumber: rfq.rfqNumber,
        quotationNumber: rfq.quotationNumber,
        customer: rfq.customer,
        customerId: rfq.customerId,
        orderDate: new Date().toISOString().split('T')[0],
        items: rfq.items,
        subtotal: rfq.subtotal,
        taxRate: rfq.taxRate,
        taxAmount: rfq.taxAmount,
        totalAmount: rfq.totalAmount,
        paymentTerms: rfq.paymentTerms || 'Standard',
        paymentNotes: rfq.paymentNotes || '',
        status: 'Pending',
        paymentStatus: 'Pending',
        created: new Date().toISOString()
    };
    
    console.log('✅ Created order object:', order);
    
    orders.push(order);
    localStorage.setItem('orders', JSON.stringify(orders));
    console.log('💾 Saved to localStorage, new count:', orders.length);
    
    // Verify save
    const verifyOrders = JSON.parse(localStorage.getItem('orders') || '[]');
    console.log('🔍 Verification - Orders in storage:', verifyOrders.length);
    
    rfq.status = 'Ordered';
    rfq.orderNumber = order.orderNumber;
    rfq.orderDate = order.orderDate;
    
    localStorage.setItem('rfqs', JSON.stringify(rfqs));
    displayRFQs();
    updateWorkflowCounts();
    showNotification(`Order ${order.orderNumber} created successfully! Redirecting...`, 'success');
    
    console.log('🚀 Redirecting to orders page in 2 seconds...');
    
    // Redirect to orders page
    setTimeout(() => {
        window.location.href = 'orders.html';
    }, 2000);
}

function closeRFQModal() {
    document.getElementById('rfqModal').classList.remove('active');
}

function filterRFQs() {
    const search = document.getElementById('searchRFQ').value.toLowerCase();
    const status = document.getElementById('statusFilter').value;
    const customer = document.getElementById('customerFilter').value;
    
    const filtered = rfqs.filter(rfq => {
        const matchSearch = rfq.rfqNumber.toLowerCase().includes(search) || 
                          rfq.customer.toLowerCase().includes(search) ||
                          rfq.description.toLowerCase().includes(search);
        const matchStatus = !status || rfq.status === status;
        const matchCustomer = !customer || rfq.customer === customer;
        
        return matchSearch && matchStatus && matchCustomer;
    });
    
    // Update display with filtered results
    const grid = document.getElementById('rfqGrid');
    if (filtered.length === 0) {
        grid.innerHTML = '<p style="text-align:center; color: var(--text-secondary); padding: 40px;">No RFQs match your filters.</p>';
    } else {
        rfqs = filtered;
        displayRFQs();
    }
}

function exportRFQs() {
    showNotification('Exporting RFQs to Excel...', 'info');
    // Implement Excel export
}

// Search
document.getElementById('searchRFQ').addEventListener('input', filterRFQs);

// Initialize
loadRFQs();
