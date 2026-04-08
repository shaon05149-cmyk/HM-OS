#!/usr/bin/env node
// =============================================================================
//  extract.js — HM-OS Source Extractor
//  Place this file in the same directory as HM-OS-complete-source.txt
//  Then run:  node extract.js
// =============================================================================

const fs   = require("fs");
const path = require("path");

// ── Config ───────────────────────────────────────────────────────────────────
const SOURCE_FILE = "HM-OS-complete-source.txt";
const OUT_DIR     = ".";          // extract into current directory (change if needed)
const SEPARATOR   = "################################################################################";

// ── Helpers ──────────────────────────────────────────────────────────────────
function ensureDir(filePath) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function writeFile(relPath, content) {
  const abs = path.join(OUT_DIR, relPath);
  ensureDir(abs);
  // Strip exactly one leading blank line that follows the header block
  const trimmed = content.replace(/^\n/, "").replace(/\n$/, "");
  fs.writeFileSync(abs, trimmed + "\n", "utf8");
}

function parseColor(text) {
  return text === "green" ? "\x1b[32m" : text === "red" ? "\x1b[31m" : "\x1b[33m";
}
const RESET = "\x1b[0m";
const GREEN = "\x1b[32m";
const CYAN  = "\x1b[36m";
const BOLD  = "\x1b[1m";

// ── Main ─────────────────────────────────────────────────────────────────────
function main() {
  // 1. Read source
  if (!fs.existsSync(SOURCE_FILE)) {
    console.error(`\n${parseColor("red")}Error:${RESET} "${SOURCE_FILE}" not found.\n` +
      `Make sure extract.js is in the same folder as the source file.\n`);
    process.exit(1);
  }

  const raw   = fs.readFileSync(SOURCE_FILE, "utf8");
  const lines = raw.split("\n");

  console.log(`\n${BOLD}HM-OS Extractor${RESET}`);
  console.log(`Source : ${SOURCE_FILE}`);
  console.log(`Output : ${path.resolve(OUT_DIR)}\n`);

  // 2. Parse blocks
  // Structure:
  //   ####...####
  //   # FILE: <path>
  //   ####...####
  //   <content lines>
  //   (next ####...#### or EOF)

  const files   = [];   // { relPath, startLine, endLine (exclusive) }
  let   i       = 0;

  while (i < lines.length) {
    if (lines[i] === SEPARATOR) {
      // Peek at next line for "# FILE: ..."
      const headerLine = lines[i + 1] || "";
      const match      = headerLine.match(/^#\s+FILE:\s+(.+)$/);
      if (match && lines[i + 2] === SEPARATOR) {
        const relPath   = match[1].trim();
        const contentStart = i + 3;          // line after closing ####

        // Find the end of this file's content (next SEPARATOR block or EOF)
        let contentEnd = lines.length;
        for (let j = contentStart; j < lines.length; j++) {
          if (lines[j] === SEPARATOR) {
            // Make sure the line after is another # FILE: or end-of-source marker
            const peek = lines[j + 1] || "";
            if (peek.startsWith("# FILE:") || peek.startsWith("  END OF SOURCE")) {
              contentEnd = j;
              break;
            }
          }
        }

        files.push({ relPath, contentStart, contentEnd });
        i = contentStart;   // jump into content; outer loop will continue
        continue;
      }
    }
    i++;
  }

  if (files.length === 0) {
    console.error("No FILE blocks found. Is this the right source file?");
    process.exit(1);
  }

  console.log(`Found ${BOLD}${files.length}${RESET} files to extract.\n`);

  // 3. Write files
  let written = 0;
  let skipped = 0;

  for (const { relPath, contentStart, contentEnd } of files) {
    const content = lines.slice(contentStart, contentEnd).join("\n");

    // Skip if already exists and identical (idempotent re-runs)
    const abs = path.join(OUT_DIR, relPath);
    if (fs.existsSync(abs)) {
      const existing = fs.readFileSync(abs, "utf8");
      const expected = content.replace(/^\n/, "").replace(/\n$/, "") + "\n";
      if (existing === expected) {
        console.log(`  ${"\x1b[90m"}skip  ${relPath}${RESET}`);
        skipped++;
        continue;
      }
    }

    try {
      writeFile(relPath, content);
      console.log(`  ${GREEN}write${RESET} ${relPath}`);
      written++;
    } catch (err) {
      console.error(`  \x1b[31merror\x1b[0m ${relPath}: ${err.message}`);
    }
  }

  // 4. Summary
  console.log(`\n${"─".repeat(60)}`);
  console.log(`${GREEN}✓${RESET} Done. Written: ${BOLD}${written}${RESET}  Skipped (unchanged): ${skipped}`);

  if (written > 0 || skipped === files.length) {
    console.log(`\n${CYAN}Next steps:${RESET}`);
    console.log(`  1.  cp env.example .env     # then set DATABASE_URL`);
    console.log(`  2.  npm install`);
    console.log(`  3.  npm run db:generate`);
    console.log(`  4.  npm run db:migrate`);
    console.log(`  5.  npm run db:seed`);
    console.log(`  6.  npm run dev   →   http://localhost:3000\n`);
  }
}

main();
