# Версии и релизы

## Номер версии

Проект следует [Semantic Versioning](https://semver.org/lang/ru/) — `MAJOR.MINOR.PATCH`:

- **MAJOR** — несовместимое изменение API или данных: клиент или база старой версии перестают работать без доработки;
- **MINOR** — новая возможность, совместимая с прежней версией;
- **PATCH** — исправление ошибки или уязвимости без новых возможностей.

Единственный источник версии — поле `version` в [`frontend/package.json`](frontend/package.json). Бэкенд в Docker-образе этот файл не видит, поэтому номер повторяется в `frontend/package-lock.json`, `backend/pyproject.toml`, `backend/app/main.py` (`FastAPI(version=…)`) и в схеме `frontend/src/api/openapi.json`. Расхождение ловит `node scripts/check-version.mjs` — шаг CI.

Версия видна в шапке приложения и ведёт на страницу своего релиза на GitHub.

## CHANGELOG

[`CHANGELOG.md`](CHANGELOG.md) — по [Keep a Changelog](https://keepachangelog.com/ru/1.1.0/), последняя версия первой:

- изменения, ещё не вошедшие в версию, копятся в разделе `## [Unreleased]`;
- категории — **Added, Changed, Improved, Fixed, Removed, Security, Performance**, только непустые;
- пункты пишутся для человека: что изменилось и зачем; технические подробности — в блоке `<details>`;
- никаких секретов и описаний ещё не устранённых уязвимостей (о них — по [SECURITY.md](SECURITY.md)).

## Как выпустить версию

1. В ветке поднимите версию в `frontend/package.json` (`npm version X.Y.Z --no-git-tag-version` в `frontend/` обновит и `package-lock.json`), затем в `backend/pyproject.toml`, `backend/app/main.py` и `frontend/src/api/openapi.json`.
2. Переименуйте `## [Unreleased]` в `## [X.Y.Z] — ГГГГ-ММ-ДД`, над ним добавьте пустой `## [Unreleased]`, внизу обновите ссылки сравнения.
3. Откройте PR. CI проверит, что номер совпадает во всех файлах и у версии есть раздел в CHANGELOG.
4. После слияния в `main` workflow [`release.yml`](.github/workflows/release.yml) создаст тег `vX.Y.Z` и релиз GitHub с описанием из раздела CHANGELOG (`node scripts/release-notes.mjs X.Y.Z`); релиз станет Latest. Версия с суффиксом (`1.2.0-beta.1`) публикуется как предварительный выпуск. Если тег уже есть, workflow ничего не делает.

Push в `main` публикует демо, поэтому изменения идут только через PR.
