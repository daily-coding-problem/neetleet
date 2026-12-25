/**
 * Listens for messages from other parts of the extension.
 * Handles the "CHECK_NEETCODE" message to verify if a NeetCode solution exists.
 *
 * @param {Object} message - The message object sent from the sender.
 * @param {string} message.type - The type of the message (e.g., "CHECK_NEETCODE").
 * @param {string} message.slug - The problem slug to check on NeetCode.
 * @param {Object} sender - The sender of the message (e.g., content script).
 * @param {function} sendResponse - Function to send a response back to the sender.
 * @returns {boolean} - Returns `true` to keep the message channel open for async response.
 */
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === "CHECK_NEETCODE") {
      // Check if a problem exists on NeetCode
      const problemSlug = message.slug;
      const neetCodeUrl = `https://neetcode.io/solutions/${problemSlug}`;
  
      // NeetCode answers 200 with its home page for a problem it has no solution for,
      // so only the page naming this address as its own proves the solution is there.
      fetch(neetCodeUrl)
        .then((response) => (response.ok ? response.text() : ""))
        .then((page) => {
          sendResponse({ exists: page.includes(`<link rel="canonical" href="${neetCodeUrl}">`) });
        })
        .catch((error) => {
          sendResponse({ exists: false, error: error.message });
        });
      return true; // Keep the message channel open for async response
    }
});

/**
 * Listens for updates to browser tabs and reports each LeetCode address change to the page.
 *
 * @param {number} tabId - The ID of the updated tab.
 * @param {Object} changeInfo - Information about the changes to the tab.
 * @param {string} [changeInfo.url] - The updated URL of the tab.
 * @param {Object} tab - The tab object containing details about the updated tab.
 */
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    // Every LeetCode address, not only problems: leaving a problem in place must remove its button.
    if (changeInfo.url && changeInfo.url.startsWith("https://leetcode.com/")) {
        // Rejects when the tab holds no content script, which then has no button to update.
        chrome.tabs.sendMessage(tabId, { type: "URL_CHANGED", url: changeInfo.url }).catch(() => {});
    }
});

/**
 * Sets up the extension when it is installed.
 * Creates a context menu item for NeetCode solutions.
 */
chrome.runtime.onInstalled.addListener(() => {
    chrome.contextMenus.create({
        id: "neetcode-solution",
        title: "🚀 View NeetCode Solution",
        contexts: ["page"],
        documentUrlPatterns: ["https://leetcode.com/problems/*"],
    });
});

/**
 * Listens for clicks on context menu items and opens the NeetCode solution page if applicable.
 *
 * @param {Object} info - Information about the clicked context menu item.
 * @param {string} info.menuItemId - The ID of the clicked context menu item.
 * @param {Object} tab - The current tab where the context menu item was clicked.
 * @param {string} tab.url - The URL of the current tab.
 */
chrome.contextMenus.onClicked.addListener((info, tab) => {
    if (info.menuItemId === "neetcode-solution" && tab.url.includes("leetcode.com/problems/")) {
        // Problem addresses carry a tab name after the slug, such as /description/.
        const problemSlug = new URL(tab.url).pathname.split("/")[2];
        const neetCodeUrl = `https://neetcode.io/solutions/${problemSlug}`;
        chrome.tabs.create({ url: neetCodeUrl });
    }
});