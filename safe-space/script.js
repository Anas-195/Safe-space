const SUPABASE_URL = 'https://zfeyxyowsqbucigpucxn.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_x_R7JI0eAlqmEQDQ4_YKIw_HGf068Yd';
const supabaseClient = window.supabase
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

const STORAGE_KEY = 'safespace_invite_requests_v3';
const ACTIVE_REQ_KEY = 'safespace_active_request_id_v3';
const LOGGED_MEMBER_KEY = 'safespace_logged_member_id_v3';
const AUDIO_VOL_KEY = 'safespace_audio_vol_v3';
const AUDIO_MUTE_KEY = 'safespace_audio_mute_v3';
const WEBAUTHN_CRED_KEY = 'safespace_webauthn_cred_v3';
const PASSWORD_SALT = 'safespace-v3-salt';

const ADMIN_ACCOUNT = {
  id: 'admin_anas',
  fullName: 'Anas',
  nickname: 'Anas',
  role: 'admin',
  status: 'approved',
  passwordHash: '3ff7b00531109736fadad599a875962e63168c27dd3d8e971173cc8df823d307'
};

// Audio Controls
const bgAudio = document.getElementById('bg-audio');
const volDownBtn = document.getElementById('vol-down-btn');
const volUpBtn = document.getElementById('vol-up-btn');
const muteToggleBtn = document.getElementById('mute-toggle-btn');
const volReadout = document.getElementById('vol-readout');

if (bgAudio) {
  bgAudio.preload = 'none';
}

const savedVol = localStorage.getItem(AUDIO_VOL_KEY);
let currentVol = savedVol === null ? 0.6 : Number(savedVol);
if (Number.isNaN(currentVol) || currentVol < 0 || currentVol > 1) {
  currentVol = 0.6;
}
let isMuted = localStorage.getItem(AUDIO_MUTE_KEY) === 'true';

function applyAudioState() {
  if (!bgAudio) return;
  bgAudio.volume = currentVol;
  bgAudio.muted = isMuted;
  localStorage.setItem(AUDIO_VOL_KEY, String(currentVol));
  localStorage.setItem(AUDIO_MUTE_KEY, String(isMuted));

  if (volReadout) {
    volReadout.textContent = isMuted ? 'MUTED' : `${Math.round(currentVol * 100)}%`;
  }
  if (muteToggleBtn) {
    muteToggleBtn.textContent = isMuted ? '🔊 Unmute' : '🔇 Mute';
    muteToggleBtn.classList.toggle('muted', isMuted);
  }
}

function tryPlayAmbientAudio() {
  if (!bgAudio || isMuted) return;
  bgAudio.play().catch(() => {});
}

applyAudioState();

volDownBtn?.addEventListener('click', () => {
  currentVol = Math.max(0, Number((currentVol - 0.1).toFixed(2)));
  if (currentVol > 0) isMuted = false;
  applyAudioState();
  tryPlayAmbientAudio();
});

volUpBtn?.addEventListener('click', () => {
  currentVol = Math.min(1, Number((currentVol + 0.1).toFixed(2)));
  isMuted = false;
  applyAudioState();
  tryPlayAmbientAudio();
});

muteToggleBtn?.addEventListener('click', () => {
  isMuted = !isMuted;
  applyAudioState();
  if (!isMuted) {
    tryPlayAmbientAudio();
  }
});

