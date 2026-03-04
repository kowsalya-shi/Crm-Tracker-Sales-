// BDE Performance Tracking
checkAuth();

let bdePerformance = [];
let currentPeriod = 'all';
let comparisonChart = null;

// Load and calculate BDE performance
async function loadBDEPerformance() {
    try {
        const leads = await api.getLeads();
        calculatePerformance(leads);
        displayOverallStats();
        displayLeaderboard();
        displayBDECards();
        renderComparisonChart();
    } catch (error) {
        console.error('Error loading BDE performance:', error);
        showNotification('Error loading performance data', 'error');
    }
}

function calculatePerformance(leads) {
    // Filter leads by period
    const filteredLeads = filterLeadsByPeriod(leads, currentPeriod);
    
    // Group leads by BDE
    const bdeGroups = {};
    
    filteredLeads.forEach(lead => {
        const bde = lead.bde || 'Unassigned';
        
        if (!bdeGroups[bde]) {
            bdeGroups[bde] = {
                name: bde,
                totalLeads: 0,
                newLeads: 0,
                contactedLeads: 0,
                qualifiedLeads: 0,
                convertedLeads: 0,
                lostLeads: 0,
                totalRevenue: 0,
                avgLeadValue: 0,
                conversionRate: 0,
                responseTime: 0,
                followUpRate: 0
            };
        }
        
        const bdeData = bdeGroups[bde];
        bdeData.totalLeads++;
        
        // Count by status
        switch(lead.leadStatus) {
            case 'New':
                bdeData.newLeads++;
                break;
            case 'Contacted':
                bdeData.contactedLeads++;
                break;
            case 'Qualified':
                bdeData.qualifiedLeads++;
                break;
            case 'Closed Won':
                bdeData.convertedLeads++;
                bdeData.totalRevenue += parseFloat(lead.closingValue) || 0;
                break;
            case 'Closed Lost':
                bdeData.lostLeads++;
                break;
        }
        
        // Calculate follow-up rate
        if (lead.totalFollowUps > 0) {
            bdeData.followUpRate++;
        }
    });
    
    // Calculate derived metrics
    bdePerformance = Object.values(bdeGroups).map(bde => {
        bde.conversionRate = bde.totalLeads > 0 ? 
            Math.round((bde.convertedLeads / bde.totalLeads) * 100) : 0;
        
        bde.avgLeadValue = bde.convertedLeads > 0 ? 
            Math.round(bde.totalRevenue / bde.convertedLeads) : 0;
        
        bde.followUpRate = bde.totalLeads > 0 ? 
            Math.round((bde.followUpRate / bde.totalLeads) * 100) : 0;
        
        return bde;
    });
    
    // Sort by total leads
    bdePerformance.sort((a, b) => b.totalLeads - a.totalLeads);
}

function filterLeadsByPeriod(leads, period) {
    if (period === 'all') return leads;
    
    const now = new Date();
    const startDate = new Date();
    
    switch(period) {
        case 'today':
            startDate.setHours(0, 0, 0, 0);
            break;
        case 'week':
            startDate.setDate(now.getDate() - 7);
            break;
        case 'month':
            startDate.setMonth(now.getMonth() - 1);
            break;
        case 'quarter':
            startDate.setMonth(now.getMonth() - 3);
            break;
        case 'year':
            startDate.setFullYear(now.getFullYear() - 1);
            break;
    }
    
    return leads.filter(lead => {
        const leadDate = new Date(lead.created);
        return leadDate >= startDate;
    });
}

function displayOverallStats() {
    const totalBDEs = bdePerformance.filter(b => b.name !== 'Unassigned').length;
    const totalLeads = bdePerformance.reduce((sum, b) => sum + b.totalLeads, 0);
    const avgLeads = totalBDEs > 0 ? Math.round(totalLeads / totalBDEs) : 0;
    const topPerformer = bdePerformance[0]?.name || '-';
    
    document.getElementById('totalBDEs').textContent = totalBDEs;
    document.getElementById('totalLeadsSubmitted').textContent = totalLeads;
    document.getElementById('avgLeadsPerBDE').textContent = avgLeads;
    document.getElementById('topPerformer').textContent = topPerformer;
}

