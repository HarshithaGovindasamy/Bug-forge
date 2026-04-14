// ============================================================
// BugForge — Agile Bug Tracker | SDG 16
// app.js — Core application logic
// Author: Harshitha G | 814723104052
// ============================================================

// ===== CONSTANTS =====
const STATUSES = ['Backlog', 'Todo', 'In Progress', 'Testing', 'Done'];
const STATUS_COLORS = {
  'Backlog':     '#6b7280',
  'Todo':        '#4f9cf9',
  'In Progress': '#ffb547',
  'Testing':     '#a78bfa',
  'Done':        '#00d9a6'
};

// ===== STATE =====
let bugs = JSON.parse(localStorage.getItem('bugforge_bugs') || '[]');
let bugCounter = parseInt(localStorage.getItem('bugforge_counter') || '0');
let currentUser = null;
let editingBugId = null;

// ===== PERSISTENCE =====
function save() {
  localStorage.setItem('bugforge_bugs', JSON.stringify(bugs));
  localStorage.setItem('bugforge_counter', String(bugCounter));
}

// ===== SEED DATA =====
function seedData() {
  const samples = [
    {
      title: 'Login page crashes on empty password',
      desc: 'When the user submits the login form without entering a password, the application throws an unhandled exception and crashes.',
      priority: 'Critical', severity: 'Blocker', status: 'In Progress', assignee: 'Priya M (Developer)'
    },
    {
      title: 'UI misalignment on mobile view',
      desc: 'The navigation sidebar overlaps main content on screens below 768px width.',
      priority: 'High', severity: 'Major', status: 'Testing', assignee: 'Karthik R (Tester)'
    },
    {
      title: 'Search returns no results for valid query',
      desc: 'Searching for existing usernames returns an empty list even when exact matches exist.',
      priority: 'High', severity: 'Critical', status: 'Todo', assignee: 'Ravi S (Developer)'
    },
    {
      title: 'Profile photo upload size limit missing',
      desc: 'Users can upload arbitrarily large image files causing server memory overflow.',
      priority: 'Medium', severity: 'Major', status: 'Backlog', assignee: 'Unassigned'
    },
    {
      title: 'Dashboard stats not refreshing',
      desc: 'Statistics cards show stale data after new bugs are added without a page reload.',
      priority: 'Medium', severity: 'Minor', status: 'Done', assignee: 'Priya M (Developer)'
    },
    {
      title: 'Password reset email not sent',
      desc: 'The forgot password flow does not send reset emails in the production environment.',
      priority: 'Critical', severity: 'Blocker', status: 'In Progress', assignee: 'Ravi S (Developer)'
    },
    {
      title: 'Export to PDF button hidden on Firefox',
      desc: 'The Export button is not visible on Firefox 118 and above due to a CSS z-index conflict.',
      priority: 'Low', severity: 'Minor', status: 'Backlog', assignee: 'Unassigned'
    }
  ];

  samples.forEach(s => {
    bugCounter++;
    bugs.push({
      id: `BUG-${String(bugCounter).padStart(3, '0')}`,
      title: s.title,
      desc: s.desc,
      priority: s.priority,
      severity: s.severity,
      status: s.status,
      assignee: s.assignee,
      reporter: 'Harshitha G',
      createdAt: new Date(Date.now() - Math.random() * 7 * 86400000).toISOString(),
      comments: []
    });
  });

  save();
}

// ===== AUTH =====
let selectedRole = 'Admin';

function selectRole(el) {
  document.querySelectorAll('.role-card').forEach(c => c.classList.remove('active'));
  el.classList.add('active');
  selectedRole = el.dataset.role;
}

function login() {
  const name = document.getElementById('login-name').value.trim() || 'User';
  currentUser = { name, role: selectedRole };

  document.getElementById('login-screen').style.display = 'none';
  document.getElementById('app').classList.add('active');
  document.getElementById('sidebar-user-name').textContent = name;
  document.getElementById('sidebar-user-role').textContent = selectedRole;
  document.getElementById('user-avatar').textContent = name[0].toUpperCase();

  if (!bugs.length) seedData();
  showView('dashboard');
}

function logout() {
  document.getElementById('login-screen').style.display = 'flex';
  document.getElementById('app').classList.remove('active');
  currentUser = null;
}

