#!/usr/bin/env node

/**
 * sage-dev-cli — Developer CLI for project health and automation.
 *
 * Commands:
 *   sage audit     — Audit a project for CI, tests, docs, security
 *   sage init      — Scaffold a new project with CI, linting, and hooks
 *   sage doctor    — Check your dev environment for required tools
 *   sage stats     — Show project statistics (files, lines, languages)
 *
 * Built by Jason Teixeira — sageideas.dev
 */

const { audit } = require('./commands/audit');
const { init } = require('./commands/init');
const { doctor } = require('./commands/doctor');
const { stats } = require('./commands/stats');

const VERSION = '1.0.0';

const HELP = `
  sage-dev-cli v${VERSION}

  Usage: sage <command> [options]

  Commands:
    audit     Audit project health (CI, tests, docs, security, dependencies)
    init      Scaffold a new project with best-practice configs
    doctor    Check dev environment for required tools
    stats     Show project statistics

  Options:
    --help    Show this help message
    --version Show version

  Examples:
    sage audit                  # Audit current directory
    sage audit ./my-project     # Audit a specific path
    sage init my-new-project    # Scaffold a new project
    sage doctor                 # Check your environment
    sage stats                  # Show project stats

  Built by Jason Teixeira — https://sageideas.dev
`;

function main() {
  const args = process.argv.slice(2);
  const command = args[0];

  if (!command || command === '--help' || command === '-h') {
    console.log(HELP);
    process.exit(0);
  }

  if (command === '--version' || command === '-v') {
    console.log(`sage-dev-cli v${VERSION}`);
    process.exit(0);
  }

  const target = args[1] || '.';

  switch (command) {
    case 'audit':
      audit(target);
      break;
    case 'init':
      init(target);
      break;
    case 'doctor':
      doctor();
      break;
    case 'stats':
      stats(target);
      break;
    default:
      console.error(`  Unknown command: ${command}\n  Run "sage --help" for usage.`);
      process.exit(1);
  }
}

main();
