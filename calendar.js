// Calendar functionality
checkAuth();

let currentDate = new Date();
let currentViewLeadId = null;

function renderCalendar() {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const today = new Date();
    
    // Update current day display
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    
    document.getElementById('currentDayDate').textContent = 
        `${days[today.getDay()]}, ${today.getDate()} ${months[today.getMonth()]}`;
    
    document.getElementById('currentMonthYear').textContent = 
        `${months[month]}, ${year}`;
    
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();
    
    const calendarDays = document.getElementById('calendarDays');
    calendarDays.innerHTML = '';
    
    // Previous month days
    for (let i = firstDay - 1; i >= 0; i--) {
        const day = daysInPrevMonth - i;
        const dayDiv = document.createElement('div');
        dayDiv.className = 'calendar-day other-month';
        dayDiv.textContent = day;
        calendarDays.appendChild(dayDiv);
    }
    
    // Current month days
    for (let day = 1; day <= daysInMonth; day++) {
        const isToday = day === today.getDate() && 
                       month === today.getMonth() && 
                       year === today.getFullYear();
        const dayDiv = document.createElement('div');
        dayDiv.className = isToday ? 'calendar-day today' : 'calendar-day';
        dayDiv.textContent = day;
        calendarDays.appendChild(dayDiv);
    }
    
    // Next month days
    const totalCells = calendarDays.children.length;
    const remainingCells = 42 - totalCells; // 6 rows * 7 days
    for (let day = 1; day <= remainingCells; day++) {
        const dayDiv = document.createElement('div');
        dayDiv.className = 'calendar-day other-month';
        dayDiv.textContent = day;
        calendarDays.appendChild(dayDiv);
    }
    
    loadUpcomingEvents();
}

async function loadUpcomingEvents() {
    const tasks = await api.getTasks();
    const container = document.getElementById('upcomingEvents');
    
    const upcoming = tasks
        .filter(t => new Date(t.dueDate) >= new Date())
        .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
        .slice(0, 10);
    
    if (upcoming.length === 0) {
        container.innerHTML = '<p>No upcoming events</p>';
    } else {
        container.innerHTML = upcoming.map(task => `
            <div class="activity-item">
                <strong>${task.title}</strong><br>
                <small><i class="fas fa-calendar"></i> ${formatDate(task.dueDate)} | ${task.assignee}</small>
            </div>
        `).join('');
    }
}

function previousMonth() {
    currentDate.setMonth(currentDate.getMonth() - 1);
    renderCalendar();
}

function nextMonth() {
    currentDate.setMonth(currentDate.getMonth() + 1);
    renderCalendar();
}

function today() {
    currentDate = new Date();
    renderCalendar();
}

renderCalendar();


// Today's Tasks Functionality
function loadTodayTasks() {
    const tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
    const today = new Date().toISOString().split('T')[0];
    const todayTasks = tasks.filter(t => t.dueDate === today);
    
    const container = document.getElementById('todayTasksList');
    if (!container) return;
    
    if (todayTasks.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 40px 20px;">
                <i class="fas fa-check-circle" style="font-size: 48px; color: var(--success); margin-bottom: 15px; display: block; opacity: 0.5;"></i>
                <p style="color: var(--text-muted); font-size: 14px;">No tasks for today</p>
                <p style="color: var(--text-muted); font-size: 12px; margin-top: 8px;">You're all caught up! 🎉</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = todayTasks.map(task => {
        const priorityColors = {
            'High': '#FF6B6B',
            'Medium': '#FFA657',
            'Low': '#6CD0F1'
        };
        
        return `
            <div class="today-task-item task-priority-${task.priority.toLowerCase()}">
                <div class="task-time">
                    <i class="fas fa-clock"></i> ${formatTime(task.dueDate)}
                </div>
                <div class="task-title-today">${task.title}</div>
                <div class="task-description">${task.description || 'No description'}</div>
                ${task.relatedLead ? `
                    <div style="font-size: 12px; color: var(--text-muted); margin-top: 6px;">
                        <i class="fas fa-building"></i> ${task.relatedLead}
                    </div>
                ` : ''}
                <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 10px;">
                    <span style="font-size: 12px; color: var(--text-muted);">
                        <i class="fas fa-user"></i> ${task.assignedTo || 'Unassigned'}
                    </span>
                    <span style="font-size: 11px; padding: 4px 10px; border-radius: 6px; background: ${priorityColors[task.priority] || '#6CD0F1'}; color: white; font-weight: 600;">
                        ${task.priority}
                    </span>
                </div>
                ${task.status === 'Pending' ? `
                    <button onclick="completeTask(${task.id})" style="width: 100%; margin-top: 10px; padding: 8px; background: var(--success); color: white; border: none; border-radius: 6px; cursor: pointer; font-weight: 600; transition: var(--transition);" onmouseover="this.style.transform='translateY(-2px)'" onmouseout="this.style.transform='translateY(0)'">
                        <i class="fas fa-check"></i> Mark Complete
                    </button>
                ` : `
                    <div style="text-align: center; padding: 8px; margin-top: 10px; background: rgba(137, 211, 132, 0.2); border-radius: 6px; color: var(--success); font-weight: 600; font-size: 12px;">
                        <i class="fas fa-check-circle"></i> Completed
                    </div>
                `}
            </div>
        `;
    }).join('');
}

function formatTime(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function completeTask(taskId) {
    const tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
    const taskIndex = tasks.findIndex(t => t.id === taskId);
    
    if (taskIndex !== -1) {
        tasks[taskIndex].status = 'Completed';
        localStorage.setItem('tasks', JSON.stringify(tasks));
        showNotification('Task marked as complete!', 'success');
        loadTodayTasks();
    }
}

// Load today's tasks when page loads
window.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        loadTodayTasks();
    }, 500);
});

// Refresh tasks every minute
setInterval(loadTodayTasks, 60000);
