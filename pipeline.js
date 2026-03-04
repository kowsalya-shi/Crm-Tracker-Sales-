// Sales Pipeline Management
checkAuth();

const pipelineStages = [
    { id: 'lead', name: 'Lead', color: '#3b82f6' },
    { id: 'qualified', name: 'Qualified', color: '#8b5cf6' },
    { id: 'proposal', name: 'Proposal', color: '#ec4899' },
    { id: 'negotiation', name: 'Negotiation', color: '#f59e0b' },
    { id: 'closed-won', name: 'Closed Won', color: '#10b981' },
    { id: 'closed-lost', name: 'Closed Lost', color: '#ef4444' }
];

let allDeals = [];
let filteredDeals = [];

async function loadPipeline() {
    try {
        // Load deals from leads
        const leads = await api.getLeads();
        
        // Load RFQs and Orders for enhanced tracking
        const rfqs = JSON.parse(localStorage.getItem('rfqs') || '[]');
        const orders = JSON.parse(localStorage.getItem('orders') || '[]');
        
        // Convert leads to deals format
        allDeals = leads.map(lead => {
            const leadRFQs = rfqs.filter(r => r.customerId == lead.id || r.customer === lead.companyName);
            const leadOrders = orders.filter(o => o.customerId == lead.id || o.customer === lead.companyName);
            
            return {
                id: lead.id,
                company: lead.companyName,
                contact: lead.contactName,
                value: parseFloat(lead.closingValue) || Math.floor(Math.random() * 100000) + 10000,
                stage: mapLeadStatusToStage(lead.leadStatus),
                temperature: lead.temperature || calculateTemperature(lead),
                leadStatus: lead.leadStatus || 'New',
                bde: lead.bde || 'Unassigned',
                daysInStage: calculateDaysInStage(lead),
                daysInPipeline: calculateDaysInPipeline(lead),
                created: lead.created || new Date().toISOString(),
                lastActivity: lead.lastAction || 'No activity',
                probability: calculateProbability(lead.leadStatus),
                rfqCount: leadRFQs.length,
                quotationCount: leadRFQs.filter(r => r.quotationNumber).length,
                orderCount: leadOrders.length,
                rfqs: leadRFQs,
                orders: leadOrders,
                paymentTerms: getPaymentTerms(leadOrders),
                paymentStatus: getPaymentStatus(leadOrders),
                conversionWindow: 90 - calculateDaysInPipeline(lead),
                isExpiringSoon: calculateDaysInPipeline(lead) > 75
            };
        });
        
        filteredDeals = [...allDeals];
        renderPipeline();
        updateStats();
        loadBDEFilter();
        checkExpiringLeads();
        renderRFQHistory();
        renderOrderHistory();
        renderPaymentTracking();
    } catch (error) {
        console.error('Error loading pipeline:', error);
        showError('Failed to load pipeline data');
    }
}

function mapLeadStatusToStage(status) {
    const mapping = {
        'New': 'lead',
        'Contacted': 'lead',
        'Qualified': 'qualified',
        'Proposal': 'proposal',
        'Negotiation': 'negotiation',
        'Closed Won': 'closed-won',
        'Closed Lost': 'closed-lost',
        'Follow-up': 'qualified'
    };
    return mapping[status] || 'lead';
}

function calculateTemperature(lead) {
    // Calculate based on engagement and time
    const daysSinceCreated = lead.created ? 
        Math.floor((new Date() - new Date(lead.created)) / (1000 * 60 * 60 * 24)) : 0;
    
    const followUps = lead.totalFollowUps || 0;
    
    if (followUps >= 5 && daysSinceCreated <= 7) return 'hot';
    if (followUps >= 3 && daysSinceCreated <= 14) return 'warm';
    return 'cold';
}

function calculateDaysInStage(lead) {
    if (!lead.created) return 0;
    return Math.floor((new Date() - new Date(lead.created)) / (1000 * 60 * 60 * 24));
}

