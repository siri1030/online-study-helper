const BASE = 'https://online-study-helper.onrender.com/api';

function getToken() {
  return localStorage.getItem('token');
}

function headers(includeAuth = true) {
  const h = { 'Content-Type': 'application/json' };
  if (includeAuth) {
    const token = getToken();
    if (token) h['Authorization'] = `Bearer ${token}`;
  }
  return h;
}

async function handleRes(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || res.statusText || 'Request failed');
  return data;
}

// Auth
export async function login(email, password) {
  const res = await fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: headers(false),
    body: JSON.stringify({ email, password }),
  });
  return handleRes(res);
}

export async function register(email, password, name = '') {
  const res = await fetch(`${BASE}/auth/register`, {
    method: 'POST',
    headers: headers(false),
    body: JSON.stringify({ email, password, name }),
  });
  return handleRes(res);
}

export async function getMe() {
  const res = await fetch(`${BASE}/auth/me`, { headers: headers() });
  return handleRes(res);
}

// Summaries
export async function generateSummary(text) {
  const res = await fetch(`${BASE}/summaries/generate`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({ text }),
  });
  return handleRes(res);
}

export async function saveSummary({ title, originalText, summary, keyPoints }) {
  const res = await fetch(`${BASE}/summaries`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({ title, originalText, summary, keyPoints }),
  });
  return handleRes(res);
}

export async function getSummaries() {
  const res = await fetch(`${BASE}/summaries`, { headers: headers() });
  return handleRes(res);
}

export async function getSummary(id) {
  const res = await fetch(`${BASE}/summaries/${id}`, { headers: headers() });
  return handleRes(res);
}

export async function deleteSummary(id) {
  const res = await fetch(`${BASE}/summaries/${id}`, {
    method: 'DELETE',
    headers: headers(),
  });
  return handleRes(res);
}
