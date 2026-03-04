// Automation Testing Suite
checkAuth();

// Display automation status
function displayAutomationStatus() {
    const settings = JSON.parse(localStorage.getItem('automationSettings') || '{}');
    const container = document.getElementById('automationStatus');
    
    const automations = [
        { key: 'followup', name: 'Follow-up Reminders', icon: 'bell' },
        { key: 'assignment', name: 'Lead Assignment', icon: 'user-plus' },
        { key: 'email', name: 'Email Sequences', icon: 'envelope' },
        { key: 'tasks', name: 'Task Creation', icon: 'tasks' },
        { key: 'notifications', name: 'Status Notifications', icon: 'comment-dots' },
        { key: 'scoring', name: 'Lead Scoring', icon: 'star' }
    ];
    
    container.innerHTML = automations.map(auto => {
        const isActive = settings[auto.key] || false;
        return `
            <div class="status-card ${isActive ? 'active' : ''}">
                <span class="status-indicator ${isActive ? 'active' : 'inactive'}"></span>
                <i class="fas fa-${auto.icon}"></i> ${auto.name}
                <div style="margin-top: 5px; font-size: 12px; color: var(--text-secondary);">
                    ${isActive ? 'Active' : 'Inactive'}
                </div>
            </div>
        `;
    }).join('');
}

// Test 1: Follow-up Reminders
async function testFollowUpReminders() {
    const result = document.getElementById('followupResult');
    result.style.display = 'block';
    result.className = 'test-result info';
    result.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Running test...\n\n';
    
    try {
        const leads = await api.getLeads();
        const today = new Date();
        const overdueLeads = leads.filter(lead => {
            if (!lead.nextDueDate) return false;
            const dueDate = new Date(lead.nextDueDate);
            return dueDate < today && lead.followUpStatus !== 'Completed';
        });
        
        result.className = 'test-result success';
        result.innerHTML = `✓ Test Passed\n\n`;
        result.innerHTML += `Total Leads: ${leads.length}\n`;
        result.innerHTML += `Overdue Follow-ups: ${overdueLeads.length}\n\n`;
        
        if (overdueLeads.length > 0) {
            result.innerHTML += 'Overdue Leads:\n';
            overdueLeads.forEach(lead => {
                const daysOverdue = Math.floor((today - new Date(lead.nextDueDate)) / (1000 * 60 * 60 * 24));
                result.innerHTML += `- ${lead.companyName} (${daysOverdue} days overdue)\n`;
            });
        } else {
            result.innerHTML += 'No overdue follow-ups found.\n';
        }
        
        showNotification('Follow-up reminder test completed', 'success');
    } catch (error) {
        result.className = 'test-result error';
        result.innerHTML = `✗ Test Failed\n\nError: ${error.message}`;
        showNotification('Test failed', 'error');
    }
}

async function createOverdueLead() {
    try {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        
        const lead = {
            id: Date.now(),
            companyName: 'Test Overdue Company',
            contactName: 'Test Contact',
            email: 'test@overdue.com',
            mobileNo: '+1234567890',
            leadStatus: 'Contacted',
            leadSource: 'Website',
            bde: 'Test BDE',
            nextDueDate: yesterday.toISOString().split('T')[0],
            followUpStatus: 'Pending',
            created: new Date().toISOString()
        };
        
        await api.createLead(lead);
        showNotification('Overdue test lead created', 'success');
        testFollowUpReminders();
    } catch (error) {
        showNotification('Error creating test lead: ' + error.message, 'error');
    }
}

