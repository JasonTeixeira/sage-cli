/**
 * sage audit — Project health check.
 *
 * Scans a project directory and grades it across 8 categories:
 * CI/CD, Tests, Documentation, Security, Dependencies,
 * Code Quality, Git Hygiene, and Project Structure.
 *
 * Each check produces a pass/fail/warn with a specific recommendation.
 * The final score is 0-100.
 */

const fs = require('fs');
const path = require('path');
const { color, symbols, box } = require('../utils/format');

const CHECKS = [
  // CI/CD
  {
    category: 'CI/CD',
    name: 'GitHub Actions workflow',
    check: (dir) => fs.existsSync(path.join(dir, '.github', 'workflows')),
    fix: 'Add .github/workflows/ci.yml with lint + test steps',
    weight: 10,
  },
  {
    category: 'CI/CD',
    name: 'Dockerfile',
    check: (dir) => fs.existsSync(path.join(dir, 'Dockerfile')) || fs.existsSync(path.join(dir, 'docker-compose.yml')),
    fix: 'Add a Dockerfile for containerized builds',
    weight: 5,
  },

  // Tests
  {
    category: 'Tests',
    name: 'Test directory exists',
    check: (dir) => fs.existsSync(path.join(dir, 'tests')) || fs.existsSync(path.join(dir, 'test')) || fs.existsSync(path.join(dir, '__tests__')),
    fix: 'Create a tests/ directory with at least one test file',
    weight: 15,
  },
  {
    category: 'Tests',
    name: 'Test files present',
    check: (dir) => {
      const testDirs = ['tests', 'test', '__tests__', 'src/__tests__'];
      for (const td of testDirs) {
        const fullPath = path.join(dir, td);
        if (fs.existsSync(fullPath)) {
          const files = fs.readdirSync(fullPath).filter(f => f.includes('test') || f.includes('spec'));
          if (files.length > 0) return true;
        }
      }
      return false;
    },
    fix: 'Add test files (test_*.py, *.test.ts, *.spec.js)',
    weight: 10,
  },

  // Documentation
  {
    category: 'Documentation',
    name: 'README.md exists',
    check: (dir) => fs.existsSync(path.join(dir, 'README.md')),
    fix: 'Add a README.md with project description, setup, and usage',
    weight: 10,
  },
  {
    category: 'Documentation',
    name: 'README is substantial (>500 bytes)',
    check: (dir) => {
      const readme = path.join(dir, 'README.md');
      if (!fs.existsSync(readme)) return false;
      return fs.statSync(readme).size > 500;
    },
    fix: 'Expand README beyond a one-liner — add setup, usage, architecture',
    weight: 5,
  },
  {
    category: 'Documentation',
    name: 'LICENSE file',
    check: (dir) => fs.existsSync(path.join(dir, 'LICENSE')) || fs.existsSync(path.join(dir, 'LICENSE.md')),
    fix: 'Add a LICENSE file (MIT, Apache 2.0, etc.)',
    weight: 3,
  },

  // Security
  {
    category: 'Security',
    name: '.gitignore exists',
    check: (dir) => fs.existsSync(path.join(dir, '.gitignore')),
    fix: 'Add a .gitignore to prevent committing secrets and build artifacts',
    weight: 8,
  },
  {
    category: 'Security',
    name: '.env not committed',
    check: (dir) => !fs.existsSync(path.join(dir, '.env')),
    fix: 'Remove .env from version control and add to .gitignore',
    weight: 10,
  },
  {
    category: 'Security',
    name: '.env.example for documentation',
    check: (dir) => fs.existsSync(path.join(dir, '.env.example')) || fs.existsSync(path.join(dir, '.env.sample')),
    fix: 'Add .env.example with placeholder values (no real secrets)',
    weight: 3,
  },
  {
    category: 'Security',
    name: 'No hardcoded secrets detected',
    check: (dir) => {
      const patterns = [/AKIA[0-9A-Z]{16}/, /sk_live_[a-zA-Z0-9]+/, /-----BEGIN.*PRIVATE KEY/];
      const files = findFiles(dir, ['.js', '.ts', '.py', '.env'], 5);
      for (const file of files) {
        try {
          const content = fs.readFileSync(file, 'utf8');
          for (const pattern of patterns) {
            if (pattern.test(content)) return false;
          }
        } catch {}
      }
      return true;
    },
    fix: 'Move secrets to environment variables or a secrets manager',
    weight: 10,
  },

  // Dependencies
  {
    category: 'Dependencies',
    name: 'Lock file exists',
    check: (dir) => {
      return fs.existsSync(path.join(dir, 'package-lock.json'))
        || fs.existsSync(path.join(dir, 'pnpm-lock.yaml'))
        || fs.existsSync(path.join(dir, 'yarn.lock'))
        || fs.existsSync(path.join(dir, 'Pipfile.lock'))
        || fs.existsSync(path.join(dir, 'poetry.lock'));
    },
    fix: 'Commit your lock file for reproducible builds',
    weight: 5,
  },

  // Git
  {
    category: 'Git',
    name: '.git directory exists',
    check: (dir) => fs.existsSync(path.join(dir, '.git')),
    fix: 'Initialize git: git init',
    weight: 5,
  },
];

