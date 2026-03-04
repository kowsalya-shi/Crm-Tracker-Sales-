// Reports and Analytics
checkAuth();

let performanceChart, employeeChart;

async function loadReports() {
    try {
        const leads = await api.getLeads();
        const deals = await api.getDeals();
        
        updateReportStats(leads, deals);
        loadPerformanceChart();
        loadEmployeeChart();
    } catch (error) {
        console.error('Error loading reports:', error);
    }
}

function updateReportStats(leads, deals) {
    const totalSales = deals.filter(d => d.stage === 'Closed Won')
        .reduce((sum, d) => sum + (d.amount || 0), 0);
    const newLeads = leads.filter(l => l.status === 'New').length;
    const convertedLeads = leads.filter(l => l.status === 'Converted').length;
    const conversionRate = leads.length > 0 ? ((convertedLeads / leads.length) * 100).toFixed(1) : 0;
    const avgDeal = deals.length > 0 ? totalSales / deals.length : 0;
    
    document.getElementById('reportSales').textContent = formatCurrency(totalSales);
    document.getElementById('reportLeads').textContent = newLeads;
    document.getElementById('reportConversion').textContent = conversionRate + '%';
    document.getElementById('reportAvgDeal').textContent = formatCurrency(avgDeal);
}

function loadPerformanceChart() {
    const ctx = document.getElementById('performanceChart').getContext('2d');
    performanceChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
            datasets: [{
                label: 'Revenue ($)',
                data: [15000, 22000, 18000, 28000, 25000, 32000, 35000, 38000, 42000, 45000, 48000, 52000],
                backgroundColor: 'rgba(79, 70, 229, 0.8)',
                borderColor: '#4f46e5',
                borderWidth: 2,
                borderRadius: 8
            }, {
                label: 'Target ($)',
                data: [20000, 20000, 25000, 25000, 30000, 30000, 35000, 35000, 40000, 40000, 45000, 45000],
                backgroundColor: 'rgba(16, 185, 129, 0.3)',
                borderColor: '#10b981',
                borderWidth: 2,
                borderRadius: 8,
                type: 'line'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                    labels: {
                        font: { size: 14 },
                        padding: 20
                    }
                },
                title: {
                    display: true,
                    text: 'Monthly Revenue vs Target',
                    font: { size: 16, weight: 'bold' },
                    padding: 20
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    padding: 12,
                    titleFont: { size: 14 },
                    bodyFont: { size: 13 },
                    callbacks: {
                        label: function(context) {
                            return context.dataset.label + ': $' + context.parsed.y.toLocaleString();
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return '$' + value.toLocaleString();
                        },
                        font: { size: 12 }
                    },
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)'
                    }
                },
                x: {
                    ticks: {
                        font: { size: 12 }
                    },
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

function loadEmployeeChart() {
    const ctx = document.getElementById('employeeChart').getContext('2d');
    employeeChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['John Smith', 'Sarah Johnson', 'Mike Davis', 'Emily Brown', 'David Wilson'],
            datasets: [{
                label: 'Deals Closed',
                data: [25, 32, 18, 28, 22],
                backgroundColor: [
                    'rgba(79, 70, 229, 0.8)',
                    'rgba(16, 185, 129, 0.8)',
                    'rgba(245, 158, 11, 0.8)',
                    'rgba(239, 68, 68, 0.8)',
                    'rgba(59, 130, 246, 0.8)'
                ],
                borderColor: [
                    '#4f46e5',
                    '#10b981',
                    '#f59e0b',
                    '#ef4444',
                    '#3b82f6'
                ],
                borderWidth: 2,
                borderRadius: 8
            }, {
                label: 'Revenue Generated ($)',
                data: [125000, 185000, 95000, 145000, 110000],
                backgroundColor: 'rgba(100, 116, 139, 0.3)',
                borderColor: '#64748b',
                borderWidth: 2,
                borderRadius: 8,
                yAxisID: 'y1'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            indexAxis: 'y',
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                    labels: {
                        font: { size: 14 },
                        padding: 20
                    }
                },
                title: {
                    display: true,
                    text: 'Employee Performance - Deals & Revenue',
                    font: { size: 16, weight: 'bold' },
                    padding: 20
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    padding: 12,
                    titleFont: { size: 14 },
                    bodyFont: { size: 13 },
                    callbacks: {
                        label: function(context) {
                            if (context.datasetIndex === 1) {
                                return 'Revenue: $' + context.parsed.x.toLocaleString();
                            }
                            return context.dataset.label + ': ' + context.parsed.x;
                        }
                    }
                }
            },
            scales: {
                x: {
                    ticks: {
                        font: { size: 12 }
                    },
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)'
                    }
                },
                y: {
                    ticks: {
                        font: { size: 12 }
                    },
                    grid: {
                        display: false
                    }
                },
                y1: {
                    type: 'linear',
                    display: false,
                    position: 'right'
                }
            }
        }
    });
}

function generateReport() {
    const reportType = document.getElementById('reportType').value;
    const startDate = document.getElementById('startDate').value;
    const endDate = document.getElementById('endDate').value;
    
    showNotification(`Generating ${reportType} report from ${startDate} to ${endDate}`);
}

function exportReport() {
    showNotification('Exporting report to Excel...');
    // In real implementation, this would generate and download an Excel file
}

function configurePowerBI() {
    const savedUrl = localStorage.getItem('powerbiUrl');
    const savedName = localStorage.getItem('powerbiReportName');
    
    if (savedUrl) {
        document.getElementById('powerbiUrl').value = savedUrl;
    }
    if (savedName) {
        document.getElementById('powerbiReportName').value = savedName;
    }
    
    document.getElementById('powerbiModal').classList.add('active');
}

function closePowerBIModal() {
    document.getElementById('powerbiModal').classList.remove('active');
}

// Power BI Form Submission
document.getElementById('powerbiForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const url = document.getElementById('powerbiUrl').value;
    const name = document.getElementById('powerbiReportName').value;
    const autoRefresh = document.getElementById('powerbiAutoRefresh').checked;
    
    // Save configuration
    localStorage.setItem('powerbiUrl', url);
    localStorage.setItem('powerbiReportName', name);
    localStorage.setItem('powerbiAutoRefresh', autoRefresh);
    
    // Load Power BI dashboard
    loadPowerBIDashboard(url);
    
    closePowerBIModal();
    showNotification('Power BI dashboard configured successfully!');
});

function loadPowerBIDashboard(url) {
    const iframe = document.getElementById('powerbiFrame');
    const placeholder = document.getElementById('powerbiPlaceholder');
    
    if (url) {
        iframe.src = url;
        iframe.style.display = 'block';
        placeholder.style.display = 'none';
    } else {
        iframe.style.display = 'none';
        placeholder.style.display = 'flex';
    }
}

// Check if Power BI is configured on load
document.addEventListener('DOMContentLoaded', () => {
    const savedUrl = localStorage.getItem('powerbiUrl');
    if (savedUrl) {
        loadPowerBIDashboard(savedUrl);
    }
});

loadReports();
