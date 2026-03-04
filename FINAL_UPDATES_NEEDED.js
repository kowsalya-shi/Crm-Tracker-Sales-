// ============================================
// FINAL UPDATES NEEDED FOR CRM TRACKER
// Copy and paste these code snippets to complete implementation
// ============================================

// ============================================
// 1. ADD TO pipeline.html (After line 314, inside filters-bar)
// ============================================
/*
<label class="priority-filter-toggle" style="margin-left: auto;">
    <input type="checkbox" id="priorityOnlyFilter" onchange="filterPipeline()">
    <span>🔥 High Priority Only</span>
</label>
*/

// ============================================
// 2. UPDATE js/pipeline.js - Add to filterPipeline function
// ============================================
/*
Find the filterPipeline() function and add this code:

function filterPipeline() {
    const bdeFilter = document.getElementById('bdeFilter').value;
    const statusFilter = document.getElementById('statusFilter').value;
    const tempFilter = document.getElementById('tempFilter').value;
    const periodFilter = document.getElementById('periodFilter').value;
    const priorityOnly = document.getElementById('priorityOnlyFilter')?.checked || false; // ADD THIS LINE
    
    filteredDeals = allDeals.filter(deal => {
        if (bdeFilter && deal.bde !== bdeFilter) return false;
        if (statusFilter && deal.leadStatus !== statusFilter) return false;
        if (tempFilter && deal.temperature !== tempFilter) return false;
        if (priorityOnly && !deal.priority) return false; // ADD THIS LINE
        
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
*/

// ============================================
// 3. ADD TO leads.html (After table-container div, before closing content div)
// ============================================
/*
<div class="pagination-container">
    <div class="pagination-info">
        Showing <span id="showingStart">1</span>-<span id="showingEnd">10</span> of <span id="totalLeads">0</span> leads
    </div>
    <div class="pagination-controls" id="paginationControls"></div>
</div>
*/

// ============================================
// 4. ADD TO js/leads.js (At the top, after checkAuth())
// ============================================
/*
// Pagination variables
let currentPage = 1;
const leadsPerPage = 10;
*/

// ============================================
// 5. UPDATE js/leads.js - Modify loadLeads function
// ============================================
/*
async function loadLeads() {
    try {
        const leads = await api.getLeads();
        allLeads = leads.reverse(); // NEW LEADS AT TOP - ADD THIS LINE
        filterLeads();
        loadBDEDropdown();
    } catch (error) {
        console.error('Error loading leads:', error);
    }
}
*/

// ============================================
// 6. ADD TO js/leads.js - New pagination functions
// ============================================
/*
function displayLeadsWithPagination(leads) {
    const startIndex = (currentPage - 1) * leadsPerPage;
    const endIndex = startIndex + leadsPerPage;
    const paginatedLeads = leads.slice(startIndex, endIndex);
    
    displayLeads(paginatedLeads);
    renderPaginationControls(leads.length);
    updatePaginationInfo(startIndex + 1, Math.min(endIndex, leads.length), leads.length);
}

function renderPaginationControls(totalLeads) {
    const totalPages = Math.ceil(totalLeads / leadsPerPage);
    const container = document.getElementById('paginationControls');
    
    if (!container) return;
    
    let html = '';
    
    // Previous button
    html += `<button class="pagination-btn" onclick="goToPage(${currentPage - 1})" ${currentPage === 1 ? 'disabled' : ''}>
        <i class="fas fa-chevron-left"></i> Previous
    </button>`;
    
    // Page numbers
    for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || (i >= currentPage - 2 && i <= currentPage + 2)) {
            html += `<button class="pagination-btn ${i === currentPage ? 'active' : ''}" onclick="goToPage(${i})">
                ${i}
            </button>`;
        } else if (i === currentPage - 3 || i === currentPage + 3) {
            html += `<span style="padding: 8px;">...</span>`;
        }
    }
    
    // Next button
    html += `<button class="pagination-btn" onclick="goToPage(${currentPage + 1})" ${currentPage === totalPages ? 'disabled' : ''}>
        Next <i class="fas fa-chevron-right"></i>
    </button>`;
    
    container.innerHTML = html;
}

function updatePaginationInfo(start, end, total) {
    document.getElementById('showingStart').textContent = start;
    document.getElementById('showingEnd').textContent = end;
    document.getElementById('totalLeads').textContent = total;
}

function goToPage(page) {
    const totalPages = Math.ceil(filteredLeads.length / leadsPerPage);
    if (page < 1 || page > totalPages) return;
    
    currentPage = page;
    displayLeadsWithPagination(filteredLeads);
    
    // Scroll to top of table
    document.querySelector('.table-container').scrollIntoView({ behavior: 'smooth' });
}
*/

