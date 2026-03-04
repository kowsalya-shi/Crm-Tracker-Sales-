// AI Email Automation - Demo Implementation
checkAuth();

// Sample emails for demonstration
const sampleEmails = [
    {
        id: 1,
        from: 'procurement@acmecorp.com',
        fromName: 'John Doe - ACME Corporation',
        subject: 'RFQ: SAP Integration Services',
        date: new Date().toISOString(),
        unread: true,
        body: `Dear Team,

We are looking for SAP integration services for our manufacturing facility. 

Requirements:
- SAP S/4HANA integration with existing systems
- Custom workflow development
- Data migration from legacy system
- Training for 20 users

Quantity: 1 Enterprise License + 20 User Licenses
Deadline: March 31, 2024
Budget: $150,000 - $200,000

Please provide a detailed quotation at your earliest convenience.

Best regards,
John Doe
Procurement Manager
ACME Corporation
john.doe@acmecorp.com
+1-555-0199`,
        aiExtracted: {
            companyName: 'ACME Corporation',
            contactName: 'John Doe',
            designation: 'Procurement Manager',
            email: 'procurement@acmecorp.com',
            phone: '+1-555-0199',
            requirements: 'SAP S/4HANA integration, Custom workflow development, Data migration, Training',
            quantity: '1 Enterprise License + 20 User Licenses',
            deadline: '2024-03-31',
            estimatedBudget: '$150,000 - $200,000',
            priority: 'High',
            erp: 'SAP'
        }
    },
    {
        id: 2,
        from: 'it.manager@techstart.com',
        fromName: 'Sarah Chen - TechStart Inc',
        subject: 'Inquiry: Oracle ERP Customization',
        date: new Date(Date.now() - 3600000).toISOString(),
        unread: true,
        body: `Hi,

We need Oracle ERP customization for our growing business.

Details:
- Oracle Cloud ERP implementation
- Custom modules for inventory management
- Integration with e-commerce platform
- 10 concurrent users

Timeline: 2 months
Budget: Flexible

Looking forward to your proposal.

Sarah Chen
IT Manager
TechStart Inc
sarah.chen@techstart.com
+1-555-0188`,
        aiExtracted: {
            companyName: 'TechStart Inc',
            contactName: 'Sarah Chen',
            designation: 'IT Manager',
            email: 'it.manager@techstart.com',
            phone: '+1-555-0188',
            requirements: 'Oracle Cloud ERP implementation, Custom inventory modules, E-commerce integration',
            quantity: '10 User Licenses',
            deadline: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            estimatedBudget: 'Flexible',
            priority: 'Medium',
            erp: 'Oracle'
        }
    },
    {
        id: 3,
        from: 'operations@globallogistics.com',
        fromName: 'Michael Brown - Global Logistics',
        subject: 'Quote Request: Warehouse Management System',
        date: new Date(Date.now() - 7200000).toISOString(),
        unread: true,
        body: `Hello,

We require a warehouse management system integrated with our ERP.

Specifications:
- Microsoft Dynamics 365 integration
- Barcode scanning capability
- Real-time inventory tracking
- Mobile app for warehouse staff
- 5 warehouse locations

Quantity: 50 user licenses
Delivery: ASAP
Budget: $80,000

Please send quotation.

Michael Brown
Operations Director
Global Logistics
michael.brown@globallogistics.com
+1-555-0177`,
        aiExtracted: {
            companyName: 'Global Logistics',
            contactName: 'Michael Brown',
            designation: 'Operations Director',
            email: 'operations@globallogistics.com',
            phone: '+1-555-0177',
            requirements: 'Microsoft Dynamics 365 integration, Barcode scanning, Real-time tracking, Mobile app',
            quantity: '50 User Licenses',
            deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            estimatedBudget: '$80,000',
            priority: 'High',
            erp: 'Microsoft Dynamics'
        }
    }
];

let selectedEmail = null;

// Load emails on page load
function loadEmails() {
    const container = document.getElementById('emailListContainer');
    container.innerHTML = sampleEmails.map(email => createEmailItem(email)).join('');
}

