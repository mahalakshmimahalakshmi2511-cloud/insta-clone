import axios from 'axios';
import { store } from '../redux/store';
import { setAuthUser } from '../redux/authSlice';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8001/api/v1';
const REFRESH_TOKEN_URL = `${API_URL}/user/refresh-token`;

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers = {
        ...config.headers,
        Authorization: `Bearer ${token}`,
      };
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status === 401 &&
      error.response?.data?.errorType === 'TOKEN_EXPIRED' &&
      !originalRequest?._retry
    ) {
      originalRequest._retry = true;

      try {
        const refreshResponse = await axios.post(
          REFRESH_TOKEN_URL,
          {},
          { withCredentials: true }
        );

        if (refreshResponse.data.success) {
          const newAccessToken = refreshResponse.data.accessToken;
          localStorage.setItem('accessToken', newAccessToken);
          originalRequest.headers = {
            ...originalRequest.headers,
            Authorization: `Bearer ${newAccessToken}`,
          };
          return api(originalRequest);
        }
      } catch (refreshError) {
        console.error('Token refresh failed:', refreshError);
        localStorage.removeItem('accessToken');
        store.dispatch(setAuthUser(null));
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
