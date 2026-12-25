// Intent: the button opens the right NeetCode page, also after LeetCode changes problems
// without a page load.

// NeetCode has pages for these two problems and none for the third.
const solved = ["two-sum", "add-two-numbers"];
const pending = [];
let onMessage;

function open(pathname) {
  window.history.pushState({}, "", pathname);
  onMessage({ type: "URL_CHANGED" });
}

const answer = () => pending.splice(0).forEach((reply) => reply());
const buttons = () => [...document.querySelectorAll("#neetcode-button")];

function opened() {
  window.open = jest.fn();
  buttons()[0].click();
  return window.open.mock.calls[0][0];
}

beforeAll(() => {
  global.chrome = {
    runtime: {
      onMessage: { addListener: (listener) => { onMessage = listener; } },
      sendMessage: ({ slug }, callback) => pending.push(() => callback({ exists: solved.includes(slug) })),
    },
  };
  window.history.pushState({}, "", "/problems/two-sum/description/");
  require("../../src/content");
});

beforeEach(() => {
  pending.length = 0;
  document.body.innerHTML = "";
  open("/problems/two-sum/description/");
  answer();
});

test("Leads to the problem now shown", () => {
  open("/problems/add-two-numbers/");
  answer();

  expect(buttons()).toHaveLength(1);
  expect(opened()).toBe("https://neetcode.io/solutions/add-two-numbers");
});

test.each(["/problems/string-to-integer-atoi/", "/problemset/"])("Goes away on %s", (pathname) => {
  open(pathname);
  answer();

  expect(buttons()).toHaveLength(0);
});

test("Ignores an answer for a problem already left", () => {
  open("/problems/add-two-numbers/");
  open("/problems/string-to-integer-atoi/");
  answer();

  expect(buttons()).toHaveLength(0);
});
