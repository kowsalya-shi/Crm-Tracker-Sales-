// Sales Automation Management
checkAuth();

let workflows = [];
let automationSettings = {
    followup: false,
    assignment: false,
    email: false,
    tasks: false,
    notifications: false,
    scoring: false
};

// Load automation settings from localStorage
function loadAutomationSettings() {
    const saved = localStorage.getItem('automationSettings');
    if (saved) {
        automationSettings = JSON.parse(saved);
        updateToggleStates();
    }
}

function updateToggleStates() {
    Object.keys(automationSettings).forEach(key => {
        const toggle = document.getElementById(`toggle-${key}`);
        if (toggle) {
            if (automationSettings[key]) {
                toggle.classList.add('active');
                toggle.closest('.automation-card').classList.add('active');
            } else {
                toggle.classList.remove('active');
                toggle.closest('.automation-card').classList.remove('active');
            }
        }
    });
}

function toggleAutomation(type) {
    automationSettings[type] = !automationSettings[type];
    localStorage.setItem('automationSettings', JSON.stringify(automationSettings));
    updateToggleStates();
    
    const status = automationSettings[type] ? 'enabled' : 'disabled';
    showNotification(`Automation ${status}`, automationSettings[type] ? 'success' : 'info');
    
    // Initialize automation if enabled
    if (automationSettings[type]) {
        initializeAutomation(type);
    }
}

function initializeAutomation(type) {
    switch(type) {
        case 'followup':
            startFollowUpReminders();
            break;
        case 'assignment':
            startLeadAssignment();
            break;
        case 'email':
            startEmailSequences();
            break;
        case 'tasks':
            startTaskCreation();
            break;
        case 'notifications':
            startStatusNotifications();
            break;
        case 'scoring':
            startLeadScoring();
            break;
    }
}

// Follow-up Reminders
function startFollowUpReminders() {
    console.log('Follow-up reminders automation started');
    
    // Check for overdue follow-ups every hour
    setInterval(async () => {
        if (!automationSettings.followup) return;
        
        try {
            const leads = await api.getLeads();
            const today = new Date();
            
            leads.forEach(lead => {
                if (lead.nextDueDate) {
                    const dueDate = new Date(lead.nextDueDate);
                    if (dueDate < today && lead.followUpStatus !== 'Completed') {
                        sendFollowUpReminder(lead);
                    }
                }
            });
        } catch (error) {
            console.error('Error checking follow-ups:', error);
        }
    }, 3600000); // Every hour
}

function sendFollowUpReminder(lead) {
    const message = `Reminder: Follow-up overdue for ${lead.companyName} (${lead.contactName})`;
    showNotification(message, 'warning');
    
    // Create a task if not exists
    if (automationSettings.tasks) {
        createAutomatedTask({
            title: `Follow-up: ${lead.companyName}`,
            description: `Overdue follow-up for ${lead.contactName}`,
            assignee: lead.bde,
            priority: 'High',
            dueDate: new Date().toISOString().split('T')[0],
            status: 'Pending'
        });
    }
}

// Lead Assignment
function startLeadAssignment() {
    console.log('Lead assignment automation started');
    
    // Monitor for new leads
    const originalCreateLead = api.createLead;
    api.createLead = async function(leadData) {
        const result = await originalCreateLead.call(api, leadData);
        
        if (automationSettings.assignment && !leadData.bde) {
            const assignedBDE = assignLeadAutomatically(leadData);
            if (assignedBDE) {
                leadData.bde = assignedBDE;
                await api.updateLead(leadData);
                showNotification(`Lead auto-assigned to ${assignedBDE}`, 'success');
            }
        }
        
        return result;
    };
}

function assignLeadAutomatically(lead) {
    // Simple round-robin assignment
    const bdes = ['BDE 1', 'BDE 2', 'BDE 3', 'BDE 4'];
    const assignmentCount = JSON.parse(localStorage.getItem('bdeAssignmentCount') || '{}');
    
    // Find BDE with least assignments
    let minBDE = bdes[0];
    let minCount = assignmentCount[minBDE] || 0;
    
    bdes.forEach(bde => {
        const count = assignmentCount[bde] || 0;
        if (count < minCount) {
            minCount = count;
            minBDE = bde;
        }
    });
    
    // Update count
    assignmentCount[minBDE] = (assignmentCount[minBDE] || 0) + 1;
    localStorage.setItem('bdeAssignmentCount', JSON.stringify(assignmentCount));
    
    return minBDE;
}

