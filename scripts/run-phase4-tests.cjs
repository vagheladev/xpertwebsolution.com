const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'xws-phase4-tests-'));

try {
  const tscBin = path.resolve(__dirname, '../node_modules/typescript/bin/tsc');
  const files = [
    path.resolve(__dirname, '../src/types/seo-intel.ts'),
    path.resolve(__dirname, '../src/lib/seo-intel/data-integrity.ts'),
    path.resolve(__dirname, '../src/lib/seo-intel/crawler.ts'),
    path.resolve(__dirname, '../src/lib/seo-intel/scoring.ts'),
    path.resolve(__dirname, '../src/lib/seo-intel/reports.ts'),
    path.resolve(__dirname, './test-phase4-data-integrity.ts'),
    path.resolve(__dirname, './test-phase4-system.ts'),
  ];

  execFileSync(
    process.execPath,
    [
      tscBin,
      '--outDir',
      tmpDir,
      '--module',
      'commonjs',
      '--moduleResolution',
      'node',
      '--target',
      'ES2020',
      '--esModuleInterop',
      '--strict',
      '--skipLibCheck',
      ...files,
    ],
    { stdio: 'inherit' }
  );

  const compiledTests = [
    path.join(tmpDir, 'scripts/test-phase4-data-integrity.js'),
    path.join(tmpDir, 'scripts/test-phase4-system.js'),
  ];

  execFileSync(process.execPath, ['--test', ...compiledTests], { stdio: 'inherit' });
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
