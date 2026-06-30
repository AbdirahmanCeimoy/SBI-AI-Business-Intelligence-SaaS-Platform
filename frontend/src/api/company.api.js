import client from './client';

export const companyApi = {
  getMine: ()     => client.get('/companies/me'),
  update:  (data) => client.put('/companies/me', data),
};
