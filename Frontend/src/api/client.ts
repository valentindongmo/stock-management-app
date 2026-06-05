import axios from 'axios';

const client = axios.create({
  baseURL: 'http://localhost:5555',
  headers: { 'Content-Type': 'application/json' },
});

client.interceptors.request.use((config) => {
  const user = localStorage.getItem('xav_user');
  if (user) {
    const { token } = JSON.parse(user);
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

client.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('xav_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default client;
