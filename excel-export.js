// Excel Export Functionality using SheetJS

// Function to convert JSON to Excel and download
function exportToExcel(data, filename, sheetName = 'Sheet1') {
    if (!data || data.length === 0) {
        showNotification('No data to export', 'error');
        return;
    }

    // Create workbook
    const wb = XLSX.utils.book_new();
    
    // Convert JSON to worksheet
    const ws = XLSX.utils.json_to_sheet(data);
    
    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(wb, ws, sheetName);
    
    // Generate Excel file and trigger download
    XLSX.writeFile(wb, filename + '.xlsx');
    
    showNotification('Excel file downloaded successfully!');
}

// Export Leads to Excel
function exportLeadsToExcel() {
    const leads = JSON.parse(localStorage.getItem('leads') || '[]');
    
    if (leads.length === 0) {
        showNotification('No leads to export', 'error');
        return;
    }
    
    // Format data for Excel with ALL comprehensive fields
    const excelData = leads.map(lead => ({
        'Lead ID': lead.id || '',
        'Company Name': lead.companyName || '',
        'Website': lead.website || '',
        'Industry': lead.industry || '',
        'Location': lead.location || '',
        'Country': lead.country || '',
        'Revenue': lead.revenue || '',
        'Employee Count': lead.employeeCount || '',
        'ERP System': lead.erp || '',
        'Contact Name': lead.contactName || '',
        'Designation': lead.designation || '',
        'Email': lead.email || '',
        'Mobile Number': lead.mobileNo || '',
        'Direct Validation': lead.directValidation || '',
        'LinkedIn': lead.linkedin || '',
        'DB Date': lead.dbDate || '',
        'Data Status': lead.dataStatus || '',
        'Assigned BDE': lead.bde || '',
        'Full Record Flag': lead.fullRecordFlag || '',
        'Lead Source': lead.leadSource || '',
        'Lead Status': lead.leadStatus || '',
        'Lead Temperature': lead.temperature || 'Cold',
        'First Outreach Date': lead.firstOutreachDate || '',
        'First Outreach Method': lead.firstOutreachMethod || '',
        'First Outreach Subject': lead.firstOutreachSubject || '',
        'Prospect Comment': lead.prospectComment || '',
        'BDE Remark': lead.bdeRemark || '',
        'Last Action': lead.lastAction || '',
        'Total Follow-ups': lead.totalFollowUps || '0',
        'Days Since Last Action': lead.daysSinceLastAction || '0',
        'Next Due Date': lead.nextDueDate || '',
        'Follow-up Status': lead.followUpStatus || '',
        'Overdue Days': lead.overdueDays || '0',
        'Ageing Bucket': lead.ageingBucket || '',
        'Follow-up Priority': lead.followUpPriority || '',
        'Follow-up Volume (Monthly)': lead.followUpVolume || '',
        'Lead Created Date': formatDate(lead.created),
        'Closing Date': lead.closingDate || '',
        'Final Status': lead.finalStatus || '',
        'Closed Won': lead.finalStatus === 'Won' ? 'Yes' : 'No',
        'Closing Value': lead.closingValue || '',
        'Target Achieved': lead.targetAchieved || '',
        'Days to Close': lead.daysToClose || ''
    }));
    
    exportToExcel(excelData, 'CRM_Leads_Complete_' + new Date().toISOString().split('T')[0], 'Leads');
}

// Export Customers to Excel
function exportCustomersToExcel() {
    const customers = JSON.parse(localStorage.getItem('customers') || '[]');
    
    if (customers.length === 0) {
        showNotification('No customers to export', 'error');
        return;
    }
    
    const excelData = customers.map(customer => ({
        'Name': customer.name,
        'Email': customer.email,
        'Phone': customer.phone || 'N/A',
        'Company': customer.company || 'N/A',
        'Address': customer.address || 'N/A',
        'Notes': customer.notes || '',
        'Created Date': formatDate(customer.created)
    }));
    
    exportToExcel(excelData, 'CRM_Customers_' + new Date().toISOString().split('T')[0], 'Customers');
}

// Export Tasks to Excel
function exportTasksToExcel() {
    const tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
    
    if (tasks.length === 0) {
        showNotification('No tasks to export', 'error');
        return;
    }
    
    const excelData = tasks.map(task => ({
        'Title': task.title,
        'Description': task.description || '',
        'Assigned To': task.assignee,
        'Priority': task.priority,
        'Status': task.status,
        'Due Date': formatDate(task.dueDate),
        'Reminder': task.reminder ? 'Yes' : 'No',
        'Created Date': formatDate(task.created)
    }));
    
    exportToExcel(excelData, 'CRM_Tasks_' + new Date().toISOString().split('T')[0], 'Tasks');
}

// Export Deals to Excel
function exportDealsToExcel() {
    const deals = JSON.parse(localStorage.getItem('deals') || '[]');
    
    if (deals.length === 0) {
        showNotification('No deals to export', 'error');
        return;
    }
    
    const excelData = deals.map(deal => ({
        'Deal Name': deal.name,
        'Customer': deal.customer,
        'Amount': '$' + deal.amount.toLocaleString(),
        'Stage': deal.stage,
        'Expected Close Date': deal.closeDate ? formatDate(deal.closeDate) : 'N/A',
        'Notes': deal.notes || '',
        'Created Date': formatDate(deal.created)
    }));
    
    exportToExcel(excelData, 'CRM_Deals_' + new Date().toISOString().split('T')[0], 'Deals');
}

