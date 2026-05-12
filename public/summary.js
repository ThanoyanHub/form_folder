/* ================================================================
   summary.js  –  Summary Page Logic
   Reads students from GET /api/students (SQLite database)
   ================================================================ */

const API     = 'http://localhost:3000/api/students';
const CHANNEL = 'stu_reg_channel';

const AVATAR_COLORS = [
  '#7c3aed','#0ea5e9','#10b981','#f59e0b',
  '#ef4444','#ec4899','#8b5cf6','#06b6d4',
  '#f97316','#14b8a6',
];

/* ── Helpers ── */
function formatDate(d) {
  if (!d) return '—';
  const [y, m, day] = d.split('-');
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return `${parseInt(day)} ${months[parseInt(m) - 1]} ${y}`;
}

function showToast(msg, isError = false) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.remove('show', 'error-toast');
  if (isError) t.classList.add('error-toast');
  void t.offsetWidth;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3500);
}

/* ── Build field box ── */
function buildField(label, value) {
  return `
    <div class="sum-field">
      <div class="sum-field-label">${label}</div>
      <div class="sum-field-value">${value || '—'}</div>
    </div>`;
}

/* ── Build one student card ── */
function buildCard(student, index) {
  const color   = AVATAR_COLORS[index % AVATAR_COLORS.length];
  const initials = (
    (student.first_name[0] || '') + (student.last_name[0] || '')
  ).toUpperCase();

  return `
    <div class="s-card" id="sc-${student.id}"
         style="animation: cardIn 0.45s ease ${index * 0.07}s both;">

      <div class="s-card-header">
        <div class="s-card-avatar" style="background:${color};">${initials}</div>
        <div style="flex:1;">
          <div style="color:#fff;font-weight:700;font-size:1.05rem;">
            ${student.first_name} ${student.last_name}
          </div>
          <div style="color:rgba(255,255,255,.35);font-size:.72rem;margin-top:2px;">
            Student #${student.id} &nbsp;·&nbsp; Added ${student.created_at}
          </div>
        </div>
        <span class="pill-gender">${student.gender}</span>
      </div>

      <div class="s-card-body">
        ${buildField('Date of Birth', formatDate(student.dob))}
        ${buildField('NIC / Passport', student.nic)}
        ${buildField('Email', student.email)}
        ${buildField('Phone', student.phone)}
        <div class="full">${buildField('Home Address', student.address)}</div>
      </div>

    </div>`;
}

/* ── Render UI ── */
function renderUI(students) {
  const list    = document.getElementById('list');
  const meta    = document.getElementById('meta');
  const totalEl = document.getElementById('total-count');
  const n       = students.length;
  const now     = new Date().toLocaleString('en-GB', { dateStyle:'medium', timeStyle:'short' });

  if (meta)    meta.textContent    = `${n} student${n !== 1 ? 's' : ''} in database · Updated ${now}`;
  if (totalEl) totalEl.textContent = n;

  if (list) {
    list.innerHTML = n === 0
      ? `<div class="empty-state">
           <div class="emoji">🎓</div>
           <p style="font-size:1rem;font-weight:600;">No students yet</p>
           <p style="font-size:.8rem;margin-top:4px;">Submit the form to save entries to the database</p>
         </div>`
      : students.map((s, i) => buildCard(s, i)).join('');
  }
}

/* ── Fetch from database ── */
async function loadStudents() {
  try {
    const res  = await fetch(API);
    const data = await res.json();
    if (data.success) renderUI(data.students);
  } catch (err) {
    console.error('Failed to load students:', err);
    const list = document.getElementById('list');
    if (list) {
      list.innerHTML = `
        <div class="empty-state">
          <div class="emoji">⚠️</div>
          <p style="font-size:1rem;font-weight:600;">Cannot connect to server</p>
          <p style="font-size:.8rem;margin-top:4px;">Make sure the server is running: <code>node server.js</code></p>
        </div>`;
    }
    const meta = document.getElementById('meta');
    if (meta) meta.textContent = 'Server not reachable';
  }
}

/* ── Clear all ── */
async function clearAll() {
  if (!confirm('Delete ALL student records from the database? This cannot be undone.')) return;
  try {
    await fetch(API, { method: 'DELETE' });
    renderUI([]);
    showToast('All records cleared from the database.');
    new BroadcastChannel(CHANNEL).postMessage({ type: 'CLEARED' });
  } catch {
    showToast('❌ Failed to clear. Is the server running?', true);
  }
}

/* ── Live updates from form tab via BroadcastChannel ── */
const bc = new BroadcastChannel(CHANNEL);
bc.onmessage = async (event) => {
  if (event.data.type === 'UPDATE')  renderUI(event.data.students);
  if (event.data.type === 'CLEARED') renderUI([]);
};

/* ── Poll every 5s as a fallback (in case tab was opened fresh) ── */
setInterval(loadStudents, 5000);

/* ── Initial load ── */
loadStudents();
