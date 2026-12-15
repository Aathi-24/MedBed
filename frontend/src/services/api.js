import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' }
});

// Attach token if present
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('medbed_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 and HTML SPA fallback responses (e.g. Firebase Hosting rewrite)
api.interceptors.response.use(
  (res) => {
    const contentType = res.headers?.['content-type'] || '';
    if (
      typeof res.data === 'string' &&
      (contentType.includes('text/html') || res.data.trimStart().startsWith('<'))
    ) {
      return Promise.reject(new Error('API unavailable: received HTML fallback'));
    }
    return res;
  },
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('medbed_token');
      localStorage.removeItem('medbed_user');
    }
    return Promise.reject(err);
  }
);

export default api;
