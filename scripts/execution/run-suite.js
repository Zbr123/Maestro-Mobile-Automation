const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { parseYaml } = require('../utilities/parse-yaml');
const { render, readJunit } = require('../reporting/render-report');

const root = path.resolve(__dirname, '..', '..');
const secretKeys = ['CLIENT_EMAIL', 'CLIENT_PASSWORD', 'DRIVER_EMAIL', 'DRIVER_PASSWORD'];

function loadDotEnv() {
  const file = path.join(root, '.env');
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq < 1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (value && process.env[key] === undefined) process.env[key] = value;
  }
}

loadDotEnv();

const execution = parseYaml(fs.readFileSync(path.join(root, 'config', 'execution-config.yaml'), 'utf8'));
const tests = parseYaml(fs.readFileSync(path.join(root, 'config', 'test-config.yaml'), 'utf8'));
const emulator = parseYaml(fs.readFileSync(path.join(root, 'config', 'environments', 'emulator.yaml'), 'utf8'));

function fail(message, code = 1) {
  console.error(message);
  process.exit(code);
}

function adb() {
  const sdk = process.env.ANDROID_HOME || path.join(process.env.LOCALAPPDATA || '', 'Android', 'Sdk');
  const exe = path.join(sdk, 'platform-tools', 'adb.exe');
  if (!fs.existsSync(exe)) fail(`adb was not found at ${exe}`);
  return exe;
}

function run(command, args) {
  const result = command.toLowerCase().endsWith('.bat')
    ? spawnSync('cmd.exe', ['/c', command, ...args], { encoding: 'utf8' })
    : spawnSync(command, args, { encoding: 'utf8' });
  return `${result.stdout || ''}${result.stderr || ''}`.trim();
}

function withJava(env) {
  if (env.JAVA_HOME) return env;
  const located = spawnSync('where.exe', ['java'], { encoding: 'utf8' });
  const javaPath = (located.stdout || '').split(/\r?\n/).map((line) => line.trim()).find(Boolean);
  if (!javaPath) return env;
  return { ...env, JAVA_HOME: path.dirname(path.dirname(javaPath)) };
}

function maestroCommand() {
  const bundled = path.join(process.env.LOCALAPPDATA || '', 'maestro-cli', 'maestro', 'bin', 'maestro.bat');
  if (fs.existsSync(bundled)) return bundled;
  fail('Maestro CLI was not found. Install it and retry.');
}

function deviceId() {
  const lines = run(adb(), ['devices'])
    .split(/\r?\n/)
    .filter((line) => /^emulator-\d+\s+device/.test(line))
    .map((line) => line.split(/\s+/)[0]);
  if (!lines.length) fail('No running Android emulator was found.');
  const withApp = lines.filter((serial) => run(adb(), ['-s', serial, 'shell', 'pm', 'path', emulator.appId]).includes(emulator.appId));
  if (withApp.length === 1) return withApp[0];
  if (withApp.length > 1) fail(`More than one emulator has ${emulator.appId}: ${withApp.join(', ')}`);
  fail(`${emulator.appId} is not installed on ${lines.join(', ')}`);
}

function stamp() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
}

function environmentText(device) {
  return [
    `device: ${device}`,
    `package: ${emulator.appId}`,
    `activity: ${emulator.activity}`,
    `resolution: ${run(adb(), ['-s', device, 'shell', 'wm', 'size'])}`,
    `density: ${run(adb(), ['-s', device, 'shell', 'wm', 'density'])}`,
    `maestro: ${run(maestroCommand(), ['--version'])}`,
    `node: ${process.version}`,
  ].join('\n');
}

function networkUp(device) {
  const probe = run(adb(), ['-s', device, 'shell', `toybox nc -z -w 5 ${emulator.apiHost} 443; echo EXIT:$?`]);
  return /EXIT:0/.test(probe);
}

function redacted(text) {
  let output = text;
  for (const key of secretKeys) {
    if (process.env[key]) output = output.split(process.env[key]).join(`[REDACTED_${key}]`);
  }
  return output;
}

function writeBlocked(runDir, suiteName, reason, environment, started) {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<testsuite name="${suiteName}" tests="1" failures="0" skipped="1">
  <testcase name="${suiteName}" classname="blocked">
    <skipped message="${reason.replace(/"/g, '&quot;')}"/>
  </testcase>
