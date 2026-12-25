<h1>
  <img src="brand/logo.svg" width="44" height="44" align="absmiddle" alt=""> NeetLeet
</h1>

<p>
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="brand/banner.png">
    <img src="brand/banner.gif" width="800" alt="NeetLeet, NeetCode’s solutions from LeetCode: the button it adds to a LeetCode problem, and the solution that button opens.">
  </picture>
</p>

<p>
  <a href="src"><img src="https://img.shields.io/badge/JavaScript-code-DDD7F4?style=flat-square&labelColor=211B42&logo=javascript&logoColor=DDD7F4" alt="Written in JavaScript"></a>
  <a href="src/manifest.json"><img src="https://img.shields.io/badge/Chrome-extension-DDD7F4?style=flat-square&labelColor=211B42&logo=googlechrome&logoColor=DDD7F4" alt="A Chrome extension"></a>
  <a href="src/content.js"><img src="https://img.shields.io/badge/LeetCode-problem%20pages-DDD7F4?style=flat-square&labelColor=211B42&logo=leetcode&logoColor=DDD7F4" alt="Runs on LeetCode problem pages"></a>
  <a href="tests/unit"><img src="https://img.shields.io/badge/Jest-tests-DDD7F4?style=flat-square&labelColor=211B42&logo=jest&logoColor=DDD7F4" alt="Tested with Jest"></a>
  <a href="tests/e2e"><img src="https://img.shields.io/badge/Puppeteer-browser%20test-DDD7F4?style=flat-square&labelColor=211B42&logo=puppeteer&logoColor=DDD7F4" alt="Browser test written with Puppeteer"></a>
  <a href="package.json"><img src="https://img.shields.io/badge/pnpm-packages-DDD7F4?style=flat-square&labelColor=211B42&logo=pnpm&logoColor=DDD7F4" alt="Packages managed with pnpm"></a>
  <a href="Dockerfile"><img src="https://img.shields.io/badge/Docker-browser%20test-DDD7F4?style=flat-square&labelColor=211B42&logo=docker&logoColor=DDD7F4" alt="Browser test image in Docker"></a>
  <a href=".flox/env/manifest.toml"><img src="https://img.shields.io/badge/Flox-dev%20env-DDD7F4?style=flat-square&labelColor=211B42" alt="Developed and checked with Flox"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/PolyForm%20Shield%201.0.0-license-DDD7F4?style=flat-square&labelColor=211B42" alt="PolyForm Shield 1.0.0 license"></a>
</p>

NeetLeet is a Chrome extension that integrates [NeetCode](https://neetcode.io) solutions into [LeetCode](https://leetcode.com) problem pages. It enhances your coding interview preparation by providing quick access to high-quality solutions directly from the problem page.

## **Features**

- **NeetCode Integration**: Adds a "🚀 View NeetCode Solution" button to LeetCode problem pages if NeetCode has a solution page for the problem.
- **Automatic Slug Mapping**: Automatically maps the LeetCode problem slug to the NeetCode solution URL.
- **Optimized for Chrome**: Seamless integration as a Chrome extension.
- **Efficient Performance**: Injects the button only after reading that the solution page exists.

## **Installation**

### **1. Clone the Repository**
```bash
git clone https://github.com/daily-coding-problem/neetleet.git
cd neetleet
```

### **2. Install Dependencies**
Use `pnpm` to install dependencies:
```bash
pnpm install
```

### **3. Build the Extension**
Ensure the source files are properly built for deployment:
```bash
pnpm build
```

### **4. Load the Extension**
1. Open Chrome and navigate to `chrome://extensions/`.
2. Enable **Developer Mode**.
3. Click **Load unpacked** and select the `dist/` folder from the repository.

## **Development**

### **Run Unit Tests**
To execute the unit tests:
```bash
pnpm run test:unit
```

### **Run the Merge Check**
This repository has no hosted CI. The merge check runs on your own computer with Bellows, the local check runner the maintainers use: a frozen install, the unit tests and the build. It needs Bellows and [Flox](https://flox.dev) installed. Commit first, because it tests only committed files.
```bash
bellows verify --repository daily-coding-problem/neetleet --base origin/main --profile local
```

### **Run E2E Tests**
The end-to-end test builds the extension, loads it in Chrome with Puppeteer and opens the real LeetCode and NeetCode sites. It needs Node.js 22.12 or later, and its first run downloads the Chrome it uses. A Chrome window opens while it runs, because LeetCode shows headless browsers a bot check instead of the problem:
```bash
pnpm run test:e2e
```

To run it in Docker instead, with no window:
```bash
docker-compose up --build
```

### **Run Linting**
Ensure code quality with ESLint:
```bash
pnpm run lint
```


## **File Structure**

```plaintext
neetleet/
├── src/                     # Source code for the extension
│   ├── content.js           # Main content script
│   ├── background.js        # Background script for Chrome runtime
│   ├── manifest.json        # Chrome extension manifest
│   └── ...other files
├── tests/                   # Test files
│   ├── unit/                # Unit tests
│   ├── e2e/                 # End-to-end tests
│   └── mocks/               # Mock files for testing
├── Dockerfile               # Dockerfile for running Puppeteer tests
├── docker-compose.yml       # Docker Compose configuration
├── package.json             # Project dependencies and scripts
├── README.md                # Project documentation
└── ...other files
```

## **How It Works**

1. **Content Script**:
   - Extracts the problem slug from the current LeetCode URL.
   - Sends a message to the background script to verify if a NeetCode solution exists.

2. **Background Script**:
   - Reads `https://neetcode.io/solutions/<slug>` and checks that the page names that address as its own. NeetCode answers 200 for problems it does not have, so the status alone proves nothing.

3. **Button Injection**:
   - If a solution exists, a "🚀 View NeetCode Solution" button is injected into the DOM, linking to the NeetCode solution. It follows along when LeetCode moves to another problem without reloading the page.

## **Contributing**

We welcome contributions! Follow these steps to contribute:

1. Fork the repository.
2. Create a new branch: `git checkout -b feature-name`.
3. Commit your changes: `git commit -m 'Add a new feature'`.
4. Push to the branch: `git push origin feature-name`.
5. Open a Pull Request.

## **License**

This project is licensed under the [PolyForm Shield License 1.0.0](https://polyformproject.org/licenses/shield/1.0.0/) -- see [LICENSE](LICENSE) for details.

## **Acknowledgments**

- [NeetCode](https://neetcode.io) for his excellent solutions.
- [LeetCode](https://leetcode.com) for hosting challenging coding problems.
- [Puppeteer](https://github.com/puppeteer/puppeteer) for enabling automated browser testing.

## **Contact**

For any questions or suggestions, feel free to open an issue or reach out at [nicholas.adamou@outlook.com](mailto:nicholas.adamou@outlook.com).
