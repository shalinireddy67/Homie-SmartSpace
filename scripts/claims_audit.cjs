const fs = require('fs');
const path = require('path');

const keywords = ['60 FPS', 'instant', 'real device', 'hardware', 'secure', 'trusted', 'customers'];

function walk(dir) {
  let files = [];
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    if (item.name === 'node_modules' || item.name === '.git' || item.name === 'dist' || item.name === '.system_generated') continue;
    const fullPath = path.join(dir, item.name);
    if (item.isDirectory()) {
      files = files.concat(walk(fullPath));
    } else if (item.name.endsWith('.tsx') || item.name.endsWith('.ts') || item.name.endsWith('.md') || item.name.endsWith('.html')) {
      files.push(fullPath);
    }
  }
  return files;
}

const files = walk('.');
const hits = [];

for (const file of files) {
  // Focus on README, landing page, and UI components
  const content = fs.readFileSync(file, 'utf8');
  const lines = content.split('\n');
  lines.forEach((line, idx) => {
    for (const kw of keywords) {
      if (line.toLowerCase().includes(kw.toLowerCase())) {
        hits.push({ file: file.replace(/\\/g, '/'), line: idx + 1, kw, text: line.trim() });
      }
    }
  });
}

console.log('Total hits:', hits.length);
hits.forEach(h => console.log(`${h.file}:${h.line} [${h.kw}] -> ${h.text}`));
