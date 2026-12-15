import fs from "node:fs";
import path from "node:path";

const roots = ["src/app", "src/components"];
const extensions = new Set([".css", ".tsx", ".ts", ".jsx", ".js"]);
const scaleNames = new Set(["0", "1", "2", "3", "4", "6", "8", "12", "16", "24"]);
const allowedPixels = new Set(["4", "8", "12", "16", "24", "32", "48", "64", "96"]);
const problems = [];

function walk(directory) {
  if (!fs.existsSync(directory)) return;
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(fullPath);
    else if (extensions.has(path.extname(entry.name))) checkFile(fullPath);
  }
}

function checkFile(filePath) {
  const text = fs.readFileSync(filePath, "utf8");
  const relative = filePath.replaceAll("\\", "/");

  for (const match of text.matchAll(/#[0-9a-fA-F]{3,8}\b/g)) {
    problems.push(`${relative}: raw hex ${match[0]}`);
  }

  for (const match of text.matchAll(/(?:^|[\s:{;,])(?:p(?:x|y)?|m(?:x|y)?|gap|top|right|bottom|left)-(\d{1,3})\b/g)) {
    const value = match[1];
    if (!scaleNames.has(value)) problems.push(`${relative}: off-scale spacing utility ${match[0].trim()}`);
  }

  for (const match of text.matchAll(/(?:width|height|min-width|min-height|padding|margin|gap):\s*(\d+)px/g)) {
    if (!allowedPixels.has(match[1])) problems.push(`${relative}: off-scale spacing ${match[1]}px`);
  }
}

for (const root of roots) walk(root);

if (problems.length) {
  console.error("Design token check failed:");
  for (const problem of problems) console.error(`- ${problem}`);
  process.exit(1);
}

console.log("Design token check passed.");
