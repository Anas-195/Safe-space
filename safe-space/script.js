import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const SUPABASE_URL = 'https://zfeyxyowsqbucigpucxn.supabase.co';
const SUPABASE_KEY = 'sb_publishable_x_R7JI0eAlqmEQDQ4_YKIw_HGf068Yd';
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const AUDIO_VOL_KEY = 'safespace_audio_vol_v3';
const AUDIO_MUTE_KEY = 'safespace_audio_mute_v3';
const PENDING_INVITE_KEY = 'safespace_pending_invite_v3';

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
const emailInput = document.getElementById('email-input');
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

function readPendingInvite() {
  try {
    const raw = localStorage.getItem(PENDING_INVITE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return parsed;
  } catch {
    return null;
  }
}

function writePendingInvite(payload) {
  localStorage.setItem(PENDING_INVITE_KEY, JSON.stringify(payload));
}

function clearPendingInvite() {
  localStorage.removeItem(PENDING_INVITE_KEY);
}

function hideAllScreens() {
  introScreen?.classList.add('hidden');
  authGatewayScreen?.classList.add('hidden');
  loginScreen?.classList.add('hidden');
  inviteScreen?.classList.add('hidden');
  circleScreen?.classList.add('hidden');
}

function triggerShake(el, msg) {
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('shake');
  void el.offsetWidth;
  el.classList.add('shake');
}

function mapInsertErrorArabic(err) {
  const msg = String(err?.message || '').toLowerCase();
  if (msg.includes('restricted')) {
    return 'هذا الحساب أو الاسم المستعار محظور من تقديم الطلبات.';
  }
  if (msg.includes('duplicate') || msg.includes('unique') || msg.includes('invite_requests_nick')) {
    return 'الاسم المستعار مستخدم بالفعل، اختر اسماً آخر.';
  }
  if (msg.includes('already registered') || msg.includes('user already')) {
    return 'البريد الإلكتروني مسجل بالفعل.';
  }
  return 'حدث خطأ في الشبكة، حاول مرة أخرى.';
}

function mapAuthErrorArabic(err, mode = 'login') {
  const msg = String(err?.message || '').toLowerCase();
  if (msg.includes('already registered') || msg.includes('user already')) {
    return 'البريد الإلكتروني مسجل بالفعل.';
  }
  if (mode === 'login' && (msg.includes('invalid login credentials') || msg.includes('invalid'))) {
    return 'كلمة المرور غير صحيحة.';
  }
  return 'حدث خطأ في الشبكة، حاول مرة أخرى.';
}

async function getOwnRequest(userId) {
  const { data, error } = await supabase
    .from('invite_requests')
    .select('id, user_id, full_name, nickname, gender, phone, reason, status, created_at')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) {
    throw error;
  }
  return data || null;
}

function openCircleForMember(row) {
  hideAllScreens();
  circleScreen?.classList.remove('hidden');
  if (memberNameEl && row) {
    memberNameEl.textContent = `${row.nickname} (${row.full_name})`;
  }
}

function renderStatusBox(row) {
  hideAllScreens();
  inviteScreen?.classList.remove('hidden');
  stepOneForm?.classList.add('hidden');
  stepTwoForm?.classList.add('hidden');
  statusBox?.classList.remove('hidden');
  if (stepSubtitle) {
    stepSubtitle.textContent = 'Your request status is tracked below.';
  }

  if (!statusBadge || !statusMessage || !row) return;
  statusBadge.className = `status-pill ${row.status}`;
  if (row.status === 'pending') {
    statusBadge.textContent = 'CIRCLE INVITE PENDING';
    statusMessage.textContent = `Request for ${row.nickname} (${row.full_name}) is waiting for admin approval.`;
  } else if (row.status === 'approved') {
    statusBadge.textContent = 'INVITE APPROVED';
    statusMessage.textContent = 'Approved! Use Log In with your email and passkey to enter.';
  } else if (row.status === 'declined') {
    statusBadge.textContent = 'DECLINED';
    statusMessage.textContent = `Invite request for ${row.nickname} (${row.full_name}) was declined by admin.`;
  } else if (row.status === 'banned') {
    statusBadge.textContent = 'BANNED';
    statusMessage.textContent = `Access for ${row.nickname} has been restricted by the admin.`;
  }
}

