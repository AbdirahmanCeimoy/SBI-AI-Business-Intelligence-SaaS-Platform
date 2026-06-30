import client from './client';

export const salesApi = {
  getAll:     (params) => client.get('/sales', { params }),
  getById:    (id)     => client.get(`/sales/${id}`),
  create:     (data)   => client.post('/sales', data),
  getSummary: (params) => client.get('/sales/stats/summary', { params }),
};