function calculateDaysInPipeline(lead) {
    if (!lead.created) return 0;
    return Math.floor((new Date() - new Date(lead.created)) / (1000 * 60 * 60 * 24));
}

function getPaymentTerms(orders) {
    if (orders.length === 0) return 'Not Set';
    const latestOrder = orders[orders.length - 1];
    return latestOrder.paymentTerms || 'Standard';
}

function getPaymentStatus(orders) {
    if (orders.length === 0) return 'N/A';
    const latestOrder = orders[orders.length - 1];
    return latestOrder.paymentStatus || 'Pending';
}

function checkExpiringLeads() {
    const expiring = allDeals.filter(d => d.isExpiringSoon && d.stage !== 'closed-won' && d.stage !== 'closed-lost');
    if (expiring.length > 0) {
        showNotification(`⚠️ ${expiring.length} leads approaching 90-day conversion window!`, 'warning');
    }
}

function calculateProbability(status) {
    const probabilities = {
        'New': 10,
        'Contacted': 20,
        'Qualified': 40,
        'Proposal': 60,
        'Negotiation': 80,
        'Closed Won': 100,
        'Closed Lost': 0
    };
    return probabilities[status] || 10;
}

function renderPipeline() {
    const container = document.getElementById('pipelineContainer');
    container.innerHTML = '';
    
    pipelineStages.forEach(stage => {
        const stageDeals = filteredDeals.filter(deal => deal.stage === stage.id);
        const stageValue = stageDeals.reduce((sum, deal) => sum + deal.value, 0);
        
        const stageEl = document.createElement('div');
        stageEl.className = 'pipeline-stage';
        stageEl.innerHTML = `
            <div class="stage-header">
                <div>
                    <div class="stage-title">${stage.name}</div>
                    <div class="stage-value">$${formatNumber(stageValue)}</div>
                </div>
                <div class="stage-count">${stageDeals.length}</div>
            </div>
            <div class="pipeline-cards" id="stage-${stage.id}">
                ${stageDeals.map(deal => createDealCard(deal)).join('')}
            </div>
        `;
        
        container.appendChild(stageEl);
    });
}

function createDealCard(deal) {
    const statusColors = {
        'New': 'temp-cold',
        'Contacted': 'temp-cold',
        'Qualified': 'temp-warm',
        'Proposal': 'temp-warm',
        'Negotiation': 'temp-hot',
        'Closed Won': 'temp-hot',
        'Closed Lost': 'temp-cold',
        'Follow-up': 'temp-warm'
    };

    const tempColors = {
        'Hot': 'temp-hot',
        'Warm': 'temp-warm',
        'Cold': 'temp-cold'
    };

    const tempIcons = {
        'Hot': '🔥',
        'Warm': '☀️',
        'Cold': '❄️'
    };

    const statusClass = statusColors[deal.leadStatus] || 'temp-cold';
    const tempClass = tempColors[deal.temperature] || 'temp-cold';
    const tempIcon = tempIcons[deal.temperature] || '❄️';

    const expiryWarning = deal.conversionWindow <= 15 && deal.conversionWindow > 0 ?
        `<div class="expiry-warning">⚠️ ${deal.conversionWindow}d left</div>` : '';

    const expiryExpired = deal.conversionWindow <= 0 ?
        `<div class="expiry-expired">❌ Expired</div>` : '';

    // COMPACT VERSION - Reduced size
    return `
        <div class="pipeline-card compact" draggable="true" data-deal-id="${deal.id}" onclick="viewDealDetails(${deal.id})">
            <div class="card-header-compact">
                <div class="card-company-compact">${deal.company}</div>
                <div class="card-value-compact">${formatNumber(deal.value)}</div>
            </div>
            <div class="card-badges">
                <span class="badge-compact ${statusClass}">${deal.leadStatus}</span>
                <span class="badge-compact ${tempClass}">${tempIcon}</span>
            </div>
            <div class="card-info-compact">
                <span><i class="fas fa-clock"></i> ${deal.daysInPipeline}d</span>
                <span>${deal.probability}%</span>
            </div>
            ${deal.rfqCount > 0 || deal.orderCount > 0 ? `
                <div class="card-progress">
                    ${deal.rfqCount > 0 ? `<span title="RFQs"><i class="fas fa-file-alt"></i> ${deal.rfqCount}</span>` : ''}
                    ${deal.orderCount > 0 ? `<span title="Orders"><i class="fas fa-shopping-cart"></i> ${deal.orderCount}</span>` : ''}
                </div>
            ` : ''}
            ${expiryWarning}${expiryExpired}
        </div>
    `;
}


