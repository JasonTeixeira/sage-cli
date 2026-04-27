/**
 * sage stats — Project statistics.
 *
 * Counts files, lines of code, and languages in a project.
 * Ignores node_modules, .git, and other non-source directories.
 */

const fs = require('fs');
const path = require('path');
const { color, box } = require('../utils/format');

const LANGUAGE_MAP = {
  '.js': 'JavaScript',
  '.jsx': 'JavaScript',
  '.ts': 'TypeScript',
  '.tsx': 'TypeScript',
  '.py': 'Python',
  '.rs': 'Rust',
  '.go': 'Go',
  '.java': 'Java',
  '.cs': 'C#',
  '.rb': 'Ruby',
  '.tf': 'Terraform',
  '.hcl': 'HCL',
  '.sql': 'SQL',
  '.sh': 'Shell',
  '.css': 'CSS',
  '.html': 'HTML',
  '.md': 'Markdown',
  '.json': 'JSON',
  '.yaml': 'YAML',
  '.yml': 'YAML',
  '.toml': 'TOML',
};

const IGNORE_DIRS = new Set([
  'node_modules', '.git', '.next', '__pycache__', 'dist', 'build',
  '.terraform', 'venv', '.venv', 'coverage', '.pytest_cache',
]);

function walkDir(dir, results = { files: 0, lines: 0, languages: {} }) {
  try {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (IGNORE_DIRS.has(entry.name) || entry.name.startsWith('.')) continue;
      const fullPath = path.join(dir, entry.name);

      if (entry.isDirectory()) {
        walkDir(fullPath, results);
      } else {
        const ext = path.extname(entry.name).toLowerCase();
        const lang = LANGUAGE_MAP[ext];
        if (!lang) continue;

        results.files++;
        try {
          const content = fs.readFileSync(fullPath, 'utf8');
          const lineCount = content.split('\n').length;
          results.lines += lineCount;

          if (!results.languages[lang]) {
            results.languages[lang] = { files: 0, lines: 0 };
          }
          results.languages[lang].files++;
          results.languages[lang].lines += lineCount;
        } catch {}
      }
    }
  } catch {}
  return results;
}

function stats(targetDir) {
  const dir = path.resolve(targetDir);
  const projectName = path.basename(dir);

  console.log(box(`SAGE STATS — ${projectName}`));
  console.log();

  const results = walkDir(dir);

  // Sort languages by lines of code
  const sorted = Object.entries(results.languages)
    .sort((a, b) => b[1].lines - a[1].lines);

  if (sorted.length === 0) {
    console.log(`  No source files found in ${dir}`);
    return;
  }

  const maxLines = sorted[0][1].lines;

  console.log(`  ${'Language'.padEnd(16)} ${'Files'.padStart(6)} ${'Lines'.padStart(8)}  Distribution`);
  console.log(`  ${'─'.repeat(55)}`);

  for (const [lang, data] of sorted) {
    const barLen = Math.max(1, Math.round((data.lines / maxLines) * 20));
    const bar = '█'.repeat(barLen);
    const pct = ((data.lines / results.lines) * 100).toFixed(1);
    console.log(`  ${lang.padEnd(16)} ${String(data.files).padStart(6)} ${String(data.lines).padStart(8)}  ${color.cyan}${bar}${color.reset} ${pct}%`);
  }

  console.log(`  ${'─'.repeat(55)}`);
  console.log(`  ${'Total'.padEnd(16)} ${String(results.files).padStart(6)} ${String(results.lines).padStart(8)}`);
  console.log();
}

module.exports = { stats };