// Password Hashing (Client-side SHA-256)
async function hashPassword(password) {
  const encoder = new TextEncoder();
  const data = encoder.encode(`${PASSWORD_SALT}:${password}`);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

// Typewriter Intro
const brandTitleText = 'SAFE SPACE';
const introMessage = 'No real names, no judgment. Request your invite or log into your circle.';

const titleTyped = document.getElementById('title-typed');
const titleCursor = document.getElementById('title-cursor');
const bodyCursor = document.getElementById('body-cursor');
const typedOutput = document.getElementById('typed-output');
const enterBtn = document.getElementById('enter-btn');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let titleIndex = 0;
let bodyIndex = 0;

function showIntroImmediately() {
  if (titleTyped) titleTyped.textContent = brandTitleText;
  if (typedOutput) typedOutput.textContent = introMessage;
  if (titleCursor) titleCursor.classList.add('hidden-cursor');
  if (bodyCursor) bodyCursor.classList.add('hidden-cursor');
  if (enterBtn) enterBtn.classList.add('visible');
}

function typeBrandTitle() {
  if (!titleTyped) return;
  if (titleIndex < brandTitleText.length) {
    titleTyped.textContent += brandTitleText.charAt(titleIndex);
    titleIndex++;
    setTimeout(typeBrandTitle, 95);
  } else {
    if (titleCursor) titleCursor.classList.add('hidden-cursor');
    if (bodyCursor) bodyCursor.classList.remove('hidden-cursor');
    setTimeout(typeWriter, 250);
  }
}

function typeWriter() {
  if (!typedOutput || !enterBtn) return;
  if (bodyIndex < introMessage.length) {
    typedOutput.textContent += introMessage.charAt(bodyIndex);
    bodyIndex++;
    setTimeout(typeWriter, 38);
  } else {
    if (bodyCursor) bodyCursor.classList.add('hidden-cursor');
    enterBtn.classList.add('visible');
  }
}

if (reducedMotion) {
  showIntroImmediately();
} else {
  setTimeout(typeBrandTitle, 2300);
}

// Screens & Elements
const introScreen = document.getElementById('intro-screen');
const authGatewayScreen = document.getElementById('auth-gateway-screen');
const loginScreen = document.getElementById('login-screen');
const inviteScreen = document.getElementById('invite-screen');
const circleScreen = document.getElementById('circle-screen');
const stepSubtitle = document.getElementById('step-subtitle');

const chooseLoginBtn = document.getElementById('choose-login-btn');
const chooseSignupBtn = document.getElementById('choose-signup-btn');
const loginBackBtn = document.getElementById('login-back-btn');
const memberLoginForm = document.getElementById('member-login-form');
const loginIdentifier = document.getElementById('login-identifier');
const loginPassword = document.getElementById('login-password');
const loginFeedback = document.getElementById('login-feedback');
const webauthnLoginBtn = document.getElementById('webauthn-login-btn');
const registerWebauthnBtn = document.getElementById('register-webauthn-btn');

const step1BackGatewayBtn = document.getElementById('step1-back-gateway-btn');
const stepOneForm = document.getElementById('invite-step-one');
const fullNameInput = document.getElementById('full-name');
const nameLiveAnim = document.getElementById('name-live-anim');
const nicknameInput = document.getElementById('nickname-input');
const genderSelect = document.getElementById('gender-select');
const phoneInput = document.getElementById('phone-input');
const vibeInput = document.getElementById('vibe-input');
const step1Feedback = document.getElementById('step1-feedback');

const stepTwoForm = document.getElementById('invite-step-two');
const passwordInput = document.getElementById('password-input');
const confirmPasswordInput = document.getElementById('confirm-password-input');
const strengthLabel = document.getElementById('strength-label');
const strengthFill = document.getElementById('strength-fill');
const strengthTrack = document.querySelector('.strength-track');
const ruleLen = document.getElementById('rule-len');
const ruleCase = document.getElementById('rule-case');
const ruleNum = document.getElementById('rule-num');
const ruleSym = document.getElementById('rule-sym');
const step2Feedback = document.getElementById('step2-feedback');
const backStepBtn = document.getElementById('back-step-btn');

const statusBox = document.getElementById('status-box');
const statusBadge = document.getElementById('status-badge');
const statusMessage = document.getElementById('status-message');
const checkStatusBtn = document.getElementById('check-status-btn');
const statusBackBtn = document.getElementById('status-back-btn');
const logoutMemberBtn = document.getElementById('logout-member-btn');
const resetInviteBtn = document.getElementById('reset-invite-btn');
const memberNameEl = document.getElementById('member-name');

let draftProfile = null;

function hideAllScreens() {
  introScreen.classList.add('hidden');
  authGatewayScreen.classList.add('hidden');
  loginScreen.classList.add('hidden');
  inviteScreen.classList.add('hidden');
  circleScreen.classList.add('hidden');
}

function triggerShake(el, msg) {
  el.textContent = msg;
  el.classList.remove('shake');
  void el.offsetWidth;
  el.classList.add('shake');
}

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

async function insertRequest(req) {
  const local = getLocalRequests();
  saveLocalRequests([req, ...local.filter((r) => r.id !== req.id)]);

  if (!supabaseClient) return { ok: true };
  const { error } = await supabaseClient.from('invite_requests').insert({
    id: req.id,
    full_name: req.fullName,
    nickname: req.nickname,
    gender: req.gender,
    phone: req.phone,
    reason: req.reason,
    password_hash: req.passwordHash,
    passkey_strength: req.passkeyStrength,
    status: req.status,
    created_at: req.createdAt
  });

  if (error) {
    return { ok: false, message: error.message };
  }
  return { ok: true };
}

async function deleteRequestById(id) {
  const filtered = getLocalRequests().filter((r) => r.id !== id);
  saveLocalRequests(filtered);
  if (!supabaseClient) return;
  try {
    await supabaseClient.from('invite_requests').delete().eq('id', id);
  } catch {
    // Ignore remote delete error
  }
}

function openCircleForUser(user) {
  hideAllScreens();
  circleScreen.classList.remove('hidden');
  if (memberNameEl) {
    memberNameEl.textContent = user.role === 'admin'
      ? `${user.nickname} (Admin)`
      : `${user.nickname} (${user.fullName})`;
  }
}

async function syncSessionState() {
  const requests = await fetchRequests();
  const loggedMemberId = localStorage.getItem(LOGGED_MEMBER_KEY);
  if (loggedMemberId) {
    if (loggedMemberId === ADMIN_ACCOUNT.id) {
      openCircleForUser(ADMIN_ACCOUNT);
      return;
    }

    const member = requests.find((r) => r.id === loggedMemberId);
    if (member && member.status === 'approved') {
      openCircleForUser(member);
      return;
    }
    if (member && member.status === 'banned') {
      localStorage.removeItem(LOGGED_MEMBER_KEY);
    }
  }

  const activeId = localStorage.getItem(ACTIVE_REQ_KEY);
  if (!activeId) return;

  const req = requests.find((item) => item.id === activeId);
  if (!req) return;

  if (!introScreen.classList.contains('hidden')) return;

  hideAllScreens();
  inviteScreen.classList.remove('hidden');
  stepOneForm.classList.add('hidden');
  stepTwoForm.classList.add('hidden');
  statusBox.classList.remove('hidden');
  stepSubtitle.textContent = 'Your request status is tracked below.';

  statusBadge.className = `status-pill ${req.status}`;
  if (req.status === 'pending') {
    statusBadge.textContent = 'CIRCLE INVITE PENDING';
    statusMessage.textContent = `Request for ${req.nickname} (${req.fullName}) is waiting for admin approval.`;
  } else if (req.status === 'approved') {
    statusBadge.textContent = 'INVITE APPROVED';
    statusMessage.textContent = `Approved! Use Log In with ${req.nickname} and your passkey to enter.`;
  } else if (req.status === 'declined') {
    statusBadge.textContent = 'DECLINED';
    statusMessage.textContent = `Invite request for ${req.nickname} (${req.fullName}) was declined by admin.`;
  } else if (req.status === 'banned') {
    statusBadge.textContent = 'BANNED';
    statusMessage.textContent = `Access for ${req.nickname} has been restricted by the admin.`;
  }
}

enterBtn.addEventListener('click', async () => {
  tryPlayAmbientAudio();
  hideAllScreens();
  await syncSessionState();
  if (
    introScreen.classList.contains('hidden') &&
    loginScreen.classList.contains('hidden') &&
    inviteScreen.classList.contains('hidden') &&
    circleScreen.classList.contains('hidden')
  ) {
    authGatewayScreen.classList.remove('hidden');
  }
});

chooseLoginBtn.addEventListener('click', () => {
  tryPlayAmbientAudio();
  hideAllScreens();
  loginScreen.classList.remove('hidden');
  loginFeedback.textContent = '';
  loginIdentifier.focus();
});

chooseSignupBtn.addEventListener('click', async () => {
  tryPlayAmbientAudio();
  const activeId = localStorage.getItem(ACTIVE_REQ_KEY);
  const requests = await fetchRequests();
  const existing = activeId ? requests.find((r) => r.id === activeId) : null;

  hideAllScreens();
  inviteScreen.classList.remove('hidden');

  if (existing && existing.status !== 'approved') {
    stepOneForm.classList.add('hidden');
    stepTwoForm.classList.add('hidden');
    statusBox.classList.remove('hidden');
    await syncSessionState();
  } else {
    statusBox.classList.add('hidden');
    stepTwoForm.classList.add('hidden');
    stepOneForm.classList.remove('hidden');
    stepSubtitle.textContent = "Step 1 of 2 — Tell us who you are and how you'll appear in the circle.";
    fullNameInput.focus();
  }
});

loginBackBtn.addEventListener('click', () => {
  hideAllScreens();
  authGatewayScreen.classList.remove('hidden');
});

step1BackGatewayBtn.addEventListener('click', () => {
  hideAllScreens();
  authGatewayScreen.classList.remove('hidden');
});

statusBackBtn.addEventListener('click', () => {
  hideAllScreens();
  authGatewayScreen.classList.remove('hidden');
});

memberLoginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const idVal = loginIdentifier.value.trim().toLowerCase();
  const pwVal = loginPassword.value;

  if (!idVal || !pwVal) {
    triggerShake(loginFeedback, 'Enter your nickname/phone and passkey.');
    return;
  }

  const pwHash = await hashPassword(pwVal);

  if (idVal === ADMIN_ACCOUNT.nickname.toLowerCase() && pwHash === ADMIN_ACCOUNT.passwordHash) {
    loginFeedback.textContent = '';
    localStorage.setItem(LOGGED_MEMBER_KEY, ADMIN_ACCOUNT.id);
    openCircleForUser(ADMIN_ACCOUNT);
    return;
  }

  const users = await fetchRequests();
  const matched = users.find((u) => {
    const matchNick = (u.nickname || '').toLowerCase() === idVal;
    const matchPhone = (u.phone || '').replace(/\D/g, '') === idVal.replace(/\D/g, '');
    return (matchNick || matchPhone) && u.passwordHash === pwHash;
  });

  if (!matched) {
    triggerShake(loginFeedback, 'Invalid credentials or account not found.');
    return;
  }

  if (matched.status === 'banned') {
    triggerShake(loginFeedback, 'This account is banned from entering.');
    return;
  }

  if (matched.status !== 'approved') {
    triggerShake(loginFeedback, `Your account status is currently ${matched.status.toUpperCase()}.`);
    return;
  }

  loginFeedback.textContent = '';
  localStorage.setItem(LOGGED_MEMBER_KEY, matched.id);
  openCircleForUser(matched);
});

