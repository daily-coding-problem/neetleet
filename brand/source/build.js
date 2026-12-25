// Runs the built extension in Chrome, then draws brand/banner.png and banner.gif from the pages it showed.
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");
const { pathToFileURL } = require("url");
const puppeteer = require("puppeteer");

const ROOT = path.resolve(__dirname, "../..");
const BRAND = path.join(ROOT, "brand");
const scratch = fs.mkdtempSync(path.join(os.tmpdir(), "neetleet-banner-"));

const PROBLEM = "https://leetcode.com/problems/two-sum/description/";
const SOLUTION = "https://neetcode.io/solutions/two-sum";
// The banner's window body is 1072x580. A narrower page scaled up to it stays readable
// when the banner is shown at half size.
const VIEW = { width: 894, height: 484, deviceScaleFactor: 1.2 };

function buildExtension() {
  const dir = path.join(scratch, "extension");
  fs.cpSync(path.join(ROOT, "src"), dir, { recursive: true });
  return dir;
}

// One real visit with a new profile, so no account is signed in.
async function capture() {
  const browser = await puppeteer.launch({
    // LeetCode's bot check stops headless Chrome before the problem shows.
    headless: false,
    enableExtensions: [buildExtension()],
    userDataDir: path.join(scratch, "profile"),
    defaultViewport: VIEW,
  });
  try {
    const page = await browser.newPage();
    await page.goto(PROBLEM, { waitUntil: "domcontentloaded", timeout: 60000 });
    await page.waitForSelector("#neetcode-button", { timeout: 45000 }).catch(() => {
      throw new Error(`the extension showed no button on ${page.url()}`);
    });
    await page.waitForFunction(
      () => ["Two Sum", "Example 1", "Sign in"].every((text) => document.body.innerText.includes(text)),
      { timeout: 45000 },
    );
    await settle(page);
    const problem = { url: page.url(), image: await shoot(page, "problem") };

    const known = new Set(browser.targets());
    await page.click("#neetcode-button");
    const target = await browser.waitForTarget((t) => t.type() === "page" && !known.has(t), {
      timeout: 30000,
    });
    const opened = await target.page();
    await opened.setViewport(VIEW);
    await opened.waitForFunction(
      (address) =>
        document.querySelector('link[rel="canonical"]')?.href === address &&
        document.body.innerText.includes("Two Sum"),
      { timeout: 60000 },
      SOLUTION,
    );
    await settle(opened);
    return { problem, solution: { url: opened.url(), image: await shoot(opened, "solution") } };
  } finally {
    await browser.close();
  }
}

// Both sites keep drawing after their text arrives and give no signal when they finish.
async function settle(page) {
  await page.waitForNetworkIdle({ idleTime: 1500, timeout: 20000 }).catch(() => {});
  await page.evaluate(() => document.fonts.ready);
}

async function shoot(page, name) {
  const file = path.join(scratch, `${name}.png`);
  await page.screenshot({ path: file });
  return `data:image/png;base64,${fs.readFileSync(file).toString("base64")}`;
}

