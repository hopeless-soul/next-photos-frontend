import axios from 'axios';

const baseURL = process.env.NEXT_PUBLIC_API_URL;

// Only send the ngrok header when talking to an ngrok tunnel; otherwise the
// backend's CORS preflight rejects the unknown header.
const isNgrok = !!baseURL && /ngrok/i.test(baseURL);

export const api = axios.create({
  baseURL,
  headers: isNgrok ? { 'ngrok-skip-browser-warning': 'true' } : {},
});

api.interceptors.request.use((config) => {
  // read directly from localStorage instead of zustand hook
  const auth = localStorage.getItem('auth');
  if (auth) {
    const { state } = JSON.parse(auth);
    if (state?.token) {
      config.headers.Authorization = `Bearer ${state.token}`;
    }
  }
  return config;
});

// 401s are passed through to callers untouched: no page reload or redirect.
api.interceptors.response.use(
  (res) => res,
  (error) => Promise.reject(error),
);