function updateStats() {
    const totalValue = filteredDeals.reduce((sum, deal) => sum + deal.value, 0);
    const activeDeals = filteredDeals.filter(d => 
        d.stage !== 'closed-won' && d.stage !== 'closed-lost'
    ).length;
    
    const closedWon = filteredDeals.filter(d => d.stage === 'closed-won').length;
    const closedLost = filteredDeals.filter(d => d.stage === 'closed-lost').length;
    const winRate = closedWon + closedLost > 0 ? 
        Math.round((closedWon / (closedWon + closedLost)) * 100) : 0;
    
    const avgDealSize = filteredDeals.length > 0 ? 
        Math.round(totalValue / filteredDeals.length) : 0;
    
    document.getElementById('totalValue').textContent = '$' + formatNumber(totalValue);
    document.getElementById('activeDeals').textContent = activeDeals;
    document.getElementById('winRate').textContent = winRate + '%';
    document.getElementById('avgDealSize').textContent = '$' + formatNumber(avgDealSize);
}

function loadBDEFilter() {
    const bdes = [...new Set(allDeals.map(d => d.bde))];
    const select = document.getElementById('bdeFilter');
    select.innerHTML = '<option value="">All BDEs</option>' + 
        bdes.map(bde => `<option value="${bde}">${bde}</option>`).join('');
}

function filterPipeline() {
    const bdeFilter = document.getElementById('bdeFilter').value;
    const statusFilter = document.getElementById('statusFilter').value;
    const tempFilter = document.getElementById('tempFilter').value;
    const periodFilter = document.getElementById('periodFilter').value;
    const priorityOnly = document.getElementById('priorityOnlyFilter')?.checked || false;
    
    filteredDeals = allDeals.filter(deal => {
        if (bdeFilter && deal.bde !== bdeFilter) return false;
        if (statusFilter && deal.leadStatus !== statusFilter) return false;
        if (tempFilter && deal.temperature !== tempFilter) return false;
        if (priorityOnly && !deal.priority) return false;
        
        if (periodFilter !== 'all') {
            const dealDate = new Date(deal.created);
            const now = new Date();
            const daysDiff = Math.floor((now - dealDate) / (1000 * 60 * 60 * 24));
            
            if (periodFilter === 'week' && daysDiff > 7) return false;
            if (periodFilter === 'month' && daysDiff > 30) return false;
            if (periodFilter === 'quarter' && daysDiff > 90) return false;
        }
        
        return true;
    });
    
    renderPipeline();
    updateStats();
}

function formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

function openAddDealModal() {
    showInfo('Add Deal feature coming soon! For now, add leads from the Leads page.');
}

