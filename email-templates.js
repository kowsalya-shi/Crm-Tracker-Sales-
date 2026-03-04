// Email Templates Management
checkAuth();

let templates = [];
let editingTemplateId = null;

// Load templates
function loadTemplates() {
    const saved = localStorage.getItem('emailTemplates');
    templates = saved ? JSON.parse(saved) : getDefaultTemplates();
    displayTemplates();
}

function getDefaultTemplates() {
    return [
        {
            id: 1,
            name: 'Welcome Email',
            type: 'welcome',
            subject: 'Welcome to {{company_name}} - Let\'s Connect!',
            body: `Dear {{contact_name}},

Thank you for your interest in our services! We're excited to connect with {{company_name}}.

I'm {{bde_name}}, and I'll be your dedicated Business Development Executive. I'd love to learn more about your business needs and explore how we can help you achieve your goals.

Would you be available for a brief call this week? I'm flexible with timing and happy to work around your schedule.

Looking forward to connecting!

Best regards,
{{bde_name}}`,
            active: true,
            usageCount: 45,
            created: new Date().toISOString()
        },
        {
            id: 2,
            name: 'Follow-up Email',
            type: 'followup',
            subject: 'Following up on our conversation',
            body: `Hi {{contact_name}},

I wanted to follow up on our previous conversation about {{company_name}}'s needs.

Have you had a chance to review the information I shared? I'd be happy to answer any questions or provide additional details.

If now isn't the right time, no problem at all. Just let me know when would be better to reconnect.

Best regards,
{{bde_name}}`,
            active: true,
            usageCount: 32,
            created: new Date().toISOString()
        },
        {
            id: 3,
            name: 'Proposal Email',
            type: 'proposal',
            subject: 'Proposal for {{company_name}}',
            body: `Dear {{contact_name}},

Thank you for taking the time to discuss {{company_name}}'s requirements with me.

As promised, I've attached a detailed proposal outlining how we can help you achieve your objectives. The proposal includes:

• Customized solution overview
• Implementation timeline
• Pricing and packages
• Success metrics

I'm confident this solution will deliver significant value to {{company_name}}. I'd love to schedule a call to walk through the proposal and address any questions.

When would be a good time for you?

Best regards,
{{bde_name}}`,
            active: true,
            usageCount: 18,
            created: new Date().toISOString()
        },
        {
            id: 4,
            name: 'Meeting Reminder',
            type: 'reminder',
            subject: 'Reminder: Our meeting tomorrow',
            body: `Hi {{contact_name}},

This is a friendly reminder about our scheduled meeting tomorrow.

Meeting Details:
• Date: {{current_date}}
• Duration: 30 minutes
• Topic: Discussion about {{company_name}}'s requirements

I'm looking forward to our conversation. If you need to reschedule, please let me know.

See you tomorrow!

Best regards,
{{bde_name}}`,
            active: true,
            usageCount: 25,
            created: new Date().toISOString()
        },
        {
            id: 5,
            name: 'Thank You Email',
            type: 'thankyou',
            subject: 'Thank you for your time',
            body: `Dear {{contact_name}},

Thank you for taking the time to meet with me today. I really enjoyed learning more about {{company_name}} and your goals.

As discussed, I'll send over the additional information by end of week. In the meantime, please don't hesitate to reach out if you have any questions.

I look forward to continuing our conversation!

Best regards,
{{bde_name}}`,
            active: true,
            usageCount: 15,
            created: new Date().toISOString()
        }
    ];
}

function displayTemplates() {
    const grid = document.getElementById('templatesGrid');
    
    if (templates.length === 0) {
        grid.innerHTML = '<p style="text-align:center; color: var(--text-secondary); padding: 40px;">No templates found. Create your first template!</p>';
        return;
    }
    
    grid.innerHTML = templates.map(template => `
        <div class="template-card">
            <div class="template-header">
                <div class="template-title">${template.name}</div>
                <span class="template-type">${template.type}</span>
            </div>
            <div class="template-subject">${template.subject}</div>
            <div class="template-preview">${template.body.substring(0, 150)}...</div>
            <div class="template-actions">
                <button class="btn-secondary" onclick="editTemplate(${template.id})">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="btn-secondary" onclick="duplicateTemplate(${template.id})">
                    <i class="fas fa-copy"></i> Duplicate
                </button>
                <button class="btn-secondary" onclick="deleteTemplate(${template.id})">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </div>
            <div class="template-stats">
                <span><i class="fas fa-paper-plane"></i> ${template.usageCount || 0} sent</span>
                <span><i class="fas fa-${template.active ? 'check-circle' : 'times-circle'}"></i> ${template.active ? 'Active' : 'Inactive'}</span>
            </div>
        </div>
    `).join('');
}