// Email Sequences
function startEmailSequences() {
    console.log('Email sequences automation started');
    
    // Check for leads that need emails
    setInterval(async () => {
        if (!automationSettings.email) return;
        
        try {
            const leads = await api.getLeads();
            
            leads.forEach(lead => {
                if (lead.leadStatus === 'New' && !lead.firstOutreachDate) {
                    sendWelcomeEmail(lead);
                } else if (lead.leadStatus === 'Contacted' && shouldSendFollowUpEmail(lead)) {
                    sendFollowUpEmail(lead);
                }
            });
        } catch (error) {
            console.error('Error processing email sequences:', error);
        }
    }, 86400000); // Daily
}

function sendWelcomeEmail(lead) {
    console.log(`Sending welcome email to ${lead.email}`);
    showNotification(`Welcome email queued for ${lead.contactName}`, 'info');
    
    // Update lead with outreach info
    api.updateLead({
        ...lead,
        firstOutreachDate: new Date().toISOString().split('T')[0],
        firstOutreachMethod: 'Email',
        firstOutreachSubject: 'Welcome - Let\'s Connect'
    });
}

function shouldSendFollowUpEmail(lead) {
    if (!lead.firstOutreachDate) return false;
    
    const daysSinceOutreach = Math.floor(
        (new Date() - new Date(lead.firstOutreachDate)) / (1000 * 60 * 60 * 24)
    );
    
    return daysSinceOutreach >= 3 && (lead.totalFollowUps || 0) < 3;
}

function sendFollowUpEmail(lead) {
    console.log(`Sending follow-up email to ${lead.email}`);
    showNotification(`Follow-up email queued for ${lead.contactName}`, 'info');
    
    api.updateLead({
        ...lead,
        totalFollowUps: (lead.totalFollowUps || 0) + 1,
        lastAction: 'Follow-up email sent'
    });
}

// Task Creation
function startTaskCreation() {
    console.log('Task creation automation started');
}

async function createAutomatedTask(taskData) {
    try {
        await api.createTask(taskData);
        console.log('Automated task created:', taskData.title);
    } catch (error) {
        console.error('Error creating automated task:', error);
    }
}

// Status Notifications
function startStatusNotifications() {
    console.log('Status notifications automation started');
    
    // Monitor lead updates
    const originalUpdateLead = api.updateLead;
    api.updateLead = async function(leadData) {
        const leads = await api.getLeads();
        const oldLead = leads.find(l => l.id === leadData.id);
        
        const result = await originalUpdateLead.call(api, leadData);
        
        if (automationSettings.notifications && oldLead && oldLead.leadStatus !== leadData.leadStatus) {
            notifyStatusChange(leadData, oldLead.leadStatus, leadData.leadStatus);
        }
        
        return result;
    };
}

function notifyStatusChange(lead, oldStatus, newStatus) {
    const message = `${lead.companyName} moved from ${oldStatus} to ${newStatus}`;
    showNotification(message, 'info');
}

// Lead Scoring
function startLeadScoring() {
    console.log('Lead scoring automation started');
    
    setInterval(async () => {
        if (!automationSettings.scoring) return;
        
        try {
            const leads = await api.getLeads();
            
            leads.forEach(lead => {
                const score = calculateLeadScore(lead);
                if (score !== lead.score) {
                    api.updateLead({ ...lead, score });
                }
            });
        } catch (error) {
            console.error('Error calculating lead scores:', error);
        }
    }, 3600000); // Every hour
}

function calculateLeadScore(lead) {
    let score = 0;
    
    // Engagement score
    score += (lead.totalFollowUps || 0) * 10;
    
    // Recency score
    if (lead.lastAction) {
        const daysSinceAction = lead.daysSinceLastAction || 0;
        score += Math.max(0, 50 - daysSinceAction * 2);
    }
    
    // Status score
    const statusScores = {
        'New': 10,
        'Contacted': 20,
        'Qualified': 40,
        'Proposal': 60,
        'Negotiation': 80,
        'Closed Won': 100
    };
    score += statusScores[lead.leadStatus] || 0;
    
    // Value score
    if (lead.closingValue) {
        score += Math.min(50, lead.closingValue / 1000);
    }
    
    return Math.min(100, Math.round(score));
}

