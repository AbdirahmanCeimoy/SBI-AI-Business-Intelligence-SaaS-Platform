import client from './client';

export const productsApi = {
  getAll:   (params) => client.get('/products', { params }),
  getById:  (id)     => client.get(`/products/${id}`),
  create:   (data)   => client.post('/products', data),
  update:   (id, data) => client.put(`/products/${id}`, data),
  remove:   (id)     => client.delete(`/products/${id}`),
  restock:  (id, data) => client.put(`/products/${id}/restock`, data),
};