async function submitInviteRow(userId, payload) {
  const { error: insertError } = await supabase
    .from('invite_requests')
    .insert({
      user_id: userId,
      full_name: payload.full_name,
      nickname: payload.nickname,
      gender: payload.gender,
      phone: payload.phone,
      reason: payload.reason
    });

  if (insertError) {
    return { ok: false, error: insertError };
  }

  clearPendingInvite();
  draftProfile = null;
  const createdRow = await getOwnRequest(userId);
  return { ok: true, row: createdRow };
}

async function syncSessionState({ forceStatusView = false } = {}) {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) return false;

    let row = await getOwnRequest(session.user.id);
    const savedPayload = readPendingInvite();

    if (!row && savedPayload) {
      const result = await submitInviteRow(session.user.id, savedPayload);
      if (result.ok) {
        row = result.row || (await getOwnRequest(session.user.id));
        if (row?.status === 'approved') {
          openCircleForMember(row);
          return true;
        }
        if (row) {
          renderStatusBox(row);
          return true;
        }
      } else {
        hideAllScreens();
        inviteScreen?.classList.remove('hidden');
        stepOneForm?.classList.add('hidden');
        stepTwoForm?.classList.remove('hidden');
        statusBox?.classList.add('hidden');
        triggerShake(step2Feedback, mapInsertErrorArabic(result.error));
        return true;
      }
    }

    if (!row) return false;

    if (row.status === 'approved') {
      openCircleForMember(row);
      return true;
    }

    if (forceStatusView || !introScreen?.classList.contains('hidden')) {
      renderStatusBox(row);
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

enterBtn?.addEventListener('click', async () => {
  tryPlayAmbientAudio();
  hideAllScreens();
  const handled = await syncSessionState({ forceStatusView: true });
  if (!handled) {
    authGatewayScreen?.classList.remove('hidden');
  }
});

chooseLoginBtn?.addEventListener('click', () => {
  tryPlayAmbientAudio();
  hideAllScreens();
  loginScreen?.classList.remove('hidden');
  if (loginFeedback) loginFeedback.textContent = '';
  loginIdentifier?.focus();
});

chooseSignupBtn?.addEventListener('click', async () => {
  tryPlayAmbientAudio();
  hideAllScreens();
  inviteScreen?.classList.remove('hidden');

  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      const existing = await getOwnRequest(session.user.id);
      if (existing && existing.status === 'approved') {
        openCircleForMember(existing);
        return;
      }
      if (existing) {
        renderStatusBox(existing);
        return;
      }
    }
  } catch {
    // Fall through to form
  }

  statusBox?.classList.add('hidden');
  stepTwoForm?.classList.add('hidden');
  stepOneForm?.classList.remove('hidden');
  if (stepSubtitle) {
    stepSubtitle.textContent = "Step 1 of 2 — Tell us who you are and how you'll appear in the circle.";
  }
  fullNameInput?.focus();
});

loginBackBtn?.addEventListener('click', () => {
  hideAllScreens();
  authGatewayScreen?.classList.remove('hidden');
});

step1BackGatewayBtn?.addEventListener('click', () => {
  hideAllScreens();
  authGatewayScreen?.classList.remove('hidden');
});

statusBackBtn?.addEventListener('click', () => {
  hideAllScreens();
  authGatewayScreen?.classList.remove('hidden');
});

memberLoginForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const emailVal = (loginIdentifier?.value || '').trim();
  const pwVal = loginPassword?.value || '';

  if (!emailVal || !pwVal) {
    triggerShake(loginFeedback, 'كلمة المرور غير صحيحة.');
    return;
  }

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: emailVal,
      password: pwVal
    });

    if (error) {
      triggerShake(loginFeedback, mapAuthErrorArabic(error, 'login'));
      return;
    }

    const userId = data?.user?.id;
    let row = userId ? await getOwnRequest(userId) : null;
    const savedPayload = readPendingInvite();

    if (!row && userId && savedPayload) {
      const result = await submitInviteRow(userId, savedPayload);
      if (result.ok) {
        row = result.row || (await getOwnRequest(userId));
      } else {
        triggerShake(loginFeedback, mapInsertErrorArabic(result.error));
        return;
      }
    }

    if (!row) {
      triggerShake(loginFeedback, 'لم يتم العثور على طلب دعوة مرتبط بهذا الحساب.');
      return;
    }

    if (row.status === 'banned') {
      triggerShake(loginFeedback, 'هذا الحساب محظور من الدخول.');
      return;
    }

    if (row.status !== 'approved') {
      if (loginFeedback) loginFeedback.textContent = '';
      renderStatusBox(row);
      return;
    }

    if (loginFeedback) loginFeedback.textContent = '';
    openCircleForMember(row);
  } catch {
    triggerShake(loginFeedback, 'حدث خطأ في الشبكة، حاول مرة أخرى.');
  }
});

// Live Name Animation
fullNameInput?.addEventListener('input', () => {
  const val = fullNameInput.value.trim();
  if (!nameLiveAnim) return;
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

  ruleLen?.classList.toggle('met', checks.len);
  ruleCase?.classList.toggle('met', checks.mixed);
  ruleNum?.classList.toggle('met', checks.num);
  ruleSym?.classList.toggle('met', checks.sym);

  const scoreCount = Object.values(checks).filter(Boolean).length;
  const pct = pw.length === 0 ? 0 : Math.max(15, scoreCount * 25);

  if (strengthFill) {
    strengthFill.style.width = `${pct}%`;
  }
  if (strengthTrack) {
    strengthTrack.setAttribute('aria-valuenow', String(pct));
  }

  strengthLabel?.classList.remove('weak', 'fair', 'strong', 'neon');
  if (pct <= 25) {
    if (strengthLabel) strengthLabel.textContent = `WEAK • ${pct}%`;
    strengthLabel?.classList.add('weak');
  } else if (pct <= 50) {
    if (strengthLabel) strengthLabel.textContent = `FAIR • ${pct}%`;
    strengthLabel?.classList.add('fair');
  } else if (pct <= 75) {
    if (strengthLabel) strengthLabel.textContent = `STRONG • ${pct}%`;
    strengthLabel?.classList.add('strong');
  } else {
    if (strengthLabel) strengthLabel.textContent = `NEON SHIELD • ${pct}%`;
    strengthLabel?.classList.add('neon');
  }

  return scoreCount;
}

passwordInput?.addEventListener('input', () => {
  evaluatePasskey(passwordInput.value);
});

stepOneForm?.addEventListener('submit', (e) => {
  e.preventDefault();

  const fullName = (fullNameInput?.value || '').trim();
  const nickname = (nicknameInput?.value || '').trim();
  const gender = genderSelect?.value || '';
  const rawPhone = (phoneInput?.value || '').trim();
  const digitsOnly = rawPhone.replace(/\D/g, '');
  const reason = (vibeInput?.value || '').trim();

  if (!fullName || !nickname || !gender || !rawPhone || !reason) {
    triggerShake(step1Feedback, 'Please complete Name, Nickname, Gender, Phone Number, and Reason.');
    return;
  }

  if (digitsOnly.length < 11) {
    triggerShake(step1Feedback, 'Phone Number must contain at least 11 digits.');
    return;
  }

  if (step1Feedback) step1Feedback.textContent = '';
  draftProfile = {
    full_name: fullName,
    nickname,
    gender,
    phone: rawPhone,
    reason
  };

  stepOneForm.classList.add('hidden');
  stepTwoForm?.classList.remove('hidden');
  if (stepSubtitle) {
    stepSubtitle.textContent = 'Step 2 of 2 — Set and confirm your passkey and beat the strength meter.';
  }
  evaluatePasskey(passwordInput?.value || '');
  emailInput?.focus();
});

backStepBtn?.addEventListener('click', () => {
  if (step2Feedback) step2Feedback.textContent = '';
  stepTwoForm?.classList.add('hidden');
  stepOneForm?.classList.remove('hidden');
  if (stepSubtitle) {
    stepSubtitle.textContent = "Step 1 of 2 — Tell us who you are and how you'll appear in the circle.";
  }
  fullNameInput?.focus();
});

stepTwoForm?.addEventListener('submit', async (e) => {
  e.preventDefault();

  const savedPayload = readPendingInvite();
  if (!draftProfile && !savedPayload) {
    backStepBtn?.click();
    return;
  }

  const email = (emailInput?.value || '').trim();
  const password = passwordInput?.value || '';
  const confirmPassword = confirmPasswordInput?.value || '';
  const score = evaluatePasskey(password);

  if (!email) {
    triggerShake(step2Feedback, 'يرجى إدخال البريد الإلكتروني.');
    return;
  }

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

  if (step2Feedback) step2Feedback.textContent = '';

  const payload = draftProfile ? { ...draftProfile } : { ...savedPayload };
  writePendingInvite(payload);

  try {
    let { data: { session } } = await supabase.auth.getSession();

    if (!session) {
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: window.location.origin
        }
      });

      if (signUpError) {
        triggerShake(step2Feedback, mapAuthErrorArabic(signUpError, 'signup'));
        return;
      }

      session = signUpData?.session || null;

      if (!session) {
        triggerShake(
          step2Feedback,
          'تم إرسال رابط التأكيد إلى بريدك؛ أكّد بريدك ثم اضغط إرسال مرة أخرى دون فقدان بياناتك.'
        );
        return;
      }
    }

    const result = await submitInviteRow(session.user.id, payload);
    if (!result.ok) {
      triggerShake(step2Feedback, mapInsertErrorArabic(result.error));
      return;
    }

    if (result.row) {
      renderStatusBox(result.row);
    }
  } catch {
    triggerShake(step2Feedback, 'حدث خطأ في الشبكة، حاول مرة أخرى.');
  }
});

