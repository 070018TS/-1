// API 工具库
const BASE = '/api/v1';

function getToken() {
  return localStorage.getItem('token');
}

function setToken(t) {
  localStorage.setItem('token', t);
}

function getUser() {
  const u = localStorage.getItem('user');
  return u ? JSON.parse(u) : null;
}

function setUser(u) {
  localStorage.setItem('user', JSON.stringify(u));
}

function clearAuth() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}

function showToast(msg) {
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2500);
}

async function api(path, options = {}) {
  const url = BASE + path;
  const headers = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) headers['Authorization'] = 'Bearer ' + token;

  const res = await fetch(url, {
    ...options,
    headers: { ...headers, ...options.headers },
    body: options.body ? (typeof options.body === 'string' ? options.body : JSON.stringify(options.body)) : undefined,
  });

  if (res.headers.get('content-type')?.includes('application/vnd.openxmlformats')) {
    // Excel 文件下载
    const blob = await res.blob();
    const disposition = res.headers.get('content-disposition') || '';
    const match = disposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
    const filename = match ? match[1].replace(/['"]/g, '') : 'export.xlsx';
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = decodeURIComponent(filename);
    a.click();
    URL.revokeObjectURL(a.href);
    return { code: 200 };
  }

  const data = await res.json();
  return data;
}

// 如果未登录且不在登录页，跳转登录
function checkAuth() {
  const token = getToken();
  const isLoginPage = window.location.pathname.endsWith('/index.html') || window.location.pathname === '/' || window.location.pathname.endsWith('/');
  if (!token && !isLoginPage) {
    window.location.href = '/index.html';
    return false;
  }
  if (token && isLoginPage) {
    const user = getUser();
    if (user && user.role) {
      window.location.href = user.role === 'admin' ? '/admin.html' : '/employee/home.html';
    }
    return false;
  }
  return true;
}
