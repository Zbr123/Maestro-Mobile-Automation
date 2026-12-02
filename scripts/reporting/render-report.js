const fs = require('fs');
const path = require('path');

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function readJunit(file) {
  if (!fs.existsSync(file)) return [];
  const xml = fs.readFileSync(file, 'utf8');
  const cases = [];
  const pattern = /<testcase\b([^>]*)>([\s\S]*?)<\/testcase>|<testcase\b([^>]*)\/>/g;
  let match;
  while ((match = pattern.exec(xml))) {
    const attrs = match[1] || match[3] || '';
    const body = match[2] || '';
    const name = /name="([^"]*)"/.exec(attrs)?.[1] || 'Unnamed flow';
    const time = /time="([^"]*)"/.exec(attrs)?.[1] || '';
    let status = 'passed';
    let reason = '';
    if (/<skipped\b/.test(body)) {
      status = 'blocked';
      reason = /message="([^"]*)"/.exec(body)?.[1] || 'Skipped';
    } else if (/<failure\b/.test(body)) {
      status = 'failed';
      reason = /message="([^"]*)"/.exec(body)?.[1] || 'Failed';
      const inner = /<failure\b[^>]*>([\s\S]*?)<\/failure>/.exec(body)?.[1] || '';
      if (inner.trim()) reason = `${reason} ${inner.trim()}`;
    }
    cases.push({ name, time, status, reason: reason.trim() });
  }
  return cases;
}

function render({ runDir, suite, startedAt, durationMs, environment, cases }) {
  const counts = { passed: 0, failed: 0, blocked: 0 };
  for (const item of cases) counts[item.status] = (counts[item.status] || 0) + 1;
  const rows = cases.map((item) => `
    <tr>
      <td>${escapeHtml(item.name)}</td>
      <td class="${item.status}">${item.status}</td>
      <td>${escapeHtml(item.time)}</td>
      <td>${escapeHtml(item.reason)}</td>
    </tr>`).join('');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Noah Cares ${escapeHtml(suite)} report</title>
  <style>
    body { font-family: Segoe UI, sans-serif; margin: 32px; color: #1c2834; }
    h1 { margin-bottom: 4px; }
    .meta { color: #52616f; margin-bottom: 24px; }
    .cards { display: flex; gap: 12px; margin: 16px 0 24px; }
    .card { border: 1px solid #d5dee7; border-radius: 8px; padding: 12px 16px; min-width: 120px; }
    .passed { color: #0d7a45; } .failed { color: #b42318; } .blocked { color: #9a6700; }
    table { border-collapse: collapse; width: 100%; }
    th, td { border-bottom: 1px solid #e4ebf1; text-align: left; padding: 8px; vertical-align: top; }
    th { background: #f4f7fa; }
    pre { background: #f4f7fa; padding: 12px; white-space: pre-wrap; }
  </style>
</head>
<body>
  <h1>Noah Cares mobile automation</h1>
  <p class="meta">${escapeHtml(suite)} · ${escapeHtml(startedAt)} · ${(durationMs / 1000).toFixed(1)}s</p>
  <div class="cards">
    <div class="card"><strong>${cases.length}</strong><div>Flows</div></div>
    <div class="card passed"><strong>${counts.passed || 0}</strong><div>Passed</div></div>
    <div class="card failed"><strong>${counts.failed || 0}</strong><div>Failed</div></div>
    <div class="card blocked"><strong>${counts.blocked || 0}</strong><div>Blocked</div></div>
  </div>
  <table>
    <thead><tr><th>Flow</th><th>Result</th><th>Seconds</th><th>Notes</th></tr></thead>
    <tbody>${rows || '<tr><td colspan="4">No flows were recorded.</td></tr>'}</tbody>
  </table>
  <h2>Environment</h2>
  <pre>${escapeHtml(environment)}</pre>
</body>
</html>`;

  fs.writeFileSync(path.join(runDir, 'index.html'), html);
  return { counts, total: cases.length };
}

module.exports = { render, readJunit };
