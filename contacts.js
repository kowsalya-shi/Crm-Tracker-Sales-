// Contacts Management
checkAuth();

let allContacts = [];
let editingContactId = null;

// Load contacts on page load
async function loadContacts() {
    try {
        // Get all leads to extract contacts
        const leads = await api.getLeads();
        
        // Load contacts from localStorage
        allContacts = JSON.parse(localStorage.getItem('contacts') || '[]');
        
        // If no contacts exist, create from leads
        if (allContacts.length === 0 && leads.length > 0) {
            allContacts = leads.map((lead, index) => ({
                id: Date.now() + index,
                leadId: lead.id,
                companyName: lead.companyName,
                fullName: lead.contactName,
                designation: lead.designation || 'Contact Person',
                email: lead.email,
                phone: lead.mobileNo,
                mobile: lead.mobileNo,
                linkedin: lead.linkedin || '',
                twitter: '',
                department: '',
                isPrimary: true,
                isDecisionMaker: false,
                preferredMethod: 'Email',
                notes: '',
                communications: [],
                created: new Date().toISOString()
            }));
            localStorage.setItem('contacts', JSON.stringify(allContacts));
        }
        
        displayContacts(allContacts);
        updateStats();
        loadCompanyFilter();
        loadCompanyDropdown();
    } catch (error) {
        console.error('Error loading contacts:', error);
    }
}

function displayContacts(contacts) {
    const grid = document.getElementById('contactsGrid');
    
    if (contacts.length === 0) {
        grid.innerHTML = `
            <div style="text-align: center; padding: 60px 20px; grid-column: 1/-1;">
                <i class="fas fa-address-book" style="font-size: 64px; color: var(--text-muted); margin-bottom: 20px;"></i>
                <h3 style="color: var(--text-secondary); margin-bottom: 10px;">No Contacts Yet</h3>
                <p style="color: var(--text-muted); margin-bottom: 20px;">Start by adding your first contact</p>
                <button class="btn-primary" onclick="openAddContactModal()">
                    <i class="fas fa-plus"></i> Add Contact
                </button>
            </div>
        `;
        return;
    }
    
    grid.innerHTML = contacts.map(contact => createContactCard(contact)).join('');
}

function createContactCard(contact) {
    const initials = contact.fullName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    const lastComm = contact.communications && contact.communications.length > 0 
        ? contact.communications[contact.communications.length - 1] 
        : null;
    
    const avatarColors = ['#6CD0F1', '#89D384', '#A1A1F7', '#FFA657', '#FF6B6B'];
    const avatarColor = avatarColors[contact.id % avatarColors.length];
    
    return `
        <div class="contact-card" data-contact-id="${contact.id}">
            <div class="contact-card-header">
                <div class="contact-avatar" style="background: ${avatarColor};">
                    ${initials}
                </div>
                <div class="contact-badges">
                    ${contact.isPrimary ? '<span class="badge badge-primary"><i class="fas fa-star"></i> Primary</span>' : ''}
                    ${contact.isDecisionMaker ? '<span class="badge badge-success"><i class="fas fa-crown"></i> Decision Maker</span>' : ''}
                </div>
            </div>
            
            <div class="contact-card-body">
                <h3 class="contact-name">${contact.fullName}</h3>
                <p class="contact-title">${contact.designation}</p>
                <p class="contact-company"><i class="fas fa-building"></i> ${contact.companyName}</p>
                
                ${contact.department ? `<p class="contact-department"><i class="fas fa-briefcase"></i> ${contact.department}</p>` : ''}
                
                <div class="contact-info">
                    <div class="contact-info-item">
                        <i class="fas fa-envelope"></i>
                        <a href="mailto:${contact.email}">${contact.email}</a>
                    </div>
                    <div class="contact-info-item">
                        <i class="fas fa-phone"></i>
                        <a href="tel:${contact.phone}">${contact.phone}</a>
                    </div>
                    ${contact.linkedin ? `
                        <div class="contact-info-item">
                            <i class="fab fa-linkedin"></i>
                            <a href="${contact.linkedin}" target="_blank">LinkedIn Profile</a>
                        </div>
                    ` : ''}
                </div>
                
                ${lastComm ? `
                    <div class="last-communication">
                        <i class="fas fa-clock"></i>
                        Last contact: ${formatDate(lastComm.date)} - ${lastComm.type}
                    </div>
                ` : ''}
            </div>
            
            <div class="contact-card-footer">
                <button class="btn-icon" onclick="callContact('${contact.phone}')" title="Call">
                    <i class="fas fa-phone"></i>
                </button>
                <button class="btn-icon" onclick="emailContact('${contact.email}')" title="Email">
                    <i class="fas fa-envelope"></i>
                </button>
                ${contact.linkedin ? `
                    <button class="btn-icon" onclick="openLinkedIn('${contact.linkedin}')" title="LinkedIn">
                        <i class="fab fa-linkedin"></i>
                    </button>
                ` : ''}
                <button class="btn-icon" onclick="logCommunication(${contact.id})" title="Log Communication">
                    <i class="fas fa-comments"></i>
                </button>
                <button class="btn-icon" onclick="editContact(${contact.id})" title="Edit">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn-icon btn-danger" onclick="deleteContact(${contact.id})" title="Delete">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
    `;
}

