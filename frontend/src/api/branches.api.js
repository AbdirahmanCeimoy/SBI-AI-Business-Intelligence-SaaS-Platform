import client from './client';

export const branchesApi = {
  getAll:  ()         => client.get('/branches'),
  create:  (data)     => client.post('/branches', data),
  update:  (id, data) => client.put(`/branches/${id}`, data),
  remove:  (id)        => client.delete(`/branches/${id}`),
};
