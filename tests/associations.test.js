require('./setup');
const { User, Category, Product, Order, OrderItem } = require('../src/models');

describe('Уровень 4. Ассоциации и агрегаты', () => {
  test('21. Order с items и product', async () => {
    const cat = await Category.create({ name: 'Cat', slug: 'cat' });
    const product = await Product.create({ name: 'Widget', sku: 'S1', price: 10, stock: 5, categoryId: cat.id });
    const user = await User.create({ name: 'User', email: 'u@test.com' });
    const order = await Order.create({ userId: user.id });
    await OrderItem.create({ orderId: order.id, productId: product.id, quantity: 2, unitPrice: 10 });

    const orders = await Order.findAll({
      include: [{ model: OrderItem, as: 'items', include: [{ model: Product, as: 'product' }] }],
    });
    expect(orders[0].items[0].product.name).toBe('Widget');
    expect(orders[0].items[0].quantity).toBe(2);
  });

  test('22. User с orders и items', async () => {
    const cat = await Category.create({ name: 'Cat2', slug: 'cat2' });
    const product = await Product.create({ name: 'Prod', sku: 'S2', price: 5, stock: 5, categoryId: cat.id });
    const user = await User.create({ name: 'User2', email: 'u2@test.com' });
    const order = await Order.create({ userId: user.id });
    await OrderItem.create({ orderId: order.id, productId: product.id, quantity: 1, unitPrice: 5 });

    const found = await User.findByPk(user.id, {
      include: [{ model: Order, as: 'orders', include: [{ model: OrderItem, as: 'items' }] }],
    });
    expect(found.orders.length).toBe(1);
    expect(found.orders[0].items.length).toBe(1);
  });

  test('23. Product с include category по slug', async () => {
    const c1 = await Category.create({ name: 'Cat3', slug: 'cat3' });
    const c2 = await Category.create({ name: 'Cat4', slug: 'cat4' });
    await Product.create({ name: 'Prod1', sku: 'S3', price: 1, stock: 1, categoryId: c1.id });
    await Product.create({ name: 'Prod2', sku: 'S4', price: 1, stock: 1, categoryId: c2.id });

    const products = await Product.findAll({
      include: [{ model: Category, as: 'category', where: { slug: 'cat3' } }],
    });
    expect(products.length).toBe(1);
    expect(products[0].name).toBe('Prod1');
  });

  test('24. Фильтр active: false', async () => {
    const cat = await Category.create({ name: 'Cat5', slug: 'cat5' });
    await Product.create({ name: 'Act', sku: 'S5', price: 1, stock: 1, categoryId: cat.id, active: true });
    await Product.create({ name: 'Inact', sku: 'S6', price: 1, stock: 1, categoryId: cat.id, active: false });

    const inactive = await Product.findAll({ where: { active: false } });
    expect(inactive.length).toBe(1);
    expect(inactive[0].name).toBe('Inact');
  });
});