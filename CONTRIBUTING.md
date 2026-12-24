# Git — как работать в репозитории ATLAS

**RU** · **EN** · **HY**

## Русский

Ученики работают **только в своей ветке `feat/...`**. В `main` не пушат и не мержат. Единственная ветка, в которую открываются Pull Request — `dev`.

Текущее задание — [task-wave3.md](task-wave3.md). Короткий список — [TASK.md](TASK.md). Доска Lead — [docs/zones/lead/README.md](docs/zones/lead/README.md). Безопасность — [SECURITY.md](SECURITY.md).

Очередь merge Wave 3: **Lead → Suro → Karen → Lead (закрытие)**. Wave 1 и Wave 2 закрыты.

Номер ученика один и тот же в [TASK.md](TASK.md), в заголовках [task-wave1.md](task-wave1.md), на доске Lead и в имени файла `docs/agents/`. Ветки не переименовывать.

### Ветки

| Ветка | Кто трогает | Зачем |
|--------|-------------|--------|
| `main` | никто из учеников | стабильная релизная версия |
| `dev` | только Lead после ревью PR | общая сборка команды |
| `feat/<имя>-<зона>` | только владелец ветки | `feat/lead`, `feat/suro-platform`, `feat/artush-data`, `feat/hayk-gateway`, `feat/mariam-search`, `feat/daniel-regions`, `feat/karen-canvas`, `feat/svet-controls` |

### Старт работы

```bash
git clone <url-репозитория>
cd Atlas-proj

git checkout dev
git pull origin dev

git checkout -b feat/<имя>-<зона>
```

Если ветка уже существует, перед началом новой задачи обязательно влей свежий `dev`:

```bash
git checkout dev
git pull origin dev
git checkout feat/<имя>-<зона>
git merge dev
```

Проверка: `git branch` — звёздочка стоит на твоей `feat/...`, не на `main` и не на `dev`.

### Ежедневный цикл и PR

```bash
git status
git diff --stat
git add <только-твои-файлы>
git commit -m "feat(<зона>): <краткое описание на английском>"
git push -u origin HEAD
```

На GitHub открой **Pull Request**:

- **base:** `dev` (НЕ `main`)
- **compare:** твоя `feat/...`
- В описании PR укажи: какие файлы изменены, какие команды проверки запущены и что чеклист [SECURITY.md](SECURITY.md) пройден.

### Жёсткие правила

- Один PR = одна зона ответственности.
- Не делай `--force` на `dev` и `main`.
- Не редактируй чужие файлы ради «удобства». Если в предыдущем слое найден баг — сообщи Lead.
- Не открывай PR, если участник из колонки «После кого» ещё не в `dev` (или пометь PR как Draft до его merge).
- Не коммить `.env`, `db.sqlite3`, `venv/`, `node_modules/`, `.next/` или ключи доступа.

---

## English

Students work **only on their own `feat/...` branch**. Do not push or merge into `main`. Every pull request targets `dev`.

Current task: [task-wave3.md](task-wave3.md). Short list: [TASK.md](TASK.md). Lead board: [docs/zones/lead/README.md](docs/zones/lead/README.md). Security rules: [SECURITY.md](SECURITY.md).

Wave 3 merge queue: **Lead → Suro → Karen → Lead (closure)**. Wave 1 and Wave 2 are closed.

Branch names stay fixed across the project: `feat/lead`, `feat/suro-platform`, `feat/artush-data`, `feat/hayk-gateway`, `feat/mariam-search`, `feat/daniel-regions`, `feat/karen-canvas`, `feat/svet-controls`.

```bash
git clone <repo-url>
cd Atlas-proj
git checkout dev
git pull origin dev
git checkout -b feat/<name>-<zone>
```

Before opening a pull request:
- Merge the latest `dev` after the person before you in the queue is merged.
- Verify `git diff --stat` contains **only** files from your zone.
- Open the PR with **base: `dev`**. Never force-push `dev` or `main`.
- Confirm all checks in [SECURITY.md](SECURITY.md) pass.

---

## Հայերեն

Աշակերտներն աշխատում են **միայն իրենց `feat/...` ճյուղում**։ `main` չենք push անում և չենք merge անում։ Բոլոր Pull Request-ների **base-ը `dev` է**։

Ընթացիկ առաջադրանք՝ [task-wave3.md](task-wave3.md)։ Կարճ ցանկ՝ [TASK.md](TASK.md)։ Lead-ի տախտակ՝ [docs/zones/lead/README.md](docs/zones/lead/README.md)։ Անվտանգություն՝ [SECURITY.md](SECURITY.md)։

Wave 3-ի merge-ի հերթը՝ **Lead → Suro → Karen → Lead (փակում)**։ Wave 1-ը և Wave 2-ը փակված են։

Ճյուղերի անունները չեն փոխվում՝ `feat/lead`, `feat/suro-platform`, `feat/artush-data`, `feat/hayk-gateway`, `feat/mariam-search`, `feat/daniel-regions`, `feat/karen-canvas`, `feat/svet-controls`։

```bash
git clone <repo-url>
cd Atlas-proj
git checkout dev
git pull origin dev
git checkout -b feat/<անուն>-<գոտի>
```

PR բացելուց առաջ.
- Ձուլիր թարմ `dev`-ը քեզնից առաջ եղած մասնակցի merge-ից հետո։
- Ստուգիր `git diff --stat`-ով, որ փոխված են **միայն** քո գոտու ֆայլերը։
- Բացիր PR **base = `dev`**։ `dev`-ի և `main`-ի վրա `--force` արգելված է։
- Ստուգիր [SECURITY.md](SECURITY.md)-ի պահանջները։
