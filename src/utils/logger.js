// src/utils/logger.js
class Logger {
  constructor(testInfo) {
    this.testInfo = testInfo;
  }

  log(message, data = {}) {
    const timestamp = new Date().toISOString();
    const logEntry = `[${timestamp}] ${message}`;
    
    console.log(logEntry, data);
    
    // Attach to test report
    this.testInfo.annotations.push({
      type: 'log',
      description: `${message} ${JSON.stringify(data)}`,
    });
  }

  step(stepName) {
    return this.testInfo.step(stepName, async () => {});
  }

  async attachScreenshot(page, name) {
    const screenshot = await page.screenshot();
    await this.testInfo.attach(name, {
      body: screenshot,
      contentType: 'image/png',
    });
  }
}

module.exports = { Logger };
