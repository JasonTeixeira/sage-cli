/**
 * sage init — Scaffold a new project with best-practice configs.
 *
 * Creates a project directory with:
 * - .gitignore
 * - .env.example
 * - GitHub Actions CI workflow
 * - README template
 * - LICENSE (MIT)
 * - Basic project structure
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const { color, symbols, box } = require('../utils/format');

const GITIGNORE = `# Dependencies
node_modules/
__pycache__/
venv/
.venv/

# Environment
.env
.env.local
.env.production

# Build
dist/
build/
.next/
*.egg-info/

# IDE
.idea/
.vscode/
*.swp

# OS
.DS_Store
Thumbs.db

# Test
.coverage
htmlcov/
.pytest_cache/

# Secrets
*.pem
*.key
`;

const ENV_EXAMPLE = `# Application
NODE_ENV=development
PORT=3000

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/dbname

# API Keys (get your own)
# API_KEY=your_key_here
`;

const CI_WORKFLOW = `name: CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - run: npm ci
      - run: npm test
`;

function init(projectName) {
  if (projectName === '.') {
    console.error(`  ${symbols.fail} Please specify a project name: sage init my-project`);
    process.exit(1);
  }

  const dir = path.resolve(projectName);

  if (fs.existsSync(dir)) {
    console.error(`  ${symbols.fail} Directory already exists: ${projectName}`);
    process.exit(1);
  }

  console.log(box(`SAGE INIT — ${projectName}`));
  console.log();

  // Create directories
  fs.mkdirSync(path.join(dir, '.github', 'workflows'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'src'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'tests'), { recursive: true });
  console.log(`  ${symbols.pass} Created project structure`);

  // Write files
  fs.writeFileSync(path.join(dir, '.gitignore'), GITIGNORE);
  console.log(`  ${symbols.pass} Added .gitignore`);

  fs.writeFileSync(path.join(dir, '.env.example'), ENV_EXAMPLE);
  console.log(`  ${symbols.pass} Added .env.example`);

  fs.writeFileSync(path.join(dir, '.github', 'workflows', 'ci.yml'), CI_WORKFLOW);
  console.log(`  ${symbols.pass} Added GitHub Actions CI`);

  const readme = `# ${projectName}\n\nDescription here.\n\n## Setup\n\n\`\`\`bash\nnpm install\nnpm run dev\n\`\`\`\n\n## Testing\n\n\`\`\`bash\nnpm test\n\`\`\`\n`;
  fs.writeFileSync(path.join(dir, 'README.md'), readme);
  console.log(`  ${symbols.pass} Added README.md`);

  const license = `MIT License\n\nCopyright (c) ${new Date().getFullYear()} Jason Teixeira\n\nPermission is hereby granted, free of charge, to any person obtaining a copy\nof this software and associated documentation files (the "Software"), to deal\nin the Software without restriction, including without limitation the rights\nto use, copy, modify, merge, publish, distribute, sublicense, and/or sell\ncopies of the Software, and to permit persons to whom the Software is\nfurnished to do so, subject to the following conditions:\n\nThe above copyright notice and this permission notice shall be included in all\ncopies or substantial portions of the Software.\n\nTHE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR\nIMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,\nFITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE\nAUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER\nLIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,\nOUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE\nSOFTWARE.\n`;
  fs.writeFileSync(path.join(dir, 'LICENSE'), license);
  console.log(`  ${symbols.pass} Added MIT LICENSE`);

  // Git init
  try {
    execSync('git init', { cwd: dir, stdio: 'pipe' });
    execSync('git add -A', { cwd: dir, stdio: 'pipe' });
    execSync('git commit -m "Initial commit (scaffolded by sage-cli)"', { cwd: dir, stdio: 'pipe' });
    console.log(`  ${symbols.pass} Initialized git with first commit`);
  } catch {
    console.log(`  ${symbols.warn} Git init skipped (git not available)`);
  }

  console.log();
  console.log(`  ${color.green}Project created: ${projectName}${color.reset}`);
  console.log(`  ${color.dim}cd ${projectName} && npm init -y${color.reset}`);
  console.log();
}

module.exports = { init };
