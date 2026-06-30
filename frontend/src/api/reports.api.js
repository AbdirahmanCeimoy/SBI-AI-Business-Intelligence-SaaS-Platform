import client from './client';

export const reportsApi = {
  getFinancial: (params) => client.get('/reports/financial', { params }),
  getSales:     (params) => client.get('/reports/sales', { params }),
  getInventory: (params) => client.get('/reports/inventory', { params }),
  export:       (type, params) => client.get(`/reports/export/${type}`, { params, responseType: 'blob' }),
};
