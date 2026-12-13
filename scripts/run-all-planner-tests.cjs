const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'xws-planner-tests-'));

try {
  const tscBin = path.resolve(__dirname, '../node_modules/typescript/bin/tsc');
  const pureFiles = [
    path.resolve(__dirname, '../src/types/planner.ts'),
    path.resolve(__dirname, '../src/lib/planner-auth.ts'),
    path.resolve(__dirname, '../src/lib/planner-utils.ts'),
    path.resolve(__dirname, './test-stage2-planner.ts'),
    path.resolve(__dirname, './test-stage4-planner.ts'),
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
      ...pureFiles,
    ],
    { stdio: 'inherit' }
  );

  execFileSync(
    process.execPath,
    [
      '--test',
      path.join(tmpDir, 'scripts/test-stage2-planner.js'),
      path.join(tmpDir, 'scripts/test-stage4-planner.js'),
    ],
    {
      stdio: 'inherit',
      env: {
        ...process.env,
        NODE_PATH: path.resolve(__dirname, '../node_modules'),
      },
    }
  );
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
