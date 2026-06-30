import client from './client';

export const authApi = {
  login:          (data) => client.post('/auth/login', data),
  register:       (data) => client.post('/auth/register', data),
  getMe:          ()     => client.get('/auth/me'),
  updateProfile:  (data) => client.put('/auth/profile', data),
  changePassword: (data) => client.put('/auth/change-password', data),
};
