// Deals Management
checkAuth();

let allDeals = [];
let editingDealId = null;

async function loadDeals() {
    try {
        allDeals = await api.getDeals();
        displayDeals(allDeals);
        updatePipelineStats(allDeals);
        loadCustomers();
    } catch (error) {
        console.error('Error loading deals:', error);
    }
}

function displayDeals(deals) {
    const negotiation = deals.filter(d => d.stage === 'Negotiation');
    const proposal = deals.filter(d => d.stage === 'Proposal');
    const closedWon = deals.filter(d => d.stage === 'Closed Won');
    const closedLost = deals.filter(d => d.stage === 'Closed Lost');
    
    document.getElementById('negotiationDeals').innerHTML = renderDealList(negotiation);
    document.getElementById('proposalDeals').innerHTML = renderDealList(proposal);
    document.getElementById('closedWonDeals').innerHTML = renderDealList(closedWon);
    document.getElementById('closedLostDeals').innerHTML = renderDealList(closedLost);
}

function renderDealList(deals) {
    if (deals.length === 0) {
        return '<p class="small">No deals</p>';
    }
    
    return deals.map(deal => `
        <div class="deal-item" onclick="editDeal(${deal.id})">
            <div class="deal-name">${deal.name}</div>
            <div class="deal-amount">${formatCurrency(deal.amount)}</div>
            <div class="small">${deal.customer}</div>
        </div>
    `).join('');
}

function updatePipelineStats(deals) {
    const totalPipeline = deals.reduce((sum, d) => sum + (d.amount || 0), 0);
    const dealsWon = deals.filter(d => d.stage === 'Closed Won').length;
    const totalDeals = deals.length;
    const winRate = totalDeals > 0 ? ((dealsWon / totalDeals) * 100).toFixed(1) : 0;
    
    document.getElementById('totalPipeline').textContent = formatCurrency(totalPipeline);
    document.getElementById('dealsWon').textContent = dealsWon;
    document.getElementById('winRate').textContent = winRate + '%';
}

async function loadCustomers() {
    const customers = await api.getCustomers();
    const select = document.getElementById('dealCustomer');
    select.innerHTML = '<option value="">Select Customer</option>' + 
        customers.map(c => `<option value="${c.name}">${c.name}</option>`).join('');
}

function openDealModal() {
    editingDealId = null;
    document.getElementById('modalTitle').textContent = 'Create Deal';
    document.getElementById('dealForm').reset();
    document.getElementById('dealModal').classList.add('active');
}

function closeDealModal() {
    document.getElementById('dealModal').classList.remove('active');
}

function editDeal(id) {
    const deal = allDeals.find(d => d.id === id);
    if (!deal) return;
    
    editingDealId = id;
    document.getElementById('modalTitle').textContent = 'Edit Deal';
    document.getElementById('dealId').value = deal.id;
    document.getElementById('dealName').value = deal.name;
    document.getElementById('dealCustomer').value = deal.customer;
    document.getElementById('dealAmount').value = deal.amount;
    document.getElementById('dealStage').value = deal.stage;
    document.getElementById('dealCloseDate').value = deal.closeDate || '';
    document.getElementById('dealNotes').value = deal.notes || '';
    
    document.getElementById('dealModal').classList.add('active');
}

// Form submission
document.getElementById('dealForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const dealData = {
        name: document.getElementById('dealName').value,
        customer: document.getElementById('dealCustomer').value,
        amount: parseFloat(document.getElementById('dealAmount').value),
        stage: document.getElementById('dealStage').value,
        closeDate: document.getElementById('dealCloseDate').value,
        notes: document.getElementById('dealNotes').value
    };
    
    try {
        if (editingDealId) {
            dealData.id = editingDealId;
            await api.updateDeal(dealData);
            showNotification('Deal updated successfully');
        } else {
            await api.createDeal(dealData);
            showNotification('Deal created successfully');
        }
        
        closeDealModal();
        loadDeals();
    } catch (error) {
        showNotification('Error saving deal', 'error');
    }
});

loadDeals();
