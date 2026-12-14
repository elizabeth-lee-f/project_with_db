require('./setup');
const { User, Category, Product, Order, OrderItem } = require('../src/models');

async function seed() {
  const cat = await Category.create({ name: 'Cat', slug: 'cat' });
  const product = await Product.create({ name: 'Product', sku: 'SKU1', price: 10, stock: 100, categoryId: cat.id });
  const user = await User.create({ name: 'User', email: 'u@test.com' });
  const o1 = await Order.create({ userId: user.id });
  const o2 = await Order.create({ userId: user.id });
  await OrderItem.create({ orderId: o1.id, productId: product.id, quantity: 2, unitPrice: 10 });
  await OrderItem.create({ orderId: o2.id, productId: product.id, quantity: 1, unitPrice: 10 });
  await OrderItem.create({ orderId: o2.id, productId: product.id, quantity: 1, unitPrice: 10 });
  await OrderItem.create({ orderId: o2.id, productId: product.id, quantity: 1, unitPrice: 10 });
  return { cat, product, user, o1, o2 };
}

describe('Уровень 2. Каскады (CASCADE)', () => {
  test('11. Юзер удаляет заказы', async () => {
    const { user } = await seed();
    await user.destroy();
    expect(await Order.count({ where: { userId: user.id } })).toBe(0);
  });

  test('12. Юзер удаляет заказы и позиции', async () => {
    const { user, o1, o2 } = await seed();
    await user.destroy();
    expect(await Order.count({ where: { userId: user.id } })).toBe(0);
    expect(await OrderItem.count({ where: { orderId: o1.id } })).toBe(0);
    expect(await OrderItem.count({ where: { orderId: o2.id } })).toBe(0);
  });

  test('13. Заказ удаляет свои позиции', async () => {
    const { o1, o2 } = await seed();
    await o1.destroy();
    expect(await OrderItem.count({ where: { orderId: o1.id } })).toBe(0);
    expect(await OrderItem.count({ where: { orderId: o2.id } })).toBe(3);
  });

  test('14. Юзер не трогает товары', async () => {
    const { user, product } = await seed();
    await user.destroy();
    expect(await Product.count({ where: { id: product.id } })).toBe(1);
  });

  test('15. Удаление одного юзера не трогает другого', async () => {
    const { user } = await seed();
    const user2 = await User.create({ name: 'User2', email: 'u2@test.com' });
    await user.destroy();
    expect(await User.count({ where: { id: user2.id } })).toBe(1);
  });
});