// FlowOps Application Logic
document.addEventListener('DOMContentLoaded', () => {

    // Auth Simulation
    const authScreen = document.getElementById('auth-screen');
    const mainApp = document.getElementById('main-app');
    const loginBtn = document.getElementById('auth-submit');
    const logoutBtn = document.getElementById('logout-btn');
    const jwtDisplay = document.getElementById('jwt-display-val');

    loginBtn.addEventListener('click', () => {
        loginBtn.textContent = 'Authenticating...';
        loginBtn.style.opacity = '0.8';
        
        setTimeout(() => {
            // Generate mock JWT
            const header = btoa(JSON.stringify({alg:"HS256",typ:"JWT"}));
            const payload = btoa(JSON.stringify({sub:"ashish", role:"admin", exp:Date.now()+86400000}));
            const sign = btoa("mock_signature_12345");
            const token = `${header}.${payload}.${sign}`;
            
            jwtDisplay.textContent = token.substring(0, 20) + '...';
            document.getElementById('sb-name').textContent = 'Ashish';
            
            authScreen.style.display = 'none';
            mainApp.style.display = 'block';
            
            initDashboard();
        }, 1000);
    });

    logoutBtn.addEventListener('click', () => {
        mainApp.style.display = 'none';
        authScreen.style.display = 'flex';
        loginBtn.textContent = 'Login with JWT';
        loginBtn.style.opacity = '1';
    });

    // Navigation
    const views = document.querySelectorAll('.view');
    const navLinks = document.querySelectorAll('.sb-link');
    const pageTitle = document.getElementById('page-title');
    const breadcrumb = document.getElementById('breadcrumb');

    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            
            views.forEach(v => v.classList.remove('active'));
            const viewId = `view-${link.dataset.view}`;
            document.getElementById(viewId).classList.add('active');
            
            const title = link.textContent.replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, '').trim();
            pageTitle.textContent = title;
            breadcrumb.textContent = `FlowOps / ${title}`;
            
            if(link.dataset.view === 'kanban') renderKanban();
        });
    });

    // Task Modal
    const newTaskBtn = document.getElementById('btn-new-task');
    const taskModal = document.getElementById('task-modal');
    const taskClose = document.getElementById('task-modal-close');
    const taskCancel = document.getElementById('task-cancel');
    const taskSubmit = document.getElementById('task-submit');

    newTaskBtn.addEventListener('click', () => taskModal.style.display = 'flex');
    taskClose.addEventListener('click', () => taskModal.style.display = 'none');
    taskCancel.addEventListener('click', () => taskModal.style.display = 'none');

    taskSubmit.addEventListener('click', () => {
        taskSubmit.textContent = 'Publishing to RabbitMQ...';
        setTimeout(() => {
            showToast('Task successfully scheduled via RabbitMQ');
            taskModal.style.display = 'none';
            taskSubmit.textContent = 'Create Task (via RabbitMQ)';
        }, 800);
    });

    // Toast
    function showToast(message) {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = 'toast-item';
        toast.innerHTML = `<span style="color:var(--accent3)">✓</span> ${message}`;
        container.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
    }

    // Dashboard Charts Initialization
    function initDashboard() {
        if(window.dashInit) return;
        window.dashInit = true;
        
        // Velocity Chart
        new Chart(document.getElementById('velocity-chart'), {
            type: 'bar',
            data: {
                labels: ['Sprint 1', 'Sprint 2', 'Sprint 3', 'Sprint 4', 'Sprint 5'],
                datasets: [{
                    label: 'Points Completed',
                    data: [45, 52, 38, 65, 58],
                    backgroundColor: '#3b82f6',
                    borderRadius: 4
                }]
            },
            options: { responsive: true, maintainAspectRatio: false }
        });

        // Burndown Chart
        new Chart(document.getElementById('burndown-chart'), {
            type: 'line',
            data: {
                labels: ['Day 1', 'Day 3', 'Day 5', 'Day 7', 'Day 10', 'Day 14'],
                datasets: [{
                    label: 'Remaining Tasks',
                    data: [80, 70, 55, 40, 25, 5],
                    borderColor: '#f59e0b',
                    backgroundColor: 'rgba(245,158,11,0.1)',
                    fill: true, tension: 0.1
                }]
            },
            options: { responsive: true, maintainAspectRatio: false }
        });

        // Populate Activity
        const activityList = document.getElementById('dash-activity');
        const activities = [
            { user: 'Ashish', action: 'moved task <strong>AUTH-12</strong> to Done', time: '10 mins ago' },
            { user: 'Sarah', action: 'opened PR for <strong>PAY-45</strong>', time: '1 hr ago' },
            { user: 'Mike', action: 'commented on <strong>UI-99</strong>', time: '2 hrs ago' },
            { user: 'System', action: 'RabbitMQ queue <em>notifications</em> processed 2.4k messages', time: '3 hrs ago' }
        ];

        activityList.innerHTML = activities.map(a => `
            <div class="activity-item-dash">
                <div class="act-avatar" style="background:var(--accent)">${a.user.substring(0,2).toUpperCase()}</div>
                <div class="act-text">${a.user} ${a.action}</div>
                <div class="act-time-dash">${a.time}</div>
            </div>
        `).join('');

        // KPIs
        const kpis = document.getElementById('dash-kpis');
        const kpiData = [
            { icon: '🎯', val: '24', label: 'Tasks Completed', delta: '+12%', color: 'var(--accent3)' },
            { icon: '⏱️', val: '64h', label: 'Time Tracked', delta: '-2h', color: 'var(--accent)' },
            { icon: '🐛', val: '12', label: 'Active Bugs', delta: '-4', color: 'var(--accent3)' },
            { icon: '🐇', val: '4.2k', label: 'Msg/hour', delta: '+800', color: 'var(--accent)' }
        ];

        kpis.innerHTML = kpiData.map(k => `
            <div class="kpi-card">
                <div class="kpi-icon">${k.icon}</div>
                <div class="kpi-val">${k.val}</div>
                <div class="kpi-label">${k.label}</div>
                <div class="kpi-delta" style="color:${k.color}">${k.delta}</div>
            </div>
        `).join('');
    }

    // Kanban Initialization
    function renderKanban() {
        const board = document.getElementById('kanban-board');
        if(board.children.length > 0) return;

        const cols = [
            { id: 'todo', name: 'To Do', color: 'var(--todo)', tasks: [
                { title: 'Implement Stripe Webhooks', id: 'PAY-46', priority: 'high', pts: 5, user: 'A' },
                { title: 'Design System Update', id: 'UI-102', priority: 'medium', pts: 3, user: 'S' }
            ]},
            { id: 'inprogress', name: 'In Progress', color: 'var(--inprogress)', tasks: [
                { title: 'Microservice API Gateway', id: 'CORE-22', priority: 'critical', pts: 13, user: 'A' },
                { title: 'React 19 Migration', id: 'FE-88', priority: 'high', pts: 8, user: 'M' }
            ]},
            { id: 'review', name: 'Review', color: 'var(--review)', tasks: [
                { title: 'JWT Token Refresh Logic', id: 'AUTH-14', priority: 'high', pts: 5, user: 'A' }
            ]},
            { id: 'done', name: 'Done', color: 'var(--done)', tasks: [
                { title: 'Initial Project Setup', id: 'CORE-1', priority: 'medium', pts: 2, user: 'S' },
                { title: 'Docker Compose Config', id: 'OPS-12', priority: 'high', pts: 3, user: 'A' }
            ]}
        ];

        board.innerHTML = '';
        cols.forEach(col => {
            const colEl = document.createElement('div');
            colEl.className = 'kanban-col';
            colEl.innerHTML = `
                <div class="col-header">
                    <div class="col-title"><span style="color:${col.color}">●</span> ${col.name} <span class="col-badge" style="background:${col.color}22;color:${col.color}">${col.tasks.length}</span></div>
                    <button class="col-add-btn">+</button>
                </div>
                <div class="kanban-cards">
                    ${col.tasks.map(t => `
                        <div class="kanban-card" style="border-left-color:${col.color}">
                            <div class="card-title">${t.title}</div>
                            <div class="card-tags"><span class="card-tag" style="background:var(--bg2); border:1px solid var(--border)">${t.id}</span></div>
                            <div class="card-meta">
                                <div class="card-assignee" style="background:${t.user==='A'?'var(--accent)':'var(--accent2)'}">${t.user}</div>
                                <div class="card-priority priority-${t.priority}">${t.priority}</div>
                                <div class="card-points">${t.pts} pts</div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            `;
            board.appendChild(colEl);
        });
    }

    // Populate Sidebar Auth Services List
    const msList = document.getElementById('ms-auth-list');
    msList.innerHTML = `
        <div class="ms-service"><span class="ms-service-name">Auth Service</span><div class="ms-service-status"><div class="ms-dot up"></div> UP</div></div>
        <div class="ms-service"><span class="ms-service-name">User Service</span><div class="ms-service-status"><div class="ms-dot up"></div> UP</div></div>
        <div class="ms-service"><span class="ms-service-name">API Gateway</span><div class="ms-service-status"><div class="ms-dot loading"></div> Sync</div></div>
    `;

});
