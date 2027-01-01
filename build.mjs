import { readFile, mkdir, writeFile } from "node:fs/promises";
import { build } from "vite";

const [{ output }] = await build({
  configFile: false,
  publicDir: false,
  logLevel: "warn",
  build: {
    target: "safari15",
    write: false,
    lib: { entry: "src/game.mjs", name: "MoonMail", formats: ["iife"] },
  },
});
if (output.length !== 1 || output[0].type !== "chunk") throw Error("Expected an inline game");
const script = output[0].code;
const css = await readFile("src/style.css", "utf8");
const font = await readFile("assets/Nunito.ttf", "base64");
const notices = await Promise.all(
  ["LICENSE", "assets/OFL.txt", "node_modules/@ekza/space-game-sdk/LICENSE"].map((f) => readFile(f, "utf8"))
);
const page = `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Moon Mail</title>
<style>@font-face{font-family:Nunito;src:url(data:font/ttf;base64,${font}) format("truetype");font-weight:200 1000;font-display:swap}
${css}</style></head>
<body><main id="game"></main>
<script type="text/plain" id="licenses">${notices.join("\n\n")}</script>
<script>${script.replace(/<\/script/gi, "<\\/script")}</script></body></html>\n`;
await mkdir("build", { recursive: true });
await writeFile("build/index.html", page);
console.log("Moon Mail", Buffer.byteLength(page), "bytes");
