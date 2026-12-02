const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const text2wav = require("text2wav");

const port = Number(process.env.PORT) || 4173;
const publicFiles = new Map([
  ["/", [path.join(__dirname, "index.html"), "text/html; charset=utf-8"]],
  ["/index.html", [path.join(__dirname, "index.html"), "text/html; charset=utf-8"]],
  ["/style.css", [path.join(__dirname, "style.css"), "text/css; charset=utf-8"]],
  ["/game.js", [path.join(__dirname, "game.js"), "text/javascript; charset=utf-8"]],
  ["/calculator", [path.join(__dirname, "..", "index.html"), "text/html; charset=utf-8"]],
  ["/styles.css", [path.join(__dirname, "..", "styles.css"), "text/css; charset=utf-8"]],
  ["/script.js", [path.join(__dirname, "..", "script.js"), "text/javascript; charset=utf-8"]],
]);
const maxBodyBytes = 2048;

function sendJson(response, status, value) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  response.end(JSON.stringify(value));
}

function readJson(request) {
  return new Promise((resolve, reject) => {
    let body = "";
    let tooLarge = false;
    request.setEncoding("utf8");
    request.on("data", (chunk) => {
      if (tooLarge) return;
      body += chunk;
      if (Buffer.byteLength(body) > maxBodyBytes) {
        tooLarge = true;
        reject(new Error("Request is too large."));
      }
    });
    request.on("end", () => {
      if (tooLarge) return;
      try {
        resolve(JSON.parse(body));
      } catch {
        reject(new Error("Request body must be valid JSON."));
      }
    });
    request.on("error", reject);
  });
}

const server = http.createServer(async (request, response) => {
  const requestUrl = new URL(request.url, `http://${request.headers.host || "localhost"}`);

  if (request.method === "GET" && requestUrl.pathname === "/api/health") {
    sendJson(response, 200, { voice: "offline", ready: true });
    return;
  }

  if (request.method === "POST" && requestUrl.pathname === "/api/speak") {
    let payload;
    try {
      payload = await readJson(request);
    } catch (error) {
      if (!response.destroyed) sendJson(response, 400, { error: error.message });
      return;
    }

    if (typeof payload.text !== "string" || !payload.text.trim() || payload.text.length > 240) {
      sendJson(response, 400, { error: "Text must contain 1 to 240 characters." });
      return;
    }

    try {
      const wav = await text2wav(payload.text.trim(), {
        voice: "en-us",
        pitch: 68,
        speed: 155,
        amplitude: 100,
      });
      response.writeHead(200, {
        "Content-Type": "audio/wav",
        "Content-Length": wav.byteLength,
        "Cache-Control": "no-store",
      });
      response.end(Buffer.from(wav));
    } catch (error) {
      console.error("Offline speech synthesis failed:", error);
      sendJson(response, 500, { error: "Miso could not synthesize that message." });
    }
    return;
  }

  if (request.method === "GET" && publicFiles.has(requestUrl.pathname)) {
    const [filePath, contentType] = publicFiles.get(requestUrl.pathname);
    fs.createReadStream(filePath)
      .on("error", (error) => {
        console.error(`Could not read ${filePath}:`, error);
        if (!response.headersSent) sendJson(response, 500, { error: "Could not load the game file." });
        else response.destroy(error);
      })
      .on("open", () => {
        response.writeHead(200, { "Content-Type": contentType });
      })
      .pipe(response);
    return;
  }

  sendJson(response, 404, { error: "Not found." });
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Miso's Corner is ready at http://127.0.0.1:${port}`);
});

server.on("error", (error) => {
  console.error("Could not start Miso's Corner server:", error);
  process.exitCode = 1;
});