function createEmailItem(email) {
    const date = new Date(email.date);
    const timeStr = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    
    return `
        <div class="email-item ${email.unread ? 'unread' : ''}" onclick="selectEmail(${email.id})">
            <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 8px;">
                <div style="font-weight: 600; font-size: 14px; color: var(--text-primary);">
                    ${email.fromName}
                </div>
                <div style="font-size: 11px; color: var(--text-muted);">
                    ${timeStr}
                </div>
            </div>
            <div style="font-size: 13px; color: var(--text-primary); margin-bottom: 6px; font-weight: ${email.unread ? '600' : '400'};">
                ${email.subject}
            </div>
            <div style="font-size: 12px; color: var(--text-secondary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                ${email.body.substring(0, 60)}...
            </div>
            ${email.unread ? '<div style="margin-top: 8px;"><span style="background: var(--primary); color: white; padding: 2px 8px; border-radius: 4px; font-size: 10px; font-weight: 600;">NEW</span></div>' : ''}
        </div>
    `;
}

function selectEmail(emailId) {
    selectedEmail = sampleEmails.find(e => e.id === emailId);
    if (!selectedEmail) return;
    
    // Mark as read
    selectedEmail.unread = false;
    loadEmails();
    updateUnreadCount();
    
    // Show email preview
    displayEmailPreview(selectedEmail);
}

function displayEmailPreview(email) {
    const container = document.getElementById('emailPreviewContainer');
    
    container.innerHTML = `
        <div class="email-header" style="border-bottom: 2px solid var(--border); padding-bottom: 20px; margin-bottom: 20px;">
            <h2 style="font-size: 22px; margin-bottom: 16px; color: var(--text-primary);">${email.subject}</h2>
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
                <div>
                    <div style="font-weight: 600; font-size: 15px; color: var(--text-primary); margin-bottom: 4px;">
                        ${email.fromName}
                    </div>
                    <div style="font-size: 13px; color: var(--text-secondary);">
                        ${email.from}
                    </div>
                </div>
                <div style="text-align: right; font-size: 13px; color: var(--text-muted);">
                    ${new Date(email.date).toLocaleString()}
                </div>
            </div>
        </div>
        
        <div class="email-body" style="white-space: pre-wrap; line-height: 1.8; color: var(--text-primary); margin-bottom: 24px;">
            ${email.body}
        </div>
        
        <div class="ai-processing">
            <div style="margin-bottom: 16px;">
                <div class="ai-processing-animation"></div>
            </div>
            <h3 style="color: var(--accent); margin-bottom: 8px; font-size: 18px;">
                <i class="fas fa-robot"></i> AI Analysis in Progress...
            </h3>
            <p style="color: var(--text-secondary); font-size: 14px;">
                Extracting key information and generating RFQ
            </p>
        </div>
        
        <div id="aiResultsContainer"></div>
    `;
    
    // Simulate AI processing
    setTimeout(() => {
        showAIResults(email);
    }, 2000);
}

