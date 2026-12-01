#!/usr/bin/env node
// Версия задаётся один раз — в frontend/package.json. Бэкенд не видит этот файл в Docker-образе,
// поэтому номер повторяется в нескольких местах; скрипт (шаг CI) не даёт им разойтись.
import { readFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');

const { version } = JSON.parse(read('frontend/package.json'));
const found = {
  'frontend/package-lock.json': JSON.parse(read('frontend/package-lock.json')).version,
  'backend/pyproject.toml': read('backend/pyproject.toml').match(/^version\s*=\s*"([^"]+)"/m)?.[1],
  'backend/app/main.py': read('backend/app/main.py').match(/^\s*version="([^"]+)"/m)?.[1],
  'frontend/src/api/openapi.json': JSON.parse(read('frontend/src/api/openapi.json')).info?.version,
};

const wrong = Object.entries(found).filter(([, v]) => v !== version);
const section = new RegExp(`^## \\[${version.replaceAll('.', '\\.')}\\]`, 'm');
if (!section.test(read('CHANGELOG.md'))) wrong.push(['CHANGELOG.md', `нет раздела «## [${version}]»`]);
if (wrong.length) {
  console.error(`Версия в frontend/package.json — ${version}, но:`);
  for (const [file, v] of wrong) console.error(`  ${file}: ${v ?? 'не найдена'}`);
  process.exit(1);
}
console.log(`Версия ${version} совпадает во всех файлах`);
