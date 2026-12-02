const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { parseYaml } = require('../utilities/parse-yaml');

const root = path.resolve(__dirname, '..', '..');
const emulator = parseYaml(fs.readFileSync(path.join(root, 'config', 'environments', 'emulator.yaml'), 'utf8'));
let failed = 0;

function check(label, ok, detail) {
  console.log(`${ok ? 'OK ' : 'MISSING '} ${label}${detail ? `: ${detail}` : ''}`);
  if (!ok) failed += 1;
}

const java = spawnSync('java', ['-version'], { encoding: 'utf8' });
check('Java', java.status === 0, (java.stderr || java.stdout || '').split(/\r?\n/)[0]);

const maestro = path.join(process.env.LOCALAPPDATA || '', 'maestro-cli', 'maestro', 'bin', 'maestro.bat');
check('Maestro CLI', fs.existsSync(maestro), maestro);

const adb = path.join(process.env.LOCALAPPDATA || '', 'Android', 'Sdk', 'platform-tools', 'adb.exe');
check('adb', fs.existsSync(adb), adb);

const devices = spawnSync(adb, ['devices'], { encoding: 'utf8' }).stdout || '';
const online = devices.split(/\r?\n/).filter((line) => /^emulator-\d+\s+device/.test(line)).map((line) => line.split(/\s+/)[0]);
check('Android emulator', online.length > 0, online.join(', ') || 'start one in Android Studio');

const serial = online.find((id) => (spawnSync(adb, ['-s', id, 'shell', 'pm', 'path', emulator.appId], { encoding: 'utf8' }).stdout || '').includes(emulator.appId));
check(`Package ${emulator.appId}`, Boolean(serial), serial || 'not installed on the running emulators');
if (serial) {
  const size = (spawnSync(adb, ['-s', serial, 'shell', 'wm', 'size'], { encoding: 'utf8' }).stdout || '').trim();
  check('Screen size', size.includes(emulator.expectedResolution), `${serial} ${size}`);
}

process.exit(failed ? 1 : 0);
