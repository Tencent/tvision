import { readFileSync } from 'node:fs';
import { relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const repoRoot = fileURLToPath(new URL('../', import.meta.url));
const outputDirectories = ['dist/esm', 'dist/types'];
let checkedFiles = 0;

for (const directory of outputDirectories) {
  const outputDirectory = fileURLToPath(new URL(`../packages/tvision-charts/${directory}/`, import.meta.url));
  const declarations = ts.sys.readDirectory(outputDirectory, ['.d.ts']);

  if (!declarations.length) {
    console.error(`No declaration files found in ${relative(repoRoot, outputDirectory)}.`);
    process.exitCode = 1;
  }

  for (const file of declarations) {
    const { importedFiles } = ts.preProcessFile(readFileSync(file, 'utf8'), true, true);
    for (const { fileName } of importedFiles) {
      if (fileName.startsWith('src/')) {
        console.error(`${relative(repoRoot, file)} imports the internal alias "${fileName}".`);
        process.exitCode = 1;
      }
    }
  }

  checkedFiles += declarations.length;
}

if (!process.exitCode) {
  console.log(`Checked ${checkedFiles} core declaration files for src/ imports.`);
}
