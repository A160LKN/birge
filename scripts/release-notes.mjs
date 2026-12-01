#!/usr/bin/env node
// Печатает раздел CHANGELOG.md для версии — им заполняется описание релиза на GitHub.
//   node scripts/release-notes.mjs            — версия из frontend/package.json
//   node scripts/release-notes.mjs 1.0.0      — конкретная версия
//   node scripts/release-notes.mjs --version  — только номер версии из package.json
// Завершается с ошибкой, если раздела нет или он пустой: релиз без описания не публикуется.
import { readFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');

const { version } = JSON.parse(read('frontend/package.json'));
const arg = process.argv[2];

if (arg === '--version') {
  console.log(version);
  process.exit(0);
}

const target = arg ?? version;
if (!/^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/.test(target)) {
  console.error(`Не похоже на версию SemVer: ${target}`);
  process.exit(1);
}

const lines = read('CHANGELOG.md').split('\n');
const escaped = target.replaceAll('.', '\\.');
const start = lines.findIndex((line) => new RegExp(`^## \\[${escaped}\\]`).test(line));
if (start === -1) {
  console.error(`В CHANGELOG.md нет раздела «## [${target}]»`);
  process.exit(1);
}

// Раздел заканчивается на следующей версии или на ссылках внизу файла
let end = lines.findIndex((line, i) => i > start && (/^## /.test(line) || /^\[[^\]]+\]: /.test(line)));
if (end === -1) end = lines.length;

const body = lines
  .slice(start + 1, end)
  .join('\n')
  .trim();
if (!body) {
  console.error(`Раздел ${target} в CHANGELOG.md пустой`);
  process.exit(1);
}
console.log(body);
