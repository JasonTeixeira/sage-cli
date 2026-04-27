/**
 * sage doctor — Check dev environment for required tools.
 *
 * Verifies that essential development tools are installed
 * and accessible from the command line.
 */

const { execSync } = require('child_process');
const { color, symbols, box } = require('../utils/format');

const TOOLS = [
  { name: 'Node.js', command: 'node --version', required: true },
  { name: 'npm', command: 'npm --version', required: true },
  { name: 'Git', command: 'git --version', required: true },
  { name: 'Python', command: 'python3 --version', required: false },
  { name: 'Docker', command: 'docker --version', required: false },
  { name: 'Terraform', command: 'terraform --version', required: false },
  { name: 'GitHub CLI', command: 'gh --version', required: false },
  { name: 'AWS CLI', command: 'aws --version', required: false },
];

function checkTool(tool) {
  try {
    const output = execSync(tool.command, { encoding: 'utf8', timeout: 5000, stdio: ['pipe', 'pipe', 'pipe'] });
    const version = output.trim().split('\n')[0];
    return { installed: true, version };
  } catch {
    return { installed: false, version: null };
  }
}

function doctor() {
  console.log(box('SAGE DOCTOR — Environment Check'));
  console.log();

  let allRequired = true;

  for (const tool of TOOLS) {
    const result = checkTool(tool);
    const label = tool.required ? `${tool.name} (required)` : tool.name;

    if (result.installed) {
      console.log(`  ${symbols.pass} ${label.padEnd(25)} ${color.dim}${result.version}${color.reset}`);
    } else if (tool.required) {
      console.log(`  ${symbols.fail} ${label.padEnd(25)} ${color.red}not found${color.reset}`);
      allRequired = false;
    } else {
      console.log(`  ${symbols.warn} ${label.padEnd(25)} ${color.dim}not installed (optional)${color.reset}`);
    }
  }

  console.log();
  if (allRequired) {
    console.log(`  ${color.green}${symbols.pass} All required tools are installed.${color.reset}`);
  } else {
    console.log(`  ${color.red}${symbols.fail} Some required tools are missing.${color.reset}`);
  }
  console.log();
}

module.exports = { doctor };
