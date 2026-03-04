// API Configuration and Helper Functions
const API_BASE_URL = 'http://localhost:8080/api';

// Demo data storage (simulating backend)
const demoData = {
    companies: JSON.parse(localStorage.getItem('companies') || '[]'),
    leads: JSON.parse(localStorage.getItem('leads') || '[]'),
    customers: JSON.parse(localStorage.getItem('customers') || '[]'),
    tasks: JSON.parse(localStorage.getItem('tasks') || '[]'),
    deals: JSON.parse(localStorage.getItem('deals') || '[]'),
    users: JSON.parse(localStorage.getItem('users') || '[]')
};

// Initialize companies if empty
if (demoData.companies.length === 0) {
    demoData.companies = [
        {
            id: 1,
            name: 'Tech Solutions Inc',
            logo: 'https://via.placeholder.com/100x100?text=TS',
            industry: 'Technology',
            plan: 'Enterprise',
            status: 'Active',
            created: '2023-01-01',
            settings: {
                currency: 'USD',
                timezone: 'America/New_York',
                dateFormat: 'MM/DD/YYYY'
            }
        },
        {
            id: 2,
            name: 'Global Marketing Co',
            logo: 'https://via.placeholder.com/100x100?text=GM',
            industry: 'Marketing',
            plan: 'Professional',
            status: 'Active',
            created: '2023-02-15',
            settings: {
                currency: 'USD',
                timezone: 'America/Los_Angeles',
                dateFormat: 'MM/DD/YYYY'
            }
        },
        {
            id: 3,
            name: 'Finance Experts Ltd',
            logo: 'https://via.placeholder.com/100x100?text=FE',
            industry: 'Finance',
            plan: 'Business',
            status: 'Active',
            created: '2023-03-20',
            settings: {
                currency: 'USD',
                timezone: 'America/Chicago',
                dateFormat: 'MM/DD/YYYY'
            }
        }
    ];
    localStorage.setItem('companies', JSON.stringify(demoData.companies));
}

// Get current company from session
function getCurrentCompanyId() {
    return parseInt(localStorage.getItem('currentCompanyId') || '1');
}

function setCurrentCompanyId(companyId) {
    localStorage.setItem('currentCompanyId', companyId);
}

function getCurrentCompany() {
    const companyId = getCurrentCompanyId();
    return demoData.companies.find(c => c.id === companyId) || demoData.companies[0];
}

// Initialize demo data if empty
if (demoData.leads.length === 0) {
    demoData.leads = [
        { 
            id: 1,
            companyId: 1,
            companyName: 'Tech Corp',
            website: 'https://techcorp.com',
            industry: 'Technology',
            location: 'San Francisco',
            country: 'USA',
            revenue: '$5M - $10M',
            employeeCount: 150,
            erp: 'SAP',
            contactName: 'John Doe',
            designation: 'CEO',
            email: 'john@example.com',
            mobileNo: '123-456-7890',
            directValidation: 'Validated',
            linkedin: 'https://linkedin.com/in/johndoe',
            leadSource: 'Website',
            leadStatus: 'New',
            bde: 'Sales Rep 1',
            dataStatus: 'Active',
            dbDate: new Date().toISOString().split('T')[0],
            fullRecordFlag: 'Yes',
            firstOutreachDate: new Date().toISOString().split('T')[0],
            firstOutreachMethod: 'Email',
            firstOutreachSubject: 'Introduction to our services',
            totalFollowUps: 2,
            lastAction: 'Sent proposal',
            nextDueDate: new Date(Date.now() + 7*24*60*60*1000).toISOString().split('T')[0],
            followUpStatus: 'Pending',
            followUpPriority: 'High',
            prospectComment: 'Interested in enterprise solution',
            bdeRemark: 'Hot lead, follow up next week',
            created: new Date().toISOString()
        },
        { 
            id: 2,
            companyId: 1,
            companyName: 'Business Inc',
            website: 'https://businessinc.com',
            industry: 'Finance',
            location: 'New York',
            country: 'USA',
            revenue: '$10M - $50M',
            employeeCount: 500,
            erp: 'Oracle',
            contactName: 'Jane Smith',
            designation: 'CTO',
            email: 'jane@example.com',
            mobileNo: '098-765-4321',
            directValidation: 'Validated',
            linkedin: 'https://linkedin.com/in/janesmith',
            leadSource: 'Referral',
            leadStatus: 'Contacted',
            bde: 'Sales Rep 2',
            dataStatus: 'Active',
            dbDate: new Date().toISOString().split('T')[0],
            fullRecordFlag: 'Yes',
            firstOutreachDate: new Date().toISOString().split('T')[0],
            firstOutreachMethod: 'Phone',
            firstOutreachSubject: 'Follow-up call',
            totalFollowUps: 5,
            lastAction: 'Demo scheduled',
            nextDueDate: new Date(Date.now() + 3*24*60*60*1000).toISOString().split('T')[0],
            followUpStatus: 'Pending',
            followUpPriority: 'Medium',
            prospectComment: 'Needs pricing information',
            bdeRemark: 'Schedule demo for next week',
            created: new Date().toISOString()
        },
        // Company 2 leads
        { 
            id: 3,
            companyId: 2,
            companyName: 'Marketing Pro',
            website: 'https://marketingpro.com',
            industry: 'Marketing',
            location: 'Los Angeles',
            country: 'USA',
            revenue: '$1M - $5M',
            employeeCount: 50,
            erp: 'None',
            contactName: 'Mike Johnson',
            designation: 'Marketing Director',
            email: 'mike@marketingpro.com',
            mobileNo: '555-123-4567',
            directValidation: 'Validated',
            linkedin: 'https://linkedin.com/in/mikejohnson',
            leadSource: 'Social Media',
            leadStatus: 'New',
            bde: 'Sales Rep 1',
            dataStatus: 'Active',
            dbDate: new Date().toISOString().split('T')[0],
            fullRecordFlag: 'Yes',
            created: new Date().toISOString()
        }
    ];
    localStorage.setItem('leads', JSON.stringify(demoData.leads));
}