// Export All Data (Multiple Sheets)
function exportAllDataToExcel() {
    const leads = JSON.parse(localStorage.getItem('leads') || '[]');
    const customers = JSON.parse(localStorage.getItem('customers') || '[]');
    const tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
    const deals = JSON.parse(localStorage.getItem('deals') || '[]');
    
    // Create workbook
    const wb = XLSX.utils.book_new();
    
    // Add Leads sheet
    if (leads.length > 0) {
        const leadsData = leads.map(lead => ({
            'Name': lead.name,
            'Email': lead.email,
            'Phone': lead.phone || 'N/A',
            'Company': lead.company || 'N/A',
            'Source': lead.source,
            'Status': lead.status,
            'Assigned To': lead.assignee || 'Unassigned',
            'Created Date': formatDate(lead.created)
        }));
        const wsLeads = XLSX.utils.json_to_sheet(leadsData);
        XLSX.utils.book_append_sheet(wb, wsLeads, 'Leads');
    }
    
    // Add Customers sheet
    if (customers.length > 0) {
        const customersData = customers.map(customer => ({
            'Name': customer.name,
            'Email': customer.email,
            'Phone': customer.phone || 'N/A',
            'Company': customer.company || 'N/A',
            'Created Date': formatDate(customer.created)
        }));
        const wsCustomers = XLSX.utils.json_to_sheet(customersData);
        XLSX.utils.book_append_sheet(wb, wsCustomers, 'Customers');
    }
    
    // Add Tasks sheet
    if (tasks.length > 0) {
        const tasksData = tasks.map(task => ({
            'Title': task.title,
            'Assigned To': task.assignee,
            'Priority': task.priority,
            'Status': task.status,
            'Due Date': formatDate(task.dueDate)
        }));
        const wsTasks = XLSX.utils.json_to_sheet(tasksData);
        XLSX.utils.book_append_sheet(wb, wsTasks, 'Tasks');
    }
    
    // Add Deals sheet
    if (deals.length > 0) {
        const dealsData = deals.map(deal => ({
            'Deal Name': deal.name,
            'Customer': deal.customer,
            'Amount': '$' + deal.amount.toLocaleString(),
            'Stage': deal.stage,
            'Created Date': formatDate(deal.created)
        }));
        const wsDeals = XLSX.utils.json_to_sheet(dealsData);
        XLSX.utils.book_append_sheet(wb, wsDeals, 'Deals');
    }
    
    // Generate Excel file
    XLSX.writeFile(wb, 'CRM_Complete_Export_' + new Date().toISOString().split('T')[0] + '.xlsx');
    
    showNotification('Complete CRM data exported successfully!');
}

// Export Report Data
function exportReportToExcel() {
    const leads = JSON.parse(localStorage.getItem('leads') || '[]');
    const deals = JSON.parse(localStorage.getItem('deals') || '[]');
    
    // Create summary data
    const summaryData = [{
        'Metric': 'Total Leads',
        'Value': leads.length
    }, {
        'Metric': 'New Leads',
        'Value': leads.filter(l => l.status === 'New').length
    }, {
        'Metric': 'Converted Leads',
        'Value': leads.filter(l => l.status === 'Converted').length
    }, {
        'Metric': 'Total Deals',
        'Value': deals.length
    }, {
        'Metric': 'Closed Won',
        'Value': deals.filter(d => d.stage === 'Closed Won').length
    }, {
        'Metric': 'Total Revenue',
        'Value': '$' + deals.filter(d => d.stage === 'Closed Won').reduce((sum, d) => sum + (d.amount || 0), 0).toLocaleString()
    }, {
        'Metric': 'Conversion Rate',
        'Value': leads.length > 0 ? ((leads.filter(l => l.status === 'Converted').length / leads.length) * 100).toFixed(2) + '%' : '0%'
    }];
    
    // Create workbook with multiple sheets
    const wb = XLSX.utils.book_new();
    
    // Add Summary sheet
    const wsSummary = XLSX.utils.json_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(wb, wsSummary, 'Summary');
    
    // Add Lead Status breakdown
    const statusData = [
        { 'Status': 'New', 'Count': leads.filter(l => l.status === 'New').length },
        { 'Status': 'Contacted', 'Count': leads.filter(l => l.status === 'Contacted').length },
        { 'Status': 'Follow-up', 'Count': leads.filter(l => l.status === 'Follow-up').length },
        { 'Status': 'Converted', 'Count': leads.filter(l => l.status === 'Converted').length },
        { 'Status': 'Lost', 'Count': leads.filter(l => l.status === 'Lost').length }
    ];
    const wsStatus = XLSX.utils.json_to_sheet(statusData);
    XLSX.utils.book_append_sheet(wb, wsStatus, 'Lead Status');
    
    // Add Deal Stages breakdown
    const stageData = [
        { 'Stage': 'Negotiation', 'Count': deals.filter(d => d.stage === 'Negotiation').length },
        { 'Stage': 'Proposal', 'Count': deals.filter(d => d.stage === 'Proposal').length },
        { 'Stage': 'Closed Won', 'Count': deals.filter(d => d.stage === 'Closed Won').length },
        { 'Stage': 'Closed Lost', 'Count': deals.filter(d => d.stage === 'Closed Lost').length }
    ];
    const wsStage = XLSX.utils.json_to_sheet(stageData);
    XLSX.utils.book_append_sheet(wb, wsStage, 'Deal Stages');
    
    // Generate Excel file
    XLSX.writeFile(wb, 'CRM_Report_' + new Date().toISOString().split('T')[0] + '.xlsx');
    
    showNotification('Report exported successfully!');
}