// WebAuthn Passkey Foundation
function toBase64Url(buffer) {
  const bytes = new Uint8Array(buffer);
  let str = '';
  for (const b of bytes) str += String.fromCharCode(b);
  return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(base64url) {
  const padded = base64url.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(base64url.length / 4) * 4, '=');
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes.buffer;
}

async function registerWebAuthnPasskey(username = ADMIN_ACCOUNT.nickname) {
  if (!window.PublicKeyCredential || !navigator.credentials) {
    return { ok: false, message: 'WebAuthn is not supported in this browser.' };
  }

  const challenge = crypto.getRandomValues(new Uint8Array(32));
  const userId = crypto.getRandomValues(new Uint8Array(16));

  const cred = await navigator.credentials.create({
    publicKey: {
      challenge,
      rp: { name: 'Safe Space' },
      user: {
        id: userId,
        name: username,
        displayName: username
      },
      pubKeyCredParams: [
        { type: 'public-key', alg: -7 },
        { type: 'public-key', alg: -257 }
      ],
      authenticatorSelection: { userVerification: 'preferred' },
      timeout: 60000
    }
  });

  if (!cred) {
    return { ok: false, message: 'Passkey creation was cancelled.' };
  }

  localStorage.setItem(
    WEBAUTHN_CRED_KEY,
    JSON.stringify({
      id: cred.id,
      rawId: toBase64Url(cred.rawId),
      username,
      createdAt: Date.now()
    })
  );

  return { ok: true, message: `Passkey registered for ${username}.` };
}

