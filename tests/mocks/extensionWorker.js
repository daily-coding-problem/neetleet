/**
 * Loads background.js against a chrome stand-in that, like Chrome, offers only the APIs
 * the manifest's permissions grant.
 */
const manifest = require("../../src/manifest.json");

function loadWorker() {
  const listeners = {};
  const event = (name) => ({ addListener: (listener) => { listeners[name] = listener; } });
  const chrome = {
    runtime: { onMessage: event("message"), onInstalled: event("installed") },
    tabs: { onUpdated: event("updated"), create: jest.fn(), sendMessage: jest.fn(() => Promise.resolve()) },
  };
  if (manifest.permissions.includes("contextMenus")) {
    chrome.contextMenus = { onClicked: event("menu"), create: jest.fn() };
  }
  global.chrome = chrome;
  jest.isolateModules(() => require("../../src/background"));
  return { chrome, listeners };
}

module.exports = { loadWorker };
