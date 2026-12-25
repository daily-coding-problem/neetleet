# The tag matches the Puppeteer version in pnpm-lock.yaml, so its Chrome is the one the test asks for
FROM ghcr.io/puppeteer/puppeteer:26.3.0

USER root

# LeetCode answers a headless browser with a bot check, so Chrome needs a screen: Xvfb is a virtual one
RUN apt-get update \
    && apt-get install -y --no-install-recommends xvfb xauth \
    && rm -rf /var/lib/apt/lists/*

RUN npm install -g pnpm@10

# Set working directory
WORKDIR /app
RUN chown pptruser /app
USER pptruser

# Copy package.json and lock file
COPY --chown=pptruser package.json pnpm-lock.yaml ./

# Install dependencies
RUN pnpm install --frozen-lockfile

# Copy the entire project into the container
COPY --chown=pptruser . .

# Run tests as the default command
CMD ["xvfb-run", "--auto-servernum", "pnpm", "run", "test:e2e"]
