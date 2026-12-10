import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const SUPABASE_URL = 'https://zfeyxyowsqbucigpucxn.supabase.co';
const SUPABASE_KEY = 'sb_publishable_x_R7JI0eAlqmEQDQ4_YKIw_HGf068Yd';
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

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
let cachedRequests = [];

function showAdminGate(feedbackText = '') {
  adminLoginGate?.classList.remove('hidden');
  adminWorkspace?.classList.add('hidden');
  if (adminLoginFeedback) {
    adminLoginFeedback.textContent = feedbackText;
  }
  adminUserInput?.focus();
}

function showAdminWorkspace() {
  adminLoginGate?.classList.add('hidden');
  adminWorkspace?.classList.remove('hidden');
  if (adminLoginFeedback) {
    adminLoginFeedback.textContent = '';
  }
}

async function checkIsAdmin(userId) {
  if (!userId) return false;
  const { data, error } = await supabase
    .from('admins')
    .select('user_id')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) {
    throw error;
  }
  return Boolean(data);
}

async function syncAdminAuthUI() {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) {
      showAdminGate('');
      return;
    }

    const allowed = await checkIsAdmin(session.user.id);
    if (!allowed) {
      await supabase.auth.signOut();
      showAdminGate('هذا الحساب لا يملك صلاحية الأدمن.');
      return;
    }

    showAdminWorkspace();
    await renderRequests();
  } catch {
    showAdminGate('حدث خطأ في الشبكة، حاول مرة أخرى.');
  }
}

adminLoginForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = (adminUserInput?.value || '').trim().toLowerCase();
  const password = adminPassInput?.value || '';

  if (!email || !password) {
    if (adminLoginFeedback) {
      adminLoginFeedback.textContent = 'أدخل البريد الإلكتروني وكلمة المرور.';
      adminLoginFeedback.classList.remove('shake');
      void adminLoginFeedback.offsetWidth;
      adminLoginFeedback.classList.add('shake');
    }
    return;
  }

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      if (adminLoginFeedback) {
        adminLoginFeedback.textContent = 'البريد الإلكتروني أو كلمة المرور غير صحيحة.';
        adminLoginFeedback.classList.remove('shake');
        void adminLoginFeedback.offsetWidth;
        adminLoginFeedback.classList.add('shake');
      }
      return;
    }

    const allowed = await checkIsAdmin(data?.user?.id);
    if (!allowed) {
      await supabase.auth.signOut();
      if (adminLoginFeedback) {
        adminLoginFeedback.textContent = 'هذا الحساب لا يملك صلاحية الأدمن.';
        adminLoginFeedback.classList.remove('shake');
        void adminLoginFeedback.offsetWidth;
        adminLoginFeedback.classList.add('shake');
      }
      return;
    }

    adminLoginForm.reset();
    showAdminWorkspace();
    await renderRequests();
  } catch {
    if (adminLoginFeedback) {
      adminLoginFeedback.textContent = 'حدث خطأ في الشبكة، حاول مرة أخرى.';
      adminLoginFeedback.classList.remove('shake');
      void adminLoginFeedback.offsetWidth;
      adminLoginFeedback.classList.add('shake');
    }
  }
});

adminLogoutBtn?.addEventListener('click', async () => {
  await supabase.auth.signOut();
  cachedRequests = [];
  showAdminGate('');
});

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

async function fetchAllRequests() {
  const { data, error } = await supabase
    .from('invite_requests')
    .select('id, user_id, full_name, nickname, gender, phone, reason, status, created_at')
    .order('created_at', { ascending: false });

  if (error) {
    throw error;
  }
  return data || [];
}

async function updateRequestStatus(id, status) {
  try {
    const { error } = await supabase
      .from('invite_requests')
      .update({ status })
      .eq('id', id);

    if (error) throw error;
    await renderRequests();
  } catch {
    if (adminStatsBar) {
      adminStatsBar.textContent = 'حدث خطأ في الشبكة، حاول مرة أخرى.';
    }
  }
}

function renderFilteredList(all) {
  if (!requestsList) return;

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
    const dateMatch = !chosenDate || formatDateLabel(req.created_at) === chosenDate;
    const safePhone = req.phone || '';
    const haystack = `${req.full_name || ''} ${req.nickname || ''} ${safePhone} ${req.reason || ''} ${req.gender || ''}`.toLowerCase();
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
    const dateStr = formatDateLabel(req.created_at);
    const phoneDisplay = req.phone || 'N/A';
    return `
      <article class="glass-card neon-card request-card">
        <div class="request-top">
          <span class="request-name">${escapeHTML(req.nickname || req.full_name)}</span>
          <span class="status-pill ${escapeHTML(req.status)}">${escapeHTML(req.status.toUpperCase())}</span>
        </div>
        <div class="request-meta">
          <div><strong>Name:</strong> ${escapeHTML(req.full_name)}</div>
          <div><strong>Gender:</strong> ${escapeHTML(req.gender || 'N/A')}</div>
          <div><strong>Phone:</strong> ${escapeHTML(phoneDisplay)}</div>
          <div><strong>Date:</strong> ${escapeHTML(dateStr)}</div>
          <div><strong>Note:</strong> ${escapeHTML(req.reason || '')}</div>
        </div>
        <div class="request-actions">
          <button type="button" class="approve-btn" data-id="${escapeHTML(req.id)}" data-action="approved">Accept</button>
          <button type="button" class="decline-btn" data-id="${escapeHTML(req.id)}" data-action="declined">Decline</button>
          <button type="button" class="ban-btn" data-id="${escapeHTML(req.id)}" data-action="banned">${req.status === 'banned' ? 'Banned' : 'Ban User'}</button>
        </div>
      </article>
    `;
  }).join('');
}

async function renderRequests() {
  try {
    cachedRequests = await fetchAllRequests();
    renderFilteredList(cachedRequests);
  } catch {
    if (adminStatsBar) {
      adminStatsBar.textContent = 'حدث خطأ في الشبكة، حاول مرة أخرى.';
    }
  }
}

tabButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    tabButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    activeFilter = btn.dataset.filter || 'all';
    renderFilteredList(cachedRequests);
  });
});

searchInput?.addEventListener('input', () => renderFilteredList(cachedRequests));
dateInput?.addEventListener('change', () => renderFilteredList(cachedRequests));

resetFiltersBtn?.addEventListener('click', () => {
  activeFilter = 'all';
  tabButtons.forEach((b) => b.classList.toggle('active', b.dataset.filter === 'all'));
  if (searchInput) searchInput.value = '';
  if (dateInput) dateInput.value = '';
  renderFilteredList(cachedRequests);
});

requestsList?.addEventListener('click', async (e) => {
  const btn = e.target.closest('button[data-id][data-action]');
  if (!btn) return;
  const { id, action } = btn.dataset;
  await updateRequestStatus(id, action);
});

clearDeclinedBtn?.addEventListener('click', async () => {
  try {
    const { error } = await supabase
      .from('invite_requests')
      .update({ status: 'declined' })
      .eq('status', 'declined');
    if (error) throw error;
    await renderRequests();
  } catch {
    if (adminStatsBar) {
      adminStatsBar.textContent = 'حدث خطأ في الشبكة، حاول مرة أخرى.';
    }
  }
});

supabase.auth.onAuthStateChange((event) => {
  if (event === 'SIGNED_OUT') {
    cachedRequests = [];
    showAdminGate('');
  }
});

syncAdminAuthUI();