if (demoData.users.length === 0) {
    demoData.users = [
        // Super Admin (can access all companies)
        { id: 1, companyId: null, name: 'Super Admin', email: 'superadmin@crm.com', password: 'super123', role: 'Super Admin', status: 'Active' },
        
        // Company 1 users (Tech Solutions Inc)
        { id: 2, companyId: 1, name: 'Admin User', email: 'admin@crm.com', password: 'admin123', role: 'Admin', status: 'Active' },
        { id: 3, companyId: 1, name: 'Manager User', email: 'manager@crm.com', password: 'manager123', role: 'Manager', status: 'Active' },
        { id: 4, companyId: 1, name: 'Sales Rep 1', email: 'sales@crm.com', password: 'sales123', role: 'Sales Executive', status: 'Active' },
        
        // Company 2 users (Global Marketing Co)
        { id: 5, companyId: 2, name: 'Marketing Admin', email: 'admin@marketing.com', password: 'admin123', role: 'Admin', status: 'Active' },
        { id: 6, companyId: 2, name: 'Marketing Manager', email: 'manager@marketing.com', password: 'manager123', role: 'Manager', status: 'Active' },
        
        // Company 3 users (Finance Experts Ltd)
        { id: 7, companyId: 3, name: 'Finance Admin', email: 'admin@finance.com', password: 'admin123', role: 'Admin', status: 'Active' }
    ];
    localStorage.setItem('users', JSON.stringify(demoData.users));
}

if (demoData.customers.length === 0) {
    demoData.customers = [
        // Company 1 customers
        {
            id: 1,
            companyId: 1,
            name: 'John Smith',
            email: 'john.smith@techcorp.com',
            phone: '+1-555-0101',
            company: 'Tech Corp Solutions',
            address: '123 Business Ave, San Francisco, CA 94102',
            industry: 'Technology',
            customerSince: '2023-01-15',
            totalPurchases: 5,
            totalRevenue: 45000,
            status: 'Active',
            notes: 'VIP customer, prefers email communication',
            lastContact: new Date().toISOString().split('T')[0],
            accountManager: 'Sales Rep 1',
            created: '2023-01-15'
        },
        {
            id: 2,
            companyId: 1,
            name: 'Sarah Johnson',
            email: 'sarah.j@businessinc.com',
            phone: '+1-555-0102',
            company: 'Business Inc',
            address: '456 Commerce St, New York, NY 10001',
            industry: 'Finance',
            customerSince: '2023-03-20',
            totalPurchases: 3,
            totalRevenue: 28000,
            status: 'Active',
            notes: 'Interested in enterprise solutions',
            lastContact: new Date().toISOString().split('T')[0],
            accountManager: 'Sales Rep 2',
            created: '2023-03-20'
        },
        // Company 2 customers
        {
            id: 3,
            companyId: 2,
            name: 'Marketing Client A',
            email: 'client@companya.com',
            phone: '+1-555-0201',
            company: 'Company A',
            address: '789 Marketing Blvd, Los Angeles, CA 90001',
            industry: 'Retail',
            customerSince: '2023-05-10',
            totalPurchases: 2,
            totalRevenue: 15000,
            status: 'Active',
            notes: 'New client, interested in social media campaigns',
            lastContact: new Date().toISOString().split('T')[0],
            accountManager: 'Marketing Manager',
            created: '2023-05-10'
        }
    ];
    localStorage.setItem('customers', JSON.stringify(demoData.customers));
}

