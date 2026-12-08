import { supabase } from './supabaseClient.js';

document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('loginForm');
  const loginEmail = document.getElementById('loginEmail');
  const loginPassword = document.getElementById('loginPassword');
  const loginEmailError = document.getElementById('loginEmailError');
  const loginPasswordError = document.getElementById('loginPasswordError');
  const toggleLoginPassword = document.getElementById('toggleLoginPassword');
  const toast = document.getElementById('toast');

  // Toggle Password Visibility
  toggleLoginPassword.addEventListener('click', () => {
    const isPassword = loginPassword.type === 'password';
    loginPassword.type = isPassword ? 'text' : 'password';
    toggleLoginPassword.querySelector('.eye-open').style.display = isPassword ? 'none' : 'block';
    toggleLoginPassword.querySelector('.eye-closed').style.display = isPassword ? 'block' : 'none';
  });

  // Validation Helpers
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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
  function validateEmail(showError = true) {
    const value = loginEmail.value.trim();
    if (!value) {
      if (showError) setError(loginEmail, loginEmailError, 'Email address is required.');
      return false;
    }
    if (!EMAIL_REGEX.test(value)) {
      if (showError) setError(loginEmail, loginEmailError, 'Please enter a valid email address.');
      return false;
    }
    clearError(loginEmail, loginEmailError);
    return true;
  }

  function validatePassword(showError = true) {
    const value = loginPassword.value;
    if (!value) {
      if (showError) setError(loginPassword, loginPasswordError, 'Password is required.');
      return false;
    }
    if (value.length < 8) {
      if (showError) setError(loginPassword, loginPasswordError, 'Password must be at least 8 characters.');
      return false;
    }
    clearError(loginPassword, loginPasswordError);
    return true;
  }

  // Event Listeners for Real-time Validation
  loginEmail.addEventListener('blur', () => validateEmail());
  loginPassword.addEventListener('blur', () => validatePassword());
  
  loginEmail.addEventListener('input', () => { if (loginEmail.classList.contains('invalid')) validateEmail(); });
  loginPassword.addEventListener('input', () => { if (loginPassword.classList.contains('invalid')) validatePassword(); });

  // Submit
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    toast.classList.add('hidden');

    const isEmailValid = validateEmail();
    const isPasswordValid = validatePassword();

    if (!isEmailValid || !isPasswordValid) {
      if (!isEmailValid) loginEmail.focus();
      else if (!isPasswordValid) loginPassword.focus();
      return;
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: loginEmail.value.trim(),
      password: loginPassword.value,
    });

    if (error) {
      toast.textContent = 'Invalid email or password.';
      toast.classList.remove('hidden');
      loginEmail.classList.add('invalid');
      loginPassword.classList.add('invalid');
    } else {
      window.location.href = '../html/home.html';
    }
  });
});