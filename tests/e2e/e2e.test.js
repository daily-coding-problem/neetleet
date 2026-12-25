/** @jest-environment node */
// Intent: the built extension, loaded in Chrome, shows its button on a LeetCode problem page and
// opens the right NeetCode page.
const path = require('path');
const { waitForButton, clickButton } = require('./helpers');

// Real pages load slower than Jest's five seconds allow.
jest.setTimeout(60000);

describe('LeetCode NeetCode Chrome Extension Tests', () => {
  let browser;
  let page;

  beforeAll(async () => {
    // Puppeteer ships only as an ES module, which Jest cannot `require`.
    const { default: puppeteer } = await import('puppeteer');
    browser = await puppeteer.launch({
      // LeetCode answers a headless browser with a bot check instead of the problem.
      headless: false,
      enableExtensions: [path.join(__dirname, '../../dist')],
    });
    page = await browser.newPage();
    await page.goto('https://leetcode.com/problems/two-sum/', { waitUntil: 'domcontentloaded' });
    // The extension adds its button to the bot check too, so only the title tells the problem is there.
    await page.waitForFunction(() => document.title.startsWith('Two Sum'));
  });

  afterAll(async () => {
    await browser?.close();
  });

  test('Injects button when solution exists', async () => {
    const buttonText = await waitForButton(page);
    expect(buttonText).toBe('🚀 View NeetCode Solution');
  });

  test('Button opens the NeetCode solution', async () => {
    const opened = browser.waitForTarget((target) => target.opener() === page.target());
    await clickButton(page);

    const solution = await (await opened).page();
    await solution.waitForFunction(() => document.title);
    expect(solution.url()).toBe('https://neetcode.io/solutions/two-sum');
    // NeetCode answers a problem it lacks with its home page, so the address alone proves nothing.
    expect(await solution.title()).toMatch(/^Two Sum\b/);
  });
});
