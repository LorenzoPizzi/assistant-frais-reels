const fs = require("fs");
const http = require("http");
const path = require("path");

const { buildSummary, parsePayload } = require("./tax-calculator");

const FRONTEND_DIST_DIR = path.join(__dirname, "..", "angular-app", "dist", "angular-app", "browser");

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";

    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 1_000_000) {
        reject(new Error("Payload too large"));
        req.destroy();
      }
    });

    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error("Invalid JSON body"));
      }
    });

    req.on("error", () => {
      reject(new Error("Failed to read body"));
    });
  });
}

function serveFrontendAsset(req, res) {
  if (!fs.existsSync(FRONTEND_DIST_DIR)) {
    sendJson(res, 404, { error: "Frontend build not found" });
    return;
  }

  const requestUrl = new URL(req.url, "http://localhost");
  const requestPath = requestUrl.pathname === "/" ? "index.html" : requestUrl.pathname.replace(/^[/\\]+/, "");
  const normalizedPath = path.normalize(requestPath);
  const targetPath = path.join(FRONTEND_DIST_DIR, normalizedPath);
  const fallbackPath = path.join(FRONTEND_DIST_DIR, "index.html");
  const isAssetRequest = path.extname(normalizedPath) !== "";
  const resolvedPath =
    targetPath.startsWith(FRONTEND_DIST_DIR) && fs.existsSync(targetPath)
      ? targetPath
      : isAssetRequest
        ? null
        : fallbackPath;

  const contentTypes = {
    ".css": "text/css; charset=utf-8",
    ".html": "text/html; charset=utf-8",
    ".ico": "image/x-icon",
    ".js": "application/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".svg": "image/svg+xml",
  };

  if (!resolvedPath) {
    sendJson(res, 404, { error: "Frontend asset not found" });
    return;
  }

  const extension = path.extname(resolvedPath);
  fs.readFile(resolvedPath, (error, content) => {
    if (error) {
      sendJson(res, 404, { error: "Frontend asset not found" });
      return;
    }

    res.writeHead(200, {
      "Content-Type": contentTypes[extension] || "application/octet-stream",
    });
    res.end(content);
  });
}

function createServer() {
  return http.createServer(async (req, res) => {
    if (req.method === "OPTIONS") {
      res.writeHead(204, {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "Content-Type",
        "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
      });
      res.end();
      return;
    }

    if (req.method === "GET" && req.url === "/hello") {
      sendJson(res, 200, { message: "Hello from backend" });
      return;
    }

    if (req.method === "POST" && req.url === "/api/frais-reels") {
      try {
        const payload = await readJsonBody(req);
        const parsed = parsePayload(payload);
        sendJson(res, 200, buildSummary(parsed));
      } catch (error) {
        const statusCode = error.message === "Payload too large" ? 413 : 400;
        sendJson(res, statusCode, { error: error.message });
      }
      return;
    }

    if (req.method === "GET") {
      serveFrontendAsset(req, res);
      return;
    }

    sendJson(res, 404, { error: "Not found" });
  });
}

module.exports = {
  createServer,
};
