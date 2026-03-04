// Dashboard functionality
checkAuth();

let salesChart, leadSourceChart;

async function loadDashboard() {
    try {
        const leads = await api.getLeads();
        const tasks = await api.getTasks();
        const deals = await api.getDeals();
        
        // Update stats
        document.getElementById('totalLeads').textContent = leads.length;
        document.getElementById('convertedLeads').textContent = leads.filter(l => l.status === 'Converted').length;
        document.getElementById('pendingTasks').textContent = tasks.filter(t => t.status === 'Pending').length;
        
        // Calculate revenue
        const revenue = deals.filter(d => d.stage === 'Closed Won').reduce((sum, d) => sum + (d.amount || 0), 0);
        document.getElementById('revenue').textContent = formatCurrency(revenue);
        
        // Load charts
        loadSalesChart();
        loadLeadSourceChart(leads);
        
        // Load recent activities
        loadFollowUps(tasks);
        loadRecentLeads(leads);
    } catch (error) {
        console.error('Error loading dashboard:', error);
    }
}

function loadSalesChart() {
    const ctx = document.getElementById('salesChart').getContext('2d');
    
    // Create stunning gradient
    const gradient = ctx.createLinearGradient(0, 0, 0, 280);
    gradient.addColorStop(0, 'rgba(108, 208, 241, 0.8)');
    gradient.addColorStop(0.5, 'rgba(137, 211, 132, 0.4)');
    gradient.addColorStop(1, 'rgba(137, 211, 132, 0.05)');
    
    // Border gradient
    const borderGradient = ctx.createLinearGradient(0, 0, 600, 0);
    borderGradient.addColorStop(0, '#6CD0F1');
    borderGradient.addColorStop(1, '#89D384');
    
    salesChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [{
                label: 'Sales',
                data: [12000, 19000, 15000, 25000, 22000, 30000],
                borderColor: borderGradient,
                backgroundColor: gradient,
                tension: 0.4,
                fill: true,
                borderWidth: 3,
                pointRadius: 6,
                pointHoverRadius: 8,
                pointBackgroundColor: '#6CD0F1',
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
                pointHoverBackgroundColor: '#fff',
                pointHoverBorderColor: '#6CD0F1',
                pointHoverBorderWidth: 3,
                pointShadowOffsetX: 0,
                pointShadowOffsetY: 2,
                pointShadowBlur: 4,
                pointShadowColor: 'rgba(108, 208, 241, 0.5)'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                intersect: false,
                mode: 'index'
            },
            plugins: {
                legend: { 
                    display: false
                },
                title: {
                    display: false
                },
                tooltip: {
                    backgroundColor: 'rgba(19, 20, 24, 0.95)',
                    padding: 12,
                    titleFont: { size: 13, weight: 'bold', family: 'Inter' },
                    bodyFont: { size: 12, family: 'Inter' },
                    borderColor: '#6CD0F1',
                    borderWidth: 2,
                    cornerRadius: 8,
                    displayColors: false,
                    callbacks: {
                        label: function(context) {
                            return 'Revenue: $' + (context.parsed.y / 1000) + 'K';
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return '$' + (value / 1000) + 'K';
                        },
                        font: { size: 11, family: 'Inter' },
                        color: '#B8B9BE',
                        padding: 8
                    },
                    grid: {
                        color: 'rgba(255, 255, 255, 0.05)',
                        drawBorder: false
                    },
                    border: {
                        display: false
                    }
                },
                x: {
                    ticks: {
                        font: { size: 11, family: 'Inter' },
                        color: '#B8B9BE',
                        padding: 8
                    },
                    grid: {
                        display: false
                    },
                    border: {
                        display: false
                    }
                }
            }
        }
    });
}

