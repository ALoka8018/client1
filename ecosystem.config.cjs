const fs = require("node:fs");
const path = require("node:path");

function findChromium() {
  if (process.env.PUPPETEER_EXECUTABLE_PATH) {
    return process.env.PUPPETEER_EXECUTABLE_PATH;
  }
  for (const candidate of [
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/usr/bin/google-chrome",
  ]) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return "/usr/bin/chromium";
}

module.exports = {
  apps: [
    {
      name: "seepage-api",
      cwd: path.resolve(__dirname, "apps/api"),
      script: "dist/index.js",
      interpreter: "node",
      env: {
        NODE_ENV: "production",
        PUPPETEER_EXECUTABLE_PATH: findChromium(),
        PUPPETEER_SKIP_CHROMIUM_DOWNLOAD: "true",
      },
    },
    {
      name: "seepage-web",
      cwd: path.resolve(__dirname, "apps/web"),
      script: "node_modules/next/dist/bin/next",
      args: "start -p 3000 -H 127.0.0.1",
      env: {
        NODE_ENV: "production",
      },
    },
  ],
};
