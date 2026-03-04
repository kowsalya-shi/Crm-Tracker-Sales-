// Toast Notification System

// Create toast container if it doesn't exist
function ensureToastContainer() {
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
    }
    return container;
}

// Show notification
function showNotification(message, type = 'success', duration = 3000) {
    const container = ensureToastContainer();
    
    // Create toast element
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    // Icon based on type
    const icons = {
        success: '✓',
        error: '✕',
        warning: '⚠',
        info: 'ℹ'
    };
    
    const icon = icons[type] || icons.info;
    
    // Toast HTML
    toast.innerHTML = `
        <div class="toast-icon">${icon}</div>
        <div class="toast-message">${message}</div>
        <button class="toast-close" onclick="this.parentElement.remove()">×</button>
    `;
    
    // Add to container
    container.appendChild(toast);
    
    // Auto remove after duration
    if (duration > 0) {
        setTimeout(() => {
            toast.classList.add('hiding');
            setTimeout(() => {
                if (toast.parentElement) {
                    toast.remove();
                }
            }, 300); // Match animation duration
        }, duration);
    }
    
    return toast;
}

// Convenience methods
function showSuccess(message, duration = 3000) {
    return showNotification(message, 'success', duration);
}

function showError(message, duration = 4000) {
    return showNotification(message, 'error', duration);
}

function showWarning(message, duration = 3500) {
    return showNotification(message, 'warning', duration);
}

function showInfo(message, duration = 3000) {
    return showNotification(message, 'info', duration);
}

// Export for use in other files
if (typeof window !== 'undefined') {
    window.showNotification = showNotification;
    window.showSuccess = showSuccess;
    window.showError = showError;
    window.showWarning = showWarning;
    window.showInfo = showInfo;
}