// ===== ROUTING =====
function showView(name) {
  const views = ['dashboard', 'bugs', 'kanban', 'sdg'];

  views.forEach(v => {
    const el = document.getElementById(`view-${v}`);
    if (v === name) {
      el.style.display = (v === 'kanban') ? 'flex' : 'block';
      el.classList.add('fade-in');
    } else {
      el.style.display = 'none';
      el.classList.remove('fade-in');
    }
    const nav = document.getElementById(`nav-${v}`);
    if (nav) nav.classList.toggle('active', v === name);
  });

  updateStats();
  if (name === 'dashboard') renderDashboard();
  if (name === 'bugs')      renderBugsTable();
  if (name === 'kanban')    renderKanban();
}

// ===== STATS =====
function updateStats() {
  const open     = bugs.filter(b => b.status !== 'Done').length;
  const inprog   = bugs.filter(b => b.status === 'In Progress').length;
  const done     = bugs.filter(b => b.status === 'Done').length;

  document.getElementById('stat-total').textContent     = bugs.length;
  document.getElementById('stat-open').textContent      = open;
  document.getElementById('stat-inprogress').textContent = inprog;
  document.getElementById('stat-done').textContent      = done;
  document.getElementById('open-count').textContent     = open;
}

// ===== DASHBOARD =====
function renderDashboard() {
  updateStats();

  // Recent bugs
  const recent = [...bugs]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 6);

  const listEl = document.getElementById('recent-bugs-list');
  if (!recent.length) {
    listEl.innerHTML = `<div class="empty-state"><div class="icon">📭</div><p>No bugs yet. Create one!</p></div>`;
    return;
  }

  listEl.innerHTML = recent.map(b => `
    <div class="bug-row" onclick="openDetail('${b.id}')">
      <span class="bug-id">${b.id}</span>
      <span class="bug-title-small">${b.title}</span>
      <span class="tag priority-${b.priority.toLowerCase()}">${b.priority}</span>
      <span class="tag status-${b.status.replace(/ /g, '').toLowerCase()}">${b.status}</span>
    </div>
  `).join('');

  // Priority chart
  const counts = { Low: 0, Medium: 0, High: 0, Critical: 0 };
  bugs.forEach(b => { if (counts[b.priority] !== undefined) counts[b.priority]++; });
  const max = Math.max(...Object.values(counts), 1);
  const colors = { Low: '#00d9a6', Medium: '#4f9cf9', High: '#ffb547', Critical: '#ff5757' };

  document.getElementById('priority-chart').innerHTML = Object.entries(counts).map(([k, v]) => `
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:12px">
      <span style="width:65px;font-size:12px;font-weight:600;color:${colors[k]}">${k}</span>
      <div style="flex:1;background:var(--surface2);border-radius:4px;height:10px">
        <div style="width:${(v / max * 100)}%;background:${colors[k]};height:100%;border-radius:4px;transition:width 0.6s"></div>
      </div>
      <span style="font-family:var(--mono);font-size:12px;width:18px;text-align:right">${v}</span>
    </div>
  `).join('');
}

// ===== BUGS TABLE =====
function renderBugsTable() {
  const q       = document.getElementById('search-box').value.toLowerCase();
  const fStatus = document.getElementById('filter-status').value;
  const fPri    = document.getElementById('filter-priority').value;
  const fSev    = document.getElementById('filter-severity').value;

  const list = bugs.filter(b =>
    (!q       || b.title.toLowerCase().includes(q) || b.id.toLowerCase().includes(q)) &&
    (!fStatus || b.status   === fStatus) &&
    (!fPri    || b.priority === fPri) &&
    (!fSev    || b.severity === fSev)
  );

  const tbody = document.getElementById('bugs-tbody');

  if (!list.length) {
    tbody.innerHTML = `<tr><td colspan="8"><div class="empty-state"><div class="icon">🎉</div><p>No bugs found</p></div></td></tr>`;
    return;
  }

  tbody.innerHTML = list.map(b => `
    <tr>
      <td class="bug-id-cell">${b.id}</td>
      <td class="bug-title-cell" onclick="openDetail('${b.id}')">${b.title}</td>
      <td><span class="tag status-${b.status.replace(/ /g,'').toLowerCase()}">${b.status}</span></td>
      <td><span class="tag priority-${b.priority.toLowerCase()}">${b.priority}</span></td>
      <td><span class="tag sev-${b.severity.toLowerCase()}">${b.severity}</span></td>
      <td style="font-size:12px;color:var(--muted)">${b.assignee}</td>
      <td style="font-size:12px;color:var(--muted)">${fmtDate(b.createdAt)}</td>
      <td>
        <div style="display:flex;gap:6px">
          <button class="btn btn-ghost btn-sm" onclick="openEditModal('${b.id}')">✏️</button>
          <button class="btn btn-danger btn-sm" onclick="deleteBug('${b.id}')">🗑️</button>
        </div>
      </td>
    </tr>
  `).join('');
}

