# Agent notes

## Checks

There are no hosted workflows. Run inside `flox activate`.

- Before each push, after committing:
  `bellows verify --repository daily-coding-problem/neetleet --base origin/main --profile local`
  (frozen install without Puppeteer's browser download, the unit tests, the build). The browser test needs LeetCode's site, so it is not part of this check.