function loadLeadSourceChart(leads) {
    const sources = {};
    leads.forEach(lead => {
        sources[lead.source] = (sources[lead.source] || 0) + 1;
    });
    
    const ctx = document.getElementById('leadSourceChart').getContext('2d');
    leadSourceChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: Object.keys(sources),
            datasets: [{
                data: Object.values(sources),
                backgroundColor: [
                    'rgba(108, 208, 241, 0.9)',
                    'rgba(137, 211, 132, 0.9)',
                    'rgba(161, 161, 247, 0.9)',
                    'rgba(255, 166, 87, 0.9)',
                    'rgba(255, 107, 107, 0.9)'
                ],
                borderColor: [
                    '#6CD0F1',
                    '#89D384',
                    '#A1A1F7',
                    '#FFA657',
                    '#FF6B6B'
                ],
                borderWidth: 3,
                hoverOffset: 15,
                hoverBorderWidth: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '65%',
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        font: { size: 12, family: 'Inter', weight: '500' },
                        padding: 15,
                        color: '#B8B9BE',
                        usePointStyle: true,
                        pointStyle: 'circle'
                    }
                },
                title: {
                    display: false
                },
                tooltip: {
                    backgroundColor: 'rgba(19, 20, 24, 0.95)',
                    padding: 12,
                    titleFont: { size: 13, family: 'Inter' },
                    bodyFont: { size: 12, family: 'Inter' },
                    borderColor: '#6CD0F1',
                    borderWidth: 2,
                    cornerRadius: 8,
                    displayColors: true,
                    boxWidth: 12,
                    boxHeight: 12,
                    boxPadding: 6,
                    callbacks: {
                        label: function(context) {
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = ((context.parsed / total) * 100).toFixed(1);
                            return context.label + ': ' + context.parsed + ' (' + percentage + '%)';
                        }
                    }
                }
            }
        }
    });
}

function loadFollowUps(tasks) {
    const today = new Date().toDateString();
    const followUps = tasks.filter(t => new Date(t.dueDate).toDateString() === today);
    
    const container = document.getElementById('followUpsList');
    if (followUps.length === 0) {
        container.innerHTML = '<div class="activity-item" style="text-align: center; color: var(--text-secondary);"><i class="fas fa-check-circle" style="font-size: 24px; margin-bottom: 8px; display: block; color: var(--success);"></i>All caught up! No follow-ups today.</div>';
    } else {
        container.innerHTML = followUps.map((task, index) => `
            <div class="activity-item" style="animation: slideIn 0.3s ease-out ${index * 0.1}s both;">
                <div style="display: flex; align-items: start; gap: 12px;">
                    <div style="width: 40px; height: 40px; border-radius: 10px; background: var(--gradient-primary); display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                        <i class="fas fa-tasks" style="color: white; font-size: 16px;"></i>
                    </div>
                    <div style="flex: 1;">
                        <strong>${task.title}</strong><br>
                        <small style="display: flex; align-items: center; gap: 8px; margin-top: 4px;">
                            <i class="fas fa-user" style="font-size: 10px;"></i> ${task.assignee}
                        </small>
                    </div>
                </div>
            </div>
        `).join('');
    }
}

function loadRecentLeads(leads) {
    const recent = leads.slice(-5).reverse();
    const container = document.getElementById('recentLeadsList');
    
    if (recent.length === 0) {
        container.innerHTML = '<div class="activity-item" style="text-align: center; color: var(--text-secondary);"><i class="fas fa-users" style="font-size: 24px; margin-bottom: 8px; display: block; color: var(--primary);"></i>No recent leads yet</div>';
    } else {
        container.innerHTML = recent.map((lead, index) => {
            const statusColors = {
                'New': '#6CD0F1',
                'Contacted': '#89D384',
                'Qualified': '#A1A1F7',
                'Proposal': '#FFA657',
                'Negotiation': '#FF6B6B',
                'Closed Won': '#89D384',
                'Closed Lost': '#FF6B6B'
            };
            const statusColor = statusColors[lead.leadStatus] || '#6CD0F1';
            
            return `
            <div class="activity-item" style="animation: slideIn 0.3s ease-out ${index * 0.1}s both;">
                <div style="display: flex; align-items: start; gap: 12px;">
                    <div style="width: 40px; height: 40px; border-radius: 10px; background: ${statusColor}20; border: 2px solid ${statusColor}; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                        <i class="fas fa-user" style="color: ${statusColor}; font-size: 14px;"></i>
                    </div>
                    <div style="flex: 1;">
                        <strong>${lead.companyName || lead.name}</strong><br>
                        <small style="display: flex; align-items: center; gap: 8px; margin-top: 4px;">
                            <span style="padding: 2px 8px; background: ${statusColor}20; color: ${statusColor}; border-radius: 4px; font-size: 10px; font-weight: 600;">${lead.leadStatus || lead.status}</span>
                            <span style="color: var(--text-muted);">•</span>
                            <span>${formatDate(lead.created)}</span>
                        </small>
                    </div>
                </div>
            </div>
        `;
        }).join('');
    }
}

