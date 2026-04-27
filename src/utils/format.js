/**
 * Terminal formatting utilities.
 * Colors, symbols, and box drawing for consistent CLI output.
 */

const color = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
  dim: '\x1b[2m',
  bold: '\x1b[1m',
};

const symbols = {
  pass: `${color.green}✓${color.reset}`,
  fail: `${color.red}✗${color.reset}`,
  warn: `${color.yellow}!${color.reset}`,
  arrow: '→',
};

function box(text) {
  const width = text.length + 4;
  const top = `  ┌${'─'.repeat(width)}┐`;
  const mid = `  │  ${text}  │`;
  const bot = `  └${'─'.repeat(width)}┘`;
  return `${top}\n${mid}\n${bot}`;
}

module.exports = { color, symbols, box };
