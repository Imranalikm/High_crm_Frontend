/**
 * authApiService.js
 *
 * Real API integration for registration + OTP verification.
 * Base: https://account.smatams.com/api
 *
 * Endpoints:
 *  POST /auth/register     — Create account (status: pending), sends OTP to email
 *  POST /auth/otp/send     — Resend a 6-digit OTP to the user's email
 *  POST /auth/otp/verify   — Verify OTP, activates account, returns tokens + user
 */

const BASE_URL = (() => {
  let url = import.meta.env.VITE_API_URL || 'https://account.smatams.com/api';
  if (url.endsWith('/')) {
    url = url.slice(0, -1);
  }
  return url;
})();

/** Generic JSON fetch helper */
async function apiFetch(path, payload) {
  const response = await fetch(`${BASE_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok) {
    // Prefer the server's message; fall back to status text
    const message =
      data?.message ||
      (Array.isArray(data?.errors) ? data.errors[0]?.message : null) ||
      `Request failed (${response.status})`;
    const err = new Error(message);
    err.status = response.status;
    err.data = data;
    throw err;
  }

  return data;
}

/**
 * Register a new user.
 *
 * @param {{ name: string, email: string, password: string, country: string, phone: string }} payload
 * @returns {{ accessToken: string, refreshToken: string, user: object }}
 */
export async function registerUser(payload) {
  const data = await apiFetch('/auth/register', {
    name: payload.name,
    email: payload.email,
    password: payload.password,
    country: payload.country,
    phone: payload.phone,
    referralCode: payload.referralCode,
    referralCapturedAt: payload.referralCapturedAt,
  });
  return data?.data ?? data;
}

/**
 * Send / re-send OTP to the given email.
 *
 * @param {string} email
 * @returns {{ success: boolean, message: string }}
 */
export async function sendOtp(email) {
  return apiFetch('/auth/otp/send', { email });
}

/**
 * Verify a 6-digit OTP code.
 * On success, account becomes active and tokens are returned.
 *
 * @param {string} email
 * @param {string} otp
 * @returns {{ accessToken: string, refreshToken: string, user: object }}
 */
export async function verifyOtp(email, otp) {
  const data = await apiFetch('/auth/otp/verify', { email, otp });
  return data?.data ?? data;
}

/**
 * Log in a user with email + password.
 *
 * @param {string} email
 * @param {string} password
 * @returns {{ accessToken: string, refreshToken: string, user: object }}
 */
export async function loginUser(email, password) {
  const data = await apiFetch('/auth/login', { email, password });
  return data?.data ?? data;
}

/**
 * Forgot Password
 * @param {string} email
 */
export async function forgotPassword(email) {
  return apiFetch('/auth/forgot-password', { email });
}

/**
 * Reset Password
 * @param {string} email
 * @param {string} otp
 * @param {string} newPassword
 */
export async function resetPassword(email, otp, newPassword) {
  return apiFetch('/auth/reset-password', { email, otp, newPassword });
}

/**
 * Instantly create an MT5 demo account (public, no CRM user).
 *
 * @param {{ name: string, email: string, phone: string, country: string }} payload
 * @returns {{ login: string, server: string, groupName: string, leverage: string, balance: number, mPassword: string, iPassword: string }}
 */
export async function createDemoAccount(payload) {
  const data = await apiFetch('/mt5-accounts/demo', {
    name: payload.name,
    email: payload.email,
    phone: payload.phone,
    country: payload.country,
  });
  return data?.data ?? data;
}

/**
 * Whether public demo account registration is enabled by admin.
 * Defaults to enabled if the status can't be fetched (the create endpoint still enforces it).
 *
 * @returns {Promise<boolean>}
 */
export async function fetchDemoStatus() {
  try {
    const response = await fetch(`${BASE_URL}/mt5-accounts/demo/status`, {
      headers: { Accept: 'application/json' },
    });
    const data = await response.json();
    return data?.data?.enabled !== false;
  } catch {
    return true;
  }
}

/**
 * Rotate tokens using a refresh token.
 *
 * @param {string} refreshToken
 * @returns {{ accessToken: string, refreshToken: string }}
 */
export async function refreshTokens(refreshToken) {
  const data = await apiFetch('/auth/refresh', { refreshToken });
  return data?.data ?? data;
}

/**
 * Fetch currently authenticated user info (including permissions).
 *
 * @param {string} accessToken
 * @returns {{ user: object }}
 */
export async function fetchMe(accessToken) {
  const response = await fetch(`${BASE_URL}/auth/me`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    const message = data?.message || `Failed to fetch profile (${response.status})`;
    const err = new Error(message);
    err.status = response.status;
    err.data = data;
    throw err;
  }

  return data?.data ?? data;
}

