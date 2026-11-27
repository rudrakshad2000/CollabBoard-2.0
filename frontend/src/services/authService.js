import API from './api';

export const register = async (userData) => {
  const response = await API.post('/auth/register', userData);
  if (response.data.success && response.data.data) {
    const data = response.data.data;
    if (data.token) {
      localStorage.setItem('token', data.token);
      localStorage.setItem('collabboard_token', data.token);
    }
    localStorage.setItem('collabboard_user', JSON.stringify(data));
  }
  return response.data;
};

export const login = async (userData) => {
  const response = await API.post('/auth/login', userData);
  if (response.data.success && response.data.data) {
    const data = response.data.data;
    if (data.token) {
      localStorage.setItem('token', data.token);
      localStorage.setItem('collabboard_token', data.token);
    }
    localStorage.setItem('collabboard_user', JSON.stringify(data));
  }
  return response.data;
};

export const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('collabboard_token');
  localStorage.removeItem('collabboard_user');
};

export const getCurrentUser = async () => {
  const response = await API.get('/auth/me');
  return response.data;
};

export const updateProfile = async (profileData) => {
  const response = await API.put('/users/profile', profileData);
  if (response.data.success) {
    const existing = JSON.parse(localStorage.getItem('collabboard_user') || '{}');
    const updated = { ...existing, ...response.data.data };
    if (updated.token) {
      localStorage.setItem('token', updated.token);
      localStorage.setItem('collabboard_token', updated.token);
    }
    localStorage.setItem('collabboard_user', JSON.stringify(updated));
  }
  return response.data;
};