function showAIResults(email) {
    const container = document.getElementById('aiResultsContainer');
    
    container.innerHTML = `
        <div class="ai-extracted-data" style="animation: slideUp 0.5s ease-out;">
            <h3 style="color: var(--success); margin-bottom: 16px; font-size: 18px;">
                <i class="fas fa-check-circle"></i> AI Extraction Complete
            </h3>
            
            <div style="margin-bottom: 20px;">
                <h4 style="font-size: 15px; margin-bottom: 12px; color: var(--text-primary);">Extracted Information:</h4>
                
                <div class="extracted-field">
                    <span class="field-label">Company Name:</span>
                    <span class="field-value">${email.aiExtracted.companyName}</span>
                </div>
                
                <div class="extracted-field">
                    <span class="field-label">Contact Person:</span>
                    <span class="field-value">${email.aiExtracted.contactName}</span>
                </div>
                
                <div class="extracted-field">
                    <span class="field-label">Designation:</span>
                    <span class="field-value">${email.aiExtracted.designation}</span>
                </div>
                
                <div class="extracted-field">
                    <span class="field-label">Email:</span>
                    <span class="field-value">${email.aiExtracted.email}</span>
                </div>
                
                <div class="extracted-field">
                    <span class="field-label">Phone:</span>
                    <span class="field-value">${email.aiExtracted.phone}</span>
                </div>
                
                <div class="extracted-field">
                    <span class="field-label">ERP System:</span>
                    <span class="field-value">${email.aiExtracted.erp}</span>
                </div>
                
                <div class="extracted-field">
                    <span class="field-label">Requirements:</span>
                    <span class="field-value">${email.aiExtracted.requirements}</span>
                </div>
                
                <div class="extracted-field">
                    <span class="field-label">Quantity:</span>
                    <span class="field-value">${email.aiExtracted.quantity}</span>
                </div>
                
                <div class="extracted-field">
                    <span class="field-label">Deadline:</span>
                    <span class="field-value">${email.aiExtracted.deadline}</span>
                </div>
                
                <div class="extracted-field">
                    <span class="field-label">Budget:</span>
                    <span class="field-value">${email.aiExtracted.estimatedBudget}</span>
                </div>
                
                <div class="extracted-field">
                    <span class="field-label">Priority:</span>
                    <span class="field-value">
                        <span style="background: ${email.aiExtracted.priority === 'High' ? '#FF6B6B' : '#FFA657'}; color: white; padding: 2px 8px; border-radius: 4px; font-size: 11px;">
                            ${email.aiExtracted.priority}
                        </span>
                    </span>
                </div>
            </div>
            
            <div style="display: flex; gap: 12px; margin-top: 24px;">
                <button class="btn-primary" onclick="autoGenerateRFQ(${email.id})">
                    <i class="fas fa-magic"></i> Auto-Generate RFQ
                </button>
                <button class="btn-secondary" onclick="createLeadFromEmail(${email.id})">
                    <i class="fas fa-user-plus"></i> Create Lead
                </button>
                <button class="btn-secondary" onclick="editExtractedData(${email.id})">
                    <i class="fas fa-edit"></i> Edit Data
                </button>
            </div>
        </div>
    `;
}

function autoGenerateRFQ(emailId) {
    console.log('🤖 Auto-generating RFQ for email:', emailId);
    const email = sampleEmails.find(e => e.id === emailId);
    if (!email) {
        console.error('❌ Email not found:', emailId);
        return;
    }
    
    // Generate RFQ Number
    const rfqNumber = `RFQ-${new Date().getFullYear()}-${String(Date.now()).slice(-3)}`;
    console.log('📝 Generated RFQ Number:', rfqNumber);
    
    // Parse budget to get estimated amount
    const budgetStr = email.aiExtracted.estimatedBudget.replace(/[^0-9]/g, '');
    const estimatedAmount = parseInt(budgetStr) || 50000;
    console.log('💰 Estimated Amount:', estimatedAmount);
    
    // Create RFQ object in the format expected by RFQ Management
    const rfq = {
        id: Date.now(),
        rfqNumber: rfqNumber,
        customer: email.aiExtracted.companyName,
        customerId: Date.now(),
        contactPerson: email.aiExtracted.contactName,
        email: email.aiExtracted.email,
        phone: email.aiExtracted.phone,
        requestDate: new Date().toISOString().split('T')[0],
        requiredByDate: email.aiExtracted.deadline,
        description: email.aiExtracted.requirements,
        status: 'Draft',
        priority: email.aiExtracted.priority,
        items: [
            {
                id: 1,
                description: email.aiExtracted.requirements,
                quantity: 1,
                unitPrice: estimatedAmount,
                total: estimatedAmount
            }
        ],
        subtotal: estimatedAmount,
        taxRate: 0,
        taxAmount: 0,
        totalAmount: estimatedAmount,
        notes: `Auto-generated from email: ${email.subject}\nSource: AI Email Automation`,
        created: new Date().toISOString(),
        source: 'AI Email Automation'
    };
    
    console.log('📋 Created RFQ object:', rfq);
    
    // Save to localStorage
    const rfqs = JSON.parse(localStorage.getItem('rfqs') || '[]');
    console.log('📦 Existing RFQs before save:', rfqs.length);
    
    rfqs.push(rfq);
    localStorage.setItem('rfqs', JSON.stringify(rfqs));
    
    console.log('✅ Saved to localStorage. Total RFQs now:', rfqs.length);
    console.log('🔍 Verify save:', JSON.parse(localStorage.getItem('rfqs')).length);
    
    // Show success message
    showNotification(`✅ RFQ ${rfqNumber} created successfully!`, 'success');
    
    // Show confirmation
    setTimeout(() => {
        if (confirm('RFQ created successfully! Would you like to view it in RFQ Management?')) {
            window.location.href = 'rfq-management.html';
        }
    }, 500);
}

