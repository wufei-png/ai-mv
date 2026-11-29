import {execFileSync, spawnSync} from 'node:child_process';
import {resolve} from 'node:path';

const root = resolve(process.cwd());
const TEST_PATTERN = /\.test\.(?:mjs|js|cjs)$/;
const SYNTHETIC_PATTERN = /\.synthetic\.test\.(?:mjs|js|cjs)$/;
const REPOSITORY_PATTERN = /\.repo\.test\.(?:mjs|js|cjs)$/;
const LOCAL_PATTERN = /\.local\.test\.(?:mjs|js|cjs)$/;

let tracked;
try {
  tracked = execFileSync('git', ['ls-files', '-z', '--', 'tests'], {
    cwd: root,
    encoding: 'utf8',
  })
    .split('\0')
    .filter((file) => TEST_PATTERN.test(file));
} catch (error) {
  console.error('Cannot enumerate tracked tests with git; refusing to guess the CI test set.');
  console.error(error.message);
  process.exit(1);
}

const synthetic = [];
const repository = [];
const localOnly = [];
const unclassified = [];
for (const file of tracked) {
  if (SYNTHETIC_PATTERN.test(file)) synthetic.push(file);
  else if (REPOSITORY_PATTERN.test(file)) repository.push(file);
  else if (LOCAL_PATTERN.test(file)) localOnly.push(file);
  else unclassified.push(file);
}

if (unclassified.length > 0) {
  console.error('Unclassified tracked test files:');
  for (const file of unclassified) console.error(`  ${file}`);
  console.error('Classify CI-safe tests as "*.synthetic.test.mjs" or "*.repo.test.mjs",');
  console.error('and tests that need private or untracked inputs as "*.local.test.mjs".');
  console.error('CI fails closed so a newly tracked test cannot be skipped silently.');
  process.exit(1);
}
if (synthetic.length === 0) {
  console.error('No tracked "*.synthetic.test.mjs" tests were found; refusing a green CI run.');
  process.exit(1);
}

console.log(`Tracked synthetic tests: ${synthetic.length}`);
console.log(`Tracked repository-fixture tests: ${repository.length}`);
console.log(`Tracked local-only tests skipped: ${localOnly.length}`);
if (localOnly.length > 0) {
  for (const file of localOnly) console.log(`  skipped ${file}`);
}

const result = spawnSync(process.execPath, ['--test', ...synthetic, ...repository], {
  cwd: root,
  stdio: 'inherit',
});
if (result.error) throw result.error;
process.exit(result.status ?? 1);