// API Helper Functions
const api = {
    // Generic request handler
    async request(endpoint, method = 'GET', data = null) {
        try {
            const options = {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('authToken')}`
                }
            };
            
            if (data) {
                options.body = JSON.stringify(data);
            }
            
            // Simulate API call with localStorage
            return this.simulateAPI(endpoint, method, data);
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    },
    
    // Simulate API with localStorage
    simulateAPI(endpoint, method, data) {
        const [resource] = endpoint.split('/').filter(Boolean);
        
        // Reload data from localStorage to ensure we have latest
        if (localStorage.getItem(resource)) {
            demoData[resource] = JSON.parse(localStorage.getItem(resource));
        }
        
        switch (method) {
            case 'GET':
                return Promise.resolve(demoData[resource] || []);
            case 'POST':
                const newItem = { ...data, id: Date.now(), created: new Date().toISOString() };
                demoData[resource].push(newItem);
                localStorage.setItem(resource, JSON.stringify(demoData[resource]));
                console.log('Created new item:', newItem);
                console.log('Updated localStorage:', resource, demoData[resource]);
                return Promise.resolve(newItem);
            case 'PUT':
                const index = demoData[resource].findIndex(item => item.id === data.id);
                if (index !== -1) {
                    demoData[resource][index] = { ...demoData[resource][index], ...data };
                    localStorage.setItem(resource, JSON.stringify(demoData[resource]));
                    return Promise.resolve(demoData[resource][index]);
                }
                return Promise.reject('Item not found');
            case 'DELETE':
                demoData[resource] = demoData[resource].filter(item => item.id !== data.id);
                localStorage.setItem(resource, JSON.stringify(demoData[resource]));
                return Promise.resolve({ success: true });
            default:
                return Promise.reject('Invalid method');
        }
    },
    
    // Leads
    getLeads: () => {
        const companyId = getCurrentCompanyId();
        const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
        const isSuperAdmin = user.role === 'Super Admin';
        
        const allLeads = JSON.parse(localStorage.getItem('leads') || '[]');
        return Promise.resolve(isSuperAdmin ? allLeads : allLeads.filter(l => l.companyId === companyId));
    },
    createLead: (data) => {
        data.companyId = getCurrentCompanyId();
        return api.request('/leads', 'POST', data);
    },
    updateLead: (data) => api.request('/leads', 'PUT', data),
    deleteLead: (id) => api.request('/leads', 'DELETE', { id }),
    
    // Customers
    getCustomers: () => {
        const companyId = getCurrentCompanyId();
        const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
        const isSuperAdmin = user.role === 'Super Admin';
        
        const allCustomers = JSON.parse(localStorage.getItem('customers') || '[]');
        return Promise.resolve(isSuperAdmin ? allCustomers : allCustomers.filter(c => c.companyId === companyId));
    },
    createCustomer: (data) => {
        data.companyId = getCurrentCompanyId();
        return api.request('/customers', 'POST', data);
    },
    updateCustomer: (data) => api.request('/customers', 'PUT', data),
    deleteCustomer: (id) => api.request('/customers', 'DELETE', { id }),
    
    // Companies
    getCompanies: () => Promise.resolve(JSON.parse(localStorage.getItem('companies') || '[]')),
    getCurrentCompany: () => Promise.resolve(getCurrentCompany()),
    switchCompany: (companyId) => {
        setCurrentCompanyId(companyId);
        return Promise.resolve({ success: true });
    },
    
    // Tasks
    getTasks: () => api.request('/tasks'),
    createTask: (data) => api.request('/tasks', 'POST', data),
    updateTask: (data) => api.request('/tasks', 'PUT', data),
    deleteTask: (id) => api.request('/tasks', 'DELETE', { id }),
    
    // Deals
    getDeals: () => api.request('/deals'),
    createDeal: (data) => api.request('/deals', 'POST', data),
    updateDeal: (data) => api.request('/deals', 'PUT', data),
    deleteDeal: (id) => api.request('/deals', 'DELETE', { id }),
    
    // Users
    getUsers: () => api.request('/users'),
    createUser: (data) => {
        data.companyId = getCurrentCompanyId();
        return api.request('/users', 'POST', data);
    },
    updateUser: (data) => api.request('/users', 'PUT', data),
    deleteUser: (id) => api.request('/users', 'DELETE', { id })
};

// Utility functions
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString();
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
}

// Notification function is now loaded from js/notifications.js
// No need to redefine it here
