const request = require('supertest');
const app     = require('../server');

const REGISTER = '/api/auth/register';
const PRODUCTS = '/api/products';

const owner = { name: 'Owner', email: 'owner@sbi.io', password: 'Password1', companyName: 'SBI Co' };

const validProduct = {
  name: 'Rice 1kg', sku: 'RICE001', price: 5.0, costPrice: 3.0,
  stock: { quantity: 100, lowStockAt: 10 }, unit: 'bag',
};

let token;
let user;

beforeEach(async () => {
  const res = await request(app).post(REGISTER).send(owner);
  token = res.body.token;
  user  = res.body;
});

const authReq = (method, url) =>
  request(app)[method](url).set('Authorization', `Bearer ${token}`);

describe('Products — CRUD', () => {
  it('creates a product successfully', async () => {
    const res = await authReq('post', PRODUCTS).send(validProduct);
    expect(res.status).toBe(201);
    expect(res.body.data.name).toBe('Rice 1kg');
    expect(res.body.data.sku).toBe('RICE001');
  });

  it('rejects product creation with invalid price', async () => {
    const res = await authReq('post', PRODUCTS).send({ ...validProduct, price: -5 });
    expect(res.status).toBe(422);
  });

  it('rejects product with missing SKU', async () => {
    const { sku, ...noSku } = validProduct;
    const res = await authReq('post', PRODUCTS).send(noSku);
    expect(res.status).toBe(422);
  });

  it('lists products for the company', async () => {
    await authReq('post', PRODUCTS).send(validProduct);
    const res = await authReq('get', PRODUCTS);
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThan(0);
    expect(res.body.pagination).toBeDefined();
  });

  it('fetches a product by ID', async () => {
    const create = await authReq('post', PRODUCTS).send(validProduct);
    const id = create.body.data._id;
    const res = await authReq('get', `${PRODUCTS}/${id}`);
    expect(res.status).toBe(200);
    expect(res.body.data._id).toBe(id);
  });

  it('updates a product', async () => {
    const create = await authReq('post', PRODUCTS).send(validProduct);
    const id = create.body.data._id;
    const res = await authReq('put', `${PRODUCTS}/${id}`).send({ price: 9.99 });
    expect(res.status).toBe(200);
    expect(res.body.data.price).toBe(9.99);
  });

  it('restocks a product', async () => {
    const create = await authReq('post', PRODUCTS).send(validProduct);
    const id = create.body.data._id;
    const res = await authReq('put', `${PRODUCTS}/${id}/restock`).send({ quantity: 50 });
    expect(res.status).toBe(200);
    expect(res.body.data.stock.quantity).toBe(150);
  });

  it('returns 404 for unknown product', async () => {
    const res = await authReq('get', `${PRODUCTS}/64a000000000000000000000`);
    expect(res.status).toBe(404);
  });

  it('blocks unauthenticated access', async () => {
    const res = await request(app).get(PRODUCTS);
    expect(res.status).toBe(401);
  });
});
