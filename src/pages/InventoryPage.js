// src/pages/InventoryPage.js
class InventoryPage {
  constructor(page) {
    this.page = page;
    this.inventoryItems = page.locator('.inventory_item');
    this.productNames = page.locator('.inventory_item_name');
    this.productPrices = page.locator('.inventory_item_price');
    this.addToCartButtons = page.locator('[data-test^="add-to-cart"]');
    this.removeButtons = page.locator('[data-test^="remove"]');
    this.cartBadge = page.locator('.shopping_cart_badge');
    this.cartLink = page.locator('.shopping_cart_link');
    this.sortDropdown = page.locator('[data-test="product-sort-container"]');
    this.burgerMenu = page.locator('#react-burger-menu-btn');
  }

  async getProductCount() {
    return await this.inventoryItems.count();
  }

  async addProductToCartByIndex(index) {
    await this.addToCartButtons.nth(index).click();
  }

  async addProductToCartByName(productName) {
    const product = this.page.locator('.inventory_item').filter({
      hasText: productName,
    });
    await product.locator('[data-test^="add-to-cart"]').click();
  }

  async removeProductByName(productName) {
    const product = this.page.locator('.inventory_item').filter({
      hasText: productName,
    });
    await product.locator('[data-test^="remove"]').click();
  }

  async getCartBadgeCount() {
    const isVisible = await this.cartBadge.isVisible();
    if (!isVisible) return 0;
    const text = await this.cartBadge.textContent();
    return parseInt(text, 10);
  }

  async goToCart() {
    await this.cartLink.click();
  }

  async sortBy(option) {
    await this.sortDropdown.selectOption(option);
  }

  async getProductNames() {
    return await this.productNames.allTextContents();
  }

  async getProductPrices() {
    const priceTexts = await this.productPrices.allTextContents();
    return priceTexts.map((p) => parseFloat(p.replace('$', '')));
  }

  async openProductByName(productName) {
    await this.page.locator('.inventory_item_name').filter({ hasText: productName }).click();
  }

  async getProductImages() {
    return this.page.locator('.inventory_item_img img');
  }
}

module.exports = { InventoryPage };
