// Makes art/share.png, the 1200x630 picture that shows when the site is shared.
// Add "banner" to make src/cover/linkedin-banner.png, 1584x396, instead.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const banner = process.argv[2] === "banner";
const out = path.resolve(here, banner ? "linkedin-banner.png" : "../../art/share.png");
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "share-"));
fs.rmSync(out, { force: true });
spawnSync("C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", [
  "--headless=new", "--disable-gpu", "--no-first-run", "--hide-scrollbars", "--force-device-scale-factor=1",
  "--allow-file-access-from-files", `--user-data-dir=${profile}`, `--window-size=${banner ? "1584,396" : "1200,630"}`,
  "--virtual-time-budget=4000", `--screenshot=${out}`, pathToFileURL(path.join(here, banner ? "banner.html" : "share.html")).href,
], { timeout: 40000 });
try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 8, retryDelay: 400 }); } catch {}
console.log(fs.existsSync(out) ? `${path.basename(out)}, ${Math.round(fs.statSync(out).size / 1024)} KB` : "No picture was made");
