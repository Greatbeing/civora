import { readFile, readdir } from "node:fs/promises";
import path from "node:path";

const outDir = path.resolve("apps/web/out");
const pagesBasePath = process.env.PAGES_BASE_PATH;
const pagesSiteUrl = process.env.PAGES_SITE_URL?.replace(/\/+$/, "");

if (pagesBasePath === undefined || !pagesSiteUrl) {
  throw new Error("PAGES_BASE_PATH and PAGES_SITE_URL must be set for the Pages export check.");
}

const requiredFiles = [
  "index.html",
  "zh/index.html",
  "en/index.html",
  "zh/questions/not-enough/index.html",
  "en/questions/not-enough/index.html",
  "art/hero-ink.jpg",
  "sitemap.xml",
  "robots.txt",
  "404.html",
];

const failures = [];
const contents = new Map();

for (const relativePath of requiredFiles) {
  const fullPath = path.join(outDir, relativePath);
  try {
    const content = await readFile(fullPath);
    if (relativePath.endsWith(".html") || relativePath.endsWith(".xml") || relativePath.endsWith(".txt")) {
      contents.set(relativePath, content.toString("utf8"));
    }
  } catch {
    failures.push(`Missing Pages output: ${relativePath}`);
  }
}

const rootHtml = contents.get("index.html") ?? "";
const zhHtml = contents.get("zh/index.html") ?? "";
const enHtml = contents.get("en/index.html") ?? "";
const questionHtml = contents.get("zh/questions/not-enough/index.html") ?? "";
const sitemap = contents.get("sitemap.xml") ?? "";
const robots = contents.get("robots.txt") ?? "";

const expectedContent = [
  ["relative Chinese root redirect", rootHtml, "url=./zh/"],
  ["relative English root link", rootHtml, 'href="./en/"'],
  ["localized Next.js asset prefix", zhHtml, `${pagesBasePath}/_next/`],
  ["public hero asset prefix", zhHtml, `${pagesBasePath}/art/hero-ink.jpg`],
  ["Chinese canonical URL", zhHtml, `${pagesSiteUrl}/zh`],
  ["English canonical URL", enHtml, `${pagesSiteUrl}/en`],
  ["question-page JSON-LD URL", questionHtml, `${pagesSiteUrl}/zh/questions/not-enough`],
  ["question-page JSON-LD block", questionHtml, "application/ld+json"],
  ["sitemap URL", sitemap, `${pagesSiteUrl}/zh`],
  ["robots sitemap URL", robots, `${pagesSiteUrl}/sitemap.xml`],
];

for (const [label, content, expected] of expectedContent) {
  if (!content.includes(expected)) failures.push(`Missing ${label}: ${expected}`);
}

const textExtensions = new Set([".html", ".xml", ".txt"]);
const stalePath = "ai-civilization-dialogue";
let scannedFiles = 0;

async function scanTextFiles(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      await scanTextFiles(fullPath);
      continue;
    }

    if (!textExtensions.has(path.extname(entry.name).toLowerCase())) continue;
    scannedFiles += 1;
    const text = await readFile(fullPath, "utf8");
    const index = text.indexOf(stalePath);
    if (index !== -1) {
      const line = text.slice(0, index).split("\n").length;
      failures.push(`Stale pre-rename path in ${path.relative(outDir, fullPath)}:${line}`);
    }
  }
}

await scanTextFiles(outDir);

if (failures.length > 0) {
  for (const failure of failures) console.error(`FAIL: ${failure}`);
  process.exitCode = 1;
} else {
  console.log(`Pages export verified: ${requiredFiles.length} required files; ${scannedFiles} text artifacts scanned.`);
}
