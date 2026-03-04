// Tasks Management
checkAuth();

let allTasks = [];
let editingTaskId = null;

async function loadTasks() {
    try {
        allTasks = await api.getTasks();
        displayTasks(allTasks);
        loadAssignees();
    } catch (error) {
        console.error('Error loading tasks:', error);
    }
}

function displayTasks(tasks) {
    const pending = tasks.filter(t => t.status === 'Pending');
    const inProgress = tasks.filter(t => t.status === 'In Progress');
    const completed = tasks.filter(t => t.status === 'Completed');
    
    document.getElementById('pendingTasks').innerHTML = renderTaskList(pending);
    document.getElementById('inProgressTasks').innerHTML = renderTaskList(inProgress);
    document.getElementById('completedTasks').innerHTML = renderTaskList(completed);
}

function renderTaskList(tasks) {
    if (tasks.length === 0) {
        return '<p class="small">No tasks</p>';
    }
    
    return tasks.map(task => `
        <div class="task-item" onclick="editTask(${task.id})">
            <div class="task-title">${task.title}</div>
            <div class="task-meta">
                <span><i class="fas fa-user"></i> ${task.assignee}</span><br>
                <span><i class="fas fa-calendar"></i> ${formatDate(task.dueDate)}</span>
                <span class="status-badge ${task.priority.toLowerCase()}">${task.priority}</span>
            </div>
        </div>
    `).join('');
}

async function loadAssignees() {
    const users = await api.getUsers();
    const select = document.getElementById('taskAssignee');
    select.innerHTML = '<option value="">Select User</option>' + 
        users.map(u => `<option value="${u.name}">${u.name}</option>`).join('');
}

function openTaskModal() {
    editingTaskId = null;
    document.getElementById('modalTitle').textContent = 'Create Task';
    document.getElementById('taskForm').reset();
    document.getElementById('taskModal').classList.add('active');
}

function closeTaskModal() {
    document.getElementById('taskModal').classList.remove('active');
}

function editTask(id) {
    const task = allTasks.find(t => t.id === id);
    if (!task) return;
    
    editingTaskId = id;
    document.getElementById('modalTitle').textContent = 'Edit Task';
    document.getElementById('taskId').value = task.id;
    document.getElementById('taskTitle').value = task.title;
    document.getElementById('taskDescription').value = task.description || '';
    document.getElementById('taskAssignee').value = task.assignee;
    document.getElementById('taskPriority').value = task.priority;
    document.getElementById('taskDueDate').value = task.dueDate;
    document.getElementById('taskStatus').value = task.status;
    document.getElementById('taskReminder').checked = task.reminder || false;
    
    document.getElementById('taskModal').classList.add('active');
}

async function deleteTask(id) {
    if (!confirm('Are you sure you want to delete this task?')) return;
    
    try {
        await api.deleteTask(id);
        showNotification('Task deleted successfully');
        loadTasks();
    } catch (error) {
        showNotification('Error deleting task', 'error');
    }
}

// Form submission
document.getElementById('taskForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const taskData = {
        title: document.getElementById('taskTitle').value,
        description: document.getElementById('taskDescription').value,
        assignee: document.getElementById('taskAssignee').value,
        priority: document.getElementById('taskPriority').value,
        dueDate: document.getElementById('taskDueDate').value,
        status: document.getElementById('taskStatus').value,
        reminder: document.getElementById('taskReminder').checked
    };
    
    try {
        if (editingTaskId) {
            taskData.id = editingTaskId;
            await api.updateTask(taskData);
            showNotification('Task updated successfully');
        } else {
            await api.createTask(taskData);
            showNotification('Task created successfully');
        }
        
        closeTaskModal();
        loadTasks();
    } catch (error) {
        showNotification('Error saving task', 'error');
    }
});

// Filters
document.getElementById('searchTask').addEventListener('input', filterTasks);
document.getElementById('statusFilter').addEventListener('change', filterTasks);
document.getElementById('priorityFilter').addEventListener('change', filterTasks);

function filterTasks() {
    const search = document.getElementById('searchTask').value.toLowerCase();
    const status = document.getElementById('statusFilter').value;
    const priority = document.getElementById('priorityFilter').value;
    
    const filtered = allTasks.filter(task => {
        const matchSearch = task.title.toLowerCase().includes(search);
        const matchStatus = !status || task.status === status;
        const matchPriority = !priority || task.priority === priority;
        
        return matchSearch && matchStatus && matchPriority;
    });
    
    displayTasks(filtered);
}

loadTasks();
