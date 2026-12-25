/**
 * Creates a NeetCode solution button.
 * @param {string} slug - The problem slug from LeetCode.
 * @returns {HTMLElement} - The created button element.
 */
function createButton(slug) {
  const button = document.createElement("button");
  button.id = "neetcode-button";
  button.dataset.slug = slug;
  button.innerHTML = "🚀 View NeetCode Solution"; // Add the rocket emoji
  button.style.cssText = `
    position: fixed;
    bottom: 10px;
    right: 10px;
    z-index: 1000;
    padding: 10px 15px;
    font-size: 16px;
    font-weight: bold;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    background: #2c2c2c;
    color: white;
    border: none;
    border-radius: 5px;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    cursor: pointer;
    transition: transform 0.2s, box-shadow 0.2s;
  `;

  // Add hover effect
  button.addEventListener("mouseover", () => {
    button.style.transform = "scale(1.05)";
    button.style.boxShadow = "0 6px 8px rgba(0, 0, 0, 0.15)";
  });

  button.addEventListener("mouseout", () => {
    button.style.transform = "scale(1)";
    button.style.boxShadow = "0 4px 6px rgba(0, 0, 0, 0.1)";
  });

  // Add click event to open NeetCode solution
  button.addEventListener("click", () => {
    const neetCodeUrl = `https://neetcode.io/solutions/${slug}`;
    window.open(neetCodeUrl, "_blank");
  });

  return button;
}

/**
 * Appends the NeetCode button to the DOM if a solution exists.
 * @param {string} slug - The problem slug from LeetCode.
 */
function appendButtonIfSolutionExists(slug) {
  // Send a message to the background script to check if the solution exists
  chrome.runtime.sendMessage({ type: "CHECK_NEETCODE", slug }, (response) => {
    // LeetCode changes problems without a page load, so this answer may be for one already left.
    if (slug !== currentSlug() || document.querySelector("#neetcode-button")) return;
    if (response && response.exists) {
      // Create and append the button
      const button = createButton(slug);
      document.body.appendChild(button);
    } else {
      console.warn("No NeetCode solution found for this problem.");
    }
  });
}

/**
 * @returns {string|undefined} - The slug of the problem in the address, if it shows one.
 */
function currentSlug() {
  const [, section, slug] = window.location.pathname.split("/");
  return section === "problems" ? slug : undefined;
}

/**
 * Initializes the content script.
 * Keeps the button matching the problem in the address.
 */
function init() {
  const slug = currentSlug();
  const button = document.querySelector("#neetcode-button");
  if (button && button.dataset.slug === slug) return;
  button?.remove();
  if (slug) appendButtonIfSolutionExists(slug);
}

chrome.runtime.onMessage.addListener((message) => {
  if (message.type === "URL_CHANGED") init();
});

// Run the content script
init();

// Chrome loads this file as a plain script, where `module` does not exist.
if (typeof module !== "undefined") {
  module.exports = {
    createButton,
    appendButtonIfSolutionExists,
    init,
  };
}
