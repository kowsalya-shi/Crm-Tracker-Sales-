// Demo Data Generator for CRM Tracker
// Creates 4-5 complete records flowing through entire process

function generateDemoData() {
    console.log('🎯 Generating demo data...');
    
    // Clear existing data (optional - comment out if you want to keep existing data)
    // localStorage.clear();
    
    // Generate demo leads
    const demoLeads = [
        {
            id: Date.now() + 1,
            companyName: 'Tech Solutions Inc',
            contactName: 'John Smith',
            designation: 'CTO',
            email: 'john.smith@techsolutions.com',
            mobileNo: '+1-555-0101',
            website: 'https://techsolutions.com',
            industry: 'Technology',
            location: 'San Francisco',
            country: 'USA',
            revenue: '$5M - $10M',
            employeeCount: 150,
            erp: 'SAP',
            leadSource: 'Website',
            leadStatus: 'Closed Won',
            temperature: 'Hot',
            bde: 'Sarah Johnson',
            dataStatus: 'Active',
            directValidation: 'Validated',
            linkedin: 'https://linkedin.com/in/johnsmith',
            dbDate: '2024-01-15',
            fullRecordFlag: 'Yes',
            created: '2024-01-15T10:00:00Z',
            firstOutreachDate: '2024-01-16',
            firstOutreachMethod: 'Email',
            firstOutreachSubject: 'ERP Integration Solutions',
            totalFollowUps: 8,
            lastAction: 'Contract Signed',
            nextDueDate: '2024-03-01',
            followUpStatus: 'Completed',
            followUpPriority: 'High',
            prospectComment: 'Looking for SAP integration with custom modules',
            bdeRemark: 'Excellent prospect, decision maker engaged',
            closingDate: '2024-02-28',
            closingValue: 125000,
            finalStatus: 'Won',
            closedWon: 'Yes',
            targetAchieved: 'Yes',
            priority: true
        },
        {
            id: Date.now() + 2,
            companyName: 'Global Manufacturing Ltd',
            contactName: 'Maria Garcia',
            designation: 'Operations Director',
            email: 'maria.garcia@globalmanuf.com',
            mobileNo: '+1-555-0102',
            website: 'https://globalmanuf.com',
            industry: 'Manufacturing',
            location: 'Chicago',
            country: 'USA',
            revenue: '$10M - $50M',
            employeeCount: 500,
            erp: 'Oracle',
            leadSource: 'Referral',
            leadStatus: 'Negotiation',
            temperature: 'Hot',
            bde: 'Michael Chen',
            dataStatus: 'Active',
            directValidation: 'Validated',
            linkedin: 'https://linkedin.com/in/mariagarcia',
            dbDate: '2024-02-01',
            fullRecordFlag: 'Yes',
            created: '2024-02-01T09:00:00Z',
            firstOutreachDate: '2024-02-02',
            firstOutreachMethod: 'Phone',
            firstOutreachSubject: 'Manufacturing Process Optimization',
            totalFollowUps: 6,
            lastAction: 'Proposal Sent',
            nextDueDate: '2024-03-10',
            followUpStatus: 'Pending',
            followUpPriority: 'High',
            prospectComment: 'Need Oracle ERP customization for production line',
            bdeRemark: 'Strong interest, budget approved',
            closingValue: 185000,
            priority: true
        },
        {
            id: Date.now() + 3,
            companyName: 'Retail Dynamics Corp',
            contactName: 'David Lee',
            designation: 'IT Manager',
            email: 'david.lee@retaildynamics.com',
            mobileNo: '+1-555-0103',
            website: 'https://retaildynamics.com',
            industry: 'Retail',
            location: 'New York',
            country: 'USA',
            revenue: '$2M - $5M',
            employeeCount: 75,
            erp: 'Microsoft Dynamics',
            leadSource: 'Social Media',
            leadStatus: 'Proposal',
            temperature: 'Warm',
            bde: 'Sarah Johnson',
            dataStatus: 'Active',
            directValidation: 'Validated',
            linkedin: 'https://linkedin.com/in/davidlee',
            dbDate: '2024-02-10',
            fullRecordFlag: 'Yes',
            created: '2024-02-10T11:00:00Z',
            firstOutreachDate: '2024-02-11',
            firstOutreachMethod: 'LinkedIn',
            firstOutreachSubject: 'Retail Management System Integration',
            totalFollowUps: 4,
            lastAction: 'Demo Completed',
            nextDueDate: '2024-03-05',
            followUpStatus: 'Pending',
            followUpPriority: 'Medium',
            prospectComment: 'Interested in POS integration with Dynamics',
            bdeRemark: 'Waiting for budget approval',
            closingValue: 65000,
            priority: false
        },
        {
            id: Date.now() + 4,
            companyName: 'Healthcare Systems Plus',
            contactName: 'Dr. Emily Brown',
            designation: 'Chief Information Officer',
            email: 'emily.brown@healthsystems.com',
            mobileNo: '+1-555-0104',
            website: 'https://healthsystems.com',
            industry: 'Healthcare',
            location: 'Boston',
            country: 'USA',
            revenue: '$20M - $50M',
            employeeCount: 800,
            erp: 'Epic',
            leadSource: 'Trade Show',
            leadStatus: 'Qualified',
            temperature: 'Warm',
            bde: 'Michael Chen',
            dataStatus: 'Active',
            directValidation: 'Validated',
            linkedin: 'https://linkedin.com/in/emilybrown',
            dbDate: '2024-02-15',
            fullRecordFlag: 'Yes',
            created: '2024-02-15T14:00:00Z',
            firstOutreachDate: '2024-02-16',
            firstOutreachMethod: 'Email',
            firstOutreachSubject: 'Healthcare ERP Integration Solutions',
            totalFollowUps: 3,
            lastAction: 'Requirements Gathering',
            nextDueDate: '2024-03-08',
            followUpStatus: 'Pending',
            followUpPriority: 'High',
            prospectComment: 'Need HIPAA compliant ERP integration',
            bdeRemark: 'Large opportunity, multiple stakeholders',
            closingValue: 250000,
            priority: true
        },
        {
            id: Date.now() + 5,
            companyName: 'Logistics Express Co',
            contactName: 'Robert Wilson',
            designation: 'VP of Operations',
            email: 'robert.wilson@logisticsexpress.com',
            mobileNo: '+1-555-0105',
            website: 'https://logisticsexpress.com',
            industry: 'Logistics',
            location: 'Atlanta',
            country: 'USA',
            revenue: '$15M - $30M',
            employeeCount: 350,
            erp: 'SAP',
            leadSource: 'Email Campaign',
            leadStatus: 'Contacted',
            temperature: 'Cold',
            bde: 'Sarah Johnson',
            dataStatus: 'Active',
            directValidation: 'Not Validated',
            linkedin: 'https://linkedin.com/in/robertwilson',
            dbDate: '2024-02-20',
            fullRecordFlag: 'Yes',
            created: '2024-02-20T16:00:00Z',
            firstOutreachDate: '2024-02-21',
            firstOutreachMethod: 'Email',
            firstOutreachSubject: 'Supply Chain Optimization',
            totalFollowUps: 1,
            lastAction: 'Initial Contact Made',
            nextDueDate: '2024-03-01',
            followUpStatus: 'Pending',
            followUpPriority: 'Low',
            prospectComment: 'Exploring options for warehouse management',
            bdeRemark: 'Early stage, need to qualify further',
            closingValue: 95000,
            priority: false
        }
    ];
    
    // Save leads
    localStorage.setItem('leads', JSON.stringify(demoLeads));
    console.log('✅ Created 5 demo leads');
    
    // Generate RFQs for leads
    const demoRFQs = [
        {
            id: 'RFQ-2024-001',
            customerId: demoLeads[0].id,
            customer: demoLeads[0].companyName,
            contactPerson: demoLeads[0].contactName,
            email: demoLeads[0].email,
            phone: demoLeads[0].mobileNo,
            requirements: 'SAP Integration Module with custom workflows',
            quantity: '1 Enterprise License',
            deadline: '2024-02-15',
            priority: 'High',
            status: 'Converted to Order',
            createdDate: '2024-01-20',
            quotationNumber: 'QT-2024-001',
            quotationDate: '2024-01-25',
            quotationAmount: 125000,
            quotationValidity: '2024-02-25',
            notes: 'Full implementation with training included'
        },
        {
            id: 'RFQ-2024-002',
            customerId: demoLeads[1].id,
            customer: demoLeads[1].companyName,
            contactPerson: demoLeads[1].contactName,
            email: demoLeads[1].email,
            phone: demoLeads[1].mobileNo,
            requirements: 'Oracle ERP customization for production line management',
            quantity: '1 Enterprise License + 5 User Licenses',
            deadline: '2024-03-15',
            priority: 'High',
            status: 'Quotation Sent',
            createdDate: '2024-02-05',
            quotationNumber: 'QT-2024-002',
            quotationDate: '2024-02-10',
            quotationAmount: 185000,
            quotationValidity: '2024-03-10',
            notes: 'Includes 6 months support'
        },
        {
            id: 'RFQ-2024-003',
            customerId: demoLeads[2].id,
            customer: demoLeads[2].companyName,
            contactPerson: demoLeads[2].contactName,
            email: demoLeads[2].email,
            phone: demoLeads[2].mobileNo,
            requirements: 'POS Integration with Microsoft Dynamics',
            quantity: '10 POS Terminals',
            deadline: '2024-03-20',
            priority: 'Medium',
            status: 'Quotation Sent',
            createdDate: '2024-02-12',
            quotationNumber: 'QT-2024-003',
            quotationDate: '2024-02-18',
            quotationAmount: 65000,
            quotationValidity: '2024-03-18',
            notes: 'Cloud-based solution'
        },
        {
            id: 'RFQ-2024-004',
            customerId: demoLeads[3].id,
            customer: demoLeads[3].companyName,
            contactPerson: demoLeads[3].contactName,
            email: demoLeads[3].email,
            phone: demoLeads[3].mobileNo,
            requirements: 'HIPAA compliant ERP integration for healthcare',
            quantity: '1 Enterprise License',
            deadline: '2024-04-01',
            priority: 'High',
            status: 'Pending',
            createdDate: '2024-02-18',
            notes: 'Requires security audit'
        }
    ];
    
    localStorage.setItem('rfqs', JSON.stringify(demoRFQs));
    console.log('✅ Created 4 demo RFQs');
    
    // Generate Orders
    const demoOrders = [
        {
            id: 'ORD-2024-001',
            customerId: demoLeads[0].id,
            customer: demoLeads[0].companyName,
            contactPerson: demoLeads[0].contactName,
            email: demoLeads[0].email,
            phone: demoLeads[0].mobileNo,
            rfqId: 'RFQ-2024-001',
            quotationId: 'QT-2024-001',
            orderDate: '2024-02-01',
            deliveryDate: '2024-03-15',
            amount: 125000,
            paymentTerms: 'Net-30',
            paymentStatus: 'Paid',
            orderStatus: 'Delivered',
            items: 'SAP Integration Module - Enterprise License',
            notes: 'Successfully delivered and implemented',
            createdDate: '2024-02-01'
        },
        {
            id: 'ORD-2024-002',
            customerId: demoLeads[1].id,
            customer: demoLeads[1].companyName,
            contactPerson: demoLeads[1].contactName,
            email: demoLeads[1].email,
            phone: demoLeads[1].mobileNo,
            rfqId: 'RFQ-2024-002',
            quotationId: 'QT-2024-002',
            orderDate: '2024-02-25',
            deliveryDate: '2024-04-10',
            amount: 185000,
            paymentTerms: 'Quarterly',
            paymentStatus: 'Partial',
            orderStatus: 'In Progress',
            items: 'Oracle ERP Customization - Enterprise + 5 User Licenses',
            notes: 'Implementation in progress',
            createdDate: '2024-02-25'
        }
    ];
    
    localStorage.setItem('orders', JSON.stringify(demoOrders));
    console.log('✅ Created 2 demo orders');
    
    // Generate Payments
    const demoPayments = [
        {
            id: 'PAY-2024-001',
            orderId: 'ORD-2024-001',
            customerId: demoLeads[0].id,
            customer: demoLeads[0].companyName,
            amount: 125000,
            paidAmount: 125000,
            remainingAmount: 0,
            paymentDate: '2024-02-28',
            paymentMethod: 'Wire Transfer',
            status: 'Completed',
            notes: 'Full payment received',
            history: [
                {
                    date: '2024-02-28',
                    amount: 125000,
                    method: 'Wire Transfer',
                    reference: 'TXN-2024-001'
                }
            ]
        },
        {
            id: 'PAY-2024-002',
            orderId: 'ORD-2024-002',
            customerId: demoLeads[1].id,
            customer: demoLeads[1].companyName,
            amount: 185000,
            paidAmount: 46250,
            remainingAmount: 138750,
            paymentDate: '2024-02-28',
            paymentMethod: 'Check',
            status: 'Partial',
            notes: 'First quarterly payment received',
            history: [
                {
                    date: '2024-02-28',
                    amount: 46250,
                    method: 'Check',
                    reference: 'CHK-2024-001'
                }
            ]
        }
    ];
    
    localStorage.setItem('payments', JSON.stringify(demoPayments));
    console.log('✅ Created 2 demo payments');
    
    // Generate Contacts
    const demoContacts = demoLeads.map((lead, index) => ({
        id: Date.now() + 100 + index,
        leadId: lead.id,
        companyName: lead.companyName,
        fullName: lead.contactName,
        designation: lead.designation,
        email: lead.email,
        phone: lead.mobileNo,
        mobile: lead.mobileNo,
        linkedin: lead.linkedin || '',
        twitter: '',
        department: index % 3 === 0 ? 'IT' : index % 3 === 1 ? 'Operations' : 'Executive',
        isPrimary: true,
        isDecisionMaker: index < 3,
        preferredMethod: 'Email',
        notes: `Primary contact for ${lead.companyName}`,
        communications: [],
        created: lead.created
    }));
    
    localStorage.setItem('contacts', JSON.stringify(demoContacts));
    console.log('✅ Created 5 demo contacts');
    
    // Generate Tasks
    const demoTasks = [
        {
            id: Date.now() + 200,
            title: 'Follow up with Tech Solutions Inc',
            description: 'Check on implementation progress',
            dueDate: new Date().toISOString().split('T')[0],
            priority: 'High',
            status: 'Pending',
            assignedTo: 'Sarah Johnson',
            relatedLead: demoLeads[0].companyName,
            created: new Date().toISOString()
        },
        {
            id: Date.now() + 201,
            title: 'Send proposal to Global Manufacturing',
            description: 'Finalize and send updated proposal',
            dueDate: new Date().toISOString().split('T')[0],
            priority: 'High',
            status: 'Pending',
            assignedTo: 'Michael Chen',
            relatedLead: demoLeads[1].companyName,
            created: new Date().toISOString()
        },
        {
            id: Date.now() + 202,
            title: 'Schedule demo for Retail Dynamics',
            description: 'Set up product demonstration',
            dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
            priority: 'Medium',
            status: 'Pending',
            assignedTo: 'Sarah Johnson',
            relatedLead: demoLeads[2].companyName,
            created: new Date().toISOString()
        }
    ];
    
    localStorage.setItem('tasks', JSON.stringify(demoTasks));
    console.log('✅ Created 3 demo tasks');
    
    console.log('🎉 Demo data generation complete!');
    console.log('📊 Summary:');
    console.log('   - 5 Leads (covering all stages)');
    console.log('   - 4 RFQs (various statuses)');
    console.log('   - 2 Orders (one completed, one in progress)');
    console.log('   - 2 Payments (one full, one partial)');
    console.log('   - 5 Contacts (all primary)');
    console.log('   - 3 Tasks (for today and tomorrow)');
    
    return {
        leads: demoLeads,
        rfqs: demoRFQs,
        orders: demoOrders,
        payments: demoPayments,
        contacts: demoContacts,
        tasks: demoTasks
    };
}

// Auto-generate on page load if no data exists
window.addEventListener('DOMContentLoaded', () => {
    const leads = JSON.parse(localStorage.getItem('leads') || '[]');
    if (leads.length === 0) {
        console.log('No existing data found. Generating demo data...');
        generateDemoData();
        // Reload page to show new data
        setTimeout(() => {
            window.location.reload();
        }, 1000);
    }
});

// Expose function globally for manual trigger
window.generateDemoData = generateDemoData;
