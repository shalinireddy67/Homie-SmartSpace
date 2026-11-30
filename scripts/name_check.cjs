const fs = require('fs');

const filesToCheck = [
  'index.html',
  'src/components/layout/Header.tsx',
  'src/constants/branding.ts',
  'src/pages/LandingPage.tsx',
  'src/hooks/useRouteSeo.ts',
  'public/sitemap.xml',
  'public/robots.txt',
  'README.md',
  'package.json'
];

console.log('--- CHECKING PRODUCT NAME & DOMAIN ---');

for (const file of filesToCheck) {
  if (!fs.existsSync(file)) {
    console.log(`[NOT FOUND] ${file}`);
    continue;
  }
  const content = fs.readFileSync(file, 'utf8');
  
  // Check domain variants
  const badDomain = content.match(/homie-smart-space\.vercel\.app/g);
  const goodDomain = content.match(/homie-smartspace\.vercel\.app/g);
  
  // Check name variants
  const homieSmartSpace = content.match(/Homie SmartSpace/g);
  const badNames = content.match(/Nestora|Homie Smart Space|SmartSpace(?! )/g);

  console.log(`\nFile: ${file}`);
  console.log(`  https://homie-smartspace.vercel.app occurrences: ${goodDomain ? goodDomain.length : 0}`);
  if (badDomain) {
    console.log(`  MISMATCH bad domain: ${badDomain.length}`);
  }
  console.log(`  "Homie SmartSpace" occurrences: ${homieSmartSpace ? homieSmartSpace.length : 0}`);
  if (badNames) {
    console.log(`  MISMATCH bad names: ${badNames.join(', ')}`);
  }
}