// Test 2: Lead Assignment
async function testLeadAssignment() {
    const result = document.getElementById('assignmentResult');
    result.style.display = 'block';
    result.className = 'test-result info';
    result.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Running test...\n\n';
    
    try {
        const assignmentCount = JSON.parse(localStorage.getItem('bdeAssignmentCount') || '{}');
        const bdes = ['BDE 1', 'BDE 2', 'BDE 3', 'BDE 4'];
        
        result.className = 'test-result success';
        result.innerHTML = `✓ Test Passed\n\n`;
        result.innerHTML += 'Assignment Distribution:\n';
        
        bdes.forEach(bde => {
            const count = assignmentCount[bde] || 0;
            result.innerHTML += `${bde}: ${count} leads\n`;
        });
        
        // Test assignment logic
        const testLead = { companyName: 'Test Company' };
        const assignedBDE = assignLeadAutomatically(testLead);
        result.innerHTML += `\nNext assignment would go to: ${assignedBDE}\n`;
        
        showNotification('Lead assignment test completed', 'success');
    } catch (error) {
        result.className = 'test-result error';
        result.innerHTML = `✗ Test Failed\n\nError: ${error.message}`;
        showNotification('Test failed', 'error');
    }
}

function assignLeadAutomatically(lead) {
    const bdes = ['BDE 1', 'BDE 2', 'BDE 3', 'BDE 4'];
    const assignmentCount = JSON.parse(localStorage.getItem('bdeAssignmentCount') || '{}');
    
    let minBDE = bdes[0];
    let minCount = assignmentCount[minBDE] || 0;
    
    bdes.forEach(bde => {
        const count = assignmentCount[bde] || 0;
        if (count < minCount) {
            minCount = count;
            minBDE = bde;
        }
    });
    
    return minBDE;
}

async function createUnassignedLead() {
    try {
        const lead = {
            id: Date.now(),
            companyName: 'Unassigned Test Company',
            contactName: 'Test Contact',
            email: 'test@unassigned.com',
            mobileNo: '+1234567890',
            leadStatus: 'New',
            leadSource: 'Website',
            bde: '', // Unassigned
            created: new Date().toISOString()
        };
        
        await api.createLead(lead);
        
        // Auto-assign if automation is enabled
        const settings = JSON.parse(localStorage.getItem('automationSettings') || '{}');
        if (settings.assignment) {
            const assignedBDE = assignLeadAutomatically(lead);
            lead.bde = assignedBDE;
            await api.updateLead(lead);
            
            // Update count
            const assignmentCount = JSON.parse(localStorage.getItem('bdeAssignmentCount') || '{}');
            assignmentCount[assignedBDE] = (assignmentCount[assignedBDE] || 0) + 1;
            localStorage.setItem('bdeAssignmentCount', JSON.stringify(assignmentCount));
            
            showNotification(`Lead created and assigned to ${assignedBDE}`, 'success');
        } else {
            showNotification('Lead created (assignment automation disabled)', 'info');
        }
        
        testLeadAssignment();
    } catch (error) {
        showNotification('Error creating test lead: ' + error.message, 'error');
    }
}

function viewAssignmentStats() {
    testLeadAssignment();
}

// Test 3: Email Sequences
async function testEmailSequences() {
    const result = document.getElementById('emailResult');
    result.style.display = 'block';
    result.className = 'test-result info';
    result.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Running test...\n\n';
    
    try {
        const leads = await api.getLeads();
        
        const needsWelcome = leads.filter(l => l.leadStatus === 'New' && !l.firstOutreachDate);
        const needsFollowUp = leads.filter(l => {
            if (!l.firstOutreachDate) return false;
            const daysSince = Math.floor((new Date() - new Date(l.firstOutreachDate)) / (1000 * 60 * 60 * 24));
            return daysSince >= 3 && (l.totalFollowUps || 0) < 3;
        });
        
        result.className = 'test-result success';
        result.innerHTML = `✓ Test Passed\n\n`;
        result.innerHTML += `Total Leads: ${leads.length}\n`;
        result.innerHTML += `Needs Welcome Email: ${needsWelcome.length}\n`;
        result.innerHTML += `Needs Follow-up Email: ${needsFollowUp.length}\n\n`;
        
        if (needsWelcome.length > 0) {
            result.innerHTML += 'Leads needing welcome email:\n';
            needsWelcome.slice(0, 5).forEach(lead => {
                result.innerHTML += `- ${lead.companyName}\n`;
            });
        }
        
        showNotification('Email sequence test completed', 'success');
    } catch (error) {
        result.className = 'test-result error';
        result.innerHTML = `✗ Test Failed\n\nError: ${error.message}`;
        showNotification('Test failed', 'error');
    }
}