function createLeadFromEmail(emailId) {
    const email = sampleEmails.find(e => e.id === emailId);
    if (!email) return;
    
    // Create lead object
    const lead = {
        id: Date.now(),
        companyName: email.aiExtracted.companyName,
        contactName: email.aiExtracted.contactName,
        designation: email.aiExtracted.designation,
        email: email.aiExtracted.email,
        mobileNo: email.aiExtracted.phone,
        erp: email.aiExtracted.erp,
        leadSource: 'Email',
        leadStatus: 'New',
        temperature: email.aiExtracted.priority === 'High' ? 'Hot' : 'Warm',
        bde: 'Unassigned',
        dataStatus: 'Active',
        created: new Date().toISOString(),
        prospectComment: email.aiExtracted.requirements,
        closingValue: email.aiExtracted.estimatedBudget.replace(/[^0-9]/g, ''),
        priority: email.aiExtracted.priority === 'High'
    };
    
    // Save to localStorage
    const leads = JSON.parse(localStorage.getItem('leads') || '[]');
    leads.unshift(lead); // Add to beginning
    localStorage.setItem('leads', JSON.stringify(leads));
    
    showNotification('✅ Lead created successfully!', 'success');
    
    setTimeout(() => {
        if (confirm('Lead created successfully! Would you like to view it in Leads page?')) {
            window.location.href = 'leads.html';
        }
    }, 500);
}

function editExtractedData(emailId) {
    showNotification('Edit functionality would open a modal to modify extracted data', 'info');
}

function refreshInbox() {
    showNotification('Checking for new emails...', 'info');
    setTimeout(() => {
        loadEmails();
        showNotification('Inbox refreshed!', 'success');
    }, 1000);
}

function updateUnreadCount() {
    const unreadCount = sampleEmails.filter(e => e.unread).length;
    const badge = document.querySelector('.unread-count');
    if (badge) {
        badge.textContent = unreadCount;
        badge.style.display = unreadCount > 0 ? 'inline-block' : 'none';
    }
}

// Initialize
loadEmails();
updateUnreadCount();

// Add CSS for animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideUp {
        from {
            opacity: 0;
            transform: translateY(20px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    .ai-status-banner {
        background: linear-gradient(135deg, rgba(161, 161, 247, 0.15) 0%, rgba(108, 208, 241, 0.15) 100%);
        border: 2px solid rgba(161, 161, 247, 0.3);
        border-radius: 16px;
        padding: 24px;
        margin-bottom: 24px;
        display: flex;
        align-items: center;
        gap: 20px;
    }
    
    .ai-status-icon {
        width: 60px;
        height: 60px;
        background: var(--gradient-accent);
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 28px;
        color: white;
        animation: pulse 2s ease-in-out infinite;
    }
    
    .ai-status-info {
        flex: 1;
    }
    
    .ai-status-info h3 {
        font-size: 18px;
        margin-bottom: 4px;
        color: var(--text-primary);
    }
    
    .ai-status-info p {
        font-size: 14px;
        color: var(--text-secondary);
    }
    
    .ai-status-indicator {
        display: flex;
        align-items: center;
        gap: 8px;
        font-weight: 600;
        color: var(--success);
    }
    
    .status-dot {
        width: 12px;
        height: 12px;
        border-radius: 50%;
        background: var(--success);
    }
    
    .status-dot.active {
        animation: blink 2s ease-in-out infinite;
    }
    
    @keyframes blink {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.3; }
    }
    
    .unread-count {
        background: var(--danger);
        color: white;
        padding: 2px 8px;
        border-radius: 10px;
        font-size: 12px;
        font-weight: 700;
    }
`;
document.head.appendChild(style);
