const request = require('supertest');
const app     = require('../server');

const REGISTER  = '/api/auth/register';
const CUSTOMERS = '/api/customers';

const owner    = { name: 'Owner', email: 'owner2@sbi.io', password: 'Password1', companyName: 'Test Co' };
const validCust = { name: 'Ahmed Ali', phone: '0612345678', address: 'Mogadishu' };

let token;

beforeEach(async () => {
  const res = await request(app).post(REGISTER).send(owner);
  token = res.body.token;
});

const auth = (method, url) =>
  request(app)[method](url).set('Authorization', `Bearer ${token}`);

describe('Customers — CRUD', () => {
  it('creates a customer', async () => {
    const res = await auth('post', CUSTOMERS).send(validCust);
    expect(res.status).toBe(201);
    expect(res.body.data.name).toBe('Ahmed Ali');
  });

  it('rejects empty name', async () => {
    const res = await auth('post', CUSTOMERS).send({ ...validCust, name: '' });
    expect(res.status).toBe(422);
  });

  it('lists customers', async () => {
    await auth('post', CUSTOMERS).send(validCust);
    const res = await auth('get', CUSTOMERS);
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(1);
  });

  it('searches customers by name', async () => {
    await auth('post', CUSTOMERS).send(validCust);
    await auth('post', CUSTOMERS).send({ name: 'Hassan Omar', phone: '0611111111' });
    const res = await auth('get', `${CUSTOMERS}?search=Ahmed`);
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(1);
    expect(res.body.data[0].name).toBe('Ahmed Ali');
  });

  it('updates a customer', async () => {
    const create = await auth('post', CUSTOMERS).send(validCust);
    const id = create.body.data._id;
    const res = await auth('put', `${CUSTOMERS}/${id}`).send({ phone: '0699999999' });
    expect(res.status).toBe(200);
    expect(res.body.data.phone).toBe('0699999999');
  });

  it('deletes a customer', async () => {
    const create = await auth('post', CUSTOMERS).send(validCust);
    const id = create.body.data._id;
    const del = await auth('delete', `${CUSTOMERS}/${id}`);
    expect(del.status).toBe(200);
    const get = await auth('get', `${CUSTOMERS}/${id}`);
    expect(get.status).toBe(404);
  });
});
