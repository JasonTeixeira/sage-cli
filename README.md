# sage-dev-cli

Developer CLI for project health checks, scaffolding, and automation. Audits your repos for CI, tests, documentation, security, and dependency hygiene — then tells you exactly what to fix.

```
$ sage audit ./my-project

  ┌──────────────────────────────────┐
  │  SAGE AUDIT — my-project         │
  └──────────────────────────────────┘

  ✓ GitHub Actions workflow
  ✓ Test directory exists
  ✓ Test files present
  ✓ README.md exists
  ✗ Dockerfile
    → Add a Dockerfile for containerized builds
  ✗ .env.example for documentation
    → Add .env.example with placeholder values

  CI/CD            ████████░░ 80%
  Tests            ██████████ 100%
  Documentation    ████████░░ 80%
  Security         ██████░░░░ 60%

  Overall Score: 78/100
```

## Installation

```bash
# From npm
npm install -g sage-dev-cli

# Or run directly
npx sage-dev-cli audit .

# Or clone and link
git clone https://github.com/JasonTeixeira/sage-cli.git
cd sage-cli
npm link
```

## Commands

### `sage audit [path]`

Audit a project across 8 categories with 13 checks:

| Category | Checks |
|----------|--------|
| CI/CD | GitHub Actions workflow, Dockerfile |
| Tests | Test directory, test files present |
| Documentation | README.md, README size, LICENSE |
| Security | .gitignore, .env not committed, .env.example, no hardcoded secrets |
| Dependencies | Lock file (package-lock, pnpm-lock, poetry.lock) |
| Git | .git directory initialized |

Each check produces a pass/fail with a specific recommendation. Final score is weighted 0-100.

### `sage init <project-name>`

Scaffold a new project with best-practice configs:

- `.gitignore` (Node, Python, IDE, OS patterns)
- `.env.example` (template for environment variables)
- `.github/workflows/ci.yml` (GitHub Actions CI)
- `README.md` (template with setup/testing sections)
- `LICENSE` (MIT)
- `src/` and `tests/` directories
- Git initialized with first commit

### `sage doctor`

Check your development environment for required and optional tools:

```
$ sage doctor

  ✓ Node.js (required)        v20.11.0
  ✓ npm (required)            10.2.4
  ✓ Git (required)            git version 2.43.0
  ✓ Python                    Python 3.12.1
  ! Docker                    not installed (optional)
  ✓ Terraform                 Terraform v1.7.0
  ✓ GitHub CLI                gh version 2.40.1
```

### `sage stats [path]`

Show project statistics — files, lines of code, and language distribution:

```
$ sage stats .

  Language         Files    Lines  Distribution
  ───────────────────────────────────────────────
  JavaScript           5      420  ████████████████████ 65.2%
  Python               2      130  ██████ 20.2%
  YAML                 3       94  ████ 14.6%
  ───────────────────────────────────────────────
  Total               10      644
```

## Testing

```bash
node --test tests/audit.test.js
```

11 tests covering all 4 commands + help + version.

## Why I Built This

I audit my own repos before adding them to my portfolio. After doing it manually 20+ times, I automated it. Every check in `sage audit` comes from a real mistake I've seen (or made) — missing .gitignore, committed .env files, empty test directories, READMEs with one sentence.

If it saves you from looking unprofessional on a portfolio, it did its job.

## Author

**Jason Teixeira** — [sageideas.dev](https://sageideas.dev) | [GitHub](https://github.com/JasonTeixeira)