const shown = (url) => url.replace(/^https:\/\//, "").replace(/\/$/, "");

function items({ problem, solution }) {
  return [
    {
      label: "The button on LeetCode",
      caption: "Adds a button to a problem NeetCode has solved",
      page: problem,
    },
    {
      label: "The solution it opens",
      caption: "One click opens NeetCode’s solution in a new tab",
      page: solution,
    },
  ];
}

// paper F7F5FF, ink 211B42, muted 615A7E, rule DDD7F4, violet 5145DD.
const css = `
*{box-sizing:border-box;margin:0;padding:0}
body{width:1600px;height:800px;background:#F7F5FF;color:#211B42;font-family:'Geist Variable';overflow:hidden;position:relative;-webkit-font-smoothing:antialiased}
.edge{position:absolute;left:0;top:0;bottom:0;width:16px;background:#5145DD}
.box{position:absolute;inset:0;border:2px solid #DDD7F4;border-left:0}
.left{position:absolute;left:56px;top:48px;width:392px;bottom:48px}
.org{display:flex;align-items:center;gap:14px;font-size:22px;font-weight:500;color:#615A7E}
.org img{width:44px;height:44px;display:block}
.name{font-weight:600;font-size:60px;letter-spacing:-.02em;line-height:1.08;margin-top:22px}
.sub{font-size:26px;line-height:1.25;color:#615A7E;margin-top:12px;text-wrap:balance}
.rule{height:2px;background:#DDD7F4;margin:22px 0 18px}
.item{height:62px;display:flex;align-items:center;font-size:31px;font-weight:500;color:#615A7E;padding-left:20px;border-radius:12px;margin-left:-4px;white-space:nowrap}
.item.on{background:#5145DD;color:#fff;font-weight:600}
.win{position:absolute;left:484px;top:40px;width:1076px;height:644px;border-radius:16px;overflow:hidden;border:2px solid #DDD7F4;background:#fff}
.bar{height:60px;display:flex;align-items:center;padding:0 24px;font:500 22px 'Geist Mono Variable',monospace;border-bottom:2px solid #DDD7F4;white-space:pre}
.page{display:block;width:1072px}
.cap{position:absolute;left:484px;width:1076px;top:706px;text-align:center;font-size:31px;font-weight:500;letter-spacing:-.005em}
`;

function html(menu, on) {
  const item = menu[on];
  const fonts = ["geist", "geist-mono"]
    .map((name) => `<link rel="stylesheet" href="node_modules/@fontsource-variable/${name}/index.css">`)
    .join("");
  return `<!doctype html><meta charset=utf8>${fonts}<style>${css}</style><div class="box"></div><div class="edge"></div>
<div class="left"><div class="org"><img src="avatar.png">Daily Coding Problem</div><div class="name">NeetLeet</div><div class="sub">NeetCode’s solutions, from LeetCode</div><div class="rule"></div>${menu
    .map((entry, i) => `<div class="item${i === on ? " on" : ""}">${entry.label}</div>`)
    .join("")}</div>
<div class="win"><div class="bar">${shown(item.page.url)}</div><img class="page" src="${item.page.image}"></div>
<div class="cap">${item.caption}</div>`;
}

async function draw(menu) {
  const browser = await puppeteer.launch({
    headless: true,
    args: ["--hide-scrollbars", "--allow-file-access-from-files"],
  });
  const file = path.join(__dirname, ".banner.html");
  try {
    const tab = await browser.newPage();
    await tab.setViewport({ width: 1600, height: 800 });
    for (let on = 0; on < menu.length; on++) {
      fs.writeFileSync(file, html(menu, on));
      await tab.goto(pathToFileURL(file).href, { waitUntil: "load" });
      const problems = await tab.evaluate(async () => {
        await document.fonts.ready;
        const found = [];
        for (const item of document.querySelectorAll(".item")) {
          if (item.scrollWidth > item.clientWidth) found.push("menu item too wide");
        }
        const bar = document.querySelector(".bar");
        if (bar.scrollWidth > bar.clientWidth) found.push("address too wide");
        if (document.querySelector(".cap").scrollHeight > 60) found.push("caption wraps");
        return found;
      });
      if (problems.length) throw new Error(`banner state ${on}: ${problems.join(", ")}`);
      const name = `${String(on).padStart(3, "0")}.png`;
      await tab.screenshot({ path: path.join(scratch, name) });
    }
    // Each state stays for 2.6 seconds.
    execFileSync("ffmpeg", [
      "-y", "-v", "error", "-framerate", "1/2.6", "-i", path.join(scratch, "%03d.png"), "-vf",
      "fps=10,split[a][b];[a]palettegen=max_colors=128:stats_mode=diff[p];[b][p]paletteuse=dither=none:diff_mode=rectangle",
      "-loop", "0", path.join(scratch, "banner.gif"),
    ]);
    // Copied only once both exist, so a failed build never leaves the pair from different runs.
    fs.copyFileSync(path.join(scratch, "000.png"), path.join(BRAND, "banner.png"));
    fs.copyFileSync(path.join(scratch, "banner.gif"), path.join(BRAND, "banner.gif"));
  } finally {
    fs.rmSync(file, { force: true });
    await browser.close();
  }
}

(async () => {
  try {
    const pages = await capture();
    console.log(`Captured ${pages.problem.url} and ${pages.solution.url}`);
    await draw(items(pages));
    console.log("Drew brand/banner.png and brand/banner.gif");
  } finally {
    fs.rmSync(scratch, { recursive: true, force: true });
  }
})().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
