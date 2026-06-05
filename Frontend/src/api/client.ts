import axios from 'axios';
import { clearStoredAuthUser, getStoredAuthUser } from '../lib/authStorage';

const client = axios.create({
  baseURL: 'http://localhost:5555',
  headers: { 'Content-Type': 'application/json' },
});

client.interceptors.request.use((config) => {
  const user = getStoredAuthUser();
  if (user?.token) config.headers.Authorization = `Bearer ${user.token}`;
  return config;
});

client.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      clearStoredAuthUser();
      if (window.location.pathname !== '/login') window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default client;
