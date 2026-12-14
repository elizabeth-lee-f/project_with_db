require('./setup');
const request = require('supertest');
const app = require('../src/app');
const { Category, Product } = require('../src/models');

describe('API Categories', () => {
  test('1. POST создает и возвращает 201', async () => {
    const res = await request(app).post('/api/categories').send({ name: 'Books', slug: 'books' });
    expect(res.status).toBe(201);
    expect(res.body.data.slug).toBe('books');
  });

  test('2. POST 409 на дубликат slug', async () => {
    await Category.create({ name: 'Books', slug: 'books' });
    const res = await request(app).post('/api/categories').send({ name: 'Other', slug: 'books' });
    expect(res.status).toBe(409);
  });

  test('3. DELETE /:id 404 для несуществующего', async () => {
    const res = await request(app).delete('/api/categories/9999');
    expect(res.status).toBe(404);
  });

  test('4. DELETE /:id 409 если есть товары', async () => {
    const cat = await Category.create({ name: 'Cat', slug: 'cat' });
    await Product.create({ name: 'Product', sku: 'SKU1', price: 10, stock: 10, categoryId: cat.id });
    const res = await request(app).delete(`/api/categories/${cat.id}`);
    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
  });
});