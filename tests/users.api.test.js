require('./setup');
const request = require('supertest');
const app = require('../src/app');
const { User } = require('../src/models');

describe('API Users', () => {
  test('1. POST по умолчанию ставит customer', async () => {
    const res = await request(app).post('/api/users').send({ name: 'Alice', email: 'a@test.com' });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.role).toBe('customer');
  });

  test('2. POST сохраняет роль admin', async () => {
    const res = await request(app).post('/api/users').send({ name: 'Bob', email: 'b@test.com', role: 'admin' });
    expect(res.status).toBe(201);
    expect(res.body.data.role).toBe('admin');
  });

  test('3. GET /:id возвращает с заказами и позициями', async () => {
    const user = await User.create({ name: 'Charlie', email: 'c@test.com' });
    const res = await request(app).get(`/api/users/${user.id}`);
    expect(res.status).toBe(200);
    expect(res.body.data.orders).toBeDefined();
  });

  test('4. GET /:id 404 для несуществующего', async () => {
    const res = await request(app).get('/api/users/9999');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  test('5. DELETE /:id 204 и удаление', async () => {
    const user = await User.create({ name: 'Dave', email: 'd@test.com' });
    const res = await request(app).delete(`/api/users/${user.id}`);
    expect(res.status).toBe(204);
    expect(await User.findByPk(user.id)).toBeNull();
  });
});