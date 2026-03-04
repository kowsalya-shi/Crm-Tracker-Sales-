// Sales Analytics
checkAuth();

let allLeads = [];
let charts = {};

async function loadAnalytics() {
    try {
        allLeads = await api.getLeads();
        updateKPIs();
        renderCharts();
        renderLeaderboard();
    } catch (error) {
        console.error('Error loading analytics:', error);
        showError('Failed to load analytics data');
    }
}

function updateKPIs() {
    // Total Revenue
    const totalRevenue = allLeads.reduce((sum, lead) => 
        sum + (parseFloat(lead.closingValue) || 0), 0
    );
    document.getElementById('totalRevenue').textContent = '$' + formatNumber(totalRevenue);
    
    // Deals Won
    const dealsWon = allLeads.filter(l => l.finalStatus === 'Won' || l.leadStatus === 'Closed Won').length;
    document.getElementById('dealsWon').textContent = dealsWon;
    
    // Conversion Rate
    const totalLeads = allLeads.length;
    const conversionRate = totalLeads > 0 ? Math.round((dealsWon / totalLeads) * 100) : 0;
    document.getElementById('conversionRate').textContent = conversionRate + '%';
    
    // Avg Sales Cycle
    const closedLeads = allLeads.filter(l => l.daysToClose);
    const avgCycle = closedLeads.length > 0 ? 
        Math.round(closedLeads.reduce((sum, l) => sum + (l.daysToClose || 0), 0) / closedLeads.length) : 0;
    document.getElementById('avgCycle').textContent = avgCycle + 'd';
}

function renderCharts() {
    renderRevenueTrend();
    renderPipelineStage();
    renderBDEPerformance();
    renderTemperatureDistribution();
    renderLeadSource();
    renderConversionTimeline();
}

function renderRevenueTrend() {
    const ctx = document.getElementById('revenueTrendChart');
    if (charts.revenueTrend) charts.revenueTrend.destroy();
    
    // Generate last 6 months data
    const months = [];
    const revenue = [];
    for (let i = 5; i >= 0; i--) {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        months.push(date.toLocaleDateString('en-US', { month: 'short' }));
        revenue.push(Math.floor(Math.random() * 100000) + 50000);
    }
    
    charts.revenueTrend = new Chart(ctx, {
        type: 'line',
        data: {
            labels: months,
            datasets: [{
                label: 'Revenue',
                data: revenue,
                borderColor: '#3b82f6',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: value => '$' + (value / 1000) + 'K'
                    }
                }
            }
        }
    });
}

function renderPipelineStage() {
    const ctx = document.getElementById('pipelineStageChart');
    if (charts.pipelineStage) charts.pipelineStage.destroy();
    
    const stages = {
        'New': 0,
        'Contacted': 0,
        'Qualified': 0,
        'Proposal': 0,
        'Negotiation': 0,
        'Closed Won': 0
    };
    
    allLeads.forEach(lead => {
        if (stages.hasOwnProperty(lead.leadStatus)) {
            stages[lead.leadStatus]++;
        }
    });
    
    charts.pipelineStage = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: Object.keys(stages),
            datasets: [{
                data: Object.values(stages),
                backgroundColor: [
                    '#3b82f6',
                    '#8b5cf6',
                    '#ec4899',
                    '#f59e0b',
                    '#10b981',
                    '#ef4444'
                ]
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'right'
                }
            }
        }
    });
}

