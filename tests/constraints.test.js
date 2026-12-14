require('./setup');
const { User, Category, Product, Order, OrderItem } = require('../src/models');
const { SequelizeValidationError, ForeignKeyConstraintError } = require('sequelize');

describe('Уровень 1. Ограничения моделей', () => {
  test('1. Валидный юзер, роль customer', async () => {
    const user = await User.create({ name: 'User', email: 'a@test.com' });
    expect(user.id).toBeDefined();
    expect(user.role).toBe('customer');
  });

  test('2. Невалидный email', async () => {
    await expect(User.create({ name: 'User', email: 'invalid' })).rejects.toThrow(SequelizeValidationError);
  });

  test('3. Дубликат email', async () => {
    await User.create({ name: 'User1', email: 'dup@test.com' });
    await expect(User.create({ name: 'User2', email: 'dup@test.com' })).rejects.toThrow();
  });

  test('4. Дубликат slug и name категории', async () => {
    await Category.create({ name: 'Cat', slug: 'cat' });
    await expect(Category.create({ name: 'Cat', slug: 'cat2' })).rejects.toThrow();
    await expect(Category.create({ name: 'Cat2', slug: 'cat' })).rejects.toThrow();
  });

  test('5. Отрицательная цена', async () => {
    const cat = await Category.create({ name: 'Cat', slug: 'cat' });
    await expect(Product.create({ name: 'Prod', sku: 'S1', price: -10, stock: 1, categoryId: cat.id })).rejects.toThrow(SequelizeValidationError);
  });

  test('6. Отрицательный stock', async () => {
    const cat = await Category.create({ name: 'Cat', slug: 'cat' });
    await expect(Product.create({ name: 'Prod', sku: 'S2', price: 1, stock: -5, categoryId: cat.id })).rejects.toThrow(SequelizeValidationError);
  });

  test('7. Валидный продукт', async () => {
    const cat = await Category.create({ name: 'Cat', slug: 'cat' });
    const product = await Product.create({ name: 'Prod', sku: 'S3', price: 10, stock: 5, categoryId: cat.id });
    expect(product.categoryId).toBe(cat.id);
  });

  test('8. Несуществующий categoryId', async () => {
    await expect(Product.create({ name: 'Prod', sku: 'S4', price: 10, stock: 5, categoryId: 9999 })).rejects.toThrow(ForeignKeyConstraintError);
  });

  test('9. OrderItem quantity = 0', async () => {
    const cat = await Category.create({ name: 'Cat', slug: 'cat' });
    const product = await Product.create({ name: 'Prod', sku: 'S5', price: 10, stock: 5, categoryId: cat.id });
    const user = await User.create({ name: 'User', email: 'u@test.com' });
    const order = await Order.create({ userId: user.id });
    await expect(OrderItem.create({ orderId: order.id, productId: product.id, quantity: 0, unitPrice: 10 })).rejects.toThrow();
  });

  test('10. Несуществующий productId', async () => {
    const user = await User.create({ name: 'User2', email: 'u2@test.com' });
    const order = await Order.create({ userId: user.id });
    await expect(OrderItem.create({ orderId: order.id, productId: 9999, quantity: 1, unitPrice: 10 })).rejects.toThrow(ForeignKeyConstraintError);
  });
});