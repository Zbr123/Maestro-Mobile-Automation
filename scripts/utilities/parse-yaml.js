function parseYaml(text) {
  const root = {};
  const stack = [{ indent: -1, value: root }];
  const lines = text.split(/\r?\n/);

  function nextContent(start) {
    for (let i = start; i < lines.length; i++) {
      if (lines[i].trim() && !lines[i].trim().startsWith('#')) return lines[i];
    }
    return '';
  }

  function coerce(value) {
    if (value === 'true') return true;
    if (value === 'false') return false;
    if (/^-?\d+$/.test(value)) return Number(value);
    return value.replace(/^['"]|['"]$/g, '');
  }

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    if (!raw.trim() || raw.trim().startsWith('#')) continue;
    const indent = raw.match(/^ */)[0].length;
    const trimmed = raw.trim();
    while (stack.length > 1 && indent <= stack[stack.length - 1].indent) stack.pop();
    const parent = stack[stack.length - 1].value;

    if (trimmed.startsWith('- ')) {
      if (!Array.isArray(parent)) {
        throw new Error(`List item is not inside a list: ${trimmed}`);
      }
      parent.push(coerce(trimmed.slice(2).trim()));
      continue;
    }

    const splitAt = trimmed.indexOf(':');
    if (splitAt === -1) throw new Error(`Cannot parse: ${trimmed}`);
    const key = trimmed.slice(0, splitAt).trim();
    const rest = trimmed.slice(splitAt + 1).trim();
    if (Array.isArray(parent)) throw new Error(`Expected a list item near ${trimmed}`);

    if (!rest) {
      const upcoming = nextContent(i + 1).trim();
      const container = upcoming.startsWith('- ') ? [] : {};
      parent[key] = container;
      stack.push({ indent, value: container });
    } else {
      parent[key] = coerce(rest);
    }
  }

  return root;
}

module.exports = { parseYaml };