function updateStats() {
    document.getElementById('totalContacts').textContent = allContacts.length;
    document.getElementById('primaryContacts').textContent = allContacts.filter(c => c.isPrimary).length;
    document.getElementById('decisionMakers').textContent = allContacts.filter(c => c.isDecisionMaker).length;
    
    const recentComms = allContacts.reduce((sum, c) => sum + (c.communications?.length || 0), 0);
    document.getElementById('recentCommunications').textContent = recentComms;
}

function loadCompanyFilter() {
    const companies = [...new Set(allContacts.map(c => c.companyName))];
    const select = document.getElementById('companyFilter');
    select.innerHTML = '<option value="">All Companies</option>' + 
        companies.map(c => `<option value="${c}">${c}</option>`).join('');
}

async function loadCompanyDropdown() {
    const leads = await api.getLeads();
    const select = document.getElementById('contactCompany');
    select.innerHTML = '<option value="">Select Company</option>' + 
        leads.map(l => `<option value="${l.id}">${l.companyName}</option>`).join('');
}

// Open Add Contact Modal
function openAddContactModal() {
    editingContactId = null;
    document.getElementById('contactModalTitle').innerHTML = '<i class="fas fa-user-plus"></i> Add New Contact';
    document.getElementById('contactForm').reset();
    document.getElementById('contactModal').classList.add('active');
}

// Close Contact Modal
function closeContactModal() {
    document.getElementById('contactModal').classList.remove('active');
}

// Edit Contact
function editContact(id) {
    const contact = allContacts.find(c => c.id === id);
    if (!contact) return;
    
    editingContactId = id;
    document.getElementById('contactModalTitle').innerHTML = '<i class="fas fa-user-edit"></i> Edit Contact';
    
    document.getElementById('contactId').value = contact.id;
    document.getElementById('contactLeadId').value = contact.leadId;
    document.getElementById('contactFullName').value = contact.fullName;
    document.getElementById('contactDesignation').value = contact.designation;
    document.getElementById('contactCompany').value = contact.leadId;
    document.getElementById('contactDepartment').value = contact.department || '';
    document.getElementById('contactEmail').value = contact.email;
    document.getElementById('contactPhone').value = contact.phone;
    document.getElementById('contactMobile').value = contact.mobile || '';
    document.getElementById('contactPreferredMethod').value = contact.preferredMethod || 'Email';
    document.getElementById('contactLinkedIn').value = contact.linkedin || '';
    document.getElementById('contactTwitter').value = contact.twitter || '';
    document.getElementById('contactIsPrimary').checked = contact.isPrimary || false;
    document.getElementById('contactIsDecisionMaker').checked = contact.isDecisionMaker || false;
    document.getElementById('contactNotes').value = contact.notes || '';
    
    document.getElementById('contactModal').classList.add('active');
}

// Delete Contact
async function deleteContact(id) {
    if (!confirm('Are you sure you want to delete this contact?')) return;
    
    allContacts = allContacts.filter(c => c.id !== id);
    localStorage.setItem('contacts', JSON.stringify(allContacts));
    
    showNotification('Contact deleted successfully', 'success');
    loadContacts();
}

// Save Contact
document.getElementById('contactForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const leadId = parseInt(document.getElementById('contactCompany').value);
    const leads = await api.getLeads();
    const lead = leads.find(l => l.id === leadId);
    
    const contactData = {
        leadId: leadId,
        companyName: lead ? lead.companyName : 'Unknown',
        fullName: document.getElementById('contactFullName').value,
        designation: document.getElementById('contactDesignation').value,
        department: document.getElementById('contactDepartment').value,
        email: document.getElementById('contactEmail').value,
        phone: document.getElementById('contactPhone').value,
        mobile: document.getElementById('contactMobile').value,
        preferredMethod: document.getElementById('contactPreferredMethod').value,
        linkedin: document.getElementById('contactLinkedIn').value,
        twitter: document.getElementById('contactTwitter').value,
        isPrimary: document.getElementById('contactIsPrimary').checked,
        isDecisionMaker: document.getElementById('contactIsDecisionMaker').checked,
        notes: document.getElementById('contactNotes').value
    };
    
    if (editingContactId) {
        // Update existing contact
        const index = allContacts.findIndex(c => c.id === editingContactId);
        allContacts[index] = { ...allContacts[index], ...contactData };
        showNotification('Contact updated successfully', 'success');
    } else {
        // Create new contact
        const newContact = {
            id: Date.now(),
            ...contactData,
            communications: [],
            created: new Date().toISOString()
        };
        allContacts.push(newContact);
        showNotification('Contact added successfully', 'success');
    }
    
    localStorage.setItem('contacts', JSON.stringify(allContacts));
    closeContactModal();
    loadContacts();
});