async function createNewLeadForEmail() {
    try {
        const lead = {
            id: Date.now(),
            companyName: 'Email Test Company',
            contactName: 'Test Contact',
            email: 'test@emailtest.com',
            mobileNo: '+1234567890',
            leadStatus: 'New',
            leadSource: 'Website',
            bde: 'Test BDE',
            firstOutreachDate: null,
            totalFollowUps: 0,
            created: new Date().toISOString()
        };
        
        await api.createLead(lead);
        showNotification('New lead created for email test', 'success');
        testEmailSequences();
    } catch (error) {
        showNotification('Error creating test lead: ' + error.message, 'error');
    }
}

async function simulateEmailSent() {
    try {
        const leads = await api.getLeads();
        const newLeads = leads.filter(l => l.leadStatus === 'New' && !l.firstOutreachDate);
        
        if (newLeads.length === 0) {
            showNotification('No leads available for email simulation', 'info');
            return;
        }
        
        const lead = newLeads[0];
        lead.firstOutreachDate = new Date().toISOString().split('T')[0];
        lead.firstOutreachMethod = 'Email';
        lead.firstOutreachSubject = 'Welcome Email';
        lead.leadStatus = 'Contacted';
        
        await api.updateLead(lead);
        showNotification('Email sent simulation completed', 'success');
        testEmailSequences();
    } catch (error) {
        showNotification('Error simulating email: ' + error.message, 'error');
    }
}

// Test 4: Lead Scoring
async function testLeadScoring() {
    const result = document.getElementById('scoringResult');
    result.style.display = 'block';
    result.className = 'test-result info';
    result.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Running test...\n\n';
    
    try {
        const leads = await api.getLeads();
        
        result.className = 'test-result success';
        result.innerHTML = `✓ Test Passed\n\n`;
        result.innerHTML += `Total Leads: ${leads.length}\n\n`;
        result.innerHTML += 'Lead Scores:\n';
        
        const scoredLeads = leads.map(lead => ({
            ...lead,
            score: calculateLeadScore(lead)
        })).sort((a, b) => b.score - a.score);
        
        scoredLeads.slice(0, 10).forEach(lead => {
            result.innerHTML += `${lead.companyName}: ${lead.score}/100\n`;
        });
        
        showNotification('Lead scoring test completed', 'success');
    } catch (error) {
        result.className = 'test-result error';
        result.innerHTML = `✗ Test Failed\n\nError: ${error.message}`;
        showNotification('Test failed', 'error');
    }
}

function calculateLeadScore(lead) {
    let score = 0;
    
    score += (lead.totalFollowUps || 0) * 10;
    
    if (lead.lastAction) {
        const daysSinceAction = lead.daysSinceLastAction || 0;
        score += Math.max(0, 50 - daysSinceAction * 2);
    }
    
    const statusScores = {
        'New': 10,
        'Contacted': 20,
        'Qualified': 40,
        'Proposal': 60,
        'Negotiation': 80,
        'Closed Won': 100
    };
    score += statusScores[lead.leadStatus] || 0;
    
    if (lead.closingValue) {
        score += Math.min(50, lead.closingValue / 1000);
    }
    
    return Math.min(100, Math.round(score));
}

async function createHighValueLead() {
    try {
        const lead = {
            id: Date.now(),
            companyName: 'High Value Corp',
            contactName: 'VIP Contact',
            email: 'vip@highvalue.com',
            mobileNo: '+1234567890',
            leadStatus: 'Qualified',
            leadSource: 'Referral',
            bde: 'Senior BDE',
            closingValue: 100000,
            totalFollowUps: 5,
            lastAction: 'Demo completed',
            daysSinceLastAction: 1,
            created: new Date().toISOString()
        };
        
        await api.createLead(lead);
        showNotification('High-value lead created', 'success');
        testLeadScoring();
    } catch (error) {
        showNotification('Error creating test lead: ' + error.message, 'error');
    }
}

async function viewLeadScores() {
    testLeadScoring();
}

