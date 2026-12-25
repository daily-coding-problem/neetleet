# NeetLeet 🚀

[![License: PolyForm Shield 1.0.0](https://img.shields.io/badge/License-PolyForm%20Shield%201.0.0-blue.svg)](https://polyformproject.org/licenses/shield/1.0.0/)

![Docker](https://img.shields.io/badge/-Docker-2496ED?style=flat-square&logo=Docker&logoColor=white)
![Linux](https://img.shields.io/badge/-Linux-FCC624?style=flat-square&logo=linux&logoColor=black)
![JavaScript](https://img.shields.io/badge/-JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![pnpm](https://img.shields.io/badge/-pnpm-F69220?style=flat-square&logo=pnpm&logoColor=white)
![Puppeteer](https://img.shields.io/badge/-Puppeteer-40B5A4?style=flat-square&logo=puppeteer&logoColor=white)
![Jest](https://img.shields.io/badge/-Jest-C21325?style=flat-square&logo=jest&logoColor=white)
![LeetCode](https://img.shields.io/badge/-LeetCode-FF4B00?style=flat-square&logo=leetcode&logoColor=white)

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
