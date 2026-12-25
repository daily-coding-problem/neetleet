// Intent: the built extension, loaded in Chrome, shows its button on a LeetCode problem page.
const fs = require("fs");
const path = require("path");
const manifest = require("../../src/manifest.json");
const { loadWorker } = require("../mocks/extensionWorker");

const covers = (url) =>
  manifest.host_permissions.some((pattern) => url.startsWith(pattern.replace(/\*$/, "")));

describe("Manifest", () => {
  test("Grants every API the service worker calls while starting", () => {
    expect(() => loadWorker()).not.toThrow();
  });

  test("Grants access to the address the service worker checks", async () => {
    const { listeners } = loadWorker();
    global.fetch = jest.fn(() => Promise.resolve({ ok: false }));

    await new Promise((resolve) => listeners.message({ type: "CHECK_NEETCODE", slug: "two-sum" }, {}, resolve));

    expect(covers(global.fetch.mock.calls[0][0])).toBe(true);
  });

  test("Names only files that the extension ships", () => {
    const named = [
      manifest.background.service_worker,
      ...manifest.content_scripts.flatMap((script) => script.js),
      manifest.action.default_popup,
    ].filter(Boolean);

    const missing = named.filter((file) => !fs.existsSync(path.join(__dirname, "../../src", file)));

    expect(missing).toEqual([]);
  });
});
