/* ================================================================
   script.js  –  Form Page Logic
   Saves students via POST /api/students (SQLite database)
   ================================================================ */

const API   = 'http://localhost:3000/api/students';
const CHANNEL = 'stu_reg_channel';

let summaryWin = null;
const bc       = new BroadcastChannel(CHANNEL);

/* ── Helpers ── */
function val(id) {
  const el = document.getElementById(id);
  return el ? el.value.trim() : '';
}

function validEmail(e) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
}

function setError(id, hasErr) {
  const el   = document.getElementById(id);
  const wrap = el?.closest('.field-wrap');
  if (wrap) hasErr ? wrap.classList.add('has-err') : wrap.classList.remove('has-err');
}

function showToast(msg, isError = false) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.remove('show', 'error-toast');
  if (isError) t.classList.add('error-toast');
  void t.offsetWidth; // reflow
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3500);
}

function setLoading(loading) {
  const btn = document.getElementById('submitBtn');
  btn.disabled = loading;
  btn.innerHTML = loading
    ? `<span class="spinner"></span> Saving…`
    : `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
         <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
           d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
       </svg>Submit &amp; Open Summary`;
}

function resetForm() {
  ['firstName','lastName','dob','gender','nic','email','phone','address'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
    el?.closest('.field-wrap')?.classList.remove('has-err');
  });
}

/* ── Counter badge ── */
async function updateCounter() {
  try {
    const res  = await fetch(API);
    const data = await res.json();
    const n    = data.students?.length ?? 0;
    const bar  = document.getElementById('saved-bar');
    const pill = document.getElementById('count-pill');
    if (n > 0) {
      bar.classList.remove('hidden');
      pill.textContent = `${n} student${n !== 1 ? 's' : ''} saved`;
    } else {
      bar.classList.add('hidden');
    }
  } catch { /* server not ready yet */ }
}

/* ── Submit ── */
async function submitStudent() {
  const firstName = val('firstName');
  const lastName  = val('lastName');
  const dob       = val('dob');
  const gender    = val('gender');
  const email     = val('email');
  const phone     = val('phone');

  const checks = [
    { id: 'firstName', ok: firstName.length > 0 },
    { id: 'lastName',  ok: lastName.length  > 0 },
    { id: 'dob',       ok: dob.length       > 0 },
    { id: 'gender',    ok: gender.length    > 0 },
    { id: 'email',     ok: validEmail(email)     },
    { id: 'phone',     ok: phone.length     > 0 },
  ];

  let valid = true;
  checks.forEach(c => { setError(c.id, !c.ok); if (!c.ok) valid = false; });

  if (!valid) {
    document.querySelector('.has-err')?.scrollIntoView({ behavior:'smooth', block:'center' });
    return;
  }

  setLoading(true);

  try {
    /* POST to backend — saves to SQLite */
    const res  = await fetch(API, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        firstName, lastName, dob, gender,
        nic:     val('nic'),
        email, phone,
        address: val('address'),
      }),
    });

    const data = await res.json();

    if (!data.success) throw new Error(data.message || 'Save failed');

    /* Fetch full updated list and broadcast to summary tab */
    const listRes  = await fetch(API);
    const listData = await listRes.json();
    bc.postMessage({ type: 'UPDATE', students: listData.students });

    /* Open / focus summary tab */
    openOrUpdateSummary();

    /* Reset form */
    resetForm();
    await updateCounter();
    showToast(`✓ Student #${data.student.id} saved to database!`);
    window.scrollTo({ top: 0, behavior: 'smooth' });

  } catch (err) {
    console.error(err);
    showToast('❌ Could not connect to server. Is it running?', true);
  } finally {
    setLoading(false);
  }
}

/* ── Summary Tab ── */
function openOrUpdateSummary() {
  if (!summaryWin || summaryWin.closed) {
    summaryWin = window.open('summary.html', 'stu_summary_tab');
  } else {
    summaryWin.focus();
  }
}

function focusSummary() {
  if (summaryWin && !summaryWin.closed) summaryWin.focus();
  else openOrUpdateSummary();
}

/* ── Init ── */
updateCounter();
