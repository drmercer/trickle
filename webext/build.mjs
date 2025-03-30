// I originally just used this bash script, but zip is unavailable in Vercel
// #!/bin/bash
// set -e
// cd "$(dirname "$0")"
// yarn run webext:build
// mkdir -p ../public/experimental
// zip ../public/experimental/tricklewebext.zip manifest.json src/*.js src/*.html

import { createWriteStream } from 'fs';
import fs from 'fs/promises';
import path from 'path';
import { mkdir } from 'fs/promises';
import archiver from 'archiver';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function execShellCommand(command, args) {
  console.log(`Running command: ${command} ${args.join(' ')}`);
  try {
    await new Promise((resolve, reject) => {
      const childProcess = spawn(command, args, { stdio: 'inherit' });

      childProcess.on('close', (code) => {
        if (code !== 0) {
          reject(new Error(`Command failed with exit code ${code}`));
        } else {
          resolve();
        }
      });
    });
  } finally {
    console.log(`Done running command: ${command}`);
  }
}

async function replaceTrickleOrigin(origin) {
  const filePath = path.join(__dirname, 'src', 'shared.js');

  const data = await fs.readFile(filePath, 'utf8');

  const result = data.replace(
    /TRICKLE_ORIGIN = [^;]*;/,
    `TRICKLE_ORIGIN = "${origin}";`,
  );

  // Write the modified content back to the file
  await fs.writeFile(filePath, result, 'utf8');
}

async function bundleWebextZip(outputFilePath) {
  console.log('Creating webext zip');
  const output = createWriteStream(outputFilePath);
  const archive = archiver('zip', {
    zlib: { level: 9 },
  });

  // Catch warnings (ie stat failures and other non-blocking errors)
  archive.on('warning', function (err) {
    console.warn('Warning:', err);
  });

  // Pipe archive data to the file
  archive.pipe(output);

  // Append files
  archive.file(`${__dirname}/manifest.json`, { name: 'manifest.json' });
  archive.glob('src/**/*.js', { cwd: __dirname });
  archive.glob('src/**/*.html', { cwd: __dirname });

  const promise = new Promise((resolve, reject) => {
    output.on('close', resolve);
    archive.on('error', reject);
  });

  // Finalize the archive (i.e., finalize the creation of the zip file)
  archive.finalize();

  try {
    return await promise;
  } finally {
    console.log('Done creating webext zip');
  }
}

await execShellCommand('yarn', ['run', 'webext:build']);
await replaceTrickleOrigin('https://trickle.danmercer.net');
await mkdir('public/experimental', { recursive: true });
await bundleWebextZip('public/experimental/tricklewebext.zip');
await replaceTrickleOrigin('https://trickle.localhost:4321');