checkStatusBtn?.addEventListener('click', async () => {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) {
      triggerShake(step2Feedback, 'حدث خطأ في الشبكة، حاول مرة أخرى.');
      return;
    }
    const row = await getOwnRequest(session.user.id);
    if (row?.status === 'approved') {
      openCircleForMember(row);
    } else if (row) {
      renderStatusBox(row);
    }
  } catch {
    triggerShake(step2Feedback, 'حدث خطأ في الشبكة، حاول مرة أخرى.');
  }
});

logoutMemberBtn?.addEventListener('click', async () => {
  await supabase.auth.signOut();
  hideAllScreens();
  authGatewayScreen?.classList.remove('hidden');
});

resetInviteBtn?.addEventListener('click', async () => {
  await supabase.auth.signOut();
  clearPendingInvite();
  draftProfile = null;
  stepOneForm?.reset();
  stepTwoForm?.reset();
  evaluatePasskey('');
  if (nameLiveAnim) {
    nameLiveAnim.textContent = '✦ READY';
    nameLiveAnim.classList.remove('active');
  }
  if (step1Feedback) step1Feedback.textContent = '';
  if (step2Feedback) step2Feedback.textContent = '';

  hideAllScreens();
  statusBox?.classList.add('hidden');
  stepTwoForm?.classList.add('hidden');
  stepOneForm?.classList.remove('hidden');
  inviteScreen?.classList.remove('hidden');
  if (stepSubtitle) {
    stepSubtitle.textContent = "Step 1 of 2 — Tell us who you are and how you'll appear in the circle.";
  }
  fullNameInput?.focus();
});

// Auto-submit saved invite after returning from email confirmation link
syncSessionState();