// Intent: the button shows on a LeetCode problem NeetCode has a solution for, and opens that solution.
const { createButton, appendButtonIfSolutionExists, init } = require("../../src/content");

beforeAll(() => {
  // Set up a reusable mock for window.location
  global.window = Object.create(window);
  Object.defineProperty(window, "location", {
    value: {
      pathname: "/problems/two-sum/",
    },
    writable: true,
  });
});

beforeEach(() => {
  window.location.pathname = "/problems/two-sum/";
});

describe("Content Script - createButton", () => {
  test("Creates a button with correct properties", () => {
    const button = createButton("two-sum");

    expect(button).not.toBeNull();
    expect(button.id).toBe("neetcode-button");
    expect(button.innerHTML).toContain("🚀 View NeetCode Solution");
  });
});

describe("Content Script - appendButtonIfSolutionExists", () => {
  beforeEach(() => {
    document.body.innerHTML = ""; // Reset DOM
  });

  test("Appends button if solution exists", () => {
    appendButtonIfSolutionExists("two-sum");

    const button = document.querySelector("#neetcode-button");
    expect(button).not.toBeNull();
  });

  test("Does not append button if solution does not exist", () => {
    // An answer for a problem other than the one in the address is ignored, solution or not.
    window.location.pathname = "/problems/string-to-integer-atoi/";
    appendButtonIfSolutionExists("string-to-integer-atoi");

    const button = document.querySelector("#neetcode-button");
    expect(button).toBeNull();
  });
});

describe("Content Script - init", () => {
  beforeEach(() => {
    document.body.innerHTML = ""; // Reset DOM
  });

  test("Initializes and appends button if solution exists", () => {
    chrome.runtime.sendMessage = jest.fn((message, callback) => {
      callback({ exists: true });
    });

    init();

    const button = document.querySelector("#neetcode-button");
    expect(button).not.toBeNull();
  });

  test("Does not append button if solution does not exist", () => {
    chrome.runtime.sendMessage = jest.fn((message, callback) => {
      callback({ exists: false });
    });

    init();

    const button = document.querySelector("#neetcode-button");
    expect(button).toBeNull();
  });
});

describe("Content Script - Utility Functions", () => {
  beforeEach(() => {
    document.body.innerHTML = ""; // Reset DOM
  });

  test("Correctly extracts problem slug from URL", () => {
    chrome.runtime.sendMessage = jest.fn();

    init();

    expect(chrome.runtime.sendMessage).toHaveBeenCalledWith(
      { type: "CHECK_NEETCODE", slug: "two-sum" },
      expect.any(Function)
    );
  });

  test("Generates correct NeetCode URL", () => {
    window.open = jest.fn();

    createButton("two-sum").click();

    expect(window.open).toHaveBeenCalledWith("https://neetcode.io/solutions/two-sum", "_blank");
  });

  test("Creates and appends button to DOM", () => {
    chrome.runtime.sendMessage = jest.fn((message, callback) => callback({ exists: true }));

    appendButtonIfSolutionExists("two-sum");

    const addedButton = document.querySelector("#neetcode-button");
    expect(addedButton).not.toBeNull();
    expect(addedButton.innerHTML).toContain("🚀 View NeetCode Solution");
  });
});

describe("Content Script - Interaction Tests", () => {
  beforeEach(() => {
    document.body.innerHTML = ""; // Reset DOM
  });

  test("Injects button into the DOM when solution exists", async () => {
    // Mock chrome.runtime.sendMessage to simulate a successful solution check
    chrome.runtime.sendMessage = jest.fn((message, callback) => {
      callback({ exists: true });
    });
  
    // Call the init function
    await init();
  
    // Check if the button was injected into the DOM
    const button = document.querySelector("#neetcode-button");
    expect(button).not.toBeNull();
    expect(button.innerHTML).toContain("🚀 View NeetCode Solution");
  });

  test("Does not inject button when solution does not exist", async () => {
    window.location.pathname = "/problems/string-to-integer-atoi/";
  
    // Ensure chrome.runtime.sendMessage mock returns { exists: false }
    chrome.runtime.sendMessage = jest.fn((message, callback) => {
      callback({ exists: false }); // Simulate no solution existing
    });
  
    // Call init
    await init();
  
    // Check if the button was appended
    const button = document.querySelector("#neetcode-button");
    expect(button).toBeNull(); // Ensure no button is appended
  });  
});