// ===== KANBAN =====
function renderKanban() {
  const board = document.getElementById('kanban-board');

  board.innerHTML = STATUSES.map(status => {
    const col = bugs.filter(b => b.status === status);
    const colKey = status.replace(/ /g, '').toLowerCase();

    return `
      <div class="kanban-col">
        <div class="kanban-header">
          <div style="display:flex;align-items:center;gap:8px">
            <div class="col-dot" style="background:${STATUS_COLORS[status]}"></div>
            <span class="col-name">${status}</span>
          </div>
          <span class="col-count">${col.length}</span>
        </div>
        <div class="kanban-cards">
          ${col.length
            ? col.map(b => `
              <div class="kanban-card" onclick="openDetail('${b.id}')">
                <div class="card-id">${b.id}</div>
                <div class="card-title">${b.title}</div>
                <div class="card-meta">
                  <span class="tag priority-${b.priority.toLowerCase()}">${b.priority}</span>
                  <span class="tag sev-${b.severity.toLowerCase()}">${b.severity}</span>
                </div>
                <div class="card-footer">
                  <span class="assignee-chip">👤 ${b.assignee.split(' ')[0]}</span>
                  <div style="display:flex;gap:4px" onclick="event.stopPropagation()">
                    ${STATUSES.indexOf(status) > 0
                      ? `<button class="move-btn" title="Move left" onclick="moveBug('${b.id}',-1)">◀</button>`
                      : ''}
                    ${STATUSES.indexOf(status) < STATUSES.length - 1
                      ? `<button class="move-btn" title="Move right" onclick="moveBug('${b.id}',1)">▶</button>`
                      : ''}
                  </div>
                </div>
              </div>`).join('')
            : `<div style="text-align:center;padding:30px 10px;color:var(--muted);font-size:12px">Empty column</div>`
          }
        </div>
      </div>
    `;
  }).join('');
}

function moveBug(id, dir) {
  const bug = bugs.find(b => b.id === id);
  if (!bug) return;
  const idx = STATUSES.indexOf(bug.status);
  const newIdx = idx + dir;
  if (newIdx < 0 || newIdx >= STATUSES.length) return;
  bug.status = STATUSES[newIdx];
  save();
  renderKanban();
  updateStats();
}

// ===== CREATE / EDIT =====
function openCreateModal() {
  editingBugId = null;
  document.getElementById('modal-title').textContent = 'Create New Bug';
  document.getElementById('bug-title-input').value = '';
  document.getElementById('bug-desc-input').value = '';
  document.getElementById('bug-priority-input').value = 'Medium';
  document.getElementById('bug-severity-input').value = 'Major';
  document.getElementById('bug-status-input').value = 'Backlog';
  document.getElementById('bug-assignee-input').value = 'Unassigned';
  document.getElementById('bug-modal').classList.add('open');
}

function openEditModal(id) {
  const bug = bugs.find(b => b.id === id);
  if (!bug) return;
  editingBugId = id;
  document.getElementById('modal-title').textContent = `Edit ${id}`;
  document.getElementById('bug-title-input').value = bug.title;
  document.getElementById('bug-desc-input').value = bug.desc || '';
  document.getElementById('bug-priority-input').value = bug.priority;
  document.getElementById('bug-severity-input').value = bug.severity;
  document.getElementById('bug-status-input').value = bug.status;
  document.getElementById('bug-assignee-input').value = bug.assignee;
  document.getElementById('bug-modal').classList.add('open');
}

function saveBug() {
  const title = document.getElementById('bug-title-input').value.trim();
  if (!title) { alert('Bug title is required!'); return; }

  if (editingBugId) {
    const bug = bugs.find(b => b.id === editingBugId);
    bug.title    = title;
    bug.desc     = document.getElementById('bug-desc-input').value;
    bug.priority = document.getElementById('bug-priority-input').value;
    bug.severity = document.getElementById('bug-severity-input').value;
    bug.status   = document.getElementById('bug-status-input').value;
    bug.assignee = document.getElementById('bug-assignee-input').value;
  } else {
    bugCounter++;
    bugs.unshift({
      id:        `BUG-${String(bugCounter).padStart(3, '0')}`,
      title,
      desc:      document.getElementById('bug-desc-input').value,
      priority:  document.getElementById('bug-priority-input').value,
      severity:  document.getElementById('bug-severity-input').value,
      status:    document.getElementById('bug-status-input').value,
      assignee:  document.getElementById('bug-assignee-input').value,
      reporter:  currentUser.name,
      createdAt: new Date().toISOString(),
      comments:  []
    });
  }

  save();
  closeModal('bug-modal');
  renderDashboard();
  renderBugsTable();
  renderKanban();
  updateStats();
}

