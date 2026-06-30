const request = require('supertest');
const app     = require('../server');

const REGISTER_URL = '/api/auth/register';
const LOGIN_URL    = '/api/auth/login';
const ME_URL       = '/api/auth/me';

const validUser = {
  name: 'Abdirahman Test',
  email: 'test@sbi.io',
  password: 'Password1',
  companyName: 'SBI Test Co',
};

describe('Auth — Register', () => {
  it('registers a new company owner and returns a token', async () => {
    const res = await request(app).post(REGISTER_URL).send(validUser);
    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('token');
    expect(res.body.role).toBe('company_owner');
    expect(res.body).not.toHaveProperty('password');
  });

  it('rejects duplicate email', async () => {
    await request(app).post(REGISTER_URL).send(validUser);
    const res = await request(app).post(REGISTER_URL).send(validUser);
    expect(res.status).toBe(400);
  });

  it('rejects missing name (422 validation)', async () => {
    const res = await request(app).post(REGISTER_URL).send({ ...validUser, name: '' });
    expect(res.status).toBe(422);
    expect(res.body.errors[0].field).toBe('name');
  });

  it('rejects weak password (no number)', async () => {
    const res = await request(app).post(REGISTER_URL).send({ ...validUser, password: 'weakpassword' });
    expect(res.status).toBe(422);
  });

  it('rejects invalid email format', async () => {
    const res = await request(app).post(REGISTER_URL).send({ ...validUser, email: 'not-an-email' });
    expect(res.status).toBe(422);
  });
});

describe('Auth — Login', () => {
  beforeEach(async () => {
    await request(app).post(REGISTER_URL).send(validUser);
  });

  it('logs in with correct credentials', async () => {
    const res = await request(app).post(LOGIN_URL).send({ email: validUser.email, password: validUser.password });
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('token');
  });

  it('rejects wrong password', async () => {
    const res = await request(app).post(LOGIN_URL).send({ email: validUser.email, password: 'WrongPass1' });
    expect(res.status).toBe(401);
  });

  it('rejects non-existent email', async () => {
    const res = await request(app).post(LOGIN_URL).send({ email: 'nobody@sbi.io', password: 'Password1' });
    expect(res.status).toBe(401);
  });
});

describe('Auth — /me (protected route)', () => {
  let token;

  beforeEach(async () => {
    const res = await request(app).post(REGISTER_URL).send(validUser);
    token = res.body.token;
  });

  it('returns user profile with valid token', async () => {
    const res = await request(app).get(ME_URL).set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.email).toBe(validUser.email);
  });

  it('returns 401 without token', async () => {
    const res = await request(app).get(ME_URL);
    expect(res.status).toBe(401);
  });

  it('returns 401 with malformed token', async () => {
    const res = await request(app).get(ME_URL).set('Authorization', 'Bearer invalid.token.here');
    expect(res.status).toBe(401);
  });
});