async function authenticateWithWebAuthn() {
  if (!window.PublicKeyCredential || !navigator.credentials) {
    triggerShake(loginFeedback, 'WebAuthn is not supported in this browser.');
    return;
  }

  const savedCred = (() => {
    try {
      return JSON.parse(localStorage.getItem(WEBAUTHN_CRED_KEY) || 'null');
    } catch {
      return null;
    }
  })();

  try {
    const challenge = crypto.getRandomValues(new Uint8Array(32));
    const publicKey = {
      challenge,
      userVerification: 'preferred',
      timeout: 60000
    };

    if (savedCred?.rawId) {
      publicKey.allowCredentials = [
        {
          type: 'public-key',
          id: fromBase64Url(savedCred.rawId)
        }
      ];
    }

    const assertion = await navigator.credentials.get({ publicKey });
    if (!assertion) {
      triggerShake(loginFeedback, 'WebAuthn verification cancelled.');
      return;
    }

    if (!savedCred || (savedCred.username || '').toLowerCase() === ADMIN_ACCOUNT.nickname.toLowerCase()) {
      loginFeedback.textContent = '';
      localStorage.setItem(LOGGED_MEMBER_KEY, ADMIN_ACCOUNT.id);
      openCircleForUser(ADMIN_ACCOUNT);
      return;
    }

    const users = await fetchRequests();
    const member = users.find(
      (u) => (u.nickname || '').toLowerCase() === savedCred.username.toLowerCase() && u.status === 'approved'
    );
    if (member) {
      loginFeedback.textContent = '';
      localStorage.setItem(LOGGED_MEMBER_KEY, member.id);
      openCircleForUser(member);
    } else {
      triggerShake(loginFeedback, 'Passkey verified, but no approved circle account matched.');
    }
  } catch (err) {
    triggerShake(loginFeedback, `WebAuthn error: ${err?.message || 'Unable to verify passkey.'}`);
  }
}