// Communication Functions
function logCommunication(contactId) {
    document.getElementById('commContactId').value = contactId;
    document.getElementById('communicationForm').reset();
    
    // Set current date/time
    const now = new Date();
    const datetime = now.toISOString().slice(0, 16);
    document.getElementById('commDateTime').value = datetime;
    
    document.getElementById('communicationModal').classList.add('active');
}

function closeCommunicationModal() {
    document.getElementById('communicationModal').classList.remove('active');
}

document.getElementById('communicationForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const contactId = parseInt(document.getElementById('commContactId').value);
    const contact = allContacts.find(c => c.id === contactId);
    
    if (!contact) return;
    
    const communication = {
        id: Date.now(),
        date: document.getElementById('commDateTime').value,
        type: document.getElementById('commType').value,
        subject: document.getElementById('commSubject').value,
        notes: document.getElementById('commNotes').value,
        nextFollowUp: document.getElementById('commNextFollowUp').value
    };
    
    if (!contact.communications) {
        contact.communications = [];
    }
    
    contact.communications.push(communication);
    localStorage.setItem('contacts', JSON.stringify(allContacts));
    
    showNotification('Communication logged successfully', 'success');
    closeCommunicationModal();
    loadContacts();
});

// Quick Actions
function callContact(phone) {
    window.location.href = `tel:${phone}`;
}

function emailContact(email) {
    window.location.href = `mailto:${email}`;
}

function openLinkedIn(url) {
    window.open(url, '_blank');
}

// Search and Filter
document.getElementById('searchContact').addEventListener('input', filterContacts);
document.getElementById('companyFilter').addEventListener('change', filterContacts);
document.getElementById('roleFilter').addEventListener('change', filterContacts);
document.getElementById('departmentFilter').addEventListener('change', filterContacts);

function filterContacts() {
    const search = document.getElementById('searchContact').value.toLowerCase();
    const company = document.getElementById('companyFilter').value;
    const role = document.getElementById('roleFilter').value;
    const department = document.getElementById('departmentFilter').value;
    
    const filtered = allContacts.filter(contact => {
        const matchSearch = contact.fullName.toLowerCase().includes(search) ||
                          contact.email.toLowerCase().includes(search) ||
                          contact.companyName.toLowerCase().includes(search);
        const matchCompany = !company || contact.companyName === company;
        const matchRole = !role || 
                         (role === 'primary' && contact.isPrimary) ||
                         (role === 'decision-maker' && contact.isDecisionMaker);
        const matchDepartment = !department || contact.department === department;
        
        return matchSearch && matchCompany && matchRole && matchDepartment;
    });
    
    displayContacts(filtered);
}

// Export Contacts
function exportContactsToExcel() {
    if (typeof XLSX === 'undefined') {
        showNotification('Excel library not loaded', 'error');
        return;
    }
    
    const data = allContacts.map(c => ({
        'Full Name': c.fullName,
        'Job Title': c.designation,
        'Company': c.companyName,
        'Department': c.department || '',
        'Email': c.email,
        'Phone': c.phone,
        'Mobile': c.mobile || '',
        'LinkedIn': c.linkedin || '',
        'Twitter': c.twitter || '',
        'Primary Contact': c.isPrimary ? 'Yes' : 'No',
        'Decision Maker': c.isDecisionMaker ? 'Yes' : 'No',
        'Preferred Method': c.preferredMethod,
        'Total Communications': c.communications?.length || 0,
        'Notes': c.notes || ''
    }));
    
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Contacts');
    XLSX.writeFile(wb, `CRM_Contacts_${new Date().toISOString().split('T')[0]}.xlsx`);
    
    showNotification('Contacts exported successfully', 'success');
}

// Initialize
loadContacts();

// Check if we need to filter by lead ID from leads page
window.addEventListener('DOMContentLoaded', () => {
    const filterLeadId = sessionStorage.getItem('filterLeadId');
    if (filterLeadId) {
        // Find the lead and set the company filter
        const lead = allContacts.find(c => c.leadId === parseInt(filterLeadId));
        if (lead) {
            document.getElementById('companyFilter').value = lead.companyName;
            filterContacts();
        }
        // Clear the session storage
        sessionStorage.removeItem('filterLeadId');
    }
});
