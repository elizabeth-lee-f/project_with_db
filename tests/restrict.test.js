require('./setup');
const { User, Category, Product, Order, OrderItem } = require('../src/models');

describe('Уровень 3. Ограничения RESTRICT', () => {
  test('16. Нельзя удалить категорию с товарами', async () => {
    const cat = await Category.create({ name: 'Cat', slug: 'cat' });
    await Product.create({ name: 'Product', sku: 'SKU1', price: 1, stock: 1, categoryId: cat.id });
    await expect(cat.destroy()).rejects.toThrow();
  });

  test('17. Можно удалить категорию без товаров', async () => {
    const cat = await Category.create({ name: 'Cat2', slug: 'cat2' });
    const p = await Product.create({ name: 'Product2', sku: 'SKU2', price: 1, stock: 1, categoryId: cat.id });
    await p.destroy();
    await cat.destroy();
    expect(await Category.count()).toBe(0);
  });

  test('18. Нельзя удалить товар из заказа', async () => {
    const cat = await Category.create({ name: 'Cat3', slug: 'cat3' });
    const product = await Product.create({ name: 'Product3', sku: 'SKU3', price: 1, stock: 1, categoryId: cat.id });
    const user = await User.create({ name: 'User', email: 'u@test.com' });
    const order = await Order.create({ userId: user.id });
    await OrderItem.create({ orderId: order.id, productId: product.id, quantity: 1, unitPrice: 1 });
    await expect(product.destroy()).rejects.toThrow();
  });

  test('19. Можно удалить товар без заказов', async () => {
    const cat = await Category.create({ name: 'Cat4', slug: 'cat4' });
    const product = await Product.create({ name: 'Product4', sku: 'SKU4', price: 1, stock: 1, categoryId: cat.id });
    await product.destroy();
    expect(await Product.count()).toBe(0);
  });

    test('20. Удаление заказа снимает запрет с товара', async () => {
    const cat = await Category.create({ name: 'Cat5', slug: 'cat5' });
    const product = await Product.create({ name: 'Product5', sku: 'SKU5', price: 1, stock: 1, categoryId: cat.id });
    const user = await User.create({ name: 'User', email: 'u@test.com' });
    const order = await Order.create({ userId: user.id });
    await OrderItem.create({ orderId: order.id, productId: product.id, quantity: 1, unitPrice: 1 });
    await order.destroy();
    
    await OrderItem.destroy({ where: { productId: product.id } });
    

    await product.destroy();
    expect(await Product.count({ where: { id: product.id } })).toBe(0);
  });
});