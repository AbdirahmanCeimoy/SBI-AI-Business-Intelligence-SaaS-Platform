import client from './client';

export const notificationsApi = {
  getAll:     ()   => client.get('/notifications'),
  markAllRead: ()  => client.put('/notifications/read-all'),
  markOneRead: (id) => client.put(`/notifications/${id}/read`),
};
