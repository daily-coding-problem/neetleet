# Agent notes

## Checks

There are no hosted workflows. The merge check runs on your own computer with Bellows, the local check runner the maintainers use; it needs Bellows and Flox installed. Bellows activates the committed Flox environment itself, so do not run it inside `flox activate`.

- Before each push, after committing (Bellows tests only committed files):
  `bellows verify --repository daily-coding-problem/neetleet --base origin/main --profile local`
  This is the merge check: a frozen install without Puppeteer's browser download, the unit tests and the build. The browser test needs LeetCode's site, so it is not part of this check.
