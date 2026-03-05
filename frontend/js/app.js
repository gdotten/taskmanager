const API_BASE = 'http://localhost:8080/api/tasks';

let editingId = null;

// ── API ────────────────────────────────────────────────────────────────────

async function apiFetch(path, options = {}) {
    const res = await fetch(`${API_BASE}${path}`, options);
    if (!res.ok) throw new Error(`Request failed: ${res.status}`);
    return res.status === 204 ? null : res.json();
}

function fetchTasks(status = '', priority = '') {
    const params = new URLSearchParams();
    if (status)   params.append('status', status);
    if (priority) params.append('priority', priority);
    const query = params.toString() ? `?${params}` : '';
    return apiFetch(query);
}

function fetchTask(id) {
    return apiFetch(`/${id}`);
}

function createTask(data) {
    return apiFetch('', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
}

function updateTask(id, data) {
    return apiFetch(`/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
}

function deleteTask(id) {
    return apiFetch(`/${id}`, { method: 'DELETE' });
}

// ── Helpers ────────────────────────────────────────────────────────────────

function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

function formatDate(dateStr) {
    if (!dateStr) return null;
    const [y, m, d] = dateStr.split('-');
    return `${m}/${d}/${y}`;
}

function isOverdue(dateStr, status) {
    if (!dateStr || status === 'DONE') return false;
    return new Date(dateStr) < new Date(new Date().toDateString());
}

const STATUS_LABELS   = { TODO: 'To Do', IN_PROGRESS: 'In Progress', DONE: 'Done' };
const PRIORITY_LABELS = { LOW: 'Low', MEDIUM: 'Medium', HIGH: 'High' };

// ── Render ─────────────────────────────────────────────────────────────────

function renderTasks(tasks) {
    const list  = document.getElementById('taskList');
    const empty = document.getElementById('emptyState');

    list.innerHTML = '';

    if (tasks.length === 0) {
        empty.style.display = 'block';
        return;
    }
    empty.style.display = 'none';

    tasks.forEach(task => {
        const overdue = isOverdue(task.dueDate, task.status);
        const card = document.createElement('div');
        card.className = `task-card${task.status === 'DONE' ? ' done' : ''}`;

        card.innerHTML = `
            <div class="task-priority-bar ${task.priority}"></div>
            <div class="task-body">
                <div class="task-title">${escapeHtml(task.title)}</div>
                ${task.description
                    ? `<div class="task-description">${escapeHtml(task.description)}</div>`
                    : ''}
                <div class="task-meta">
                    <span class="badge badge-status-${task.status}">
                        ${STATUS_LABELS[task.status] ?? task.status}
                    </span>
                    <span class="badge badge-priority-${task.priority}">
                        ${PRIORITY_LABELS[task.priority] ?? task.priority}
                    </span>
                    ${task.dueDate
                        ? `<span class="task-due${overdue ? ' overdue' : ''}">
                               Due ${formatDate(task.dueDate)}${overdue ? ' · Overdue' : ''}
                           </span>`
                        : ''}
                </div>
            </div>
            <div class="task-actions">
                <button class="btn-icon" data-action="edit" data-id="${task.id}">Edit</button>
                <button class="btn-icon delete" data-action="delete" data-id="${task.id}">Delete</button>
            </div>
        `;

        list.appendChild(card);
    });
}

function updateStats(tasks) {
    document.getElementById('statTodo').textContent       = tasks.filter(t => t.status === 'TODO').length;
    document.getElementById('statInProgress').textContent = tasks.filter(t => t.status === 'IN_PROGRESS').length;
    document.getElementById('statDone').textContent       = tasks.filter(t => t.status === 'DONE').length;
}

// ── Load ───────────────────────────────────────────────────────────────────

async function loadTasks() {
    const status   = document.getElementById('filterStatus').value;
    const priority = document.getElementById('filterPriority').value;

    try {
        const hasFilter = status || priority;

        // Fetch filtered list and (if needed) unfiltered for stats in parallel
        const [filtered, all] = await Promise.all([
            fetchTasks(status, priority),
            hasFilter ? fetchTasks() : Promise.resolve(null),
        ]);

        renderTasks(filtered);
        updateStats(all ?? filtered);
    } catch (err) {
        console.error('Failed to load tasks:', err);
    }
}

// ── Modal ──────────────────────────────────────────────────────────────────

function openModal(title, task = null) {
    editingId = task ? task.id : null;

    document.getElementById('modalTitle').textContent      = title;
    document.getElementById('taskTitle').value             = task?.title        ?? '';
    document.getElementById('taskDescription').value       = task?.description  ?? '';
    document.getElementById('taskPriority').value          = task?.priority     ?? 'MEDIUM';
    document.getElementById('taskStatus').value            = task?.status       ?? 'TODO';
    document.getElementById('taskDueDate').value           = task?.dueDate      ?? '';
    document.getElementById('submitBtn').textContent       = task ? 'Save Changes' : 'Create Task';

    document.getElementById('modalOverlay').style.display = 'flex';
    document.getElementById('taskTitle').focus();
}

function closeModal() {
    document.getElementById('modalOverlay').style.display = 'none';
    editingId = null;
}

async function openEditModal(id) {
    try {
        const task = await fetchTask(id);
        openModal('Edit Task', task);
    } catch (err) {
        console.error('Failed to fetch task:', err);
    }
}

// ── Event delegation for task actions ─────────────────────────────────────

document.getElementById('taskList').addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;

    const id = Number(btn.dataset.id);

    if (btn.dataset.action === 'edit') {
        await openEditModal(id);
    } else if (btn.dataset.action === 'delete') {
        if (!confirm('Delete this task?')) return;
        try {
            await deleteTask(id);
            await loadTasks();
        } catch (err) {
            console.error('Failed to delete task:', err);
        }
    }
});

// ── Form submit ────────────────────────────────────────────────────────────

document.getElementById('taskForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const data = {
        title:       document.getElementById('taskTitle').value.trim(),
        description: document.getElementById('taskDescription').value.trim() || null,
        priority:    document.getElementById('taskPriority').value,
        status:      document.getElementById('taskStatus').value,
        dueDate:     document.getElementById('taskDueDate').value || null,
    };

    try {
        if (editingId) {
            await updateTask(editingId, data);
        } else {
            await createTask(data);
        }
        closeModal();
        await loadTasks();
    } catch (err) {
        console.error('Failed to save task:', err);
        alert('Something went wrong. Please try again.');
    }
});

// ── Listeners ──────────────────────────────────────────────────────────────

document.getElementById('newTaskBtn').addEventListener('click', () => openModal('New Task'));
document.getElementById('modalClose').addEventListener('click', closeModal);
document.getElementById('cancelBtn').addEventListener('click', closeModal);
document.getElementById('filterStatus').addEventListener('change', loadTasks);
document.getElementById('filterPriority').addEventListener('change', loadTasks);

document.getElementById('modalOverlay').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeModal();
});

// ── Init ───────────────────────────────────────────────────────────────────

loadTasks();