function viewDealDetails(dealId) {
    const deal = allDeals.find(d => d.id === dealId);
    if (!deal) return;
    
    const statusColors = {
        'New': 'temp-cold',
        'Contacted': 'temp-cold',
        'Qualified': 'temp-warm',
        'Proposal': 'temp-warm',
        'Negotiation': 'temp-hot',
        'Closed Won': 'temp-hot',
        'Closed Lost': 'temp-cold',
        'Follow-up': 'temp-warm'
    };
    
    const modalHtml = `
        <div class="modal active" id="dealDetailsModal">
            <div class="modal-content" style="max-width: 800px;">
                <div class="modal-header">
                    <h2><i class="fas fa-info-circle"></i> Deal Details: ${deal.company}</h2>
                    <button class="close-btn" onclick="closeDealDetails()">&times;</button>
                </div>
                <div class="modal-body">
                    <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; margin-bottom: 20px;">
                        <div>
                            <strong>Contact:</strong> ${deal.contact}<br>
                            <strong>BDE:</strong> ${deal.bde}<br>
                            <strong>Value:</strong> $${formatNumber(deal.value)}<br>
                            <strong>Lead Status:</strong> <span class="card-temperature ${statusColors[deal.leadStatus] || 'temp-cold'}">${deal.leadStatus}</span>
                        </div>
                        <div>
                            <strong>Stage:</strong> ${pipelineStages.find(s => s.id === deal.stage)?.name || deal.stage}<br>
                            <strong>Days in Pipeline:</strong> ${deal.daysInPipeline} days<br>
                            <strong>Conversion Window:</strong> ${deal.conversionWindow > 0 ? deal.conversionWindow + ' days left' : 'Expired'}<br>
                            <strong>Probability:</strong> ${deal.probability}%
                        </div>
                    </div>
                    
                    ${deal.rfqs.length > 0 ? `
                        <h3 style="margin-top: 20px; margin-bottom: 10px;">RFQ History (${deal.rfqs.length})</h3>
                        <div style="max-height: 200px; overflow-y: auto;">
                            ${deal.rfqs.map(rfq => `
                                <div style="background: var(--bg-card); padding: 10px; margin-bottom: 10px; border-radius: 6px; border-left: 3px solid var(--primary);">
                                    <strong>${rfq.rfqNumber}</strong> - ${rfq.status}<br>
                                    <small>Date: ${formatDate(rfq.requestDate)} | Amount: $${formatNumber(rfq.totalAmount)}</small><br>
                                    ${rfq.quotationNumber ? `<small>Quotation: ${rfq.quotationNumber} (Valid until: ${formatDate(rfq.validUntil)})</small>` : ''}
                                </div>
                            `).join('')}
                        </div>
                    ` : '<p style="color: var(--text-secondary);">No RFQ history</p>'}
                    
                    ${deal.orders.length > 0 ? `
                        <h3 style="margin-top: 20px; margin-bottom: 10px;">Orders (${deal.orders.length})</h3>
                        <div style="max-height: 200px; overflow-y: auto;">
                            ${deal.orders.map(order => `
                                <div style="background: var(--bg-card); padding: 10px; margin-bottom: 10px; border-radius: 6px; border-left: 3px solid var(--success);">
                                    <strong>${order.orderNumber}</strong> - ${order.status}<br>
                                    <small>Date: ${formatDate(order.orderDate)} | Amount: $${formatNumber(order.totalAmount)}</small><br>
                                    <small>Payment: ${order.paymentStatus} | Terms: ${order.paymentTerms || 'Standard'}</small>
                                </div>
                            `).join('')}
                        </div>
                    ` : '<p style="color: var(--text-secondary);">No orders yet</p>'}
                    
                    ${deal.paymentTerms !== 'Not Set' && deal.paymentTerms !== 'N/A' ? `
                        <h3 style="margin-top: 20px; margin-bottom: 10px;">Payment Details</h3>
                        <div style="background: var(--bg-card); padding: 15px; border-radius: 6px;">
                            <strong>Payment Terms:</strong> ${deal.paymentTerms}<br>
                            <strong>Payment Status:</strong> ${deal.paymentStatus}<br>
                            <strong>Total Value:</strong> $${formatNumber(deal.value)}
                        </div>
                    ` : ''}
                </div>
                <div class="modal-footer">
                    <button class="btn-secondary" onclick="closeDealDetails()">Close</button>
                    ${deal.stage === 'qualified' ? `<button class="btn-primary" onclick="createRFQForDeal(${deal.id})">Create RFQ</button>` : ''}
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHtml);
}

function closeDealDetails() {
    const modal = document.getElementById('dealDetailsModal');
    if (modal) modal.remove();
}

function createRFQForDeal(dealId) {
    closeDealDetails();
    showInfo('Redirecting to RFQ creation...');
    setTimeout(() => {
        window.location.href = `rfq-management.html?leadId=${dealId}`;
    }, 1000);
}

function formatDate(dateStr) {
    if (!dateStr) return 'N/A';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

// Initialize
loadPipeline();


// Render RFQ History Section
function renderRFQHistory() {
    const rfqs = JSON.parse(localStorage.getItem('rfqs') || '[]');
    const container = document.getElementById('rfqHistoryList');
    const countEl = document.getElementById('totalRFQs');
    
    countEl.textContent = rfqs.length;
    
    if (rfqs.length === 0) {
        container.innerHTML = '<p style="color: var(--text-secondary); font-size: 14px;">No RFQs yet</p>';
        return;
    }
    
    // Sort by date, newest first
    const sortedRFQs = rfqs.sort((a, b) => new Date(b.requestDate) - new Date(a.requestDate));
    
    container.innerHTML = sortedRFQs.slice(0, 10).map(rfq => `
        <div style="background: var(--bg-main); padding: 10px; margin-bottom: 8px; border-radius: 6px; border-left: 3px solid #06b6d4;">
            <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 5px;">
                <strong style="font-size: 13px;">${rfq.rfqNumber}</strong>
                <span class="card-temperature temp-${rfq.status === 'Quoted' ? 'warm' : rfq.status === 'Approved' ? 'hot' : 'cold'}" style="font-size: 10px;">
                    ${rfq.status}
                </span>
            </div>
            <div style="font-size: 12px; color: var(--text-secondary);">
                <div><i class="fas fa-building"></i> ${rfq.customer}</div>
                <div><i class="fas fa-calendar"></i> ${formatDate(rfq.requestDate)}</div>
                <div><i class="fas fa-dollar-sign"></i> $${formatNumber(rfq.totalAmount)}</div>
                ${rfq.quotationNumber ? `<div><i class="fas fa-file-invoice-dollar"></i> ${rfq.quotationNumber}</div>` : ''}
            </div>
        </div>
    `).join('');
    
    if (rfqs.length > 10) {
        container.innerHTML += `<p style="text-align: center; color: var(--text-secondary); font-size: 12px; margin-top: 10px;">Showing 10 of ${rfqs.length} RFQs</p>`;
    }
}

// Render Order History Section
function renderOrderHistory() {
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    const container = document.getElementById('orderHistoryList');
    const countEl = document.getElementById('totalOrders');
    
    countEl.textContent = orders.length;
    
    if (orders.length === 0) {
        container.innerHTML = '<p style="color: var(--text-secondary); font-size: 14px;">No orders yet</p>';
        return;
    }
    
    // Sort by date, newest first
    const sortedOrders = orders.sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate));
    
    container.innerHTML = sortedOrders.slice(0, 10).map(order => `
        <div style="background: var(--bg-main); padding: 10px; margin-bottom: 8px; border-radius: 6px; border-left: 3px solid #10b981;">
            <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 5px;">
                <strong style="font-size: 13px;">${order.orderNumber}</strong>
                <span class="card-temperature temp-${order.status === 'Completed' ? 'hot' : order.status === 'Pending' ? 'warm' : 'cold'}" style="font-size: 10px;">
                    ${order.status}
                </span>
            </div>
            <div style="font-size: 12px; color: var(--text-secondary);">
                <div><i class="fas fa-building"></i> ${order.customer}</div>
                <div><i class="fas fa-calendar"></i> ${formatDate(order.orderDate)}</div>
                <div><i class="fas fa-dollar-sign"></i> $${formatNumber(order.totalAmount)}</div>
                <div><i class="fas fa-credit-card"></i> Payment: ${order.paymentStatus || 'Pending'}</div>
                ${order.paymentTerms ? `<div><i class="fas fa-calendar-check"></i> ${order.paymentTerms}</div>` : ''}
            </div>
        </div>
    `).join('');
    
    if (orders.length > 10) {
        container.innerHTML += `<p style="text-align: center; color: var(--text-secondary); font-size: 12px; margin-top: 10px;">Showing 10 of ${orders.length} orders</p>`;
    }
}

// Render Payment Tracking Section
function renderPaymentTracking() {
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    const container = document.getElementById('paymentDetailsList');
    const countEl = document.getElementById('totalPayments');
    
    // Filter orders with payment tracking
    const paymentsTracked = orders.filter(o => o.paymentStatus && o.paymentStatus !== 'Paid');
    
    countEl.textContent = paymentsTracked.length;
    
    if (paymentsTracked.length === 0) {
        container.innerHTML = '<p style="color: var(--text-secondary); font-size: 14px;">No pending payments</p>';
        return;
    }
    
    // Group by payment status
    const pending = paymentsTracked.filter(o => o.paymentStatus === 'Pending');
    const partial = paymentsTracked.filter(o => o.paymentStatus === 'Partial');
    const overdue = paymentsTracked.filter(o => o.paymentStatus === 'Overdue');
    
    let html = '';
    
    if (overdue.length > 0) {
        html += `<div style="background: #fee2e2; padding: 8px; border-radius: 6px; margin-bottom: 8px;">
            <strong style="color: #dc2626; font-size: 13px;"><i class="fas fa-exclamation-triangle"></i> Overdue (${overdue.length})</strong>
            <div style="font-size: 12px; color: #991b1b; margin-top: 5px;">
                Total: $${formatNumber(overdue.reduce((sum, o) => sum + o.totalAmount, 0))}
            </div>
        </div>`;
    }
    
    if (partial.length > 0) {
        html += `<div style="background: #fef3c7; padding: 8px; border-radius: 6px; margin-bottom: 8px;">
            <strong style="color: #d97706; font-size: 13px;"><i class="fas fa-clock"></i> Partial Payment (${partial.length})</strong>
            <div style="font-size: 12px; color: #92400e; margin-top: 5px;">
                Total: $${formatNumber(partial.reduce((sum, o) => sum + o.totalAmount, 0))}
            </div>
        </div>`;
    }
    
    if (pending.length > 0) {
        html += `<div style="background: #dbeafe; padding: 8px; border-radius: 6px; margin-bottom: 8px;">
            <strong style="color: #2563eb; font-size: 13px;"><i class="fas fa-hourglass-half"></i> Pending (${pending.length})</strong>
            <div style="font-size: 12px; color: #1e40af; margin-top: 5px;">
                Total: $${formatNumber(pending.reduce((sum, o) => sum + o.totalAmount, 0))}
            </div>
        </div>`;
    }
    
    // Show recent payment items
    html += '<div style="margin-top: 10px; border-top: 1px solid var(--border-color); padding-top: 10px;">';
    paymentsTracked.slice(0, 5).forEach(order => {
        html += `
            <div style="background: var(--bg-main); padding: 8px; margin-bottom: 6px; border-radius: 4px; font-size: 12px;">
                <div style="display: flex; justify-content: space-between;">
                    <span><strong>${order.customer}</strong></span>
                    <span style="color: var(--text-secondary);">$${formatNumber(order.totalAmount)}</span>
                </div>
                <div style="color: var(--text-secondary); margin-top: 3px;">
                    ${order.orderNumber} • ${order.paymentTerms || 'Standard'} • ${order.paymentStatus}
                </div>
            </div>
        `;
    });
    html += '</div>';
    
    container.innerHTML = html;
}