function createTemplate() {
    editingTemplateId = null;
    document.getElementById('templateForm').reset();
    document.getElementById('templateId').value = '';
    document.getElementById('templateActive').checked = true;
    document.getElementById('editorSection').style.display = 'block';
    document.getElementById('editorSection').scrollIntoView({ behavior: 'smooth' });
}

function editTemplate(id) {
    const template = templates.find(t => t.id === id);
    if (!template) return;
    
    editingTemplateId = id;
    document.getElementById('templateId').value = template.id;
    document.getElementById('templateName').value = template.name;
    document.getElementById('templateType').value = template.type;
    document.getElementById('templateSubject').value = template.subject;
    document.getElementById('templateBody').value = template.body;
    document.getElementById('templateActive').checked = template.active;
    
    document.getElementById('editorSection').style.display = 'block';
    document.getElementById('editorSection').scrollIntoView({ behavior: 'smooth' });
}

function duplicateTemplate(id) {
    const template = templates.find(t => t.id === id);
    if (!template) return;
    
    const newTemplate = {
        ...template,
        id: Date.now(),
        name: template.name + ' (Copy)',
        usageCount: 0,
        created: new Date().toISOString()
    };
    
    templates.push(newTemplate);
    saveTemplates();
    displayTemplates();
    showNotification('Template duplicated', 'success');
}

function deleteTemplate(id) {
    if (!confirm('Are you sure you want to delete this template?')) return;
    
    templates = templates.filter(t => t.id !== id);
    saveTemplates();
    displayTemplates();
    showNotification('Template deleted', 'success');
}

function cancelEdit() {
    document.getElementById('editorSection').style.display = 'none';
    document.getElementById('templateForm').reset();
    editingTemplateId = null;
}

function insertVariable(variable) {
    const textarea = document.getElementById('templateBody');
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;
    
    textarea.value = text.substring(0, start) + variable + text.substring(end);
    textarea.focus();
    textarea.selectionStart = textarea.selectionEnd = start + variable.length;
}

function previewTemplate() {
    const subject = document.getElementById('templateSubject').value;
    const body = document.getElementById('templateBody').value;
    
    // Replace variables with sample data
    const sampleData = {
        '{{contact_name}}': 'John Doe',
        '{{company_name}}': 'Sample Company Inc',
        '{{bde_name}}': 'Sales Representative',
        '{{lead_source}}': 'Website',
        '{{current_date}}': new Date().toLocaleDateString()
    };
    
    let previewSubject = subject;
    let previewBody = body;
    
    Object.keys(sampleData).forEach(key => {
        previewSubject = previewSubject.replace(new RegExp(key, 'g'), sampleData[key]);
        previewBody = previewBody.replace(new RegExp(key, 'g'), sampleData[key]);
    });
    
    document.getElementById('previewSubject').textContent = previewSubject;
    document.getElementById('previewBody').textContent = previewBody;
    document.getElementById('previewModal').classList.add('active');
}

function closePreview() {
    document.getElementById('previewModal').classList.remove('active');
}

// Form submission
document.getElementById('templateForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const templateId = document.getElementById('templateId').value;
    const templateData = {
        id: templateId || Date.now(),
        name: document.getElementById('templateName').value,
        type: document.getElementById('templateType').value,
        subject: document.getElementById('templateSubject').value,
        body: document.getElementById('templateBody').value,
        active: document.getElementById('templateActive').checked,
        usageCount: templateId ? templates.find(t => t.id == templateId).usageCount : 0,
        created: templateId ? templates.find(t => t.id == templateId).created : new Date().toISOString()
    };
    
    if (templateId) {
        const index = templates.findIndex(t => t.id == templateId);
        templates[index] = templateData;
    } else {
        templates.push(templateData);
    }
    
    saveTemplates();
    displayTemplates();
    cancelEdit();
    showNotification('Template saved successfully', 'success');
});

function saveTemplates() {
    localStorage.setItem('emailTemplates', JSON.stringify(templates));
}

// Helper function to get template by type
function getTemplateByType(type) {
    return templates.find(t => t.type === type && t.active);
}

// Helper function to render template with data
function renderTemplate(templateId, data) {
    const template = templates.find(t => t.id === templateId);
    if (!template) return null;
    
    let subject = template.subject;
    let body = template.body;
    
    Object.keys(data).forEach(key => {
        const placeholder = `{{${key}}}`;
        subject = subject.replace(new RegExp(placeholder, 'g'), data[key]);
        body = body.replace(new RegExp(placeholder, 'g'), data[key]);
    });
    
    // Update usage count
    template.usageCount = (template.usageCount || 0) + 1;
    saveTemplates();
    
    return { subject, body };
}

// Export functions for use in other modules
window.emailTemplates = {
    getTemplateByType,
    renderTemplate,
    getAllTemplates: () => templates
};

// Initialize
loadTemplates();
