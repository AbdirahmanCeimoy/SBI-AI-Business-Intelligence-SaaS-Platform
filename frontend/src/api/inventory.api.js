import client from './client';

export const inventoryApi = {
  getLogs:     (params) => client.get('/inventory', { params }),
  getAlerts:   ()       => client.get('/inventory/alerts'),
};
