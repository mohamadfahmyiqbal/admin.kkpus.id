module.exports = async function (page, scenario) {
  await page.evaluate(() => {
    document.documentElement.setAttribute("data-theme", "dark");
    document.documentElement.setAttribute("data-bs-theme", "dark");
  });
  // Give CSS time to apply theme transition
  await page.waitForTimeout(500);
};