// Load dashboard on page load
loadDashboard();

// Load top BDEs
async function loadTopBDEs() {
    try {
        const leads = await api.getLeads();
        
        // Group by BDE
        const bdeStats = {};
        leads.forEach(lead => {
            const bde = lead.bde || 'Unassigned';
            if (!bdeStats[bde]) {
                bdeStats[bde] = { name: bde, total: 0, converted: 0 };
            }
            bdeStats[bde].total++;
            if (lead.leadStatus === 'Closed Won') {
                bdeStats[bde].converted++;
            }
        });
        
        // Sort by total leads
        const sorted = Object.values(bdeStats)
            .filter(b => b.name !== 'Unassigned')
            .sort((a, b) => b.total - a.total)
            .slice(0, 5);
        
        const container = document.getElementById('topBDEsList');
        if (sorted.length === 0) {
            container.innerHTML = '<div class="activity-item" style="text-align: center; color: var(--text-secondary);"><i class="fas fa-trophy" style="font-size: 24px; margin-bottom: 8px; display: block; color: var(--warning);"></i>No BDE data available yet</div>';
        } else {
            const medals = ['🥇', '🥈', '🥉'];
            const gradients = [
                'linear-gradient(135deg, #FFD700 0%, #FFA500 100%)',
                'linear-gradient(135deg, #C0C0C0 0%, #808080 100%)',
                'linear-gradient(135deg, #CD7F32 0%, #8B4513 100%)',
                'linear-gradient(135deg, #6CD0F1 0%, #89D384 100%)',
                'linear-gradient(135deg, #A1A1F7 0%, #6CD0F1 100%)'
            ];
            
            container.innerHTML = sorted.map((bde, index) => {
                const medal = medals[index] || `${index + 1}`;
                const convRate = bde.total > 0 ? Math.round((bde.converted / bde.total) * 100) : 0;
                const gradient = gradients[index];
                
                return `
                    <div class="activity-item" style="animation: fadeInUp 0.4s ease-out ${index * 0.1}s both;">
                        <div style="display: flex; align-items: center; gap: 14px;">
                            <div style="width: 48px; height: 48px; border-radius: 12px; background: ${gradient}; display: flex; align-items: center; justify-content: center; flex-shrink: 0; font-size: 24px; box-shadow: 0 4px 12px rgba(0,0,0,0.2);">
                                ${medal}
                            </div>
                            <div style="flex: 1;">
                                <strong style="font-size: 15px;">${bde.name}</strong>
                                <div style="display: flex; gap: 12px; margin-top: 6px; flex-wrap: wrap;">
                                    <small style="display: flex; align-items: center; gap: 4px;">
                                        <i class="fas fa-users" style="font-size: 10px; color: var(--primary);"></i>
                                        <span style="font-weight: 600; color: var(--text-primary);">${bde.total}</span> leads
                                    </small>
                                    <small style="display: flex; align-items: center; gap: 4px;">
                                        <i class="fas fa-check-circle" style="font-size: 10px; color: var(--success);"></i>
                                        <span style="font-weight: 600; color: var(--text-primary);">${bde.converted}</span> converted
                                    </small>
                                    <small style="padding: 2px 8px; background: var(--gradient-primary); color: white; border-radius: 4px; font-size: 10px; font-weight: 700;">
                                        ${convRate}% rate
                                    </small>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            }).join('');
        }
    } catch (error) {
        console.error('Error loading top BDEs:', error);
    }
}

loadTopBDEs();