// Workflow Management
async function loadWorkflows() {
    const saved = localStorage.getItem('workflows');
    workflows = saved ? JSON.parse(saved) : getDefaultWorkflows();
    displayWorkflows();
}

function getDefaultWorkflows() {
    return [
        {
            id: 1,
            name: 'New Lead Welcome',
            description: 'Send welcome email to new leads within 1 hour',
            trigger: 'lead_created',
            action: 'send_email',
            active: true,
            executions: 45,
            lastRun: new Date(Date.now() - 86400000).toISOString()
        },
        {
            id: 2,
            name: 'Overdue Follow-up Alert',
            description: 'Notify BDE when follow-up is overdue by 2 days',
            trigger: 'task_overdue',
            action: 'send_notification',
            active: true,
            executions: 12,
            lastRun: new Date(Date.now() - 3600000).toISOString()
        },
        {
            id: 3,
            name: 'Hot Lead Assignment',
            description: 'Auto-assign high-value leads to senior BDEs',
            trigger: 'lead_created',
            action: 'assign_lead',
            active: false,
            executions: 8,
            lastRun: new Date(Date.now() - 172800000).toISOString()
        }
    ];
}

function displayWorkflows() {
    const container = document.getElementById('workflowList');
    
    if (workflows.length === 0) {
        container.innerHTML = '<p style="text-align:center; color: var(--text-secondary); padding: 40px;">No workflows created yet. Click "Create Workflow" to get started.</p>';
        return;
    }
    
    container.innerHTML = workflows.map(workflow => `
        <div class="workflow-item ${workflow.active ? 'active' : ''}">
            <div class="workflow-header">
                <div class="workflow-title">${workflow.name}</div>
                <span class="workflow-status ${workflow.active ? 'active' : 'inactive'}">
                    ${workflow.active ? 'Active' : 'Inactive'}
                </span>
            </div>
            <div class="workflow-description">${workflow.description}</div>
            <div class="workflow-stats">
                <span><i class="fas fa-play-circle"></i> ${workflow.executions} executions</span>
                <span><i class="fas fa-clock"></i> Last run: ${formatRelativeTime(workflow.lastRun)}</span>
            </div>
            <div class="workflow-actions">
                <button class="btn-secondary" onclick="editWorkflow(${workflow.id})">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="btn-secondary" onclick="toggleWorkflow(${workflow.id})">
                    <i class="fas fa-${workflow.active ? 'pause' : 'play'}"></i> 
                    ${workflow.active ? 'Pause' : 'Activate'}
                </button>
                <button class="btn-secondary" onclick="deleteWorkflow(${workflow.id})">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </div>
        </div>
    `).join('');
}

function formatRelativeTime(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
}

function createWorkflow() {
    document.getElementById('modalTitle').textContent = 'Create Automation Workflow';
    document.getElementById('workflowForm').reset();
    document.getElementById('workflowId').value = '';
    document.getElementById('workflowModal').classList.add('active');
}

function editWorkflow(id) {
    const workflow = workflows.find(w => w.id === id);
    if (!workflow) return;
    
    document.getElementById('modalTitle').textContent = 'Edit Workflow';
    document.getElementById('workflowId').value = workflow.id;
    document.getElementById('workflowName').value = workflow.name;
    document.getElementById('workflowDescription').value = workflow.description;
    document.getElementById('workflowTrigger').value = workflow.trigger;
    document.getElementById('workflowAction').value = workflow.action;
    
    document.getElementById('workflowModal').classList.add('active');
}

function toggleWorkflow(id) {
    const workflow = workflows.find(w => w.id === id);
    if (workflow) {
        workflow.active = !workflow.active;
        localStorage.setItem('workflows', JSON.stringify(workflows));
        displayWorkflows();
        showNotification(`Workflow ${workflow.active ? 'activated' : 'paused'}`, 'success');
    }
}

