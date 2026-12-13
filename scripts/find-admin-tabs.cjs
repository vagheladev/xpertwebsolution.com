const fs = require('fs');
const lines = fs.readFileSync('src/app/admin/page.tsx', 'utf8').split('\n');
lines.forEach((l, i) => {
  if (l.includes('ai_marketing') || l.includes('seo_growth')) {
    console.log(i + 1, l.trim());
  }
});
