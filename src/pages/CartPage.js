// src/pages/CartPage.js
class CartPage {
  constructor(page) {
    this.page = page;
    this.cartItems = page.locator('.cart_item');
    this.itemNames = page.locator('.inventory_item_name');
    this.itemPrices = page.locator('.inventory_item_price');
    this.removeButtons = page.locator('[data-test^="remove"]');
    this.checkoutButton = page.locator('[data-test="checkout"]');
    this.continueShoppingButton = page.locator('[data-test="continue-shopping"]');
  }

  async navigate() {
    await this.page.goto('/cart.html');
  }

  async getCartItemCount() {
    return await this.cartItems.count();
  }

  async getItemNames() {
    return await this.itemNames.allTextContents();
  }

  async getItemPrices() {
    const priceTexts = await this.itemPrices.allTextContents();
    return priceTexts.map((p) => parseFloat(p.replace('$', '')));
  }

  async removeItemByName(itemName) {
    const item = this.cartItems.filter({ hasText: itemName });
    await item.locator('[data-test^="remove"]').click();
  }

  async checkout() {
    await this.checkoutButton.click();
  }

  async continueShopping() {
    await this.continueShoppingButton.click();
  }

  async calculateSubtotal() {
    const prices = await this.getItemPrices();
    return prices.reduce((sum, price) => sum + price, 0);
  }
}

module.exports = { CartPage };