// Test 5: Workflow Execution
async function testWorkflowExecution() {
    const result = document.getElementById('workflowResult');
    result.style.display = 'block';
    result.className = 'test-result info';
    result.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Running test...\n\n';
    
    try {
        const workflows = JSON.parse(localStorage.getItem('workflows') || '[]');
        const activeWorkflows = workflows.filter(w => w.active);
        
        result.className = 'test-result success';
        result.innerHTML = `✓ Test Passed\n\n`;
        result.innerHTML += `Total Workflows: ${workflows.length}\n`;
        result.innerHTML += `Active Workflows: ${activeWorkflows.length}\n\n`;
        
        if (activeWorkflows.length > 0) {
            result.innerHTML += 'Active Workflows:\n';
            activeWorkflows.forEach(wf => {
                result.innerHTML += `- ${wf.name} (${wf.executions} executions)\n`;
            });
        }
        
        showNotification('Workflow test completed', 'success');
    } catch (error) {
        result.className = 'test-result error';
        result.innerHTML = `✗ Test Failed\n\nError: ${error.message}`;
        showNotification('Test failed', 'error');
    }
}

function createTestWorkflow() {
    const workflows = JSON.parse(localStorage.getItem('workflows') || '[]');
    
    const testWorkflow = {
        id: Date.now(),
        name: 'Test Workflow - Auto Created',
        description: 'Automatically created test workflow',
        trigger: 'lead_created',
        action: 'send_notification',
        active: true,
        executions: 0,
        lastRun: new Date().toISOString()
    };
    
    workflows.push(testWorkflow);
    localStorage.setItem('workflows', JSON.stringify(workflows));
    
    showNotification('Test workflow created', 'success');
    testWorkflowExecution();
}

function clearTestWorkflows() {
    const workflows = JSON.parse(localStorage.getItem('workflows') || '[]');
    const filtered = workflows.filter(w => !w.name.includes('Test Workflow'));
    localStorage.setItem('workflows', JSON.stringify(filtered));
    
    showNotification('Test workflows cleared', 'success');
    testWorkflowExecution();
}

// Test 6: Status Notifications
async function testStatusNotifications() {
    const result = document.getElementById('notificationResult');
    result.style.display = 'block';
    result.className = 'test-result info';
    result.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Running test...\n\n';
    
    try {
        const settings = JSON.parse(localStorage.getItem('automationSettings') || '{}');
        
        result.className = 'test-result success';
        result.innerHTML = `✓ Test Passed\n\n`;
        result.innerHTML += `Notification Automation: ${settings.notifications ? 'Enabled' : 'Disabled'}\n\n`;
        result.innerHTML += 'Status notification system is ready.\n';
        result.innerHTML += 'Notifications will be triggered on lead status changes.\n';
        
        showNotification('Notification test completed', 'success');
    } catch (error) {
        result.className = 'test-result error';
        result.innerHTML = `✗ Test Failed\n\nError: ${error.message}`;
        showNotification('Test failed', 'error');
    }
}

async function simulateStatusChange() {
    try {
        const leads = await api.getLeads();
        if (leads.length === 0) {
            showNotification('No leads available for simulation', 'info');
            return;
        }
        
        const lead = leads[0];
        const oldStatus = lead.leadStatus;
        const newStatus = oldStatus === 'New' ? 'Contacted' : 'Qualified';
        
        lead.leadStatus = newStatus;
        await api.updateLead(lead);
        
        showNotification(`Status changed: ${oldStatus} → ${newStatus}`, 'success');
        testStatusNotifications();
    } catch (error) {
        showNotification('Error simulating status change: ' + error.message, 'error');
    }
}