function deleteWorkflow(id) {
    if (!confirm('Are you sure you want to delete this workflow?')) return;
    
    workflows = workflows.filter(w => w.id !== id);
    localStorage.setItem('workflows', JSON.stringify(workflows));
    displayWorkflows();
    showNotification('Workflow deleted', 'success');
}

function closeWorkflowModal() {
    document.getElementById('workflowModal').classList.remove('active');
}

// Form handlers
function updateTriggerOptions() {
    const trigger = document.getElementById('workflowTrigger').value;
    const container = document.getElementById('triggerOptions');
    
    let html = '';
    
    if (trigger === 'lead_status_change') {
        html = `
            <div class="form-group">
                <label>From Status</label>
                <select id="triggerFromStatus">
                    <option value="">Any</option>
                    <option value="New">New</option>
                    <option value="Contacted">Contacted</option>
                    <option value="Qualified">Qualified</option>
                </select>
            </div>
            <div class="form-group">
                <label>To Status</label>
                <select id="triggerToStatus">
                    <option value="Qualified">Qualified</option>
                    <option value="Proposal">Proposal</option>
                    <option value="Closed Won">Closed Won</option>
                </select>
            </div>
        `;
    } else if (trigger === 'no_activity') {
        html = `
            <div class="form-group">
                <label>Days of Inactivity</label>
                <input type="number" id="triggerDays" value="7" min="1">
            </div>
        `;
    } else if (trigger === 'scheduled') {
        html = `
            <div class="form-group">
                <label>Schedule</label>
                <select id="triggerSchedule">
                    <option value="daily">Daily at 9:00 AM</option>
                    <option value="weekly">Weekly on Monday</option>
                    <option value="monthly">Monthly on 1st</option>
                </select>
            </div>
        `;
    }
    
    container.innerHTML = html;
}

function updateActionOptions() {
    const action = document.getElementById('workflowAction').value;
    const container = document.getElementById('actionOptions');
    
    let html = '';
    
    if (action === 'send_email') {
        html = `
            <div class="form-group">
                <label>Email Template</label>
                <select id="actionEmailTemplate">
                    <option value="welcome">Welcome Email</option>
                    <option value="followup">Follow-up Email</option>
                    <option value="proposal">Proposal Email</option>
                </select>
            </div>
        `;
    } else if (action === 'create_task') {
        html = `
            <div class="form-group">
                <label>Task Title</label>
                <input type="text" id="actionTaskTitle" placeholder="e.g., Follow up with lead">
            </div>
            <div class="form-group">
                <label>Assign To</label>
                <select id="actionTaskAssignee">
                    <option value="lead_owner">Lead Owner</option>
                    <option value="manager">Manager</option>
                </select>
            </div>
        `;
    } else if (action === 'send_notification') {
        html = `
            <div class="form-group">
                <label>Notification Message</label>
                <textarea id="actionNotificationMessage" rows="2" placeholder="Enter notification message"></textarea>
            </div>
        `;
    } else if (action === 'assign_lead') {
        html = `
            <div class="form-group">
                <label>Assignment Rule</label>
                <select id="actionAssignmentRule">
                    <option value="round_robin">Round Robin</option>
                    <option value="least_busy">Least Busy BDE</option>
                    <option value="specific">Specific BDE</option>
                </select>
            </div>
        `;
    }
    
    container.innerHTML = html;
}

// Form submission
document.getElementById('workflowForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const workflowId = document.getElementById('workflowId').value;
    const workflowData = {
        id: workflowId || Date.now(),
        name: document.getElementById('workflowName').value,
        description: document.getElementById('workflowDescription').value,
        trigger: document.getElementById('workflowTrigger').value,
        action: document.getElementById('workflowAction').value,
        active: true,
        executions: 0,
        lastRun: new Date().toISOString()
    };
    
    if (workflowId) {
        const index = workflows.findIndex(w => w.id == workflowId);
        workflows[index] = { ...workflows[index], ...workflowData };
    } else {
        workflows.push(workflowData);
    }
    
    localStorage.setItem('workflows', JSON.stringify(workflows));
    displayWorkflows();
    closeWorkflowModal();
    showNotification('Workflow saved successfully', 'success');
});

// Initialize
loadAutomationSettings();
loadWorkflows();
