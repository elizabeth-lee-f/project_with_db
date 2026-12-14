require('./setup');
const request = require('supertest');
const app = require('../src/app');
const { Category, Product } = require('../src/models');

describe('API Products', () => {
  test('1. GET ?active=false возвращает только неактивные', async () => {
    const cat = await Category.create({ name: 'Cat', slug: 'cat' });
    await Product.create({ name: 'ActiveProduct', sku: 'SKU1', price: 1, stock: 1, categoryId: cat.id, active: true });
    await Product.create({ name: 'InactiveProduct', sku: 'SKU2', price: 1, stock: 1, categoryId: cat.id, active: false });
    const res = await request(app).get('/api/products?active=false');
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(1);
    expect(res.body.data[0].name).toBe('InactiveProduct');
  });

  test('2. GET ?category=slug возвращает товары категории', async () => {
    const c1 = await Category.create({ name: 'CatOne', slug: 'cat-one' });
    await Product.create({ name: 'ProductOne', sku: 'SKU3', price: 1, stock: 1, categoryId: c1.id });
    const res = await request(app).get('/api/products?category=cat-one');
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(1);
  });

  test('3. GET /:id возвращает с вложенной категорией', async () => {
    const cat = await Category.create({ name: 'SomeCat', slug: 'some-cat' });
    const product = await Product.create({ name: 'ProductTwo', sku: 'SKU4', price: 1, stock: 1, categoryId: cat.id });
    const res = await request(app).get(`/api/products/${product.id}`);
    expect(res.status).toBe(200);
    expect(res.body.data.category.name).toBe('SomeCat');
  });

  test('4. GET /:id 404', async () => {
    const res = await request(app).get('/api/products/9999');
    expect(res.status).toBe(404);
  });

  test('5. POST 409 на дубликат SKU', async () => {
    const cat = await Category.create({ name: 'CatName', slug: 'cat-name' });
    await Product.create({ name: 'ProductA', sku: 'SKU-DUP', price: 1, stock: 1, categoryId: cat.id });
    const res = await request(app).post('/api/products').send({ name: 'ProductB', sku: 'SKU-DUP', price: 1, stock: 1, categoryId: cat.id });
    expect(res.status).toBe(409);
  });
});