function displayLeaderboard() {
    const sortBy = document.getElementById('sortBy').value;
    
    // Sort based on selected criteria
    let sorted = [...bdePerformance];
    switch(sortBy) {
        case 'converted':
            sorted.sort((a, b) => b.convertedLeads - a.convertedLeads);
            break;
        case 'conversion':
            sorted.sort((a, b) => b.conversionRate - a.conversionRate);
            break;
        case 'revenue':
            sorted.sort((a, b) => b.totalRevenue - a.totalRevenue);
            break;
        default:
            sorted.sort((a, b) => b.totalLeads - a.totalLeads);
    }
    
    const container = document.getElementById('leaderboardList');
    
    if (sorted.length === 0) {
        container.innerHTML = '<p style="text-align:center; color: var(--text-secondary); padding: 20px;">No BDE data available</p>';
        return;
    }
    
    container.innerHTML = sorted.map((bde, index) => {
        const rank = index + 1;
        let rankClass = '';
        let medal = '';
        
        if (rank === 1) {
            rankClass = 'gold';
            medal = '🥇';
        } else if (rank === 2) {
            rankClass = 'silver';
            medal = '🥈';
        } else if (rank === 3) {
            rankClass = 'bronze';
            medal = '🥉';
        }
        
        let scoreValue, scoreLabel;
        switch(sortBy) {
            case 'converted':
                scoreValue = bde.convertedLeads;
                scoreLabel = 'Converted';
                break;
            case 'conversion':
                scoreValue = bde.conversionRate + '%';
                scoreLabel = 'Conv. Rate';
                break;
            case 'revenue':
                scoreValue = formatCurrency(bde.totalRevenue);
                scoreLabel = 'Revenue';
                break;
            default:
                scoreValue = bde.totalLeads;
                scoreLabel = 'Total Leads';
        }
        
        return `
            <div class="leaderboard-item">
                <div class="rank ${rankClass}">${medal || rank}</div>
                <div class="leader-info">
                    <div class="leader-name">${bde.name}</div>
                    <div class="leader-stats">
                        ${bde.totalLeads} leads • ${bde.convertedLeads} converted • ${bde.conversionRate}% rate
                    </div>
                </div>
                <div class="leader-score">
                    <div>${scoreValue}</div>
                    <div style="font-size: 12px; color: var(--text-secondary); font-weight: normal;">
                        ${scoreLabel}
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function displayBDECards() {
    const container = document.getElementById('bdePerformanceGrid');
    
    if (bdePerformance.length === 0) {
        container.innerHTML = '<p style="text-align:center; color: var(--text-secondary); padding: 40px;">No BDE data available</p>';
        return;
    }
    
    container.innerHTML = bdePerformance.map(bde => {
        const maxLeads = Math.max(...bdePerformance.map(b => b.totalLeads));
        const performancePercent = maxLeads > 0 ? (bde.totalLeads / maxLeads) * 100 : 0;
        
        return `
            <div class="bde-card">
                <div class="bde-header">
                    <div class="bde-avatar">${bde.name.charAt(0)}</div>
                    <div class="bde-info">
                        <div class="bde-name">${bde.name}</div>
                        <div class="bde-role">Business Development Executive</div>
                    </div>
                </div>
                
                <div class="bde-stats">
                    <div class="stat-item">
                        <div class="stat-value">${bde.totalLeads}</div>
                        <div class="stat-label">Total Leads</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-value">${bde.convertedLeads}</div>
                        <div class="stat-label">Converted</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-value">${bde.conversionRate}%</div>
                        <div class="stat-label">Conv. Rate</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-value">${formatCurrency(bde.totalRevenue)}</div>
                        <div class="stat-label">Revenue</div>
                    </div>
                </div>
                
                <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin-bottom: 15px;">
                    <div style="text-align: center; padding: 10px; background: var(--bg-main); border-radius: 6px;">
                        <div style="font-size: 18px; font-weight: 600; color: var(--primary);">${bde.newLeads}</div>
                        <div style="font-size: 11px; color: var(--text-secondary);">New</div>
                    </div>
                    <div style="text-align: center; padding: 10px; background: var(--bg-main); border-radius: 6px;">
                        <div style="font-size: 18px; font-weight: 600; color: var(--primary);">${bde.contactedLeads}</div>
                        <div style="font-size: 11px; color: var(--text-secondary);">Contacted</div>
                    </div>
                    <div style="text-align: center; padding: 10px; background: var(--bg-main); border-radius: 6px;">
                        <div style="font-size: 18px; font-weight: 600; color: var(--primary);">${bde.qualifiedLeads}</div>
                        <div style="font-size: 11px; color: var(--text-secondary);">Qualified</div>
                    </div>
                    <div style="text-align: center; padding: 10px; background: var(--bg-main); border-radius: 6px;">
                        <div style="font-size: 18px; font-weight: 600; color: var(--primary);">${bde.followUpRate}%</div>
                        <div style="font-size: 11px; color: var(--text-secondary);">Follow-up</div>
                    </div>
                </div>
                
                <div class="performance-bar">
                    <div class="bar-label">
                        <span>Performance</span>
                        <span>${Math.round(performancePercent)}%</span>
                    </div>
                    <div class="bar-container">
                        <div class="bar-fill" style="width: ${performancePercent}%"></div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function renderComparisonChart() {
    const ctx = document.getElementById('bdeComparisonChart');
    
    if (comparisonChart) {
        comparisonChart.destroy();
    }
    
    const labels = bdePerformance.map(b => b.name);
    const totalLeads = bdePerformance.map(b => b.totalLeads);
    const convertedLeads = bdePerformance.map(b => b.convertedLeads);
    
    comparisonChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Total Leads',
                    data: totalLeads,
                    backgroundColor: 'rgba(59, 130, 246, 0.8)',
                    borderColor: '#3b82f6',
                    borderWidth: 2
                },
                {
                    label: 'Converted Leads',
                    data: convertedLeads,
                    backgroundColor: 'rgba(16, 185, 129, 0.8)',
                    borderColor: '#10b981',
                    borderWidth: 2
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'top',
                    labels: {
                        font: { size: 12 },
                        padding: 15,
                        color: '#94a3b8'
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(15, 23, 42, 0.95)',
                    padding: 12,
                    titleFont: { size: 14 },
                    bodyFont: { size: 12 },
                    borderColor: '#3b82f6',
                    borderWidth: 1
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        font: { size: 11 },
                        color: '#94a3b8'
                    },
                    grid: {
                        color: 'rgba(59, 130, 246, 0.1)'
                    }
                },
                x: {
                    ticks: {
                        font: { size: 11 },
                        color: '#94a3b8'
                    },
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

function filterByPeriod(period) {
    currentPeriod = period;
    
    // Update active tab
    document.querySelectorAll('.filter-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    event.target.classList.add('active');
    
    // Reload data
    loadBDEPerformance();
}

function updateLeaderboard() {
    displayLeaderboard();
}

function refreshData() {
    showNotification('Refreshing performance data...', 'info');
    loadBDEPerformance();
    showNotification('Data refreshed successfully', 'success');
}

function exportPerformance() {
    showNotification('Exporting performance report...', 'info');
    
    // Prepare data for export
    const exportData = bdePerformance.map(bde => ({
        'BDE Name': bde.name,
        'Total Leads': bde.totalLeads,
        'New Leads': bde.newLeads,
        'Contacted': bde.contactedLeads,
        'Qualified': bde.qualifiedLeads,
        'Converted': bde.convertedLeads,
        'Lost': bde.lostLeads,
        'Conversion Rate': bde.conversionRate + '%',
        'Total Revenue': bde.totalRevenue,
        'Avg Lead Value': bde.avgLeadValue,
        'Follow-up Rate': bde.followUpRate + '%'
    }));
    
    // Create worksheet
    if (typeof XLSX !== 'undefined') {
        const ws = XLSX.utils.json_to_sheet(exportData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'BDE Performance');
        
        const fileName = `BDE_Performance_${currentPeriod}_${new Date().toISOString().split('T')[0]}.xlsx`;
        XLSX.writeFile(wb, fileName);
        
        showNotification('Performance report exported successfully', 'success');
    } else {
        showNotification('Excel library not loaded', 'error');
    }
}

// Initialize
loadBDEPerformance();
