require('./setup');
const request = require('supertest');
const app = require('../src/app');
const { User, Category, Product, Order, OrderItem } = require('../src/models');

describe('API Orders', () => {
  test('1. POST создает заказ и уменьшает stock', async () => {
    const user = await User.create({ name: 'TestUser', email: 'u@test.com' });
    const cat = await Category.create({ name: 'TestCat', slug: 'test-cat' });
    const product = await Product.create({ name: 'TestProduct', sku: 'SKU-1', price: 100, stock: 10, categoryId: cat.id });
    
    const res = await request(app).post('/api/orders').send({ userId: user.id, items: [{ productId: product.id, quantity: 3 }] });
    expect(res.status).toBe(201);
    expect(res.body.data.status).toBe('pending');
    
    await product.reload();
    expect(product.stock).toBe(7);
  });

  test('2. POST с несуществующим userId 400', async () => {
    const res = await request(app).post('/api/orders').send({ userId: 9999, items: [] });
    expect(res.status).toBe(400);
    expect(await Order.count()).toBe(0);
    expect(await OrderItem.count()).toBe(0);
  });

  test('3. POST с несуществующим productId 400', async () => {
    const user = await User.create({ name: 'UserTwo', email: 'u2@test.com' });
    const res = await request(app).post('/api/orders').send({ userId: user.id, items: [{ productId: 9999, quantity: 1 }] });
    expect(res.status).toBe(400);
    expect(await Order.count()).toBe(0);
  });

  test('4. GET /:id возвращает заказ с user, items, product', async () => {
    const user = await User.create({ name: 'UserThree', email: 'u3@test.com' });
    const cat = await Category.create({ name: 'CatThree', slug: 'cat-three' });
    const product = await Product.create({ name: 'ProductThree', sku: 'SKU-3', price: 10, stock: 10, categoryId: cat.id });
    const order = await Order.create({ userId: user.id });
    // ИСПРАВЛЕНО ТУТ (unitPrice вместо price)
    await OrderItem.create({ orderId: order.id, productId: product.id, quantity: 1, unitPrice: 10 });

    const res = await request(app).get(`/api/orders/${order.id}`);
    expect(res.status).toBe(200);
    expect(res.body.data.user.email).toBe('u3@test.com');
    expect(res.body.data.items[0].product.name).toBe('ProductThree');
  });

  test('5. DELETE /:id 204 удаляет позиции, но не товары', async () => {
    const user = await User.create({ name: 'UserFour', email: 'u4@test.com' });
    const cat = await Category.create({ name: 'CatFour', slug: 'cat-four' });
    const product = await Product.create({ name: 'ProductFour', sku: 'SKU-4', price: 10, stock: 10, categoryId: cat.id });
    const order = await Order.create({ userId: user.id });

    await OrderItem.create({ orderId: order.id, productId: product.id, quantity: 1, unitPrice: 10 });

    const res = await request(app).delete(`/api/orders/${order.id}`);
    expect(res.status).toBe(204);
    expect(await Order.count()).toBe(0);
    expect(await OrderItem.count()).toBe(0);
    expect(await Product.count()).toBe(1);
  });

  test('6. POST без userId 400', async () => {
    const res = await request(app).post('/api/orders').send({ items: [] });
    expect(res.status).toBe(400);
  });

  test('7. POST не меняет stock при ошибке', async () => {
    const user = await User.create({ name: 'UserFive', email: 'u5@test.com' });
    const cat = await Category.create({ name: 'CatFive', slug: 'cat-five' });
    const product = await Product.create({ name: 'ProductFive', sku: 'SKU-5', price: 10, stock: 5, categoryId: cat.id });

    const res = await request(app).post('/api/orders').send({ userId: user.id, items: [{ productId: product.id, quantity: 10 }] });
    expect(res.status).toBe(400);
    
    await product.reload();
    expect(product.stock).toBe(5);
    expect(await Order.count()).toBe(0);
  });
});