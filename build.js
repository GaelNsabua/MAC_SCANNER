import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.join(__dirname, 'dist');
const NODE_EXE = process.execPath;

async function build(name, entryFile) {
  console.log(`\n--- Building ${name} ---`);

  const bundleFile = path.join(DIST_DIR, `${name}.bundle.js`);
  const blobFile = path.join(DIST_DIR, `${name}.blob`);
  const seaConfig = path.join(DIST_DIR, `${name}-config.json`);
  const outputExe = path.join(DIST_DIR, `${name}.exe`);

  // 1. Bundle with esbuild
  console.log(`[1/5] Bundling ${entryFile}...`);
  // SEA natively supports CommonJS better than ESM for the entry point
  execSync(`npx esbuild "${entryFile}" --bundle --platform=node --outfile="${bundleFile}" --format=cjs`, { stdio: 'inherit' });

  // 2. Create SEA config
  console.log(`[2/5] Creating SEA config...`);
  const config = {
    main: bundleFile,
    output: blobFile
  };
  fs.writeFileSync(seaConfig, JSON.stringify(config));

  // 3. Generate Blob
  console.log(`[3/5] Generating SEA blob...`);
  execSync(`node --experimental-sea-config "${seaConfig}"`, { stdio: 'inherit' });

  // 4. Copy Node.exe
  console.log(`[4/5] Copying Node binary...`);
  fs.copyFileSync(NODE_EXE, outputExe);

  // 5. Inject Blob with postject
  console.log(`[5/5] Injecting blob into ${name}.exe...`);
  // Note: For Windows, we use NODE_SEA_BLOB and the specific sentinel
  const sentinel = 'NODE_SEA_FUSE_fce680ab2cc467b6e072b8b5df1996b2';
  execSync(`npx postject "${outputExe}" NODE_SEA_BLOB "${blobFile}" --sentinel-fuse ${sentinel}`, { stdio: 'inherit' });

  console.log(`[OK] ${name}.exe generated.`);
}

async function main() {
  if (!fs.existsSync(DIST_DIR)) fs.mkdirSync(DIST_DIR);

  try {
    await build('server', 'server.js');
    await build('client', 'client.js');
    console.log('\nBuild process complete! Check the "dist" folder.');
  } catch (err) {
    console.error('\nBuild failed:', err.message);
    process.exit(1);
  }
}

main();
