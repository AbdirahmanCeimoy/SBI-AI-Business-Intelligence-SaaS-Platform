import client from './client';

export const aiApi = {
  query:      (data)   => client.post('/ai/query', data),
  getHistory: (params) => client.get('/ai/history', { params }),
};
