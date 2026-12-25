// Intent: the button and menu item open the right NeetCode page, and no button appears for a
// problem NeetCode lacks.
const fs = require("fs");
const path = require("path");
const { loadWorker } = require("../mocks/extensionWorker");

// Head excerpts of the pages NeetCode served, both with status 200.
const page = (name) => fs.readFileSync(path.join(__dirname, `../fixtures/neetcode-${name}.html`), "utf8");

function check(slug, html) {
  const { listeners } = loadWorker();
  global.fetch = jest.fn(() => Promise.resolve({ ok: true, text: () => Promise.resolve(html) }));
  return new Promise((resolve) => listeners.message({ type: "CHECK_NEETCODE", slug }, {}, resolve));
}

describe("Background - solution check", () => {
  test("Finds the solution NeetCode has a page for", async () => {
    await expect(check("two-sum", page("two-sum"))).resolves.toEqual({ exists: true });
  });

  test("Finds none when NeetCode answers with its home page", async () => {
    await expect(check("string-to-integer-atoi", page("no-solution"))).resolves.toEqual({ exists: false });
  });
});

describe("Background - context menu", () => {
  test("Offers the menu item only on problem pages, where it does something", () => {
    const { chrome, listeners } = loadWorker();

    listeners.installed();

    expect(chrome.contextMenus.create).toHaveBeenCalledWith(
      expect.objectContaining({ documentUrlPatterns: ["https://leetcode.com/problems/*"] })
    );
  });

  test("Opens the problem's solution from its description address", () => {
    const { chrome, listeners } = loadWorker();

    listeners.menu({ menuItemId: "neetcode-solution" }, { url: "https://leetcode.com/problems/two-sum/description/" });

    expect(chrome.tabs.create).toHaveBeenCalledWith({ url: "https://neetcode.io/solutions/two-sum" });
  });
});

describe("Background - address changes", () => {
  test.each(["https://leetcode.com/problems/add-two-numbers/", "https://leetcode.com/problemset/"])(
    "Tells the page about a move to %s",
    (url) => {
      const { chrome, listeners } = loadWorker();

      listeners.updated(7, { url }, {});

      expect(chrome.tabs.sendMessage).toHaveBeenCalledWith(7, { type: "URL_CHANGED", url });
    }
  );
});
