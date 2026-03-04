// Comprehensive Leads Management
checkAuth();

let allLeads = [];
let filteredLeads = [];
let editingLeadId = null;

// Pagination variables
let currentPage = 1;
const leadsPerPage = 10;

async function loadLeads() {
    try {
        allLeads = await api.getLeads();
        allLeads.reverse(); // NEW LEADS AT TOP
        filteredLeads = [...allLeads];
        displayLeadsWithPagination(filteredLeads);
        loadAssignees();
    } catch (error) {
        console.error('Error loading leads:', error);
    }
}

function displayLeads(leads) {
    const tbody = document.getElementById('leadsTableBody');
    
    if (leads.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align:center">No leads found</td></tr>';
        return;
    }
    
    tbody.innerHTML = leads.map(lead => `
        <tr>
            <td>${lead.id || 'N/A'}</td>
            <td>${lead.companyName || 'N/A'}</td>
            <td>${lead.contactName || 'N/A'}</td>
            <td>${lead.email || 'N/A'}</td>
            <td>${lead.mobileNo || 'N/A'}</td>
            <td><span class="status-badge ${(lead.leadStatus || 'new').toLowerCase().replace(' ', '-')}">${lead.leadStatus || 'New'}</span></td>
            <td>${lead.bde || 'Unassigned'}</td>
            <td>
                <button class="action-btn" onclick="viewLead(${lead.id})" title="View Details">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="action-btn" onclick="editLead(${lead.id})" title="Edit">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="action-btn" onclick="deleteLead(${lead.id})" title="Delete">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

async function loadAssignees() {
    const users = await api.getUsers();
    const select = document.getElementById('bde');
    select.innerHTML = '<option value="">Select BDE</option>' + 
        users.map(u => `<option value="${u.name}">${u.name}</option>`).join('');
}

function openLeadModal() {
    editingLeadId = null;
    document.getElementById('modalTitle').textContent = 'Add New Lead';
    document.getElementById('leadForm').reset();
    document.getElementById('leadModal').classList.add('active');
}

function closeLeadModal() {
    document.getElementById('leadModal').classList.remove('active');
}

function viewLead(id) {
    const lead = allLeads.find(l => l.id === id);
    if (!lead) return;
    
    // Populate all view fields
    document.getElementById('viewLeadId').textContent = lead.id || 'N/A';
    document.getElementById('viewCompanyName').textContent = lead.companyName || 'N/A';
    document.getElementById('viewWebsite').textContent = lead.website || 'N/A';
    document.getElementById('viewIndustry').textContent = lead.industry || 'N/A';
    document.getElementById('viewLocation').textContent = lead.location || 'N/A';
    document.getElementById('viewCountry').textContent = lead.country || 'N/A';
    document.getElementById('viewRevenue').textContent = lead.revenue || 'N/A';
    document.getElementById('viewEmployeeCount').textContent = lead.employeeCount || 'N/A';
    document.getElementById('viewErp').textContent = lead.erp || 'N/A';
    
    document.getElementById('viewContactName').textContent = lead.contactName || 'N/A';
    document.getElementById('viewDesignation').textContent = lead.designation || 'N/A';
    document.getElementById('viewEmail').textContent = lead.email || 'N/A';
    document.getElementById('viewMobileNo').textContent = lead.mobileNo || 'N/A';
    document.getElementById('viewDirectValidation').textContent = lead.directValidation || 'N/A';
    document.getElementById('viewLinkedin').textContent = lead.linkedin || 'N/A';
    
    document.getElementById('viewLeadSource').textContent = lead.leadSource || 'N/A';
    document.getElementById('viewLeadStatus').innerHTML = `<span class="status-badge ${(lead.leadStatus || 'new').toLowerCase().replace(' ', '-')}">${lead.leadStatus || 'New'}</span>`;
    
    // Display temperature with icon
    const tempIcons = { 'Hot': '🔥', 'Warm': '☀️', 'Cold': '❄️' };
    const tempColors = { 'Hot': '#ef4444', 'Warm': '#f59e0b', 'Cold': '#3b82f6' };
    const temp = lead.temperature || 'Cold';
    document.getElementById('viewTemperature').innerHTML = `<span style="color: ${tempColors[temp]}; font-weight: 600;">${tempIcons[temp]} ${temp}</span>`;
    
    document.getElementById('viewBde').textContent = lead.bde || 'Unassigned';
    document.getElementById('viewDataStatus').textContent = lead.dataStatus || 'N/A';
    document.getElementById('viewDbDate').textContent = lead.dbDate ? formatDate(lead.dbDate) : 'N/A';
    document.getElementById('viewFullRecordFlag').textContent = lead.fullRecordFlag || 'N/A';
    document.getElementById('viewLeadCreated').textContent = formatDate(lead.created);
    document.getElementById('viewAgeingBucket').textContent = lead.ageingBucket || 'N/A';
    
    document.getElementById('viewFirstOutreachDate').textContent = lead.firstOutreachDate ? formatDate(lead.firstOutreachDate) : 'N/A';
    document.getElementById('viewFirstOutreachMethod').textContent = lead.firstOutreachMethod || 'N/A';
    document.getElementById('viewFirstOutreachSubject').textContent = lead.firstOutreachSubject || 'N/A';
    
    document.getElementById('viewTotalFollowUps').textContent = lead.totalFollowUps || '0';
    document.getElementById('viewLastAction').textContent = lead.lastAction || 'N/A';
    document.getElementById('viewDaysSinceLastAction').textContent = lead.daysSinceLastAction || '0';
    document.getElementById('viewNextDueDate').textContent = lead.nextDueDate ? formatDate(lead.nextDueDate) : 'N/A';
    document.getElementById('viewFollowUpStatus').textContent = lead.followUpStatus || 'N/A';
    document.getElementById('viewOverdueDays').textContent = lead.overdueDays || '0';
    document.getElementById('viewFollowUpPriority').textContent = lead.followUpPriority || 'N/A';
    document.getElementById('viewFollowUpVolume').textContent = lead.followUpVolume || 'N/A';
    
    document.getElementById('viewProspectComment').textContent = lead.prospectComment || 'No comments';
    document.getElementById('viewBdeRemark').textContent = lead.bdeRemark || 'No remarks';
    
    document.getElementById('viewClosingDate').textContent = lead.closingDate ? formatDate(lead.closingDate) : 'N/A';
    document.getElementById('viewFinalStatus').textContent = lead.finalStatus || 'N/A';
    document.getElementById('viewClosedWon').textContent = lead.finalStatus === 'Won' ? 'Yes' : 'No';
    document.getElementById('viewClosingValue').textContent = lead.closingValue ? '$' + Number(lead.closingValue).toLocaleString() : 'N/A';
    document.getElementById('viewTargetAchieved').textContent = lead.targetAchieved || 'N/A';
    document.getElementById('viewDaysToClose').textContent = lead.daysToClose || 'N/A';
    
    window.currentViewLeadId = id;
    document.getElementById('viewLeadModal').classList.add('active');
}

function closeViewLeadModal() {
    document.getElementById('viewLeadModal').classList.remove('active');
}

function editLeadFromView() {
    closeViewLeadModal();
    editLead(window.currentViewLeadId);
}

function editLead(id) {
    const lead = allLeads.find(l => l.id === id);
    if (!lead) return;
    
    editingLeadId = id;
    document.getElementById('modalTitle').textContent = 'Edit Lead';
    
    // Populate all fields
    const fields = {
        leadId: lead.id,
        companyName: lead.companyName,
        website: lead.website,
        industry: lead.industry,
        erp: lead.erp,
        location: lead.location,
        country: lead.country,
        revenue: lead.revenue,
        employeeCount: lead.employeeCount,
        contactName: lead.contactName,
        designation: lead.designation,
        email: lead.email,
        mobileNo: lead.mobileNo,
        directValidation: lead.directValidation,
        linkedin: lead.linkedin,
        leadSource: lead.leadSource,
        leadStatus: lead.leadStatus,
        temperature: lead.temperature || 'Cold',
        bde: lead.bde,
        dataStatus: lead.dataStatus,
        dbDate: lead.dbDate,
        fullRecordFlag: lead.fullRecordFlag,
        firstOutreachDate: lead.firstOutreachDate,
        firstOutreachMethod: lead.firstOutreachMethod,
        firstOutreachSubject: lead.firstOutreachSubject,
        nextDueDate: lead.nextDueDate,
        followUpStatus: lead.followUpStatus,
        followUpPriority: lead.followUpPriority,
        totalFollowUps: lead.totalFollowUps,
        lastAction: lead.lastAction,
        prospectComment: lead.prospectComment,
        bdeRemark: lead.bdeRemark,
        closingDate: lead.closingDate,
        closingValue: lead.closingValue,
        targetAchieved: lead.targetAchieved,
        finalStatus: lead.finalStatus
    };
    
    Object.keys(fields).forEach(key => {
        const element = document.getElementById(key);
        if (element && fields[key] !== undefined) {
            element.value = fields[key] || '';
        }
    });
    
    document.getElementById('leadModal').classList.add('active');
}

async function deleteLead(id) {
    if (!confirm('Are you sure you want to delete this lead?')) return;
    
    try {
        await api.deleteLead(id);
        showNotification('Lead deleted successfully');
        loadLeads();
    } catch (error) {
        showNotification('Error deleting lead', 'error');
    }
}

// Form submission
document.getElementById('leadForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const leadData = {
        companyName: document.getElementById('companyName').value,
        website: document.getElementById('website').value,
        industry: document.getElementById('industry').value,
        erp: document.getElementById('erp').value,
        location: document.getElementById('location').value,
        country: document.getElementById('country').value,
        revenue: document.getElementById('revenue').value,
        employeeCount: document.getElementById('employeeCount').value,
        contactName: document.getElementById('contactName').value,
        designation: document.getElementById('designation').value,
        email: document.getElementById('email').value,
        mobileNo: document.getElementById('mobileNo').value,
        directValidation: document.getElementById('directValidation').value,
        linkedin: document.getElementById('linkedin').value,
        leadSource: document.getElementById('leadSource').value,
        leadStatus: document.getElementById('leadStatus').value,
        temperature: document.getElementById('temperature').value,
        bde: document.getElementById('bde').value,
        dataStatus: document.getElementById('dataStatus').value,
        dbDate: document.getElementById('dbDate').value,
        fullRecordFlag: document.getElementById('fullRecordFlag').value,
        firstOutreachDate: document.getElementById('firstOutreachDate').value,
        firstOutreachMethod: document.getElementById('firstOutreachMethod').value,
        firstOutreachSubject: document.getElementById('firstOutreachSubject').value,
        nextDueDate: document.getElementById('nextDueDate').value,
        followUpStatus: document.getElementById('followUpStatus').value,
        followUpPriority: document.getElementById('followUpPriority').value,
        totalFollowUps: document.getElementById('totalFollowUps').value,
        lastAction: document.getElementById('lastAction').value,
        prospectComment: document.getElementById('prospectComment').value,
        bdeRemark: document.getElementById('bdeRemark').value,
        closingDate: document.getElementById('closingDate').value,
        closingValue: document.getElementById('closingValue').value,
        targetAchieved: document.getElementById('targetAchieved').value,
        finalStatus: document.getElementById('finalStatus').value
    };
    
    // Calculate derived fields
    if (leadData.closingDate && leadData.dbDate) {
        const start = new Date(leadData.dbDate);
        const end = new Date(leadData.closingDate);
        leadData.daysToClose = Math.floor((end - start) / (1000 * 60 * 60 * 24));
    }
    
    if (leadData.lastAction) {
        const lastActionDate = new Date(); // Assuming today
        leadData.daysSinceLastAction = Math.floor((new Date() - lastActionDate) / (1000 * 60 * 60 * 24));
    }
    
    if (leadData.nextDueDate) {
        const dueDate = new Date(leadData.nextDueDate);
        const today = new Date();
        const diffDays = Math.floor((dueDate - today) / (1000 * 60 * 60 * 24));
        if (diffDays < 0) {
            leadData.overdueDays = Math.abs(diffDays);
            leadData.followUpStatus = 'Overdue';
        }
    }
    
    // Ageing bucket
    if (leadData.dbDate) {
        const dbDate = new Date(leadData.dbDate);
        const daysSinceCreation = Math.floor((new Date() - dbDate) / (1000 * 60 * 60 * 24));
        if (daysSinceCreation <= 30) leadData.ageingBucket = '0-30 days';
        else if (daysSinceCreation <= 60) leadData.ageingBucket = '31-60 days';
        else if (daysSinceCreation <= 90) leadData.ageingBucket = '61-90 days';
        else leadData.ageingBucket = '90+ days';
    }
    
    try {
        if (editingLeadId) {
            leadData.id = editingLeadId;
            await api.updateLead(leadData);
            showNotification('Lead updated successfully');
        } else {
            await api.createLead(leadData);
            showNotification('Lead created successfully');
        }
        
        closeLeadModal();
        loadLeads();
    } catch (error) {
        showNotification('Error saving lead', 'error');
    }
});

// Search and filter
document.getElementById('searchLead').addEventListener('input', filterLeads);
document.getElementById('statusFilter').addEventListener('change', filterLeads);
document.getElementById('temperatureFilter').addEventListener('change', filterLeads);
document.getElementById('sourceFilter').addEventListener('change', filterLeads);

function filterLeads() {
    const search = document.getElementById('searchLead').value.toLowerCase();
    const status = document.getElementById('statusFilter').value;
    const temperature = document.getElementById('temperatureFilter').value;
    const source = document.getElementById('sourceFilter').value;
    
    const filtered = allLeads.filter(lead => {
        const matchSearch = (lead.companyName && lead.companyName.toLowerCase().includes(search)) || 
                          (lead.contactName && lead.contactName.toLowerCase().includes(search)) ||
                          (lead.email && lead.email.toLowerCase().includes(search));
        const matchStatus = !status || lead.leadStatus === status;
        const matchTemperature = !temperature || lead.temperature === temperature;
        const matchSource = !source || lead.leadSource === source;
        
        return matchSearch && matchStatus && matchTemperature && matchSource;
    });
    
    currentPage = 1; // Reset to first page when filtering
    displayLeadsWithPagination(filtered);
}

loadLeads();


// Import Excel File
async function importExcelFile(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    // Check if SheetJS library is loaded
    if (typeof XLSX === 'undefined') {
        showNotification('Excel library not loaded. Please refresh the page.', 'error');
        return;
    }
    
    const reader = new FileReader();
    
    reader.onload = async function(e) {
        try {
            const data = new Uint8Array(e.target.result);
            const workbook = XLSX.read(data, { type: 'array' });
            
            // Get first sheet
            const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
            const jsonData = XLSX.utils.sheet_to_json(firstSheet);
            
            if (jsonData.length === 0) {
                showNotification('No data found in Excel file', 'error');
                return;
            }
            
            console.log('Excel Data:', jsonData); // Debug log
            
            // Helper function to get value from row with multiple possible column names
            const getValue = (row, ...keys) => {
                for (let key of keys) {
                    if (row[key] !== undefined && row[key] !== null && row[key] !== '') {
                        return row[key];
                    }
                }
                return '';
            };
            
            // Map Excel columns to lead fields
            let importedCount = 0;
            let errorCount = 0;
            
            for (const row of jsonData) {
                try {
                    const lead = {
                        id: Date.now() + Math.random(),
                        // Company Information
                        companyName: getValue(row, 'Company Name', 'companyName', 'company', 'Company'),
                        website: getValue(row, 'Website', 'website', 'web', 'Web'),
                        industry: getValue(row, 'Industry', 'industry'),
                        location: getValue(row, 'Location', 'location', 'city', 'City'),
                        country: getValue(row, 'Country', 'country'),
                        revenue: getValue(row, 'Revenue', 'revenue'),
                        employeeCount: getValue(row, 'Employee Count', 'employeeCount', 'employees', 'Employees'),
                        erp: getValue(row, 'ERP', 'erp'),
                        
                        // Contact Information
                        contactName: getValue(row, 'Contact Name', 'contactName', 'name', 'Name', 'contact', 'Contact'),
                        designation: getValue(row, 'Designation', 'designation', 'title', 'Title', 'position', 'Position'),
                        email: getValue(row, 'Email', 'email', 'Email Address', 'emailAddress'),
                        mobileNo: getValue(row, 'Mobile No', 'mobileNo', 'Mobile', 'mobile', 'phone', 'Phone', 'contact number', 'Contact Number'),
                        directValidation: getValue(row, 'Direct Validation', 'directValidation'),
                        linkedin: getValue(row, 'LinkedIn', 'linkedin', 'LinkedIn URL', 'linkedinUrl'),
                        
                        // Lead Management
                        leadSource: getValue(row, 'Lead Source', 'leadSource', 'source', 'Source') || 'Website',
                        leadStatus: getValue(row, 'Lead Status', 'leadStatus', 'status', 'Status') || 'New',
                        temperature: getValue(row, 'Lead Temperature', 'leadTemperature', 'Temperature', 'temperature', 'temp', 'Temp') || 'Cold',
                        bde: getValue(row, 'BDE', 'bde', 'assigned to', 'Assigned To', 'assignee', 'Assignee') || 'Unassigned',
                        dataStatus: getValue(row, 'Data Status', 'dataStatus'),
                        dbDate: getValue(row, 'DB Date', 'dbDate', 'database date', 'Database Date') || new Date().toISOString().split('T')[0],
                        fullRecordFlag: getValue(row, 'Full Record Flag', 'fullRecordFlag') || 'No',
                        leadCreatedDate: getValue(row, 'Lead Created Date', 'leadCreatedDate', 'created date', 'Created Date', 'created', 'Created') || new Date().toISOString().split('T')[0],
                        ageingBucket: getValue(row, 'Ageing Bucket', 'ageingBucket', 'ageing', 'Ageing'),
                        
                        // Outreach Information
                        firstOutreachDate: getValue(row, 'First Outreach Date', 'firstOutreachDate'),
                        firstOutreachMethod: getValue(row, 'First Outreach Method', 'firstOutreachMethod'),
                        firstOutreachSubject: getValue(row, 'First Outreach Subject', 'firstOutreachSubject'),
                        
                        // Follow-up Information
                        totalFollowUps: getValue(row, 'Total Follow-ups', 'totalFollowUps', 'follow ups', 'Follow Ups') || 0,
                        lastAction: getValue(row, 'Last Action', 'lastAction'),
                        daysSinceLastAction: getValue(row, 'Days Since Last Action', 'daysSinceLastAction') || 0,
                        nextDueDate: getValue(row, 'Next Due Date', 'nextDueDate', 'due date', 'Due Date'),
                        followUpStatus: getValue(row, 'Follow-up Status', 'followUpStatus', 'Follow Up Status'),
                        overdueDays: getValue(row, 'Overdue Days', 'overdueDays') || 0,
                        followUpPriority: getValue(row, 'Follow-up Priority', 'followUpPriority', 'priority', 'Priority') || 'Medium',
                        followUpVolume: getValue(row, 'Follow-up Volume', 'followUpVolume') || 0,
                        
                        // Comments
                        prospectComment: getValue(row, 'Prospect Comment', 'prospectComment', 'comment', 'Comment', 'notes', 'Notes'),
                        bdeRemark: getValue(row, 'BDE Remark', 'bdeRemark', 'remark', 'Remark', 'remarks', 'Remarks'),
                        
                        // Closing Information
                        closingDate: getValue(row, 'Closing Date', 'closingDate', 'close date', 'Close Date'),
                        finalStatus: getValue(row, 'Final Status', 'finalStatus'),
                        closedWon: getValue(row, 'Closed Won', 'closedWon') || 'No',
                        closingValue: getValue(row, 'Closing Value', 'closingValue', 'value', 'Value', 'amount', 'Amount') || 0,
                        targetAchieved: getValue(row, 'Target Achieved', 'targetAchieved') || 'No',
                        daysToClose: getValue(row, 'Days to Close', 'daysToClose') || 0,
                        
                        created: new Date().toISOString()
                    };
                    
                    console.log('Importing lead:', lead); // Debug log
                    
                    await api.createLead(lead);
                    importedCount++;
                } catch (err) {
                    console.error('Error importing row:', err, row);
                    errorCount++;
                }
            }
            
            // Reset file input
            event.target.value = '';
            
            // Show results
            if (importedCount > 0) {
                showNotification(`Successfully imported ${importedCount} leads${errorCount > 0 ? ` (${errorCount} errors)` : ''}`, 'success');
                loadLeads();
            } else {
                showNotification('No leads were imported. Please check the Excel format.', 'error');
            }
            
        } catch (error) {
            console.error('Error reading Excel file:', error);
            showNotification('Error reading Excel file. Please check the format.', 'error');
        }
    };
    
    reader.readAsArrayBuffer(file);
}

// Notification function is now loaded from js/notifications.js
// No need to redefine it here


// Download Excel Template
function downloadExcelTemplate() {
    if (typeof XLSX === 'undefined') {
        showNotification('Excel library not loaded. Please refresh the page.', 'error');
        return;
    }
    
    // Create sample data with all fields
    const templateData = [
        {
            'Lead ID': 'LEAD001',
            'Company Name': 'Sample Company Inc',
            'Website': 'www.samplecompany.com',
            'Industry': 'Technology',
            'Location': 'New York',
            'Country': 'USA',
            'Revenue': '$1M-$5M',
            'Employee Count': '50-100',
            'ERP': 'SAP',
            'Contact Name': 'John Doe',
            'Designation': 'CEO',
            'Email': 'john@samplecompany.com',
            'Mobile No': '+1234567890',
            'Direct Validation': 'Yes',
            'LinkedIn': 'linkedin.com/in/johndoe',
            'Lead Source': 'Website',
            'Lead Status': 'New',
            'Lead Temperature': 'Warm',
            'BDE': 'Sales Rep 1',
            'Data Status': 'Complete',
            'DB Date': '2024-01-15',
            'Full Record Flag': 'Yes',
            'Lead Created Date': '2024-01-15',
            'Ageing Bucket': '0-30 days',
            'First Outreach Date': '2024-01-16',
            'First Outreach Method': 'Email',
            'First Outreach Subject': 'Introduction to our services',
            'Total Follow-ups': 3,
            'Last Action': 'Email sent',
            'Days Since Last Action': 5,
            'Next Due Date': '2024-02-01',
            'Follow-up Status': 'Pending',
            'Overdue Days': 0,
            'Follow-up Priority': 'High',
            'Follow-up Volume': 2,
            'Prospect Comment': 'Interested in Q2',
            'BDE Remark': 'Good prospect',
            'Closing Date': '',
            'Final Status': '',
            'Closed Won': 'No',
            'Closing Value': 0,
            'Target Achieved': 'No',
            'Days to Close': 0
        }
    ];
    
    // Create worksheet
    const ws = XLSX.utils.json_to_sheet(templateData);
    
    // Set column widths
    const colWidths = [
        { wch: 12 }, { wch: 25 }, { wch: 25 }, { wch: 15 }, { wch: 15 },
        { wch: 12 }, { wch: 15 }, { wch: 15 }, { wch: 10 }, { wch: 20 },
        { wch: 15 }, { wch: 25 }, { wch: 15 }, { wch: 15 }, { wch: 25 },
        { wch: 15 }, { wch: 15 }, { wch: 15 }, { wch: 15 }, { wch: 12 },
        { wch: 15 }, { wch: 15 }, { wch: 15 }, { wch: 15 }, { wch: 20 },
        { wch: 25 }, { wch: 12 }, { wch: 20 }, { wch: 20 }, { wch: 15 },
        { wch: 15 }, { wch: 15 }, { wch: 15 }, { wch: 15 }, { wch: 25 },
        { wch: 20 }, { wch: 15 }, { wch: 15 }, { wch: 12 }, { wch: 15 },
        { wch: 15 }, { wch: 12 }
    ];
    ws['!cols'] = colWidths;
    
    // Create workbook
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Leads Template');
    
    // Download
    XLSX.writeFile(wb, 'Leads_Import_Template.xlsx');
    showNotification('Template downloaded successfully!', 'success');
}

// View all contacts for the current lead
function viewAllContactsForLead() {
    const leadId = window.currentViewLeadId;
    if (leadId) {
        // Store the lead ID in sessionStorage so contacts page can filter
        sessionStorage.setItem('filterLeadId', leadId);
        window.location.href = 'contacts.html';
    }
}


// Pagination Functions
function displayLeadsWithPagination(leads) {
    filteredLeads = leads;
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
    
    if (totalPages <= 1) {
        container.innerHTML = '';
        return;
    }
    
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
            html += `<span style="padding: 8px; color: var(--text-muted);">...</span>`;
        }
    }
    
    // Next button
    html += `<button class="pagination-btn" onclick="goToPage(${currentPage + 1})" ${currentPage === totalPages ? 'disabled' : ''}>
        Next <i class="fas fa-chevron-right"></i>
    </button>`;
    
    container.innerHTML = html;
}

function updatePaginationInfo(start, end, total) {
    const startEl = document.getElementById('showingStart');
    const endEl = document.getElementById('showingEnd');
    const totalEl = document.getElementById('totalLeads');
    
    if (startEl) startEl.textContent = start;
    if (endEl) endEl.textContent = end;
    if (totalEl) totalEl.textContent = total;
}

function goToPage(page) {
    const totalPages = Math.ceil(filteredLeads.length / leadsPerPage);
    if (page < 1 || page > totalPages) return;
    
    currentPage = page;
    displayLeadsWithPagination(filteredLeads);
    
    // Scroll to top of table
    const tableContainer = document.querySelector('.table-container');
    if (tableContainer) {
        tableContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}
