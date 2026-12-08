import { supabase } from './supabaseClient.js';

document.addEventListener('DOMContentLoaded', () => {
  const registerForm = document.getElementById('registerForm');
  const regName = document.getElementById('regName');
  const regEmail = document.getElementById('regEmail');
  const regPassword = document.getElementById('regPassword');
  const regConfirmPassword = document.getElementById('regConfirmPassword');
  const toggleRegPassword = document.getElementById('toggleRegPassword');
  const toggleRegConfirmPassword = document.getElementById('toggleRegConfirmPassword');
  const successModal = document.getElementById('successModal');
  const modalContinueBtn = document.getElementById('modalContinueBtn');

  const regNameError = document.getElementById('regNameError');
  const regEmailError = document.getElementById('regEmailError');
  const regPasswordError = document.getElementById('regPasswordError');
  const regConfirmPasswordError = document.getElementById('regConfirmPasswordError');

  // Password Strength Elements
  const passwordStrength = document.getElementById('passwordStrength');
  const strengthBars = passwordStrength.querySelectorAll('.bar');
  const strengthLabel = document.getElementById('strengthLabel');

  // Toggle Password Visibility Helpers
  function setupToggle(btn, input) {
    btn.addEventListener('click', () => {
      const isPassword = input.type === 'password';
      input.type = isPassword ? 'text' : 'password';
      btn.querySelector('.eye-open').style.display = isPassword ? 'none' : 'block';
      btn.querySelector('.eye-closed').style.display = isPassword ? 'block' : 'none';
    });
  }
  setupToggle(toggleRegPassword, regPassword);
  setupToggle(toggleRegConfirmPassword, regConfirmPassword);

  // Modal Helpers
  function showSuccessModal() {
    successModal.classList.remove('hidden');
    setTimeout(() => modalContinueBtn.focus(), 50);
  }
  function goToLogin() { window.location.href = 'index.html'; }
  
  modalContinueBtn.addEventListener('click', goToLogin);
  successModal.addEventListener('click', (e) => { if (e.target === successModal) goToLogin(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !successModal.classList.contains('hidden')) goToLogin(); });

  // Validation Helpers
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const NAME_REGEX = /^[a-zA-ZÀ-ÿ' -]{2,60}$/;

  function setError(input, errorEl, message) {
    errorEl.textContent = message;
    errorEl.classList.add('visible');
    input.classList.add('invalid');
  }

  function clearError(input, errorEl) {
    errorEl.textContent = '';
    errorEl.classList.remove('visible');
    input.classList.remove('invalid');
  }

  // Validation Logic
  function validateName(showError = true) {
    const value = regName.value.trim();
    if (!value) { if (showError) setError(regName, regNameError, 'Full name is required.'); return false; }
    if (value.length < 2) { if (showError) setError(regName, regNameError, 'Name must be at least 2 characters.'); return false; }
    if (!NAME_REGEX.test(value)) { if (showError) setError(regName, regNameError, 'Name may only contain letters, spaces, hyphens.'); return false; }
    clearError(regName, regNameError);
    return true;
  }

  function validateEmail(showError = true) {
    const value = regEmail.value.trim();
    if (!value) { if (showError) setError(regEmail, regEmailError, 'Email address is required.'); return false; }
    if (!EMAIL_REGEX.test(value)) { if (showError) setError(regEmail, regEmailError, 'Please enter a valid email address.'); return false; }
    clearError(regEmail, regEmailError);
    return true;
  }

  function validatePassword(showError = true) {
    const value = regPassword.value;
    if (!value) { if (showError) setError(regPassword, regPasswordError, 'Password is required.'); return false; }
    if (value.length < 8) { if (showError) setError(regPassword, regPasswordError, 'Password must be at least 8 characters.'); return false; }
    if (!/[A-Za-z]/.test(value) || !/[0-9]/.test(value)) { if (showError) setError(regPassword, regPasswordError, 'Must contain at least one letter and one number.'); return false; }
    clearError(regPassword, regPasswordError);
    return true;
  }

  function validateConfirmPassword(showError = true) {
    const value = regConfirmPassword.value;
    if (!value) { if (showError) setError(regConfirmPassword, regConfirmPasswordError, 'Please confirm your password.'); return false; }
    if (value !== regPassword.value) { if (showError) setError(regConfirmPassword, regConfirmPasswordError, 'Passwords do not match.'); return false; }
    clearError(regConfirmPassword, regConfirmPasswordError);
    return true;
  }

  // Password Strength Meter
  function updatePasswordStrength() {
    const pw = regPassword.value;
    if (!pw) {
      passwordStrength.classList.remove('visible');
      strengthBars.forEach(bar => bar.removeAttribute('data-active'));
      return;
    }
    passwordStrength.classList.add('visible');
    
    let score = 0;
    if (pw.length >= 8) score++;
    if (pw.length >= 12) score++;
    if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
    if (/[0-9]/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    
    const level = score <= 1 ? 1 : score === 2 ? 2 : score === 3 ? 3 : 4;
    const labels = { 1: 'Weak', 2: 'Fair', 3: 'Good', 4: 'Strong' };
    
    strengthBars.forEach((bar, i) => {
      if (i < level) bar.setAttribute('data-active', 'true');
      else bar.removeAttribute('data-active');
    });
    strengthLabel.textContent = labels[level];
    strengthLabel.setAttribute('data-level', level);
    passwordStrength.setAttribute('data-level', level);
  }

  regPassword.addEventListener('input', () => {
    updatePasswordStrength();
    if (regConfirmPassword.value) validateConfirmPassword(false);
  });

  // Event Listeners for Real-time Validation
  regName.addEventListener('blur', () => validateName());
  regEmail.addEventListener('blur', () => validateEmail());
  regPassword.addEventListener('blur', () => validatePassword());
  regConfirmPassword.addEventListener('blur', () => validateConfirmPassword());

  regName.addEventListener('input', () => { if (regName.classList.contains('invalid')) validateName(); });
  regEmail.addEventListener('input', () => { if (regEmail.classList.contains('invalid')) validateEmail(); });
  regPassword.addEventListener('input', () => { if (regPassword.classList.contains('invalid')) validatePassword(); });
  regConfirmPassword.addEventListener('input', () => { if (regConfirmPassword.classList.contains('invalid')) validateConfirmPassword(); });

  // Submit
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const isNameValid = validateName();
    const isEmailValid = validateEmail();
    const isPassValid = validatePassword();
    const isConfirmValid = validateConfirmPassword();

    if (!isNameValid || !isEmailValid || !isPassValid || !isConfirmValid) {
      if (!isNameValid) regName.focus();
      else if (!isEmailValid) regEmail.focus();
      else if (!isPassValid) regPassword.focus();
      else if (!isConfirmValid) regConfirmPassword.focus();
      return;
    }

    const { data, error } = await supabase.auth.signUp({
      email: regEmail.value.trim(),
      password: regPassword.value,
      options: { data: { full_name: regName.value.trim() } }
    });

    if (error) {
      setError(regEmail, regEmailError, error.message);
      regEmail.focus();
      return;
    }

    // Trigger Vibration (Android support)
    if ("vibrate" in navigator) {
      navigator.vibrate([200, 100, 200]); 
    }

    // Send Admin Email
    await supabase.functions.invoke('notify-admin', { 
      body: { name: regName.value.trim(), email: regEmail.value.trim() } 
    });

    showSuccessModal();
  });
});