Builds brand/banner.png (shown to people who ask for less motion) and brand/banner.gif.

  npm ci
  npm run build

It loads the extension from src/ into Chrome for Testing with a new profile, so signed out,
opens LeetCode's public Two Sum page, clicks the extension's button and draws both pages.
If the button or NeetCode's solution does not appear, nothing is drawn.

Needs network access, ffmpeg and a display: a Chrome window opens for a few seconds, because
LeetCode's bot check stops headless Chrome. The first build downloads Chrome for Testing.

avatar.png is the organization's avatar. brand/logo.svg is drawn by hand and is not built.
The Libre Franklin font is under the SIL Open Font License, in LibreFranklin-OFL.txt.