</testsuite>`;
  fs.writeFileSync(path.join(runDir, 'junit.xml'), xml);
  fs.writeFileSync(path.join(runDir, 'environment.txt'), environment);
  const summary = render({
    runDir,
    suite: suiteName,
    startedAt: started.toISOString(),
    durationMs: Date.now() - started.getTime(),
    environment: `${environment}\n\nBlocked: ${reason}`,
    cases: readJunit(path.join(runDir, 'junit.xml')),
  });
  console.log(reason);
  console.log(`Report: ${path.join(runDir, 'index.html')}`);
  return summary;
}

function selectedSuite() {
  const args = process.argv.slice(2);
  if (args[0] === '--flow') {
    if (!args[1]) fail('Usage: npm run test:flow -- .maestro/flows/authentication/login-screen.yaml');
    return { name: 'flow', flow: args[1] };
  }
  const name = args[0];
  if (!name || !execution.suites[name]) {
    fail(`Unknown suite "${name || ''}". Choose: ${Object.keys(execution.suites).join(', ')}`);
  }
  return { name, ...execution.suites[name] };
}

function main() {
  const suite = selectedSuite();
  const device = deviceId();
  const started = new Date();
  const runDir = path.join(root, 'reports', 'runs', `${stamp()}-${suite.name}`);
  fs.mkdirSync(runDir, { recursive: true });
  const environment = environmentText(device);

  if (suite.requiresEnv) {
    const missing = suite.requiresEnv.filter((key) => !process.env[key]);
    if (missing.length) {
      writeBlocked(runDir, suite.name, `Missing environment: ${missing.join(', ')}`, environment, started);
      process.exit(2);
    }
  }
  if (suite.requiresNetwork && !networkUp(device)) {
    writeBlocked(
      runDir,
      suite.name,
      `Emulator ${device} cannot open port 443 on ${emulator.apiHost}.`,
      environment,
      started
    );
    process.exit(2);
  }

  run(adb(), ['-s', device, 'shell', 'am', 'force-stop', 'io.appium.uiautomator2.server']);
  run(adb(), ['-s', device, 'shell', 'am', 'force-stop', 'io.appium.uiautomator2.server.test']);

  const flowPath = suite.flow || '';
  const accountSuite = ['driver', 'client', 'journey'].includes(suite.name)
    || flowPath.includes(`${path.sep}driver${path.sep}`)
    || flowPath.includes('/driver/')
    || flowPath.includes(`${path.sep}client${path.sep}`)
    || flowPath.includes('/client/');
  for (const permission of [
    'android.permission.ACCESS_FINE_LOCATION',
    'android.permission.ACCESS_COARSE_LOCATION',
    'android.permission.ACCESS_BACKGROUND_LOCATION',
    'android.permission.POST_NOTIFICATIONS',
  ]) {
    run(adb(), ['-s', device, 'shell', 'pm', 'grant', emulator.appId, permission]);
  }
  run(adb(), ['-s', device, 'shell', 'settings', 'put', 'secure', 'location_mode', '3']);
  run(adb(), ['-s', device, 'shell', 'cmd', 'appops', 'set', emulator.appId, 'ACCESS_FINE_LOCATION', 'allow']);
  run(adb(), ['-s', device, 'shell', 'cmd', 'appops', 'set', emulator.appId, 'ACCESS_COARSE_LOCATION', 'allow']);
  run(adb(), ['-s', device, 'shell', 'cmd', 'appops', 'set', emulator.appId, 'ACCESS_BACKGROUND_LOCATION', 'allow']);
  const exclude = new Set(accountSuite ? [] : (execution.defaultExcludeTags || []));
  for (const tag of suite.excludeTags || []) exclude.add(tag);

  let target = path.join(root, '.maestro');
  if (suite.flow) target = path.resolve(root, suite.flow);
  else if (suite.name === 'driver') target = path.join(root, '.maestro', 'flows', 'driver');
  else if (suite.name === 'client') target = path.join(root, '.maestro', 'flows', 'client');

  const args = [
    '/c', maestroCommand(), 'test',
    '--device', device,
    '--format', 'junit',
    '--output', path.join(runDir, 'junit.xml'),
    '--test-output-dir', path.join(runDir, 'maestro'),
  ];
  for (const [key, value] of Object.entries(tests.env || {})) {
    args.push('--env', `${key}=${value}`);
  }
  for (const key of secretKeys) {
    if (process.env[key]) args.push('--env', `${key}=${process.env[key]}`);
  }
  if (suite.includeTags?.length && !suite.flow) {
    args.push('--include-tags', suite.includeTags.join(','));
  }
  if (exclude.size) args.push('--exclude-tags', [...exclude].join(','));
  args.push(target);

  const result = spawnSync('cmd.exe', args, {
    cwd: root,
    encoding: 'utf8',
    env: withJava({
      ...process.env,
      ANDROID_HOME: process.env.ANDROID_HOME || path.join(process.env.LOCALAPPDATA, 'Android', 'Sdk'),
      ANDROID_SDK_ROOT: process.env.ANDROID_SDK_ROOT || process.env.ANDROID_HOME || path.join(process.env.LOCALAPPDATA, 'Android', 'Sdk'),
      MAESTRO_CLI_NO_ANALYTICS: '1',
    }),
  });
  const log = redacted(`${result.stdout || ''}\n${result.stderr || ''}`);
  fs.writeFileSync(path.join(runDir, 'execution.log'), log);
  fs.writeFileSync(path.join(runDir, 'environment.txt'), environment);
  process.stdout.write(log);
  const summary = render({
    runDir,
    suite: suite.name,
    startedAt: started.toISOString(),
    durationMs: Date.now() - started.getTime(),
    environment,
    cases: readJunit(path.join(runDir, 'junit.xml')),
  });
  console.log(`\nPassed ${summary.counts.passed || 0}, failed ${summary.counts.failed || 0}, blocked ${summary.counts.blocked || 0}`);
  console.log(`Report: ${path.join(runDir, 'index.html')}`);
  process.exit(result.status || 0);
}

main();