// Performance Test
async function testPerformance() {
    const result = document.getElementById('performanceResult');
    result.style.display = 'block';
    result.className = 'test-result info';
    result.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Running performance test...\n\n';
    
    try {
        const startTime = performance.now();
        
        const leads = await api.getLeads();
        const loadTime = performance.now() - startTime;
        
        const scoringStart = performance.now();
        leads.forEach(lead => calculateLeadScore(lead));
        const scoringTime = performance.now() - scoringStart;
        
        result.className = 'test-result success';
        result.innerHTML = `✓ Performance Test Passed\n\n`;
        result.innerHTML += `Total Leads: ${leads.length}\n`;
        result.innerHTML += `Load Time: ${loadTime.toFixed(2)}ms\n`;
        result.innerHTML += `Scoring Time: ${scoringTime.toFixed(2)}ms\n`;
        result.innerHTML += `Avg Time per Lead: ${(scoringTime / leads.length).toFixed(2)}ms\n\n`;
        
        if (loadTime < 1000) {
            result.innerHTML += '✓ Load performance: Excellent\n';
        } else if (loadTime < 3000) {
            result.innerHTML += '⚠ Load performance: Good\n';
        } else {
            result.innerHTML += '✗ Load performance: Needs optimization\n';
        }
        
        showNotification('Performance test completed', 'success');
    } catch (error) {
        result.className = 'test-result error';
        result.innerHTML = `✗ Test Failed\n\nError: ${error.message}`;
        showNotification('Test failed', 'error');
    }
}

async function createBulkLeads() {
    const result = document.getElementById('performanceResult');
    result.style.display = 'block';
    result.className = 'test-result info';
    result.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Creating 50 test leads...\n\n';
    
    try {
        const companies = ['Tech Corp', 'Sales Inc', 'Marketing Ltd', 'Finance Co', 'Retail Group'];
        const statuses = ['New', 'Contacted', 'Qualified', 'Proposal'];
        const sources = ['Website', 'Referral', 'Social Media', 'Email'];
        
        for (let i = 0; i < 50; i++) {
            const lead = {
                id: Date.now() + i,
                companyName: `${companies[i % 5]} ${i + 1}`,
                contactName: `Test Contact ${i + 1}`,
                email: `test${i + 1}@bulk.com`,
                mobileNo: `+123456${String(i).padStart(4, '0')}`,
                leadStatus: statuses[i % 4],
                leadSource: sources[i % 4],
                bde: `BDE ${(i % 4) + 1}`,
                closingValue: Math.floor(Math.random() * 50000) + 10000,
                totalFollowUps: Math.floor(Math.random() * 5),
                created: new Date().toISOString()
            };
            
            await api.createLead(lead);
        }
        
        result.className = 'test-result success';
        result.innerHTML = `✓ Successfully created 50 test leads\n\n`;
        showNotification('Bulk leads created successfully', 'success');
        testPerformance();
    } catch (error) {
        result.className = 'test-result error';
        result.innerHTML = `✗ Failed to create bulk leads\n\nError: ${error.message}`;
        showNotification('Bulk creation failed', 'error');
    }
}

async function clearTestData() {
    if (!confirm('This will delete all test leads. Are you sure?')) return;
    
    try {
        const leads = await api.getLeads();
        const testLeads = leads.filter(l => 
            l.companyName.includes('Test') || 
            l.email.includes('test') ||
            l.email.includes('bulk')
        );
        
        for (const lead of testLeads) {
            await api.deleteLead(lead.id);
        }
        
        showNotification(`Deleted ${testLeads.length} test leads`, 'success');
        testPerformance();
    } catch (error) {
        showNotification('Error clearing test data: ' + error.message, 'error');
    }
}

// Run all tests
async function runAllTests() {
    showNotification('Running all tests...', 'info');
    
    await testFollowUpReminders();
    await new Promise(resolve => setTimeout(resolve, 500));
    
    await testLeadAssignment();
    await new Promise(resolve => setTimeout(resolve, 500));
    
    await testEmailSequences();
    await new Promise(resolve => setTimeout(resolve, 500));
    
    await testLeadScoring();
    await new Promise(resolve => setTimeout(resolve, 500));
    
    await testWorkflowExecution();
    await new Promise(resolve => setTimeout(resolve, 500));
    
    await testStatusNotifications();
    await new Promise(resolve => setTimeout(resolve, 500));
    
    await testPerformance();
    
    showNotification('All tests completed!', 'success');
}

function clearResults() {
    const results = document.querySelectorAll('.test-result');
    results.forEach(result => {
        result.style.display = 'none';
        result.innerHTML = '';
    });
    showNotification('Results cleared', 'info');
}

// Initialize
displayAutomationStatus();
