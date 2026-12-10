const SUPABASE_URL = 'https://zfeyxyowsqbucigpucxn.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_x_R7JI0eAlqmEQDQ4_YKIw_HGf068Yd';
const supabaseClient = window.supabase
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

const STORAGE_KEY = 'safespace_invite_requests_v3';
const LOGGED_MEMBER_KEY = 'safespace_logged_member_id_v3';
const ADMIN_AUTH_KEY = 'safespace_admin_session_v3';
const PASSWORD_SALT = 'safespace-v3-salt';

const ADMIN_USER = 'Anas';
// SHA-256 hash of "safespace-v3-salt:An@s1082009"
const ADMIN_PASS_HASH = '3ff7b00531109736fadad599a875962e63168c27dd3d8e971173cc8df823d307';

const adminLoginGate = document.getElementById('admin-login-gate');
const adminWorkspace = document.getElementById('admin-workspace');
const adminLoginForm = document.getElementById('admin-login-form');
const adminUserInput = document.getElementById('admin-user-input');
const adminPassInput = document.getElementById('admin-pass-input');
const adminLoginFeedback = document.getElementById('admin-login-feedback');
const adminLogoutBtn = document.getElementById('admin-logout-btn');
const adminStatsBar = document.getElementById('admin-stats-bar');

const requestsList = document.getElementById('requests-list');
const clearDeclinedBtn = document.getElementById('clear-declined-btn');
const searchInput = document.getElementById('admin-search-input');
const dateInput = document.getElementById('admin-date-input');
const resetFiltersBtn = document.getElementById('reset-filters-btn');
const tabButtons = document.querySelectorAll('.tab-btn');

let activeFilter = 'all';

async function hashPasskey(password) {
  const encoder = new TextEncoder();
  const data = encoder.encode(`${PASSWORD_SALT}:${password}`);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

function isAdminAuthenticated() {
  return sessionStorage.getItem(ADMIN_AUTH_KEY) === 'true';
}

function syncAdminAuthUI() {
  const authed = isAdminAuthenticated();
  adminLoginGate?.classList.toggle('hidden', authed);
  adminWorkspace?.classList.toggle('hidden', !authed);
  if (authed) {
    renderRequests();
  } else {
    adminUserInput?.focus();
  }
}

adminLoginForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const u = (adminUserInput?.value || '').trim();
  const p = adminPassInput?.value || '';
  const pHash = await hashPasskey(p);

  if (u.toLowerCase() === ADMIN_USER.toLowerCase() && pHash === ADMIN_PASS_HASH) {
    sessionStorage.setItem(ADMIN_AUTH_KEY, 'true');
    if (adminLoginFeedback) adminLoginFeedback.textContent = '';
    adminLoginForm.reset();
    syncAdminAuthUI();
  } else if (adminLoginFeedback) {
    adminLoginFeedback.textContent = 'Invalid admin username or passkey.';
    adminLoginFeedback.classList.remove('shake');
    void adminLoginFeedback.offsetWidth;
    adminLoginFeedback.classList.add('shake');
  }
});

adminLogoutBtn?.addEventListener('click', () => {
  sessionStorage.removeItem(ADMIN_AUTH_KEY);
  syncAdminAuthUI();
});

function mapRowToRequest(row) {
  return {
    id: row.id,
    fullName: row.full_name,
    nickname: row.nickname,
    gender: row.gender,
    phone: row.phone,
    reason: row.reason,
    passwordHash: row.password_hash,
    passkeyStrength: row.passkey_strength,
    status: row.status,
    createdAt: row.created_at
  };
}

