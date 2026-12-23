const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');
const TOKEN_KEY = 'hagos_portfolio_token';
const PORTFOLIO_SYNC_KEY = 'hagos_portfolio_updated_at';
const PORTFOLIO_SYNC_CHANNEL = 'hagos_portfolio_updates';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export function getCvDownloadUrl() {
  return `${API_BASE}/about/cv/download`;
}

export function notifyPortfolioUpdated() {
  const timestamp = String(Date.now());
  try {
    localStorage.setItem(PORTFOLIO_SYNC_KEY, timestamp);
  } catch {
    // Ignore storage errors in restricted browsing modes
  }
  if (typeof BroadcastChannel !== 'undefined') {
    const channel = new BroadcastChannel(PORTFOLIO_SYNC_CHANNEL);
    channel.postMessage({ type: 'updated', timestamp });
    channel.close();
  }
}

export function subscribePortfolioUpdates(onUpdate) {
  let lastHandledAt = 0;
  try {
    lastHandledAt = Number(localStorage.getItem(PORTFOLIO_SYNC_KEY) || 0);
  } catch {
    lastHandledAt = 0;
  }

  let channel = null;
  if (typeof BroadcastChannel !== 'undefined') {
    channel = new BroadcastChannel(PORTFOLIO_SYNC_CHANNEL);
    channel.onmessage = () => {
      lastHandledAt = Date.now();
      onUpdate();
    };
  }

  const handleStorage = (event) => {
    if (event.key === PORTFOLIO_SYNC_KEY) {
      lastHandledAt = Number(event.newValue || Date.now());
      onUpdate();
    }
  };

  const handleVisibility = () => {
    if (document.visibilityState !== 'visible') return;
    try {
      const updatedAt = Number(localStorage.getItem(PORTFOLIO_SYNC_KEY) || 0);
      if (updatedAt > lastHandledAt) {
        lastHandledAt = updatedAt;
        onUpdate();
      }
    } catch {
      // Ignore storage errors
    }
  };

  window.addEventListener('storage', handleStorage);
  document.addEventListener('visibilitychange', handleVisibility);

  return () => {
    if (channel) channel.close();
    window.removeEventListener('storage', handleStorage);
    document.removeEventListener('visibilitychange', handleVisibility);
  };
}

export function resolveAssetUrl(url) {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  if (url.startsWith('/uploads/')) {
    const apiOrigin = API_BASE.startsWith('http') ? new URL(API_BASE).origin : '';
    return `${apiOrigin}${url}`;
  }
  return url;
}

async function request(path, { method = 'GET', body, auth = false, isForm = false } = {}) {
  const headers = {};
  if (!isForm && body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (auth) {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(payload.message || `Request failed (${response.status})`);
    error.status = response.status;
    error.errors = payload.errors || null;
    throw error;
  }

  return payload;
}

export const api = {
  // Public portfolio data
  getAbout: (includeInactive = false) =>
    request(`/about${includeInactive ? '?includeInactive=true' : ''}`),
  getSettings: () => request('/settings'),
  getSkills: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/skills${qs ? `?${qs}` : ''}`);
  },
  getProjects: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/projects${qs ? `?${qs}` : ''}`);
  },
  getExperience: () => request('/experience'),
  getEducation: () => request('/education'),
  submitContact: (data) => request('/contact', { method: 'POST', body: data }),

  // Auth
  login: (credentials) => request('/auth/login', { method: 'POST', body: credentials }),
  me: () => request('/auth/me', { auth: true }),

  // Admin stats & settings
  getStats: () => request('/settings/stats', { auth: true }),
  updateSettings: (data) => request('/settings', { method: 'PUT', body: data, auth: true }),

  // Admin About & Focus Areas
  updateAbout: (data) => request('/about', { method: 'PUT', body: data, auth: true }),
  uploadCv: (file) => {
    const fd = new FormData();
    fd.append('cv', file);
    return request('/about/cv', { method: 'POST', body: fd, auth: true, isForm: true });
  },
  uploadAvatar: (file) => {
    const fd = new FormData();
    fd.append('image', file);
    return request('/about/avatar', { method: 'POST', body: fd, auth: true, isForm: true });
  },
  createFocusArea: (data) =>
    request('/about/focus-areas', { method: 'POST', body: data, auth: true }),
  updateFocusArea: (id, data) =>
    request(`/about/focus-areas/${id}`, { method: 'PUT', body: data, auth: true }),
  deleteFocusArea: (id) =>
    request(`/about/focus-areas/${id}`, { method: 'DELETE', auth: true }),

  // Admin Projects
  createProject: (data) => request('/projects', { method: 'POST', body: data, auth: true }),
  updateProject: (id, data) => request(`/projects/${id}`, { method: 'PUT', body: data, auth: true }),
  deleteProject: (id) => request(`/projects/${id}`, { method: 'DELETE', auth: true }),
  uploadProjectImage: (file) => {
    const fd = new FormData();
    fd.append('image', file);
    return request('/projects/upload', { method: 'POST', body: fd, auth: true, isForm: true });
  },

  // Admin Skills
  createSkill: (data) => request('/skills', { method: 'POST', body: data, auth: true }),
  updateSkill: (id, data) => request(`/skills/${id}`, { method: 'PUT', body: data, auth: true }),
  deleteSkill: (id) => request(`/skills/${id}`, { method: 'DELETE', auth: true }),

  // Admin Experience
  createExperience: (data) => request('/experience', { method: 'POST', body: data, auth: true }),
  updateExperience: (id, data) =>
    request(`/experience/${id}`, { method: 'PUT', body: data, auth: true }),
  deleteExperience: (id) => request(`/experience/${id}`, { method: 'DELETE', auth: true }),

  // Admin Education
  createEducation: (data) => request('/education', { method: 'POST', body: data, auth: true }),
  updateEducation: (id, data) =>
    request(`/education/${id}`, { method: 'PUT', body: data, auth: true }),
  deleteEducation: (id) => request(`/education/${id}`, { method: 'DELETE', auth: true }),

  // Admin Messages
  getMessages: (status = 'all') => request(`/contact?status=${status}`, { auth: true }),
  updateMessageStatus: (id, status) =>
    request(`/contact/${id}/status`, { method: 'PATCH', body: { status }, auth: true }),
  deleteMessage: (id) => request(`/contact/${id}`, { method: 'DELETE', auth: true }),
};
