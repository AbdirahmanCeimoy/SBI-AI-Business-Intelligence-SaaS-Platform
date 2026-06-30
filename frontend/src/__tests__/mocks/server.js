import { setupServer } from 'msw/node';
import { http, HttpResponse } from 'msw';

export const handlers = [
  http.post('/api/auth/login', () =>
    HttpResponse.json({
      token: 'test-token-abc',
      user:  { _id: '1', name: 'Ahmed Hassan', email: 'ahmed@sbi.so', role: 'company_owner' },
    })
  ),

  http.get('/api/auth/me', () =>
    HttpResponse.json({
      user: { _id: '1', name: 'Ahmed Hassan', role: 'company_owner' },
    })
  ),

  http.get('/api/products', () =>
    HttpResponse.json({
      data: [
        { _id: 'p1', name: 'Somali Tea 500g', sku: 'TEA-001', price: 4.5, cost: 2.1, stock: 8, category: 'Beverages' },
        { _id: 'p2', name: 'Rice 25kg',       sku: 'RIC-001', price: 28,  cost: 18,  stock: 45, category: 'Grains' },
      ],
      total: 2,
    })
  ),

  http.get('/api/customers', () =>
    HttpResponse.json({
      data: [
        { _id: 'c1', name: 'Faadumo Ali', phone: '+252612345678', email: 'faadumo@gmail.com', totalSpent: 1200, createdAt: new Date().toISOString() },
      ],
      total: 1,
    })
  ),

  http.get('/api/sales', () =>
    HttpResponse.json({ data: [], total: 0 })
  ),

  http.get('/api/users', () =>
    HttpResponse.json({ data: [], total: 0 })
  ),
];

export const server = setupServer(...handlers);