function renderBDEPerformance() {
    const ctx = document.getElementById('bdePerformanceChart');
    if (charts.bdePerformance) charts.bdePerformance.destroy();
    
    const bdeStats = {};
    allLeads.forEach(lead => {
        const bde = lead.bde || 'Unassigned';
        if (!bdeStats[bde]) {
            bdeStats[bde] = { total: 0, converted: 0 };
        }
        bdeStats[bde].total++;
        if (lead.finalStatus === 'Won' || lead.leadStatus === 'Closed Won') {
            bdeStats[bde].converted++;
        }
    });
    
    const bdes = Object.keys(bdeStats);
    const totals = bdes.map(bde => bdeStats[bde].total);
    const converted = bdes.map(bde => bdeStats[bde].converted);
    
    charts.bdePerformance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: bdes,
            datasets: [
                {
                    label: 'Total Leads',
                    data: totals,
                    backgroundColor: '#3b82f6'
                },
                {
                    label: 'Converted',
                    data: converted,
                    backgroundColor: '#10b981'
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top'
                }
            },
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

function renderTemperatureDistribution() {
    const ctx = document.getElementById('temperatureChart');
    if (charts.temperature) charts.temperature.destroy();
    
    const temps = { hot: 0, warm: 0, cold: 0 };
    allLeads.forEach(lead => {
        const temp = calculateTemperature(lead);
        temps[temp]++;
    });
    
    charts.temperature = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: ['🔥 Hot', '☀️ Warm', '❄️ Cold'],
            datasets: [{
                data: [temps.hot, temps.warm, temps.cold],
                backgroundColor: ['#ef4444', '#f59e0b', '#3b82f6']
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
}

function renderLeadSource() {
    const ctx = document.getElementById('leadSourceChart');
    if (charts.leadSource) charts.leadSource.destroy();
    
    const sources = {};
    allLeads.forEach(lead => {
        const source = lead.leadSource || 'Unknown';
        sources[source] = (sources[source] || 0) + 1;
    });
    
    charts.leadSource = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: Object.keys(sources),
            datasets: [{
                label: 'Leads',
                data: Object.values(sources),
                backgroundColor: '#8b5cf6'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            indexAxis: 'y',
            plugins: {
                legend: { display: false }
            }
        }
    });
}

function renderConversionTimeline() {
    const ctx = document.getElementById('conversionTimelineChart');
    if (charts.conversionTimeline) charts.conversionTimeline.destroy();
    
    // Group by days to close
    const timeline = {
        '0-30 days': 0,
        '31-60 days': 0,
        '61-90 days': 0,
        '90+ days': 0
    };
    
    allLeads.forEach(lead => {
        const days = lead.daysToClose || 0;
        if (days <= 30) timeline['0-30 days']++;
        else if (days <= 60) timeline['31-60 days']++;
        else if (days <= 90) timeline['61-90 days']++;
        else timeline['90+ days']++;
    });
    
    charts.conversionTimeline = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: Object.keys(timeline),
            datasets: [{
                label: 'Conversions',
                data: Object.values(timeline),
                backgroundColor: '#10b981'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            }
        }
    });
}

function renderLeaderboard() {
    const bdeStats = {};
    
    allLeads.forEach(lead => {
        const bde = lead.bde || 'Unassigned';
        if (!bdeStats[bde]) {
            bdeStats[bde] = {
                name: bde,
                total: 0,
                converted: 0,
                revenue: 0
            };
        }
        
        bdeStats[bde].total++;
        if (lead.finalStatus === 'Won' || lead.leadStatus === 'Closed Won') {
            bdeStats[bde].converted++;
            bdeStats[bde].revenue += parseFloat(lead.closingValue) || 0;
        }
    });
    
    // Convert to array and sort by revenue
    const leaderboard = Object.values(bdeStats)
        .map(bde => ({
            ...bde,
            conversionRate: bde.total > 0 ? Math.round((bde.converted / bde.total) * 100) : 0,
            avgDealSize: bde.converted > 0 ? Math.round(bde.revenue / bde.converted) : 0
        }))
        .sort((a, b) => b.revenue - a.revenue);
    
    const tbody = document.getElementById('leaderboardBody');
    tbody.innerHTML = leaderboard.map((bde, index) => `
        <tr>
            <td>
                ${index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : index + 1}
            </td>
            <td><strong>${bde.name}</strong></td>
            <td>${bde.total}</td>
            <td>${bde.converted}</td>
            <td>
                <span class="status-badge ${bde.conversionRate >= 50 ? 'success' : bde.conversionRate >= 30 ? 'warning' : 'danger'}">
                    ${bde.conversionRate}%
                </span>
            </td>
            <td><strong>$${formatNumber(bde.revenue)}</strong></td>
            <td>$${formatNumber(bde.avgDealSize)}</td>
        </tr>
    `).join('');
}

function calculateTemperature(lead) {
    const daysSinceCreated = lead.created ? 
        Math.floor((new Date() - new Date(lead.created)) / (1000 * 60 * 60 * 24)) : 0;
    const followUps = lead.totalFollowUps || 0;
    
    if (followUps >= 5 && daysSinceCreated <= 7) return 'hot';
    if (followUps >= 3 && daysSinceCreated <= 14) return 'warm';
    return 'cold';
}

function formatNumber(num) {
    return Math.round(num).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

// Initialize
loadAnalytics();