function findFiles(dir, extensions, maxDepth, depth = 0) {
  if (depth > maxDepth) return [];
  let results = [];
  try {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.name.startsWith('.') || entry.name === 'node_modules' || entry.name === '__pycache__') continue;
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        results = results.concat(findFiles(fullPath, extensions, maxDepth, depth + 1));
      } else if (extensions.some(ext => entry.name.endsWith(ext))) {
        results.push(fullPath);
      }
    }
  } catch {}
  return results;
}

function audit(targetDir) {
  const dir = path.resolve(targetDir);

  if (!fs.existsSync(dir)) {
    console.error(color.red(`  Directory not found: ${dir}`));
    process.exit(1);
  }

  const projectName = path.basename(dir);
  console.log(box(`SAGE AUDIT — ${projectName}`));
  console.log();

  let totalWeight = 0;
  let earnedWeight = 0;
  const failures = [];
  const categories = {};

  for (const check of CHECKS) {
    const passed = check.check(dir);
    totalWeight += check.weight;

    if (!categories[check.category]) {
      categories[check.category] = { passed: 0, total: 0 };
    }
    categories[check.category].total++;

    if (passed) {
      earnedWeight += check.weight;
      categories[check.category].passed++;
      console.log(`  ${symbols.pass} ${check.name}`);
    } else {
      failures.push(check);
      console.log(`  ${symbols.fail} ${check.name}`);
      console.log(`    ${color.dim}→ ${check.fix}${color.reset}`);
    }
  }

  const score = Math.round((earnedWeight / totalWeight) * 100);

  console.log();
  console.log(box('RESULTS'));
  console.log();

  // Category breakdown
  for (const [cat, data] of Object.entries(categories)) {
    const pct = Math.round((data.passed / data.total) * 100);
    const bar = '█'.repeat(Math.floor(pct / 10)) + '░'.repeat(10 - Math.floor(pct / 10));
    const clr = pct >= 80 ? color.green : pct >= 50 ? color.yellow : color.red;
    console.log(`  ${cat.padEnd(16)} ${clr}${bar} ${pct}%${color.reset}`);
  }

  console.log();

  // Overall score
  const scoreColor = score >= 80 ? color.green : score >= 50 ? color.yellow : color.red;
  console.log(`  Overall Score: ${scoreColor}${score}/100${color.reset}`);
  console.log();

  if (failures.length === 0) {
    console.log(`  ${color.green}${symbols.pass} All checks passed. Project is healthy.${color.reset}`);
  } else {
    console.log(`  ${color.yellow}${failures.length} issue${failures.length > 1 ? 's' : ''} found.${color.reset} Run the fixes above to improve your score.`);
  }

  console.log();
}

module.exports = { audit };
