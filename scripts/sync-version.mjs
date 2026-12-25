// One version for the whole front end: package.json "version" is written
// into every ?v=… in public/index.html and into the service worker's cache
// name, so a release refreshes every file together.
//
//   npm version patch   (runs this script through the "version" hook)
//   node scripts/sync-version.mjs   (after editing package.json by hand)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const { version } = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));

const indexPath = path.join(ROOT, "public", "index.html");
const html = fs.readFileSync(indexPath, "utf8");
// Local files only (src="x.js?v=…", href="x.css?v=…"), not other sites.
const nextHtml = html.replace(/((?:src|href)=["'](?!https?:|\/\/)[^"'?]+)\?v=[^"'&]+/g, `$1?v=${version}`);
// The service worker registration (register("./sw.js?v=…")) too.
fs.writeFileSync(indexPath, nextHtml.replace(/(["']\.?\/?sw\.js)\?v=[^"']+/g, `$1?v=${version}`));

const swPath = path.join(ROOT, "public", "sw.js");
const sw = fs.readFileSync(swPath, "utf8");
const nextSw = sw.replace(/const CACHE_NAME = "[^"]+";/, `const CACHE_NAME = "chati-ai-v${version}";`);
if (nextSw === sw && !sw.includes(`"chati-ai-v${version}"`)) throw new Error("CACHE_NAME not found in sw.js");
fs.writeFileSync(swPath, nextSw);

console.log(`Front end set to version ${version}`);