webauthnLoginBtn?.addEventListener('click', authenticateWithWebAuthn);

registerWebauthnBtn?.addEventListener('click', async () => {
  try {
    const res = await registerWebAuthnPasskey(ADMIN_ACCOUNT.nickname);
    alert(res.message);
  } catch (err) {
    alert(`Passkey setup failed: ${err?.message || 'Not allowed on this origin.'}`);
  }
});

// Live Name Animation
fullNameInput.addEventListener('input', () => {
  const val = fullNameInput.value.trim();
  if (!val) {
    nameLiveAnim.textContent = '✦ READY';
    nameLiveAnim.classList.remove('active');
    return;
  }
  nameLiveAnim.textContent = `⚡ ${val.length} CHARS`;
  nameLiveAnim.classList.remove('active');
  void nameLiveAnim.offsetWidth;
  nameLiveAnim.classList.add('active');
});

// Password Strength Mini-Game
function evaluatePasskey(pw) {
  const checks = {
    len: pw.length >= 8,
    mixed: /[a-z]/.test(pw) && /[A-Z]/.test(pw),
    num: /\d/.test(pw),
    sym: /[^A-Za-z0-9]/.test(pw)
  };

  ruleLen.classList.toggle('met', checks.len);
  ruleCase.classList.toggle('met', checks.mixed);
  ruleNum.classList.toggle('met', checks.num);
  ruleSym.classList.toggle('met', checks.sym);

  const scoreCount = Object.values(checks).filter(Boolean).length;
  const pct = pw.length === 0 ? 0 : Math.max(15, scoreCount * 25);

  strengthFill.style.width = `${pct}%`;
  if (strengthTrack) {
    strengthTrack.setAttribute('aria-valuenow', String(pct));
  }

  strengthLabel.classList.remove('weak', 'fair', 'strong', 'neon');
  if (pct <= 25) {
    strengthLabel.textContent = `WEAK • ${pct}%`;
    strengthLabel.classList.add('weak');
  } else if (pct <= 50) {
    strengthLabel.textContent = `FAIR • ${pct}%`;
    strengthLabel.classList.add('fair');
  } else if (pct <= 75) {
    strengthLabel.textContent = `STRONG • ${pct}%`;
    strengthLabel.classList.add('strong');
  } else {
    strengthLabel.textContent = `NEON SHIELD • ${pct}%`;
    strengthLabel.classList.add('neon');
  }

  return scoreCount;
}

passwordInput.addEventListener('input', () => {
  evaluatePasskey(passwordInput.value);
});

stepOneForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const fullName = fullNameInput.value.trim();
  const nickname = nicknameInput.value.trim();
  const gender = genderSelect.value;
  const rawPhone = phoneInput.value.trim();
  const digitsOnly = rawPhone.replace(/\D/g, '');
  const reason = vibeInput.value.trim();

  if (!fullName || !nickname || !gender || !rawPhone || !reason) {
    triggerShake(step1Feedback, 'Please complete Name, Nickname, Gender, Phone Number, and Reason.');
    return;
  }

  if (digitsOnly.length < 11) {
    triggerShake(step1Feedback, 'Phone Number must contain at least 11 digits.');
    return;
  }

  if (nickname.toLowerCase() === ADMIN_ACCOUNT.nickname.toLowerCase()) {
    triggerShake(step1Feedback, 'This nickname is reserved.');
    return;
  }

  const allRequests = await fetchRequests();

  const isBanned = allRequests.some(
    (r) =>
      r.status === 'banned' &&
      ((r.phone || '').replace(/\D/g, '') === digitsOnly ||
        (r.nickname || '').toLowerCase() === nickname.toLowerCase())
  );

  if (isBanned) {
    triggerShake(step1Feedback, 'This identity is restricted from submitting requests.');
    return;
  }

  const isDuplicateNickname = allRequests.some(
    (r) => (r.nickname || '').toLowerCase() === nickname.toLowerCase()
  );

  if (isDuplicateNickname) {
    triggerShake(step1Feedback, 'This nickname is already in use. Choose another nickname.');
    return;
  }

  step1Feedback.textContent = '';
  draftProfile = {
    fullName,
    nickname,
    gender,
    phone: rawPhone,
    reason
  };

  stepOneForm.classList.add('hidden');
  stepTwoForm.classList.remove('hidden');
  stepSubtitle.textContent = 'Step 2 of 2 — Set and confirm your passkey and beat the strength meter.';
  evaluatePasskey(passwordInput.value);
  passwordInput.focus();
});

backStepBtn.addEventListener('click', () => {
  step2Feedback.textContent = '';
  stepTwoForm.classList.add('hidden');
  stepOneForm.classList.remove('hidden');
  stepSubtitle.textContent = "Step 1 of 2 — Tell us who you are and how you'll appear in the circle.";
  fullNameInput.focus();
});

stepTwoForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  if (!draftProfile) {
    backStepBtn.click();
    return;
  }

  const password = passwordInput.value;
  const confirmPassword = confirmPasswordInput.value;
  const score = evaluatePasskey(password);

  if (!password || !confirmPassword) {
    triggerShake(step2Feedback, 'Please enter and confirm your password.');
    return;
  }

  if (password !== confirmPassword) {
    triggerShake(step2Feedback, 'Passwords do not match.');
    return;
  }

  if (score < 2) {
    triggerShake(step2Feedback, 'Make your passkey a bit stronger (at least 8 chars + mix/digit/symbol).');
    return;
  }

  step2Feedback.textContent = '';

  const passwordHash = await hashPassword(password);

  const newRequest = {
    id: `inv_${Date.now()}`,
    ...draftProfile,
    passwordHash,
    passkeyStrength: score * 25,
    status: 'pending',
    createdAt: new Date().toISOString()
  };

  const result = await insertRequest(newRequest);
  if (!result.ok) {
    triggerShake(step2Feedback, `Could not send invite: ${result.message || 'Nickname already taken.'}`);
    return;
  }

  localStorage.setItem(ACTIVE_REQ_KEY, newRequest.id);
  draftProfile = null;
  await syncSessionState();
});

checkStatusBtn.addEventListener('click', syncSessionState);

logoutMemberBtn.addEventListener('click', () => {
  localStorage.removeItem(LOGGED_MEMBER_KEY);
  hideAllScreens();
  authGatewayScreen.classList.remove('hidden');
});

resetInviteBtn.addEventListener('click', async () => {
  const activeId = localStorage.getItem(ACTIVE_REQ_KEY);
  if (activeId) {
    await deleteRequestById(activeId);
  }

  localStorage.removeItem(ACTIVE_REQ_KEY);
  localStorage.removeItem(LOGGED_MEMBER_KEY);
  draftProfile = null;
  stepOneForm.reset();
  stepTwoForm.reset();
  evaluatePasskey('');
  nameLiveAnim.textContent = '✦ READY';
  nameLiveAnim.classList.remove('active');
  step1Feedback.textContent = '';
  step2Feedback.textContent = '';

  hideAllScreens();
  statusBox.classList.add('hidden');
  stepTwoForm.classList.add('hidden');
  stepOneForm.classList.remove('hidden');
  inviteScreen.classList.remove('hidden');
  stepSubtitle.textContent = "Step 1 of 2 — Tell us who you are and how you'll appear in the circle.";
  fullNameInput.focus();
});

window.addEventListener('storage', syncSessionState);