function getLocalRequests() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveLocalRequests(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

async function fetchRequests() {
  if (!supabaseClient) return getLocalRequests();
  try {
    const { data, error } = await supabaseClient
      .from('invite_requests')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    const mapped = (data || []).map(mapRowToRequest);
    saveLocalRequests(mapped);
    return mapped;
  } catch {
    return getLocalRequests();
  }
}

function escapeHTML(str) {
  const div = document.createElement('div');
  div.textContent = String(str ?? '');
  return div.innerHTML;
}

function formatDateLabel(isoStr) {
  if (!isoStr) return 'N/A';
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return 'N/A';
  return d.toLocaleDateString('en-CA');
}

function formatHashPreview(hash) {
  if (!hash || typeof hash !== 'string') return 'N/A';
  return hash.length > 16 ? `${hash.slice(0, 12)}…${hash.slice(-4)}` : hash;
}

async function updateRequestStatus(id, status) {
  const updated = getLocalRequests().map((req) =>
    req.id === id ? { ...req, status } : req
  );
  saveLocalRequests(updated);

  if (supabaseClient) {
    await supabaseClient
      .from('invite_requests')
      .update({ status })
      .eq('id', id);
  }

  await renderRequests();
}

async function impersonateUser(id) {
  const all = await fetchRequests();
  const target = all.find((r) => r.id === id);
  if (!target) return;
  localStorage.setItem(LOGGED_MEMBER_KEY, target.id);
  window.location.href = 'index.html';
}

async function renderRequests() {
  if (!isAdminAuthenticated() || !requestsList) return;

  const all = await fetchRequests();
  const counts = {
    all: all.length,
    pending: all.filter((r) => r.status === 'pending').length,
    approved: all.filter((r) => r.status === 'approved').length,
    declined: all.filter((r) => r.status === 'declined').length,
    banned: all.filter((r) => r.status === 'banned').length
  };

  if (adminStatsBar) {
    adminStatsBar.textContent =
      `Total: ${counts.all} | Pending: ${counts.pending} | Accepted: ${counts.approved} | Declined: ${counts.declined} | Banned: ${counts.banned}`;
  }

  const q = (searchInput?.value || '').trim().toLowerCase();
  const chosenDate = dateInput?.value || '';

  const filtered = all.filter((req) => {
    const statusMatch = activeFilter === 'all' || req.status === activeFilter;
    const dateMatch = !chosenDate || formatDateLabel(req.createdAt) === chosenDate;
    const safePhone = req.phone || '';
    const haystack = `${req.fullName || ''} ${req.nickname || ''} ${safePhone} ${req.reason || ''} ${req.gender || ''}`.toLowerCase();
    const searchMatch = !q || haystack.includes(q);
    return statusMatch && dateMatch && searchMatch;
  });

  if (!filtered.length) {
    requestsList.innerHTML = `
      <div class="glass-card neon-card welcome-box">
        <h3>No Matching Entries</h3>
        <p>No requests match the current filter, date, or search query.</p>
      </div>
    `;
    return;
  }

  requestsList.innerHTML = filtered.map((req) => {
    const dateStr = formatDateLabel(req.createdAt);
    const phoneDisplay = req.phone || 'N/A';
    const hashDisplay = formatHashPreview(req.passwordHash);
    return `
      <article class="glass-card neon-card request-card">
        <div class="request-top">
          <span class="request-name">${escapeHTML(req.nickname || req.fullName)}</span>
          <span class="status-pill ${escapeHTML(req.status)}">${escapeHTML(req.status.toUpperCase())}</span>
        </div>
        <div class="request-meta">
          <div><strong>Name:</strong> ${escapeHTML(req.fullName)}</div>
          <div><strong>Gender:</strong> ${escapeHTML(req.gender)} | <strong>Shield:</strong> ${escapeHTML(req.passkeyStrength || 50)}%</div>
          <div><strong>Phone:</strong> ${escapeHTML(phoneDisplay)}</div>
          <div><strong>Date:</strong> ${escapeHTML(dateStr)}</div>
          <div><strong>Passkey Hash:</strong> <span class="passkey-chip">${escapeHTML(hashDisplay)}</span></div>
          <div><strong>Note:</strong> ${escapeHTML(req.reason)}</div>
        </div>
        <div class="request-actions">
          <button type="button" class="approve-btn" data-id="${escapeHTML(req.id)}" data-action="approved">Accept</button>
          <button type="button" class="decline-btn" data-id="${escapeHTML(req.id)}" data-action="declined">Decline</button>
          <button type="button" class="ban-btn" data-id="${escapeHTML(req.id)}" data-action="banned">${req.status === 'banned' ? 'Banned' : 'Ban User'}</button>
          <button type="button" class="impersonate-btn" data-id="${escapeHTML(req.id)}" data-action="login-as">Login As User</button>
        </div>
      </article>
    `;
  }).join('');
}

tabButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    tabButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    activeFilter = btn.dataset.filter || 'all';
    renderRequests();
  });
});

searchInput?.addEventListener('input', renderRequests);
dateInput?.addEventListener('change', renderRequests);

resetFiltersBtn?.addEventListener('click', () => {
  activeFilter = 'all';
  tabButtons.forEach((b) => b.classList.toggle('active', b.dataset.filter === 'all'));
  if (searchInput) searchInput.value = '';
  if (dateInput) dateInput.value = '';
  renderRequests();
});

requestsList?.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-id][data-action]');
  if (!btn) return;
  const { id, action } = btn.dataset;
  if (action === 'login-as') {
    impersonateUser(id);
    return;
  }
  updateRequestStatus(id, action);
});

clearDeclinedBtn?.addEventListener('click', async () => {
  const filtered = getLocalRequests().filter((req) => req.status !== 'declined');
  saveLocalRequests(filtered);

  if (supabaseClient) {
    await supabaseClient
      .from('invite_requests')
      .delete()
      .eq('status', 'declined');
  }

  await renderRequests();
});

window.addEventListener('storage', renderRequests);
syncAdminAuthUI();