function deleteBug(id) {
  if (!confirm(`Delete ${id}? This cannot be undone.`)) return;
  bugs = bugs.filter(b => b.id !== id);
  save();
  renderBugsTable();
  renderDashboard();
  renderKanban();
  updateStats();
}

// ===== BUG DETAIL =====
function openDetail(id) {
  const bug = bugs.find(b => b.id === id);
  if (!bug) return;

  document.getElementById('detail-content').innerHTML = `
    <div class="modal-header">
      <div>
        <div style="font-family:var(--mono);font-size:12px;color:var(--muted);margin-bottom:6px">${bug.id}</div>
        <h3>${bug.title}</h3>
      </div>
      <button class="close-btn" onclick="closeModal('detail-modal')">✕</button>
    </div>
    <div class="detail-body">
      <div>
        <div class="detail-desc">${bug.desc || '<em>No description provided.</em>'}</div>
        <div class="comments-section">
          <h4>💬 Comments (${bug.comments.length})</h4>
          <div id="comments-list-${id}">
            ${bug.comments.length
              ? bug.comments.map(c => commentHTML(c)).join('')
              : `<p style="color:var(--muted);font-size:13px">No comments yet.</p>`}
          </div>
          <div class="comment-input-row">
            <textarea id="new-comment-${id}" placeholder="Add a comment..."></textarea>
            <button class="btn btn-primary" onclick="addComment('${id}')">Post</button>
          </div>
        </div>
      </div>
      <div class="detail-sidebar">
        <div class="info-item">
          <div class="info-label">Status</div>
          <select class="status-select" onchange="changeStatus('${id}', this.value)">
            ${STATUSES.map(s => `<option ${s === bug.status ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
        </div>
        <div class="info-item">
          <div class="info-label">Priority</div>
          <div class="info-val"><span class="tag priority-${bug.priority.toLowerCase()}">${bug.priority}</span></div>
        </div>
        <div class="info-item">
          <div class="info-label">Severity</div>
          <div class="info-val"><span class="tag sev-${bug.severity.toLowerCase()}">${bug.severity}</span></div>
        </div>
        <div class="info-item">
          <div class="info-label">Assignee</div>
          <div class="info-val">${bug.assignee}</div>
        </div>
        <div class="info-item">
          <div class="info-label">Reporter</div>
          <div class="info-val">${bug.reporter}</div>
        </div>
        <div class="info-item">
          <div class="info-label">Created</div>
          <div class="info-val" style="font-size:12px">${fmtDate(bug.createdAt)}</div>
        </div>
        <div style="margin-top:16px;display:flex;flex-direction:column;gap:8px">
          <button class="btn btn-ghost btn-sm" onclick="closeModal('detail-modal');openEditModal('${id}')">✏️ Edit Bug</button>
          <button class="btn btn-danger btn-sm" onclick="closeModal('detail-modal');deleteBug('${id}')">🗑️ Delete</button>
        </div>
      </div>
    </div>
  `;

  document.getElementById('detail-modal').classList.add('open');
}

function commentHTML(c) {
  return `
    <div class="comment">
      <div class="comment-avatar">${c.user[0]}</div>
      <div class="comment-body">
        <div class="comment-header">
          <span class="comment-author">${c.user}</span>
          <span class="comment-time">${fmtDate(c.time)}</span>
        </div>
        <div class="comment-text">${c.text}</div>
      </div>
    </div>
  `;
}

function changeStatus(id, status) {
  const bug = bugs.find(b => b.id === id);
  if (bug) {
    bug.status = status;
    save();
    updateStats();
    renderKanban();
    renderDashboard();
  }
}

function addComment(id) {
  const input = document.getElementById(`new-comment-${id}`);
  const text  = input.value.trim();
  if (!text) return;

  const bug = bugs.find(b => b.id === id);
  bug.comments.push({ user: currentUser.name, text, time: new Date().toISOString() });
  save();
  input.value = '';

  const list = document.getElementById(`comments-list-${id}`);
  list.innerHTML = bug.comments.map(c => commentHTML(c)).join('');
}

// ===== MODAL HELPERS =====
function closeModal(id) {
  document.getElementById(id).classList.remove('open');
}

// Close on overlay click
document.querySelectorAll('.overlay').forEach(el => {
  el.addEventListener('click', e => { if (e.target === el) el.classList.remove('open'); });
});

// ===== UTILS =====
function fmtDate(iso) {
  return new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}
