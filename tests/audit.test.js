const { describe, it, before, after } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const CLI = path.join(__dirname, '..', 'src', 'index.js');
const TMP = path.join(__dirname, '..', '.test-project');

describe('sage audit', () => {
  before(() => {
    // Create a test project
    fs.mkdirSync(TMP, { recursive: true });
    fs.writeFileSync(path.join(TMP, 'README.md'), '# Test Project\n\nThis is a test project with enough content to pass the size check for the README.');
    fs.writeFileSync(path.join(TMP, '.gitignore'), 'node_modules/\n.env\n');
    fs.mkdirSync(path.join(TMP, 'tests'), { recursive: true });
    fs.writeFileSync(path.join(TMP, 'tests', 'test_example.py'), 'def test_pass(): assert True');
    fs.mkdirSync(path.join(TMP, '.github', 'workflows'), { recursive: true });
    fs.writeFileSync(path.join(TMP, '.github', 'workflows', 'ci.yml'), 'name: CI\non: push');
    fs.mkdirSync(path.join(TMP, '.git'), { recursive: true });
  });

  after(() => {
    fs.rmSync(TMP, { recursive: true, force: true });
  });

  it('should run without errors', () => {
    const output = execSync(`node ${CLI} audit ${TMP}`, { encoding: 'utf8' });
    assert.ok(output.includes('SAGE AUDIT'));
  });

  it('should detect existing README', () => {
    const output = execSync(`node ${CLI} audit ${TMP}`, { encoding: 'utf8' });
    assert.ok(output.includes('README.md exists'));
  });

  it('should detect test directory', () => {
    const output = execSync(`node ${CLI} audit ${TMP}`, { encoding: 'utf8' });
    assert.ok(output.includes('Test directory exists'));
  });

  it('should detect CI workflow', () => {
    const output = execSync(`node ${CLI} audit ${TMP}`, { encoding: 'utf8' });
    assert.ok(output.includes('GitHub Actions workflow'));
  });

  it('should show a score', () => {
    const output = execSync(`node ${CLI} audit ${TMP}`, { encoding: 'utf8' });
    assert.ok(output.includes('Overall Score:'));
  });

  it('should flag missing .env.example', () => {
    const output = execSync(`node ${CLI} audit ${TMP}`, { encoding: 'utf8' });
    assert.ok(output.includes('.env.example'));
  });
});

describe('sage doctor', () => {
  it('should detect Node.js', () => {
    const output = execSync(`node ${CLI} doctor`, { encoding: 'utf8' });
    assert.ok(output.includes('Node.js'));
  });

  it('should detect Git', () => {
    const output = execSync(`node ${CLI} doctor`, { encoding: 'utf8' });
    assert.ok(output.includes('Git'));
  });
});

describe('sage stats', () => {
  before(() => {
    fs.mkdirSync(TMP, { recursive: true });
    fs.writeFileSync(path.join(TMP, 'app.js'), 'console.log("hello");\nconsole.log("world");\n');
    fs.writeFileSync(path.join(TMP, 'utils.py'), 'def hello():\n    print("hi")\n');
  });

  after(() => {
    fs.rmSync(TMP, { recursive: true, force: true });
  });

  it('should count files and lines', () => {
    const output = execSync(`node ${CLI} stats ${TMP}`, { encoding: 'utf8' });
    assert.ok(output.includes('SAGE STATS'));
    assert.ok(output.includes('JavaScript') || output.includes('Python'));
  });
});

describe('sage --help', () => {
  it('should show help text', () => {
    const output = execSync(`node ${CLI} --help`, { encoding: 'utf8' });
    assert.ok(output.includes('sage-dev-cli'));
    assert.ok(output.includes('audit'));
    assert.ok(output.includes('init'));
    assert.ok(output.includes('doctor'));
    assert.ok(output.includes('stats'));
  });
});

describe('sage --version', () => {
  it('should show version', () => {
    const output = execSync(`node ${CLI} --version`, { encoding: 'utf8' });
    assert.ok(output.includes('1.0.0'));
  });
});