// ============================================
// 7. UPDATE js/leads.js - Modify filterLeads function
// ============================================
/*
Find the filterLeads() function and change the last line from:
    displayLeads(filtered);
To:
    displayLeadsWithPagination(filtered);
*/

// ============================================
// 8. ADD TO calendar.html - Replace existing calendar container
// ============================================
/*
<div class="calendar-split-container">
    <div class="calendar-section">
        <!-- Move existing calendar code here -->
        <div class="calendar-container" id="calendarContainer">
            <!-- Existing calendar HTML -->
        </div>
    </div>
    <div class="tasks-section">
        <h3><i class="fas fa-tasks"></i> Today's Tasks</h3>
        <div id="todayTasksList">
            <p style="text-align: center; color: var(--text-muted); padding: 20px;">
                No tasks for today
            </p>
        </div>
    </div>
</div>
*/

// ============================================
// 9. ADD TO js/calendar.js - New function
// ============================================
/*
function loadTodayTasks() {
    const tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
    const today = new Date().toISOString().split('T')[0];
    const todayTasks = tasks.filter(t => t.dueDate === today);
    
    const container = document.getElementById('todayTasksList');
    if (!container) return;
    
    if (todayTasks.length === 0) {
        container.innerHTML = `
            <p style="text-align: center; color: var(--text-muted); padding: 20px;">
                <i class="fas fa-check-circle" style="font-size: 48px; margin-bottom: 10px; display: block;"></i>
                No tasks for today
            </p>
        `;
        return;
    }
    
    container.innerHTML = todayTasks.map(task => `
        <div class="today-task-item task-priority-${task.priority.toLowerCase()}">
            <div class="task-time">
                <i class="fas fa-clock"></i> ${task.dueDate}
            </div>
            <div class="task-title-today">${task.title}</div>
            <div class="task-description">${task.description || 'No description'}</div>
            <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 8px;">
                <span style="font-size: 12px; color: var(--text-muted);">
                    <i class="fas fa-user"></i> ${task.assignedTo || 'Unassigned'}
                </span>
                <span style="font-size: 11px; padding: 3px 8px; border-radius: 6px; background: ${
                    task.priority === 'High' ? '#FF6B6B' : 
                    task.priority === 'Medium' ? '#FFA657' : '#6CD0F1'
                }; color: white; font-weight: 600;">
                    ${task.priority}
                </span>
            </div>
        </div>
    `).join('');
}

// Call this function when calendar loads
window.addEventListener('DOMContentLoaded', () => {
    loadTodayTasks();
});
*/

// ============================================
// 10. ADD demo-data-generator.js to all main pages
// ============================================
/*
Add this line before closing </body> tag in:
- index.html
- pipeline.html
- leads.html
- rfq-management.html
- payments.html
- calendar.html
- contacts.html
- customers.html

<script src="js/demo-data-generator.js"></script>
*/

// ============================================
// 11. ADD Email Automation link to all navigation menus
// ============================================
/*
Add this line in the nav-menu section of all HTML files:

<a href="email-automation.html" class="nav-item">
    <i class="fas fa-envelope-open-text"></i> AI Email
</a>
*/

// ============================================
// 12. UPDATE CSS version in all HTML files
// ============================================
/*
Change:
    <link rel="stylesheet" href="css/style.css">
To:
    <link rel="stylesheet" href="css/style.css?v=5.0">
*/

console.log('✅ All update instructions ready!');
console.log('📋 Follow the numbered sections above to complete implementation');
